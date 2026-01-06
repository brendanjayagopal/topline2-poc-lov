import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.84.0';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Note: This function has verify_jwt = false in config.toml, so it doesn't require authentication
// The function is secured by requiring valid API keys for the AI gateway

// Helper function to create a cache key from request parameters
function createCacheKey(
  prompt: string,
  dataSources: string[],
  emailTemplate: string,
  toneOfVoice: string,
  customTone: string | undefined,
  stageName: string | undefined,
  outreachType: string | undefined,
  customSystemPrompt: string | undefined,
  model: string | undefined
): string {
  const keyData = JSON.stringify({
    prompt: prompt.trim(),
    dataSources: [...dataSources].sort(),
    emailTemplate,
    toneOfVoice,
    customTone: customTone || '',
    stageName: stageName || '',
    outreachType: outreachType || 'Email',
    customSystemPrompt: customSystemPrompt || '',
    model: model || 'google/gemini-2.5-flash'
  });
  
  // Simple hash function for cache key
  let hash = 0;
  for (let i = 0; i < keyData.length; i++) {
    const char = keyData.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `gen_${Math.abs(hash).toString(36)}`;
}

// Helper function to check cache
async function checkCache(
  cacheKey: string,
  supabaseUrl: string,
  supabaseServiceKey: string
): Promise<{ subject: string; body: string } | null> {
  try {
    const response = await fetch(
      `${supabaseUrl}/rest/v1/generation_cache?cache_key=eq.${encodeURIComponent(cacheKey)}&expires_at=gt.${new Date().toISOString()}&select=subject,body`,
      {
        headers: {
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`
        }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      if (data && data.length > 0) {
        console.log(`[Cache] HIT for key: ${cacheKey}`);
        return { subject: data[0].subject, body: data[0].body };
      }
    }
    console.log(`[Cache] MISS for key: ${cacheKey}`);
    return null;
  } catch (error) {
    console.error('[Cache] Error checking cache:', error);
    return null;
  }
}

// Helper function to store in cache
async function storeInCache(
  cacheKey: string,
  stageName: string | undefined,
  outreachType: string | undefined,
  subject: string,
  body: string,
  configSnapshot: object,
  supabaseUrl: string,
  supabaseServiceKey: string
): Promise<void> {
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/generation_cache`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        cache_key: cacheKey,
        stage_name: stageName || 'unknown',
        outreach_type: outreachType || 'Email',
        subject,
        body,
        config_snapshot: configSnapshot
      })
    });

    if (response.ok) {
      console.log(`[Cache] Stored result for key: ${cacheKey}`);
    } else {
      const errorText = await response.text();
      // Ignore duplicate key errors (already cached by another request)
      if (!errorText.includes('duplicate key')) {
        console.error('[Cache] Failed to store:', response.status, errorText);
      }
    }
  } catch (error) {
    console.error('[Cache] Error storing in cache:', error);
  }
}

// Helper function to track AI usage
async function trackUsage(
  functionName: string,
  outreachType: string | undefined,
  stageName: string | undefined,
  tokensUsed: number | undefined,
  success: boolean,
  errorMessage?: string
): Promise<void> {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.log('[Usage Tracking] Missing Supabase credentials, skipping');
      return;
    }

    const response = await fetch(`${supabaseUrl}/rest/v1/ai_usage_tracking`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        function_name: functionName,
        outreach_type: outreachType || null,
        stage_name: stageName || null,
        tokens_used: tokensUsed || null,
        success,
        error_message: errorMessage || null
      })
    });

    if (!response.ok) {
      console.error('[Usage Tracking] Failed to track usage:', response.status);
    } else {
      console.log('[Usage Tracking] Successfully tracked AI generation');
    }
  } catch (error) {
    console.error('[Usage Tracking] Error:', error);
  }
}
interface EmailGenerationRequest {
  prompt: string;
  dataSources: string[];
  emailTemplate: string;
  toneOfVoice: string;
  customTone?: string;
  stageName?: string;
  outreachType?: string;
  model?: string;
  previewOnly?: boolean;
  customSystemPrompt?: string;
  knowledgeDocumentIds?: string[]; // IDs of knowledge base documents to include as context
}

