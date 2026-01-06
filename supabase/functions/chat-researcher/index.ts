import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.84.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  accountName: string;
  website: string;
  industry: string;
  subIndustry?: string;
  existingResearch?: string;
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
    console.error('[chat-researcher] Auth error:', authError?.message);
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

  console.log('[chat-researcher] Cache hit for query hash:', queryHash.substring(0, 16) + '...');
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
    console.error('[chat-researcher] Failed to cache result:', error);
  } else {
    console.log('[chat-researcher] Cached result for query hash:', queryHash.substring(0, 16) + '...');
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

  console.log('[chat-researcher] Cache miss, calling Perplexity API...');
  
  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'sonar',
      messages: [
        { 
          role: 'system', 
          content: 'You are a research assistant. Provide concise, factual information to answer the question. Focus on recent and relevant data.' 
        },
        { role: 'user', content: query }
      ],
      search_recency_filter: 'month',
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[chat-researcher] Perplexity API error:', response.status, errorText);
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
    
    console.log(`[chat-researcher] Authenticated user: ${user.id}`);

    const { messages, accountName, website, industry, subIndustry, existingResearch } = await req.json() as ChatRequest;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log(`[chat-researcher] Chat request for: ${accountName} (Perplexity: ${PERPLEXITY_API_KEY ? 'enabled' : 'disabled'})`);

    // Get the latest user message for potential Perplexity search
    const latestUserMessage = messages[messages.length - 1]?.content || '';
    
    let perplexityContext = '';
    let citations: string[] = [];

    // Use Perplexity for questions that might need real-time data
    if (PERPLEXITY_API_KEY && latestUserMessage) {
      // Check if the question could benefit from real-time search
      const needsSearch = /\b(latest|recent|news|current|update|2024|2025|now|today|announce|launch|report)\b/i.test(latestUserMessage) ||
                         /\b(who|what|when|where|how much|revenue|funding|employees|ceo|contact)\b/i.test(latestUserMessage);

      if (needsSearch) {
        try {
          console.log('[chat-researcher] Using Perplexity for real-time search...');
          const searchQuery = `${accountName} ${website}: ${latestUserMessage}`;
          const searchResult = await searchWithPerplexity(searchQuery, PERPLEXITY_API_KEY, supabase);
          
          perplexityContext = `\n\n[Real-time search results]:\n${searchResult.content}`;
          citations = searchResult.citations;
          
          console.log(`[chat-researcher] Perplexity search completed (from cache: ${searchResult.fromCache}, citations: ${citations.length})`);
        } catch (error) {
          console.error('[chat-researcher] Perplexity search failed, continuing without:', error);
        }
      }
    }

    const systemPrompt = `You are an AI research assistant helping a sales representative prepare for outreach to ${accountName}. 

Company Details:
- Name: ${accountName}
- Website: ${website}
- Industry: ${industry}
${subIndustry ? `- Sub-Industry: ${subIndustry}` : ''}

${existingResearch ? `Previous Research:\n${existingResearch}\n\n` : ''}
${perplexityContext}

Your role is to:
1. Answer questions about the company using the research data and real-time information when available
2. Provide sales insights and talking points
3. Help craft personalized messaging
4. Suggest relevant conversation starters
5. Identify potential pain points and opportunities

Be concise, helpful, and sales-focused. When citing real-time information, be clear about what's from current data.
${citations.length > 0 ? `\nSources available: ${citations.slice(0, 3).join(', ')}` : ''}`;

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
          ...messages
        ],
        stream: true,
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
      console.error("[chat-researcher] AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    // Return streaming response
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });

  } catch (error) {
    console.error("[chat-researcher] Error:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "Unknown error" 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
