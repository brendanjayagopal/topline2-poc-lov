import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.84.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ResearchRequest {
  accountName: string;
  website: string;
  industry: string;
  subIndustry?: string;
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
      console.log(`[research-account] Fetched ${data.length} knowledge documents`);
      return data
        .filter((doc: any) => doc.extracted_content)
        .map((doc: any) => ({
          fileName: doc.file_name,
          content: doc.extracted_content
        }));
    }
    console.log('[research-account] Failed to fetch knowledge documents:', response.status);
    return [];
  } catch (error) {
    console.error('[research-account] Error fetching knowledge documents:', error);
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
  
  return `\n\n## COMPANY KNOWLEDGE BASE CONTEXT\nUse this proprietary company information when relevant:\n\n${sections.join('\n\n')}`;
}

// Helper function to verify authentication
async function verifyAuth(req: Request): Promise<{ user: any; supabase: any; error: Response | null }> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return {
      user: null,
      supabase: null,
      error: new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    };
  }

  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: authHeader } } }
  );

  const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
  if (authError || !user) {
    console.error('[research-account] Auth error:', authError?.message);
    return {
      user: null,
      supabase: null,
      error: new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    };
  }

  return { user, supabase: supabaseClient, error: null };
}

// Simple hash function for cache keys
async function hashQuery(query: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(query.toLowerCase().trim());
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Check cache for existing results
async function getCachedResult(
  supabase: any,
  queryHash: string
): Promise<{ content: string; citations: string[] } | null> {
  const { data, error } = await supabase
    .from('perplexity_cache')
    .select('response_content, citations')
    .eq('query_hash', queryHash)
    .gt('expires_at', new Date().toISOString())
    .single();

  if (error || !data) {
    return null;
  }

  console.log('[research-account] Cache hit for query hash:', queryHash.substring(0, 16) + '...');
  return {
    content: data.response_content,
    citations: data.citations || [],
  };
}

// Store result in cache
async function cacheResult(
  supabase: any,
  queryHash: string,
  queryText: string,
  content: string,
  citations: string[]
): Promise<void> {
  const { error } = await supabase
    .from('perplexity_cache')
    .upsert({
      query_hash: queryHash,
      query_text: queryText,
      response_content: content,
      citations: citations,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
    }, {
      onConflict: 'query_hash',
    });

  if (error) {
    console.error('[research-account] Failed to cache result:', error);
  } else {
    console.log('[research-account] Cached result for query hash:', queryHash.substring(0, 16) + '...');
  }
}

// Helper function to call Perplexity API with caching
async function searchWithPerplexity(
  query: string, 
  apiKey: string,
  supabase: any
): Promise<{ content: string; citations: string[]; fromCache: boolean }> {
  // Generate hash for cache lookup
  const queryHash = await hashQuery(query);
  
  // Check cache first
  const cached = await getCachedResult(supabase, queryHash);
  if (cached) {
    return { ...cached, fromCache: true };
  }

  console.log('[research-account] Cache miss, calling Perplexity API for:', query.substring(0, 100) + '...');
  
  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'sonar-pro',
      messages: [
        { 
          role: 'system', 
          content: 'You are a B2B sales research assistant. Provide detailed, factual information about companies to help sales representatives prepare for outreach. Include specific details about the company, leadership, recent news, and market position.' 
        },
        { role: 'user', content: query }
      ],
      search_recency_filter: 'month',
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[research-account] Perplexity API error:', response.status, errorText);
    throw new Error(`Perplexity API error: ${response.status}`);
  }

  const data = await response.json();
  const result = {
    content: data.choices[0].message.content,
    citations: data.citations || [],
  };

  // Cache the result
  await cacheResult(supabase, queryHash, query, result.content, result.citations);

  return { ...result, fromCache: false };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const { user, supabase, error: authError } = await verifyAuth(req);
    if (authError) return authError;
    
    console.log(`[research-account] Authenticated user: ${user.id}`);

    const { accountName, website, industry, subIndustry, knowledgeDocumentIds } = await req.json() as ResearchRequest;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Fetch knowledge base documents if provided
    let knowledgeContext = '';
    if (knowledgeDocumentIds && knowledgeDocumentIds.length > 0 && SUPABASE_URL && SUPABASE_SERVICE_KEY) {
      const knowledgeDocs = await fetchKnowledgeDocuments(knowledgeDocumentIds, SUPABASE_URL, SUPABASE_SERVICE_KEY);
      knowledgeContext = buildKnowledgeContext(knowledgeDocs);
      console.log(`[research-account] Built knowledge context with ${knowledgeDocs.length} documents, ${knowledgeContext.length} chars`);
    }

    console.log(`[research-account] Starting research for: ${accountName} (Perplexity: ${PERPLEXITY_API_KEY ? 'enabled' : 'disabled'}, Knowledge docs: ${knowledgeDocumentIds?.length || 0})`);

    let researchMarkdown: string;
    let citations: string[] = [];

    if (PERPLEXITY_API_KEY) {
      // Use Perplexity for real-time web search
      console.log('[research-account] Running Perplexity-enhanced research...');

      // Parallel search queries for comprehensive research
      const [companyOverviewResult, newsResult, competitorsResult] = await Promise.all([
        searchWithPerplexity(
          `Research ${accountName} (${website}). Provide:
          1. Company overview and mission
          2. Key products/services
          3. Leadership team and key decision makers with names and titles
          4. Company size, headquarters, and locations
          5. Business model and target customers`,
          PERPLEXITY_API_KEY,
          supabase
        ),
        searchWithPerplexity(
          `Recent news and developments about ${accountName} (${website}) in the ${industry} industry.
          Include:
          1. Recent press releases or announcements
          2. Funding news or financial updates
          3. Product launches or partnerships
          4. Any challenges or changes`,
          PERPLEXITY_API_KEY,
          supabase
        ),
        searchWithPerplexity(
          `${accountName} market position and competitive landscape in ${industry}.
          Include:
          1. Main competitors
          2. Market share or positioning
          3. Unique value proposition
          4. Industry trends affecting them`,
          PERPLEXITY_API_KEY,
          supabase
        ),
      ]);

      // Log cache performance
      const cacheHits = [companyOverviewResult, newsResult, competitorsResult].filter(r => r.fromCache).length;
      console.log(`[research-account] Cache performance: ${cacheHits}/3 queries served from cache`);

      // Combine all citations
      citations = [
        ...new Set([
          ...companyOverviewResult.citations,
          ...newsResult.citations,
          ...competitorsResult.citations,
        ])
      ];

      const combinedResearch = `
## Company Overview:
${companyOverviewResult.content}

## Recent News & Developments:
${newsResult.content}

## Market Position & Competition:
${competitorsResult.content}
`;

      // Use Lovable AI to format the research into a structured report
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { 
              role: "system", 
              content: `You are a B2B sales research analyst. Format raw research data into a professional, actionable sales brief.

Format the response in clean markdown with these sections:
1. **Executive Summary** - Quick company snapshot
2. **Company Overview** - Mission, products, business model
3. **Leadership & Decision Makers** - Key contacts with titles
4. **Market Position** - Competitors, unique value proposition
5. **Recent Developments** - News, events, changes
6. **Pain Points & Opportunities** - Challenges we can address
7. **Talking Points** - Specific conversation starters

Be concise and sales-focused. Use bullet points for easy scanning.
IMPORTANT: Use ONLY the data provided - do not make up information.${knowledgeContext}`
            },
            { 
              role: "user", 
              content: `Format this research into a professional sales brief for ${accountName}:

Company: ${accountName}
Website: ${website}
Industry: ${industry}
${subIndustry ? `Sub-Industry: ${subIndustry}` : ''}

Research Data:
${combinedResearch}`
            }
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`AI formatting error: ${response.status}`);
      }

      const data = await response.json();
      researchMarkdown = data.choices?.[0]?.message?.content || "No research generated";

      // Add sources section
      if (citations.length > 0) {
        researchMarkdown += `\n\n---\n\n## Sources\n`;
        citations.slice(0, 10).forEach((citation, index) => {
          researchMarkdown += `${index + 1}. ${citation}\n`;
        });
      }

    } else {
      // Fallback to LLM-only research (no real-time data)
      console.log('[research-account] Running LLM-only research (no Perplexity key)...');

      const systemPrompt = `You are a B2B sales research analyst. Your job is to provide comprehensive, actionable research about companies to help sales representatives prepare for outreach.

Focus on:
1. Company Overview - What they do, their mission, recent news
2. Market Position - Competitors, market share, unique value proposition
3. Key Decision Makers - Leadership team, relevant contacts
4. Pain Points & Opportunities - Challenges they might face, how our solutions could help
5. Talking Points - Specific angles for sales conversations
6. Recent News & Events - Press releases, funding, product launches

Be specific, factual, and sales-focused. Format in clean markdown.
Note: This research is based on general knowledge and may not include the latest real-time information.${knowledgeContext}`;

      const userPrompt = `Research the following company for a B2B sales outreach:

Company Name: ${accountName}
Website: ${website}
Industry: ${industry}
${subIndustry ? `Sub-Industry: ${subIndustry}` : ''}

Provide a comprehensive research report that will help a sales representative prepare for outreach.`;

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "Payment required, please add funds to your Lovable AI workspace." }), {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const errorText = await response.text();
        console.error("[research-account] AI gateway error:", response.status, errorText);
        throw new Error(`AI gateway error: ${response.status}`);
      }

      const data = await response.json();
      researchMarkdown = data.choices?.[0]?.message?.content || "No research generated";
    }

    console.log(`[research-account] Research completed for: ${accountName} (citations: ${citations.length})`);

    return new Response(JSON.stringify({ 
      research: researchMarkdown,
      accountName,
      citations,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("[research-account] Error:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "Unknown error" 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