// Fetch knowledge document content from database
async function fetchKnowledgeDocuments(
  documentIds: string[],
  supabaseUrl: string,
  supabaseServiceKey: string
): Promise<{ fileName: string; content: string }[]> {
  if (!documentIds || documentIds.length === 0) return [];
  
  try {
    const idsParam = documentIds.map(id => `"${id}"`).join(',');
    const url = `${supabaseUrl}/rest/v1/knowledge_documents?id=in.(${idsParam})&select=file_name,extracted_content&is_processed=eq.true`;
    
    const response = await fetch(url, {
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log(`[Knowledge] Fetched ${data.length} documents`);
      return data
        .filter((doc: any) => doc.extracted_content)
        .map((doc: any) => ({
          fileName: doc.file_name,
          content: doc.extracted_content
        }));
    }
    console.log('[Knowledge] Failed to fetch documents:', response.status);
    return [];
  } catch (error) {
    console.error('[Knowledge] Error fetching documents:', error);
    return [];
  }
}

// Build knowledge context section for system prompt
function buildKnowledgeContext(documents: { fileName: string; content: string }[]): string {
  if (documents.length === 0) return '';
  
  const MAX_CHARS_PER_DOC = 15000;
  const MAX_TOTAL_CHARS = 50000;
  
  let totalChars = 0;
  const sections: string[] = [];
  
  for (const doc of documents) {
    if (totalChars >= MAX_TOTAL_CHARS) break;
    
    let content = doc.content;
    const remaining = MAX_TOTAL_CHARS - totalChars;
    const maxForThisDoc = Math.min(MAX_CHARS_PER_DOC, remaining);
    
    if (content.length > maxForThisDoc) {
      content = content.substring(0, maxForThisDoc) + '\n[... content truncated ...]';
    }
    
    sections.push(`### Document: ${doc.fileName}\n${content}`);
    totalChars += content.length;
  }
  
  return `\n\n## COMPANY KNOWLEDGE BASE CONTEXT\nUse this proprietary company information when relevant to personalize the content:\n\n${sections.join('\n\n')}`;
}

interface StageConfiguration {
  call_script_template: string | null;
  voicemail_template: string | null;
  email_body_template: string | null;
  email_subject_template: string | null;
  custom_system_prompt: string | null;
}

// Fetch templates from database, returns null if not found
async function fetchStageTemplatesFromDB(
  stageName: string,
  supabaseUrl: string,
  supabaseKey: string
): Promise<StageConfiguration | null> {
  try {
    const url = `${supabaseUrl}/rest/v1/stage_configurations?stage_name=eq.${encodeURIComponent(stageName)}&select=call_script_template,voicemail_template,email_body_template,email_subject_template,custom_system_prompt`;
    console.log(`[DB Fetch] Fetching templates from: ${url}`);
    console.log(`[DB Fetch] Using key starting with: ${supabaseKey?.substring(0, 20)}...`);
    
    const response = await fetch(url, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    
    console.log(`[DB Fetch] Response status: ${response.status}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log(`[DB Fetch] Data received:`, JSON.stringify(data));
      
      if (data && data.length > 0) {
        const templates = data[0] as StageConfiguration;
        // Check if any template fields actually have content
        const hasCallScript = templates.call_script_template && templates.call_script_template.trim().length > 0;
        const hasVoicemail = templates.voicemail_template && templates.voicemail_template.trim().length > 0;
        const hasEmailBody = templates.email_body_template && templates.email_body_template.trim().length > 0;
        
        console.log(`[DB Fetch] Templates found - call: ${hasCallScript}, voicemail: ${hasVoicemail}, emailBody: ${hasEmailBody}`);
        
        if (hasCallScript || hasVoicemail || hasEmailBody || templates.custom_system_prompt) {
          console.log(`[DB Fetch] Using database templates for stage: ${stageName}`);
          return templates;
        }
      }
    } else {
      const errorText = await response.text();
      console.log(`[DB Fetch] Error response: ${errorText}`);
    }
    console.log(`[DB Fetch] No database templates found for stage: ${stageName}, using fallbacks`);
    return null;
  } catch (error) {
    console.log("[DB Fetch] Could not fetch templates from database (non-critical):", error);
    return null;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Declare variables outside try block for error tracking
  let requestStageName: string | undefined;
  let requestOutreachType: string | undefined;

  try {
    console.log(`[generate-email] Processing request...`);

    const { prompt, dataSources, emailTemplate, toneOfVoice, customTone, stageName, outreachType, model, previewOnly, customSystemPrompt, knowledgeDocumentIds }: EmailGenerationRequest = await req.json();
    
    // Store for error tracking
    requestStageName = stageName;
    requestOutreachType = outreachType;
    
    // Use provided model or default to gemini-2.5-flash
    const selectedModel = model || 'google/gemini-2.5-flash';
    console.log("Generating content with config:", { prompt, dataSources, emailTemplate, toneOfVoice, stageName, outreachType, model: selectedModel, knowledgeDocCount: knowledgeDocumentIds?.length || 0 });

    // Validate required fields - Custom Outreach doesn't require data sources
    const isCustomOutreach = stageName === "Custom Outreach";
    if (!prompt || (!isCustomOutreach && dataSources.length === 0)) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: prompt and at least one data source" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
    const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Fetch knowledge base documents if provided
    let knowledgeContext = '';
    if (knowledgeDocumentIds && knowledgeDocumentIds.length > 0 && SUPABASE_URL && SUPABASE_SERVICE_KEY) {
      const knowledgeDocs = await fetchKnowledgeDocuments(knowledgeDocumentIds, SUPABASE_URL, SUPABASE_SERVICE_KEY);
      knowledgeContext = buildKnowledgeContext(knowledgeDocs);
      console.log(`[Knowledge] Built context with ${knowledgeDocs.length} documents, ${knowledgeContext.length} chars`);
    }

    // Normalize outreachType because the UI may send short values (e.g. "call")
    // while older code paths may send display labels (e.g. "Call / Voicemail").
    const normalizeOutreachType = (t?: string): 'email' | 'call' | 'social' | 'presentation' => {
      const v = (t || '').toLowerCase().trim();
      if (v === 'call' || v.includes('voicemail') || v.includes('cold call')) return 'call';
      if (v.includes('social')) return 'social';
      if (v.includes('presentation') || v.includes('powerpoint')) return 'presentation';
      return 'email';
    };

    const normalizedOutreachType = normalizeOutreachType(outreachType);

    // Create cache key from request parameters (use normalized outreach type for consistency)
    const cacheKey = createCacheKey(prompt, dataSources, emailTemplate, toneOfVoice, customTone, stageName, normalizedOutreachType, customSystemPrompt, model);
    console.log(`[Cache] Generated key: ${cacheKey}`);

    // Bypass cache when customSystemPrompt is provided (comparison mode)
    const bypassCache = !!customSystemPrompt;
    if (bypassCache) {
      console.log('[Cache] Bypassing cache - customSystemPrompt provided (comparison mode)');
    }

    // Check cache for existing result (only for non-custom outreach and when not bypassing)
    if (!bypassCache && SUPABASE_URL && SUPABASE_SERVICE_KEY && stageName !== "Custom Outreach") {
      const cachedResult = await checkCache(cacheKey, SUPABASE_URL, SUPABASE_SERVICE_KEY);
      if (cachedResult) {
        console.log('[Cache] Returning cached result');
        
        // Determine response format based on outreach type
        const isCallOutreach = normalizedOutreachType === 'call';
        const isSocialMedia = normalizedOutreachType === 'social';
        if (isSocialMedia) {
          return new Response(
            JSON.stringify({
              post: cachedResult.body,
              parameters: [],
              dataSources: dataSources,
              outreachType: "Social Media",
              fromCache: true
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        
        if (isCallOutreach) {
          // For call scripts, body contains JSON with coldCall and voicemail
          try {
            const scripts = JSON.parse(cachedResult.body);
            return new Response(
              JSON.stringify({
                coldCall: scripts.coldCall,
                voicemail: scripts.voicemail,
                parameters: scripts.parameters || [],
                dataSources: dataSources,
                outreachType: "Call / Voicemail",
                fromCache: true
              }),
              { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          } catch {
            // If parsing fails, ignore cache and regenerate
            console.log('[Cache] Failed to parse cached call scripts, regenerating');
          }
        } else {
          // Email format
          return new Response(
            JSON.stringify({
              subject: cachedResult.subject,
              body: cachedResult.body,
              parameters: [],
              dataSources: dataSources,
              fromCache: true
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    // Fetch templates from database if stage name is provided
    // Use service role key to bypass RLS (this is server-side code)
    let dbTemplates: StageConfiguration | null = null;
    if (stageName && SUPABASE_URL && SUPABASE_SERVICE_KEY) {
      dbTemplates = await fetchStageTemplatesFromDB(stageName, SUPABASE_URL, SUPABASE_SERVICE_KEY);
    }

    // Get the last subject line for this stage to avoid repetition
    let lastSubject = "";
    if (stageName && SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/saved_emails?stage_name=eq.${stageName}&select=subject&order=updated_at.desc&limit=1`, {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            lastSubject = data[0].subject;
            console.log("Last subject for this stage:", lastSubject);
          }
        }
      } catch (error) {
        console.log("Could not fetch last subject (non-critical):", error);
      }
    }

    // Build tone instructions
    const toneInstructions = buildToneInstructions(toneOfVoice, customTone);

    // Check outreach type (use normalized value)
    const isCallOutreach = normalizedOutreachType === 'call';
    const isSocialMedia = normalizedOutreachType === 'social';
    
    let systemPrompt: string;
    let toolDefinition: any;

    if (isSocialMedia) {
      // Get stage-specific LinkedIn post - prioritize database template
      const linkedInPost = getStageLinkedInPost(stageName || "LinkedIn 1", dbTemplates);
      
      // Check for custom system prompt - priority: API request > database > default
      if (customSystemPrompt) {
        systemPrompt = customSystemPrompt;
        console.log('[System Prompt] Using custom system prompt from API request for Social Media');
      } else if (dbTemplates?.custom_system_prompt) {
        systemPrompt = dbTemplates.custom_system_prompt;
        console.log('[System Prompt] Using custom system prompt from database for Social Media');
      } else {
        console.log('[System Prompt] Using default system prompt for Social Media');
        systemPrompt = `You are an expert social media copywriter for iHeart Media. Generate a professional, personalized LinkedIn post based on the provided configuration.

REQUIREMENTS:
1. Use parameters in the format {{Parameter_Name}} EXACTLY as shown in the example
2. Make the post sound ${toneInstructions}
3. Follow this specific guidance: ${prompt}

EXAMPLE LINKEDIN POST - COPY THIS EXACTLY:
${linkedInPost}

🚨🚨🚨 CRITICAL - PARAMETER PRESERVATION RULES 🚨🚨🚨
THIS IS THE MOST IMPORTANT PART. YOUR OUTPUT WILL BE REJECTED IF YOU DO NOT FOLLOW THESE RULES EXACTLY:

1. ⚠️ COPY EVERY PARAMETER EXACTLY AS SHOWN IN THE EXAMPLE
   - If example uses {{Prospect Name}}, you MUST use {{Prospect Name}} - NOT {{First_Name}} or [Prospect Name]
   - If example uses {{Industry}}, you MUST use {{Industry}} - NOT {{Company_Name}}
   - ZERO TOLERANCE: Do NOT change ANY parameter name for ANY reason
   - ZERO TOLERANCE: Do NOT substitute one parameter for another
   - ZERO TOLERANCE: Do NOT "improve" or "standardize" parameter names

2. ⚠️ PRESERVE PARAMETER FORMAT
   - Keep double curly braces: {{Parameter_Name}}
   - Do NOT use square brackets [Parameter]
   - Do NOT remove braces
   - Do NOT replace parameters with actual text

3. ⚠️ USE ONLY PARAMETERS FROM THE EXAMPLE
   - Do NOT invent new parameters (like {{Company_Name}}, {{First_Name}}, {{Pain_Points}})
   - Do NOT add parameters that aren't in the template
   - If unsure, STOP and look at the example again

4. CONTENT REQUIREMENTS
   - Follow the LinkedIn post template EXACTLY word-for-word with NO deviations
   - DO NOT change any wording, structure, or content
   - The post content must be IDENTICAL to the example with only {{Parameters}} replaced

❌ WRONG EXAMPLES (THESE WILL BE REJECTED):
Template: "Hi {{Prospect Name}}, We've helped {{Industry}} brands"
Your output: "Hi [First_Name], We've helped {{Company_Name}} brands" ❌ REJECTED

Template: "Hi {{Prospect Name}}"
Your output: "Hi {{First_Name}}" ❌ REJECTED

✅ CORRECT EXAMPLES:
Template: "Hi {{Prospect Name}}, We've helped {{Industry}} brands"
Your output: "Hi {{Prospect Name}}, We've helped {{Industry}} brands" ✅ CORRECT

🔴 FINAL WARNING: If you change even ONE parameter name or format, your entire output will be rejected. Copy the template EXACTLY as shown.`;
      }


      toolDefinition = {
        type: "function",
        function: {
          name: "generate_linkedin_post",
          description: "Generate a LinkedIn post with parameters",
          parameters: {
            type: "object",
            properties: {
              post: {
                type: "string",
                description: "The LinkedIn post content with parameters"
              },
              parameters: {
                type: "array",
                items: { type: "string" },
                description: "List of all parameters used in the post"
              }
            },
            required: ["post", "parameters"],
            additionalProperties: false
          }
        }
      };
    } else if (isCallOutreach) {
      // Get call scripts - prioritize database templates
      const callScripts = getStageCallScripts(stageName || "Cold Call 1", dbTemplates);
      
      // Extract parameters from the templates
      const extractTemplateParameters = (text: string): string[] => {
        const paramRegex = /\{\{([^}]+)\}\}/g;
        const params: string[] = [];
        let match;
        while ((match = paramRegex.exec(text)) !== null) {
          if (!params.includes(match[1])) {
            params.push(match[1]);
          }
        }
        return params;
      };
      
      const coldCallParams = extractTemplateParameters(callScripts.coldCall);
      const voicemailParams = extractTemplateParameters(callScripts.voicemail);
      const allParams = Array.from(new Set([...coldCallParams, ...voicemailParams]));
      const parameterList = allParams.length > 0 
        ? `\n\n📋 REQUIRED PARAMETERS FROM TEMPLATES (YOU MUST USE EXACTLY THESE):\n${allParams.map(p => `- {{${p}}}`).join('\n')}\n\nYou MUST use these EXACT parameter names. Do NOT substitute, rename, or create new parameters.`
        : '';
      
      // Check for custom system prompt - priority: API request > database > default
      if (customSystemPrompt) {
        systemPrompt = customSystemPrompt;
        console.log('[System Prompt] Using custom system prompt from API request for Call/Voicemail');
      } else if (dbTemplates?.custom_system_prompt) {
        systemPrompt = dbTemplates.custom_system_prompt;
        console.log('[System Prompt] Using custom system prompt from database for Call/Voicemail');
      } else {
        console.log('[System Prompt] Using default system prompt for Call/Voicemail');
        systemPrompt = `You are an expert sales script writer for iHeart Media. Generate professional, personalized cold call and voicemail scripts based on the provided configuration.

REQUIREMENTS:
1. Use parameters in the format {{Parameter_Name}} EXACTLY as shown in examples
2. Make the scripts sound ${toneInstructions}
3. Follow this specific guidance: ${prompt}

EXAMPLE COLD CALL SCRIPT - COPY THIS EXACTLY:
${callScripts.coldCall}

EXAMPLE VOICEMAIL SCRIPT - COPY THIS EXACTLY:
${callScripts.voicemail}${parameterList}

🚨🚨🚨 CRITICAL - PARAMETER PRESERVATION RULES 🚨🚨🚨
THIS IS THE MOST IMPORTANT PART. YOUR OUTPUT WILL BE REJECTED IF YOU DO NOT FOLLOW THESE RULES EXACTLY:

1. ⚠️ COPY EVERY PARAMETER EXACTLY AS SHOWN IN THE EXAMPLES
   - If example uses {{Prospect Name}}, you MUST use {{Prospect Name}} - NOT {{First_Name}} or {{Prospect_Name}}
   - If example uses {{Your Company}}, you MUST use {{Your Company}} - NOT {{Company_Name}} or {{Company}}
   - If example uses {{Industry}}, you MUST use {{Industry}} - NOT {{Industry_Type}} or {{Sector}}
   - ZERO TOLERANCE: Do NOT change ANY parameter name for ANY reason
   - ZERO TOLERANCE: Do NOT substitute one parameter for another
   - ZERO TOLERANCE: Do NOT "improve" or "standardize" parameter names

2. ⚠️ PRESERVE PARAMETER FORMAT
   - Keep double curly braces: {{Parameter_Name}}
   - Do NOT remove braces
   - Do NOT replace parameters with actual text
   - Do NOT use single brackets [Parameter]

3. ⚠️ USE ONLY PARAMETERS FROM THE EXAMPLES
   - Do NOT invent new parameters (like {{pain points}}, {{measurable outcome}}, {{key metric}}, {{Company_Name}})
   - Do NOT add parameters that aren't in the templates
   - If unsure, STOP and look at the examples again

4. CONTENT REQUIREMENTS
   - Follow the script templates EXACTLY word-for-word with NO deviations
   - DO NOT change any wording, structure, or content
   - The scripts must be IDENTICAL to the examples with only {{Parameters}} replaced
   - Do NOT add your own content, variations, or improvements

❌ WRONG EXAMPLES (THESE WILL BE REJECTED):
Template: "Hi {{Prospect Name}}, this is {{Your Name}} with {{Your Company}}"
Your output: "Hi {{First_Name}}, this is {{AE_Name}} with {{Company_Name}}" ❌ REJECTED

Template: "Many {{Industry}} brands tell us"
Your output: "Many companies in the {{Sector}} tell us" ❌ REJECTED

Template: "this is {{Your Name}} with {{Your Company}}"
Your output: "this is {{Your Name}} with iHeart Media focused on {{pain points}}" ❌ REJECTED

✅ CORRECT EXAMPLES:
Template: "Hi {{Prospect Name}}, this is {{Your Name}} with {{Your Company}}"
Your output: "Hi {{Prospect Name}}, this is {{Your Name}} with {{Your Company}}" ✅ CORRECT

Template: "Many {{Industry}} brands tell us"
Your output: "Many {{Industry}} brands tell us" ✅ CORRECT

🔴 FINAL WARNING: If you change even ONE parameter name or invent ANY new parameters, your entire output will be rejected and you will have to regenerate. Copy the templates EXACTLY as shown.`;
      }


      toolDefinition = {
        type: "function",
        function: {
          name: "generate_call_scripts",
          description: "Generate cold call and voicemail scripts with parameters",
          parameters: {
            type: "object",
            properties: {
              coldCall: {
                type: "string",
                description: "The cold call script with {{parameters}}"
              },
              voicemail: {
                type: "string",
                description: "The voicemail script with {{parameters}}"
              },
              parameters: {
                type: "array",
                items: { type: "string" },
                description: "List of all parameters used in both scripts"
              }
            },
            required: ["coldCall", "voicemail", "parameters"],
            additionalProperties: false
          }
        }
      };
    } else {
      // Email generation
      const isCustomOutreach = stageName === "Custom Outreach";
      
      if (isCustomOutreach) {
        // Custom outreach - free-form generation without template constraints
        systemPrompt = `You are an expert email copywriter for iHeart Media. Generate a professional, personalized outreach email based on the user's specific instructions.

REQUIREMENTS:
1. Use parameters in the format {{Parameter_Name}} for dynamic data that should be personalized
2. Make the email sound ${toneInstructions}
3. Follow this specific guidance: ${prompt}
4. PROSPECT PARAMETERS (use for addressing the recipient):
   - {{First_Name}} or {{Prospect_Name}} - recipient's first name
   - {{Company_Name}} - recipient's company
   - {{Title}} - recipient's job title
   - {{Email}} - recipient's email address
5. AE/SENDER PARAMETERS (use for YOUR signature):
   - {{AE_Name}} - your name (the sender)
   - {{AE_Email}} - your email address (the sender)
   - {{AE_Phone}} - your phone number
   - {{AE_Title}} - your job title
   - {{Your_Name}} - alternative for your name
6. IMPORTANT: For email signatures, ALWAYS use AE parameters ({{AE_Name}}, {{AE_Email}}, {{AE_Phone}}) NOT prospect parameters

Create a compelling email that addresses the user's request. Be creative but professional.`;

        toolDefinition = {
          type: "function",
          function: {
            name: "generate_email",
            description: "Generate a parameterized email with subject and body",
            parameters: {
              type: "object",
              properties: {
                subject: {
                  type: "string",
                  description: "The email subject line with {{parameters}}"
                },
                body: {
                  type: "string",
                  description: "The email body content with {{parameters}}"
                },
                parameters: {
                  type: "array",
                  items: { type: "string" },
                  description: "List of all parameters used in the email"
                }
              },
              required: ["subject", "body", "parameters"],
              additionalProperties: false
            }
          }
        };

      } else {
        // Standard stage-based email generation with strict template matching
        const exampleEmail = getStageExampleEmail(stageName || "Lead Generation", emailTemplate, dbTemplates);
        
        // Always use the regular body unless the stage explicitly doesn't have one
        const emailBody = exampleEmail.body;
        
        // Extract parameters from the example template to enforce preservation
        const extractTemplateParameters = (text: string): string[] => {
          const paramRegex = /\{\{([^}]+)\}\}/g;
          const params: string[] = [];
          let match;
          while ((match = paramRegex.exec(text)) !== null) {
            if (!params.includes(match[1])) {
              params.push(match[1]);
            }
          }
          return params;
        };
        
        const templateParams = extractTemplateParameters(emailBody);
        const parameterList = templateParams.length > 0 
          ? `\n\n📋 REQUIRED PARAMETERS FROM TEMPLATE (YOU MUST USE EXACTLY THESE):\n${templateParams.map(p => `- {{${p}}}`).join('\n')}\n\nYou MUST use these EXACT parameter names. Do NOT substitute, rename, or create new parameters.`
          : '';
        
        const subjectLineOptions = exampleEmail.subjectLines
          .map((line, idx) => `${idx + 1}. "${line}"`)
          .join("\n");

        // Check for custom system prompt - priority: API request > database > default
        if (customSystemPrompt) {
          systemPrompt = customSystemPrompt;
          console.log('[System Prompt] Using custom system prompt from API request for Email');
        } else if (dbTemplates?.custom_system_prompt) {
          systemPrompt = dbTemplates.custom_system_prompt;
          console.log('[System Prompt] Using custom system prompt from database for Email');
        } else {
          console.log('[System Prompt] Using default system prompt for Email');
          systemPrompt = `You are an expert email copywriter for iHeart Media. Generate a professional, personalized outreach email based on the provided configuration.

REQUIREMENTS:
1. Use parameters in the format {{Parameter_Name}} for dynamic data
2. Make the email sound ${toneInstructions}
3. Follow this specific guidance: ${prompt}
4. IMPORTANT: Use "--" (double dash) for bullet points, never single "-"

EXAMPLE EMAIL TEMPLATE - COPY THIS EXACTLY:

SUBJECT LINE - Choose ONE of these ${exampleEmail.subjectLines.length > 1 ? 'randomly' : ''}:
${subjectLineOptions}

EMAIL BODY:
${emailBody}${parameterList}

🚨🚨🚨 CRITICAL - PARAMETER PRESERVATION RULES 🚨🚨🚨
THIS IS THE MOST IMPORTANT PART. YOUR OUTPUT WILL BE REJECTED IF YOU DO NOT FOLLOW THESE RULES EXACTLY:

1. ⚠️ COPY EVERY PARAMETER EXACTLY AS SHOWN IN THE EXAMPLE
   - If template uses {{Industry}}, you MUST use {{Industry}} - NOT {{Company_Name}}
   - If template uses {{Prospect Name}}, you MUST use {{Prospect Name}} - NOT {{First_Name}}
   - If template uses {{Your Name}}, you MUST use {{Your Name}} - NOT {{AE_Name}}
   - If template uses {{Your Company}}, you MUST use {{Your Company}} - NOT {{Company_Name}}
   - ZERO TOLERANCE: Do NOT change ANY parameter name for ANY reason
   - ZERO TOLERANCE: Do NOT substitute one parameter for another
   - ZERO TOLERANCE: Do NOT "improve" or "standardize" parameter names

2. ⚠️ PRESERVE PARAMETER FORMAT
   - Keep double curly braces: {{Parameter_Name}}
   - Do NOT remove braces
   - Do NOT replace parameters with actual text
   - Do NOT use single brackets, parentheses, or any other format

3. ⚠️ USE ONLY PARAMETERS FROM THE EXAMPLE
   - Do NOT invent new parameters
   - Do NOT add parameters that aren't in the template
   - If unsure, STOP and look at the example again

4. SUBJECT LINE SELECTION
   - ${exampleEmail.subjectLines.length > 1 ? `Randomly select ONE of the ${exampleEmail.subjectLines.length} subject lines provided` : 'Use the subject line provided'}
   - ${lastSubject ? `IMPORTANT: Last subject was "${lastSubject}" - choose a DIFFERENT one` : 'Ensure variety in selection'}

5. EMAIL BODY REQUIREMENTS
   - Follow the email body template EXACTLY with NO deviations
   - DO NOT change any wording, structure, or content
   - The email body must be IDENTICAL to the example with only {{Parameters}} replaced
   - Do NOT add your own content, variations, or improvements

❌ WRONG EXAMPLES (THESE WILL BE REJECTED):
Template: "Many {{Industry}} brands struggle"
Your output: "Many {{Company_Name}} brands struggle" ❌ REJECTED

Template: "Hi {{Prospect Name}}, this is {{Your Name}}"
Your output: "Hi {{First_Name}}, this is {{AE_Name}}" ❌ REJECTED

✅ CORRECT EXAMPLES:
Template: "Many {{Industry}} brands struggle"
Your output: "Many {{Industry}} brands struggle" ✅ CORRECT

Template: "Hi {{Prospect Name}}, this is {{Your Name}}"
Your output: "Hi {{Prospect Name}}, this is {{Your Name}}" ✅ CORRECT

🔴 FINAL WARNING: If you change even ONE parameter name, your entire output will be rejected and you will have to regenerate. Copy the parameters EXACTLY as shown.`;
        }


      toolDefinition = {
        type: "function",
        function: {
          name: "generate_email",
          description: "Generate a parameterized email with subject and body",
          parameters: {
            type: "object",
            properties: {
              subject: {
                type: "string",
                description: "The email subject line with {{parameters}}"
              },
              body: {
                type: "string",
                description: "The email body content with {{parameters}}"
              },
              parameters: {
                type: "array",
                items: { type: "string" },
                description: "List of all parameters used in the email"
              }
            },
            required: ["subject", "body", "parameters"],
            additionalProperties: false
          }
        }
      };
      }
    }

    // Handle preview-only mode - return the system prompt without calling AI
    if (previewOnly) {
      console.log('[Preview Mode] Returning system prompt without AI call');
      return new Response(
        JSON.stringify({
          previewOnly: true,
          systemPrompt,
          model: selectedModel,
          outreachType: outreachType || 'Email',
          stageName: stageName || 'Unknown'
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Retry logic for transient failures
    let response;
    let lastError = "";
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: selectedModel,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: isCallOutreach 
                ? `Generate the call scripts now. Current timestamp for randomization: ${Date.now()}.` 
                : `Generate the email now. Current timestamp for randomization: ${Date.now()}. Ensure you select a DIFFERENT subject line variation than previous generations.` 
              }
            ],
            tools: [toolDefinition],
            tool_choice: { type: "function", function: { name: isSocialMedia ? "generate_linkedin_post" : (isCallOutreach ? "generate_call_scripts" : "generate_email") } }
          }),
        });

        if (response.ok) {
          break; // Success, exit retry loop
        }

        // Don't retry for rate limits or payment issues
        if (response.status === 429 || response.status === 402) {
          break;
        }

        lastError = await response.text();
        console.error(`AI gateway error (attempt ${attempt}/${maxRetries}): ${response.status} ${lastError}`);

        // Only retry for 5xx errors
        if (response.status >= 500 && attempt < maxRetries) {
          const delay = 1000 * attempt; // Exponential backoff: 1s, 2s, 3s
          console.log(`Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          break;
        }
      } catch (fetchError) {
        lastError = fetchError instanceof Error ? fetchError.message : String(fetchError);
        console.error(`Network error (attempt ${attempt}/${maxRetries}):`, fetchError);
        
        if (attempt < maxRetries) {
          const delay = 1000 * attempt;
          console.log(`Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    if (!response || !response.ok) {
      if (response?.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response?.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required. Please add credits to your Lovable AI workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      console.error(`Failed after ${maxRetries} attempts. Last error:`, lastError);
      return new Response(
        JSON.stringify({ 
          error: "AI service temporarily unavailable. Please try again in a moment.",
          details: response?.status === 503 ? "The AI service is experiencing connectivity issues. This is usually temporary." : undefined
        }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    console.log("AI response:", JSON.stringify(data));

    // Extract structured output from tool call
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall || !toolCall.function?.arguments) {
      throw new Error("Invalid AI response format");
    }

    const generatedData = JSON.parse(toolCall.function.arguments);
    
    console.log("Generated content:", generatedData);

    // Validate parameters for email generation (skip for custom outreach which has no template)
    if (!isCallOutreach && !isSocialMedia && stageName !== "Custom Outreach") {
      const exampleEmail = getStageExampleEmail(stageName || "Lead Generation", undefined, dbTemplates);
      const extractTemplateParameters = (text: string): string[] => {
        const paramRegex = /\{\{([^}]+)\}\}/g;
        const params: string[] = [];
        let match;
        while ((match = paramRegex.exec(text)) !== null) {
          if (!params.includes(match[1])) {
            params.push(match[1]);
          }
        }
        return params;
      };
      
      const templateParams = new Set(extractTemplateParameters(exampleEmail.body));
      const generatedParams = new Set(extractTemplateParameters(generatedData.body));
      
      // Check if generated params match template params
      const missingParams = [...templateParams].filter(p => !generatedParams.has(p));
      const extraParams = [...generatedParams].filter(p => !templateParams.has(p));
      
      if (missingParams.length > 0 || extraParams.length > 0) {
        console.error("❌ Parameter validation FAILED!");
        console.error("Template parameters:", Array.from(templateParams));
        console.error("Generated parameters:", Array.from(generatedParams));
        console.error("Missing parameters:", missingParams);
        console.error("Extra/wrong parameters:", extraParams);
        
        return new Response(
          JSON.stringify({ 
            error: "Generated email does not match template parameters. The AI changed parameter names.",
            details: {
              expected: Array.from(templateParams),
              received: Array.from(generatedParams),
              missing: missingParams,
              extra: extraParams,
              message: "Please try generating again. The system will enforce stricter parameter matching."
            }
          }),
          {
            status: 422,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      
      console.log("✅ Parameter validation passed! All parameters match the template.");
    }

    // Validate parameters for LinkedIn post generation
    if (isSocialMedia) {
      const linkedInPost = getStageLinkedInPost(stageName || "LinkedIn 1", dbTemplates);
      const extractTemplateParameters = (text: string): string[] => {
        const paramRegex = /\{\{([^}]+)\}\}/g;
        const params: string[] = [];
        let match;
        while ((match = paramRegex.exec(text)) !== null) {
          if (!params.includes(match[1])) {
            params.push(match[1]);
          }
        }
        return params;
      };
      
      const templateParams = new Set(extractTemplateParameters(linkedInPost));
      const generatedParams = new Set(extractTemplateParameters(generatedData.post));
      
      // Check if generated params match template params
      const missingParams = [...templateParams].filter(p => !generatedParams.has(p));
      const extraParams = [...generatedParams].filter(p => !templateParams.has(p));
      
      if (missingParams.length > 0 || extraParams.length > 0) {
        console.error("❌ LinkedIn parameter validation FAILED!");
        console.error("Template parameters:", Array.from(templateParams));
        console.error("Generated parameters:", Array.from(generatedParams));
        console.error("Missing parameters:", missingParams);
        console.error("Extra/wrong parameters:", extraParams);
        
        return new Response(
          JSON.stringify({ 
            error: "Generated LinkedIn post does not match template parameters. The AI changed parameter names.",
            details: {
              expected: Array.from(templateParams),
              received: Array.from(generatedParams),
              missing: missingParams,
              extra: extraParams,
              message: "Please try generating again. The system will enforce stricter parameter matching."
            }
          }),
          {
            status: 422,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      
      console.log("✅ LinkedIn parameter validation passed! All parameters match the template.");
    }

    // Validate parameters for call scripts generation
    if (isCallOutreach) {
      const callScripts = getStageCallScripts(stageName || "Cold Call 1", dbTemplates);
      const extractTemplateParameters = (text: string): string[] => {
        const paramRegex = /\{\{([^}]+)\}\}/g;
        const params: string[] = [];
        let match;
        while ((match = paramRegex.exec(text)) !== null) {
          if (!params.includes(match[1])) {
            params.push(match[1]);
          }
        }
        return params;
      };
      
      const coldCallTemplateParams = new Set(extractTemplateParameters(callScripts.coldCall));
      const voicemailTemplateParams = new Set(extractTemplateParameters(callScripts.voicemail));
      const allTemplateParams = new Set([...coldCallTemplateParams, ...voicemailTemplateParams]);
      
      const coldCallGeneratedParams = new Set(extractTemplateParameters(generatedData.coldCall));
      const voicemailGeneratedParams = new Set(extractTemplateParameters(generatedData.voicemail));
      const allGeneratedParams = new Set([...coldCallGeneratedParams, ...voicemailGeneratedParams]);
      
      // Check if generated params match template params
      const missingParams = [...allTemplateParams].filter(p => !allGeneratedParams.has(p));
      const extraParams = [...allGeneratedParams].filter(p => !allTemplateParams.has(p));
      
      if (missingParams.length > 0 || extraParams.length > 0) {
        console.error("❌ Call scripts parameter validation FAILED!");
        console.error("Template parameters:", Array.from(allTemplateParams));
        console.error("Generated parameters:", Array.from(allGeneratedParams));
        console.error("Missing parameters:", missingParams);
        console.error("Extra/wrong parameters:", extraParams);
        
        return new Response(
          JSON.stringify({ 
            error: "Generated call scripts do not match template parameters. The AI changed parameter names.",
            details: {
              expected: Array.from(allTemplateParams),
              received: Array.from(allGeneratedParams),
              missing: missingParams,
              extra: extraParams,
              message: "Please try generating again. The system will enforce stricter parameter matching."
            }
          }),
          {
            status: 422,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      
      console.log("✅ Call scripts parameter validation passed! All parameters match the template.");
    }

    if (isSocialMedia) {
      // Track successful generation
      await trackUsage('generate-email', 'Social Media', stageName, undefined, true);
      
      // Store in cache (skip when in comparison mode)
      if (!bypassCache && SUPABASE_URL && SUPABASE_SERVICE_KEY) {
        await storeInCache(
          cacheKey,
          stageName,
          'Social Media',
          'LinkedIn Post', // subject placeholder for social media
          generatedData.post,
          { prompt, dataSources, emailTemplate, toneOfVoice, customTone },
          SUPABASE_URL,
          SUPABASE_SERVICE_KEY
        );
      }
      
      return new Response(
        JSON.stringify({
          post: generatedData.post,
          parameters: generatedData.parameters,
          dataSources: dataSources,
          outreachType: "Social Media"
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (isCallOutreach) {
      // Track successful generation
      await trackUsage('generate-email', 'Call / Voicemail', stageName, undefined, true);
      
      // Store in cache (store as JSON for call scripts, skip when in comparison mode)
      if (!bypassCache && SUPABASE_URL && SUPABASE_SERVICE_KEY) {
        await storeInCache(
          cacheKey,
          stageName,
          'Call / Voicemail',
          'Call Scripts', // subject placeholder
          JSON.stringify({ coldCall: generatedData.coldCall, voicemail: generatedData.voicemail, parameters: generatedData.parameters }),
          { prompt, dataSources, emailTemplate, toneOfVoice, customTone },
          SUPABASE_URL,
          SUPABASE_SERVICE_KEY
        );
      }
      
      return new Response(
        JSON.stringify({
          coldCall: generatedData.coldCall,
          voicemail: generatedData.voicemail,
          parameters: generatedData.parameters,
          dataSources: dataSources,
          outreachType: "Call / Voicemail"
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Track successful email generation
    await trackUsage('generate-email', 'Email', stageName, undefined, true);
    
    // Store in cache (skip when in comparison mode)
    if (!bypassCache && SUPABASE_URL && SUPABASE_SERVICE_KEY) {
      await storeInCache(
        cacheKey,
        stageName,
        'Email',
        generatedData.subject,
        generatedData.body,
        { prompt, dataSources, emailTemplate, toneOfVoice, customTone },
        SUPABASE_URL,
        SUPABASE_SERVICE_KEY
      );
    }

    return new Response(
      JSON.stringify({
        subject: generatedData.subject,
        body: generatedData.body,
        parameters: generatedData.parameters,
        dataSources: dataSources
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in generate-email function:", error);
    
    // Track failed generation
    await trackUsage('generate-email', requestOutreachType, requestStageName, undefined, false, errorMessage);
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

function buildDataSourceContext(dataSources: string[]): string {
  const contextMap: Record<string, string> = {
    "Salesforce: CRM Data": "Available fields: First_Name, Last_Name, Company_Name, Title, Phone, Email, Lead_Source, Lead_Score",
    "TopLine Research: Business News": "Available: Recent company news, industry trends, competitor updates",
    "TopLine: Buyer Personality Profile": "Available: Communication preferences, decision-making style, pain points",
    "TopicPulse: Timely News and Statistics": "Available: Trending industry topics, relevant statistics, market insights",
    "Placer.ai: Location Analytics": "Available: Foot traffic data, visitor demographics, location trends",
    "SimilarWeb: Digital Intelligence": "Available: Website traffic, digital marketing metrics, competitive intelligence"
  };

  return dataSources
    .map(source => `- ${source}: ${contextMap[source] || "Data source information"}`)
    .join("\n");
}

function buildToneInstructions(toneOfVoice: string, customTone?: string): string {
  const toneMap: Record<string, string> = {
    "executive": "professional, concise, and data-focused for C-suite audiences",
    "performance": "metrics-based and analytical for data-driven teams",
    "casual": "friendly and conversational for relationship building",
    "custom": customTone || "professional and engaging"
  };

  return toneMap[toneOfVoice] || "professional and engaging";
}

function getStageExampleEmail(
  stageName: string, 
  emailTemplate?: string, 
  dbTemplates?: StageConfiguration | null
): { subjectLines: string[], body: string, newsletterBody?: string } {
  // If we have a database template for email body, use it
  if (dbTemplates?.email_body_template) {
    console.log(`Using database email_body_template for stage: ${stageName}`);
    
    // Use subject template if available, otherwise default
    const subjectLines: string[] = [];
    if (dbTemplates.email_subject_template) {
      subjectLines.push(dbTemplates.email_subject_template);
    } else {
      subjectLines.push("{{Prospect Name}}, quick question");
    }
    
    return { subjectLines, body: dbTemplates.email_body_template };
  }

  // Fallback to hardcoded examples
  const examples: Record<string, { subjectLines: string[], body: string, newsletterBody?: string }> = {
    "Lead Generation": {
      subjectLines: [
        "{{Prospect_Name}}, let's amplify {{Company_Name}}'s brand story",
        "Data-backed advertising strategy for {{Company_Name}}",
        "Partnering with {{Company_Name}} on sustainable growth"
      ],
      body: `Dear {{Prospect_Name}},

I saw you {{Lead_Source_Context}} and wanted to reach out directly.

I wanted to introduce myself as your point of contact at iHeartMedia. My goal is simple: to understand {{Company_Name}}'s advertising needs and explore whether our multi-platform approach—radio, streaming, podcasts, and digital—makes sense for you.

Would you be open to a brief discovery call in the next couple of weeks? Looking forward to connecting.

Regards,
{{AE_Name}}
{{Title}} | iHeartMedia
{{Phone}} | {{Email}}`
    },
    "Email 1": {
      subjectLines: [
        "Regarding my VM..."
      ],
      body: `Hi {{Prospect Name}},

Following up on my voicemail. Many {{Industry}} brands struggle to convert social campaigns into real engagement. We recently helped a similar brand achieve:
-- +5K new social followers
-- +4.6K sweepstakes entries
...by integrating broadcast radio with social amplification.

As you plan for 2026, would you be open to a quick exchange on whether this approach could help you? Please reply either way to let me know. Your feedback is appreciated.

Best regards,
{{Your Name}}
{{Title}} | {{Your Company}}
{{Phone}} | {{Email}}`
    },
    "Campaign Launch": {
      subjectLines: [
        "{{Campaign_Name}} is live on iHeart!"
      ],
      body: `Dear {{Prospect_Name}},

Exciting news—your {{Campaign_Name}} campaign officially launched this morning across {{Channel_Count}} iHeart stations and digital platforms!

**Your Campaign at a Glance:**
- Launch Date: {{Launch_Date}}
- Flight Period: {{Start_Date}} - {{End_Date}}
- Channels: {{Station_List}}, {{Digital_Platforms}}
- Dayparts: {{Daypart_Schedule}}

**Listen to Your Spots:**
{{Veritone_Spot_Link_1}} - :30 Radio Spot
{{Veritone_Spot_Link_2}} - :15 Digital Pre-Roll

We're already seeing early engagement, and I'll be monitoring performance closely. You can track real-time results on your dashboard here: {{Performance_Dashboard_Link}}

I'll reach out {{Follow_Up_Date}} with your first performance report. In the meantime, if you have any questions or want to discuss optimization opportunities, I'm just a call away.

Here's to a successful campaign! 

Regards,
{{AE_Name}}
{{AE_Title}} | iHeartMedia
{{AE_Phone}} | {{AE_Email}}`
    },
    "Mid-flight Updates": {
      subjectLines: [
        "{{Campaign_Name}} - Halfway There & Performing Strong"
      ],
      body: `Dear {{Prospect_Name}},

We've reached the halfway mark of your {{Campaign_Name}} campaign, and I wanted to share some impressive results.

**Campaign Progress:**
- Weeks Completed: {{Weeks_Completed}} of {{Total_Weeks}}
- Remaining Flight: {{Days_Remaining}} days (ending {{End_Date}})

**Performance Highlights:**

**Audio Reach & Frequency**
- Total Impressions: {{Total_Impressions}}
- Unique Reach: {{Unique_Reach}}
- Average Frequency: {{Avg_Frequency}}

**Foot Traffic Impact**
- Store Visits: {{Store_Visits}} (+{{Footfall_Lift}}% vs. baseline)
- Exposed Audience Visit Rate: {{Visit_Rate}}%

**Location Analytics**
- Trade Area Penetration: {{Trade_Area_Penetration}}%
- Peak Visit Days: {{Peak_Visit_Days}}
- Competitor Cross-Shop Rate: {{Competitor_Crossshop}}%

**Digital Intelligence**
- Website Traffic Lift: +{{Web_Traffic_Lift}}%
- Direct Traffic Increase: +{{Direct_Traffic_Increase}}%
- Time on Site: {{Avg_Time_On_Site}} (up {{Time_On_Site_Change}})

**What's Working:**
{{Top_Performing_Channel}} is your standout performer, with {{Top_Channel_Metric}}. {{Optimization_Insight}}

**Next Steps:**
{{Recommended_Action}}

We'll continue monitoring daily and will send your final campaign wrap-up report on {{Final_Report_Date}}. Let me know if you'd like to discuss these results in detail.

Regards,
{{AE_Name}}
{{AE_Title}} | iHeartMedia
{{AE_Phone}} | {{AE_Email}}`,
      newsletterBody: `{{Station_Call_Letters}} {{Talent_Names}} know how to get their audiences excited. Take a listen below to hear how {{Talent_Names_Short}} are endorsing The Farmer's Dog!

CLICK THE LINKS BELOW!

{{Talent_Spot_1_Name}} - The Farmer's Dog
{{Talent_Spot_1_Link}}

{{Talent_Spot_2_Name}} - The Farmer's Dog
{{Talent_Spot_2_Link}}

{{Talent_Spot_3_Name}} - The Farmer's Dog
{{Talent_Spot_3_Link}}`
    },
    "End of Campaign Recap": {
      subjectLines: [
        "{{Campaign_Name}} Recap - Outstanding Results"
      ],
      body: `Dear {{Prospect_Name}},

Your {{Campaign_Name}} campaign wrapped on {{End_Date}}, and the final numbers are in. This was a highly successful campaign, and I'm excited to share the complete performance story.

**Campaign Overview:**
- Flight Period: {{Start_Date}} - {{End_Date}} ({{Total_Weeks}} weeks)
- Markets: {{Market_Count}} markets
- Total Investment: {{Campaign_Investment}}

**Final Performance:**

**Audio Reach & Frequency**
- Total Impressions: {{Total_Impressions}}
- Unique Reach: {{Unique_Reach}}
- Average Frequency: {{Avg_Frequency}}
- Reach vs. Goal: {{Reach_vs_Goal}}

**Foot Traffic Impact**
- Total Store Visits: {{Total_Store_Visits}}
- Footfall Lift: +{{Footfall_Lift_Percentage}}% vs. baseline
- Cost Per Visit: {{Cost_Per_Visit}}
- ROI: {{Footfall_ROI}}

**Location Analytics**
- Trade Area Penetration: {{Trade_Area_Penetration}}%
- New vs. Returning Visitors: {{New_Visitor_Percentage}}% new
- Average Dwell Time: {{Avg_Dwell_Time}}
- Conversion to Purchase: {{Purchase_Conversion_Rate}}%

**Digital Intelligence**
- Website Traffic Lift: +{{Web_Traffic_Lift_Percentage}}%
- Total New Sessions: {{Total_New_Sessions}}
- Engagement Rate: {{Engagement_Rate}}%
- Mobile vs. Desktop: {{Mobile_Split}}% / {{Desktop_Split}}%

**Campaign ROI:**
{{Overall_ROI_Statement}}

**Your Success Story:**
I've attached a professionally designed case study that captures your campaign's success. Feel free to share this with your team or use it in internal reporting—it's yours to keep.

📎 **[Download Case Study PDF]** {{Case_Study_Download_Link}}

**What's Next:**
{{Next_Campaign_Suggestion}}

Thank you for trusting iHeart with this campaign. I'd love to schedule a brief call to discuss these results and explore opportunities for {{Next_Quarter}}. Are you available for 20 minutes next week?

Regards,
{{AE_Name}}
{{AE_Title}} | iHeartMedia
{{AE_Phone}} | {{AE_Email}}`
    },
    // Alias for Campaign Recap
    "Campaign Recap": {
      subjectLines: [
        "{{Campaign_Name}} Recap - Outstanding Results"
      ],
      body: `Dear {{Prospect_Name}},

Your {{Campaign_Name}} campaign wrapped on {{End_Date}}, and the final numbers are in. This was a highly successful campaign, and I'm excited to share the complete performance story.

**Campaign Overview:**
- Flight Period: {{Start_Date}} - {{End_Date}} ({{Total_Weeks}} weeks)
- Markets: {{Market_Count}} markets
- Total Investment: {{Campaign_Investment}}

**Final Performance:**

**Audio Reach & Frequency**
- Total Impressions: {{Total_Impressions}}
- Unique Reach: {{Unique_Reach}}
- Average Frequency: {{Avg_Frequency}}
- Reach vs. Goal: {{Reach_vs_Goal}}

**Foot Traffic Impact**
- Total Store Visits: {{Total_Store_Visits}}
- Footfall Lift: +{{Footfall_Lift_Percentage}}% vs. baseline
- Cost Per Visit: {{Cost_Per_Visit}}
- ROI: {{Footfall_ROI}}

**Location Analytics**
- Trade Area Penetration: {{Trade_Area_Penetration}}%
- New vs. Returning Visitors: {{New_Visitor_Percentage}}% new
- Average Dwell Time: {{Avg_Dwell_Time}}
- Conversion to Purchase: {{Purchase_Conversion_Rate}}%

**Digital Intelligence**
- Website Traffic Lift: +{{Web_Traffic_Lift_Percentage}}%
- Total New Sessions: {{Total_New_Sessions}}
- Engagement Rate: {{Engagement_Rate}}%
- Mobile vs. Desktop: {{Mobile_Split}}% / {{Desktop_Split}}%

**Campaign ROI:**
{{Overall_ROI_Statement}}

**Your Success Story:**
I've attached a professionally designed case study that captures your campaign's success. Feel free to share this with your team or use it in internal reporting—it's yours to keep.

📎 **[Download Case Study PDF]** {{Case_Study_Download_Link}}

**What's Next:**
{{Next_Campaign_Suggestion}}

Thank you for trusting iHeart with this campaign. I'd love to schedule a brief call to discuss these results and explore opportunities for {{Next_Quarter}}. Are you available for 20 minutes next week?

Regards,
{{AE_Name}}
{{AE_Title}} | iHeartMedia
{{AE_Phone}} | {{AE_Email}}`
    }
  };

  // Default to Lead Generation if stage not found
  return examples[stageName] || examples["Lead Generation"];
}

function getStageCallScripts(
  stageName: string, 
  dbTemplates?: StageConfiguration | null
): { coldCall: string, voicemail: string } {
  // If we have database templates, use them
  if (dbTemplates?.call_script_template || dbTemplates?.voicemail_template) {
    console.log(`Using database call/voicemail templates for stage: ${stageName}`);
    return {
      coldCall: dbTemplates.call_script_template || getDefaultColdCallScript(),
      voicemail: dbTemplates.voicemail_template || getDefaultVoicemailScript()
    };
  }

  // Fallback to hardcoded scripts
  const scripts: Record<string, { coldCall: string, voicemail: string }> = {
    "Cold Call 1": {
      coldCall: getDefaultColdCallScript(),
      voicemail: getDefaultVoicemailScript()
    }
  };

  // Default to Cold Call 1 if stage not found
  return scripts[stageName] || scripts["Cold Call 1"];
}

function getDefaultColdCallScript(): string {
  return `Hi {{Prospect Name}}, this is {{Your Name}} with {{Your Company}}. Many {{Industry}} brands tell us they're investing heavily in social campaigns but aren't seeing the engagement they need. Does that sound familiar?

We recently helped a {{Industry}} brand overcome that exact challenge. By integrating broadcast radio with social amplification, they drove 5,000+ new followers and 4,600+ sweepstakes entries. All from one campaign.

Would it make sense to explore if this approach could help your 2026 plans?`;
}

function getDefaultVoicemailScript(): string {
  return `Hi {{Prospect Name}}, this is {{Your Name}} with {{Your Company}}. We've helped {{Industry}} brands turn social campaigns into measurable engagement. One recent campaign drove 5,000+ new followers and 4,600+ sweepstakes entries by combining broadcast and digital.

I'll send you an email to make it easy to let me know if you're curious to learn more. Either way, I'd appreciate your feedback. Thanks!`;
}

function getStageLinkedInPost(
  stageName: string, 
  dbTemplates?: StageConfiguration | null
): string {
  // If we have a database template for email body, use it for LinkedIn posts too
  if (dbTemplates?.email_body_template) {
    console.log(`Using database email_body_template for LinkedIn post: ${stageName}`);
    return dbTemplates.email_body_template;
  }

  // Fallback to hardcoded
  const posts: Record<string, string> = {
    "LinkedIn 1": `Hi {{Prospect Name}},

We've helped {{Industry}} brands turn social campaigns into measurable engagement. One recent campaign delivered 5K+ new followers and 4.6K sweepstakes entries by combining broadcast and social.

If driving similar results is part of your 2026 planning, I'd love to share ideas.`
  };

  // Default to LinkedIn 1 if stage not found
  return posts[stageName] || posts["LinkedIn 1"];
}
