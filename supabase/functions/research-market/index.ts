import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.84.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Custom config interface for user-defined prompts
interface CustomConfig {
  selectedModel?: string;
  reportSystemPrompt?: string;
  reportUserPromptTemplate?: string;
  tamSystemPrompt?: string;
  tamUserPromptTemplate?: string;
  prospectsSystemPrompt?: string;
  prospectsUserPromptTemplate?: string;
  perplexityMarketDataQuery?: string;
  perplexityCompaniesQuery?: string;
  perplexityTrendsQuery?: string;
}

interface ResearchRequest {
  prompt: string;
  mode?: 'perplexity' | 'llm-only';
  deepResearch?: boolean;
  customConfig?: CustomConfig | null;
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
      console.log(`[research-market] Fetched ${data.length} knowledge documents`);
      return data
        .filter((doc: any) => doc.extracted_content)
        .map((doc: any) => ({
          fileName: doc.file_name,
          content: doc.extracted_content
        }));
    }
    console.log('[research-market] Failed to fetch knowledge documents:', response.status);
    return [];
  } catch (error) {
    console.error('[research-market] Error fetching knowledge documents:', error);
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

const DEFAULT_MODEL = 'google/gemini-2.5-flash';

// Helper to get the model from config or default
function getModel(customConfig: CustomConfig | null): string {
  return customConfig?.selectedModel || DEFAULT_MODEL;
}

// Default prompts (used when no custom config is provided)
const defaultPrompts = {
  reportSystemPrompt: `You are a market research analyst specializing in creating comprehensive market sizing reports. Generate detailed, data-driven market research reports that include:
- A bold headline with key opportunity metrics
- Multiple sections with clear headers
- Data tables showing breakdowns (sectors, geographic distribution, etc.)
- Named company profiles with specific details
- Strategic recommendations
Format the response in clean markdown. Use tables where appropriate. Be specific with numbers and data points.
IMPORTANT: This is a final report. Do NOT include any follow-up questions or "(End of report)" text at the end.`,

  reportUserPromptTemplate: `Create a comprehensive market research report for: {prompt}

Include sections IN THIS EXACT ORDER:
1. FIRST: Detailed breakdown by sector/NAICS codes showing the number of establishments. This table MUST be sorted by "Estimated # establishments" in DESCENDING order (highest to lowest). Title this section "Detailed Market Breakdown" with a ## header.
2. Market size and opportunity summary (narrative summary only, no tables)
3. Key industry metrics and spending patterns
4. 3-5 major companies in this market with specific details (names, locations, size, key contacts)
5. Strategic recommendations

Format with markdown headers (##), tables for company details and the detailed breakdown, and bullet points. 
CRITICAL: The detailed breakdown table MUST be sorted by establishments in descending order.
This is a final deliverable report - do NOT include follow-up questions or "(End of report)" text.`,

  tamSystemPrompt: `You are a market research analyst. Generate Total Addressable Market (TAM) breakdown data in JSON format. Return ONLY a valid JSON array with no markdown formatting, no code blocks, just the raw JSON array.`,

  tamUserPromptTemplate: `Based on this market research prompt: "{prompt}", generate a Total Addressable Market breakdown by sector/segment.

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure, sorted by establishments in descending order:
[
  {
    "sector": "Sector Name",
    "establishments": 1500,
    "percentage": 35
  }
]

Generate 5-8 realistic sectors with their estimated number of establishments and percentage of total market. Make sure percentages add up to 100.`,

  prospectsSystemPrompt: `You are a lead generation specialist. Based on market research context, generate realistic prospect data in JSON format. Return ONLY a valid JSON array with no markdown formatting, no code blocks, just the raw JSON array. Each prospect must include a lead_score between 300-850 (FICO-style scale) and 2-3 contacts with their name, title, email, and phone number.`,

  prospectsUserPromptTemplate: `Based on this market research: "{prompt}", generate 25 realistic prospect entries. 

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure:
[
  {
    "company_name": "Company Name",
    "industry": "Industry Sector",
    "location": "City, State",
    "size": "51-200 employees",
    "lead_score": 725,
    "contacts": [
      {
        "name": "First Last",
        "title": "Chief Marketing Officer",
        "email": "first.last@company.com",
        "phone": "(555) 123-4567"
      },
      {
        "name": "Second Person",
        "title": "VP of Marketing",
        "email": "second.person@company.com",
        "phone": "(555) 234-5678"
      }
    ]
  }
]

IMPORTANT: For the "size" field, use ONLY these non-overlapping ranges:
- "1-10 employees"
- "11-50 employees"
- "51-200 employees"
- "201-500 employees"
- "501-1000 employees"
- "1000+ employees"

The lead_score should be between 300-850 (like a FICO credit score). Higher scores indicate prospects more likely to respond to outreach. Vary the scores realistically across the prospects.

Each prospect must have 2-3 contacts. Include varied roles like CMO, VP Marketing, Director of Advertising, Marketing Manager, etc. Make names, emails, and phone numbers realistic and consistent with the company.`,

  perplexityMarketDataQuery: `{prompt}

Provide specific data on:
1. Total number of businesses/establishments in this market
2. Breakdown by industry sector with estimated counts
3. Total advertising and marketing spend in this market
4. Key market statistics and trends`,

  perplexityCompaniesQuery: `{prompt}

List 20-30 specific real companies that operate in this market. For each company provide:
- Company name
- Exact location (city, state)
- Company size (number of employees)
- Industry/sector
- Key decision makers (names and titles if available)

Focus on real, currently operating businesses.`,

  perplexityTrendsQuery: `{prompt}

What are the current trends, challenges, and opportunities in this market? 
Include recent news and developments.`,
};

// Helper to get prompt with fallback to default
function getPrompt(customConfig: CustomConfig | null, key: keyof typeof defaultPrompts): string {
  if (customConfig && customConfig[key as keyof CustomConfig]) {
    return customConfig[key as keyof CustomConfig] as string;
  }
  return defaultPrompts[key];
}

// Helper to expand prompt template with actual prompt value
function expandTemplate(template: string, prompt: string): string {
  return template.replace(/\{prompt\}/g, prompt);
}

// Helper function to verify authentication
async function verifyAuth(req: Request): Promise<{ user: any; error: Response | null }> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return {
      user: null,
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
    console.error('[research-market] Auth error:', authError?.message);
    return {
      user: null,
      error: new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    };
  }

  return { user, error: null };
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

  console.log('[research-market] Cache hit for query hash:', queryHash.substring(0, 16) + '...');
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
    console.error('[research-market] Failed to cache result:', error);
  } else {
    console.log('[research-market] Cached result for query hash:', queryHash.substring(0, 16) + '...');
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

  console.log('[research-market] Cache miss, calling Perplexity API for:', query.substring(0, 100) + '...');
  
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
          content: 'You are a market research assistant. Provide detailed, factual information about companies, markets, and industries. Include specific company names, locations, sizes, and key personnel when available.' 
        },
        { role: 'user', content: query }
      ],
      search_recency_filter: 'month',
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[research-market] Perplexity API error:', response.status, errorText);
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

// LLM-only research (no Perplexity)
async function runLLMOnlyResearch(
  prompt: string, 
  lovableApiKey: string, 
  customConfig: CustomConfig | null = null,
  knowledgeContext: string = ''
) {
  const model = getModel(customConfig);
  console.log(`[research-market] Running LLM-only research with model: ${model}...`);

  // Get prompts from custom config or defaults, append knowledge context to system prompts
  const reportSystemPrompt = getPrompt(customConfig, 'reportSystemPrompt') + knowledgeContext;
  const reportUserPrompt = expandTemplate(getPrompt(customConfig, 'reportUserPromptTemplate'), prompt);
  const tamSystemPrompt = getPrompt(customConfig, 'tamSystemPrompt');
  const tamUserPrompt = expandTemplate(getPrompt(customConfig, 'tamUserPromptTemplate'), prompt);
  const prospectsSystemPrompt = getPrompt(customConfig, 'prospectsSystemPrompt') + knowledgeContext;
  const prospectsUserPrompt = expandTemplate(getPrompt(customConfig, 'prospectsUserPromptTemplate'), prompt);

  const [aiResponse, tamResponse, prospectsResponse] = await Promise.all([
    // Generate market research report
    fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: reportSystemPrompt },
          { role: 'user', content: reportUserPrompt }
        ],
      }),
    }),
    // Generate TAM breakdown
    fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: tamSystemPrompt },
          { role: 'user', content: tamUserPrompt }
        ],
      }),
    }),
    // Generate prospect list
    fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: prospectsSystemPrompt },
          { role: 'user', content: prospectsUserPrompt }
        ],
      }),
    })
  ]);

  return { aiResponse, tamResponse, prospectsResponse, citations: [] };
}

// Perplexity-enhanced research
async function runPerplexityResearch(
  prompt: string, 
  lovableApiKey: string, 
  perplexityApiKey: string,
  supabase: any,
  deepResearch: boolean = false,
  customConfig: CustomConfig | null = null,
  knowledgeContext: string = ''
) {
  const model = getModel(customConfig);
  console.log(`[research-market] Running Perplexity-enhanced research (deep: ${deepResearch}, model: ${model})...`);

  // Get custom Perplexity queries or use defaults
  const marketDataQuery = expandTemplate(getPrompt(customConfig, 'perplexityMarketDataQuery'), prompt);
  const companiesQuery = expandTemplate(getPrompt(customConfig, 'perplexityCompaniesQuery'), prompt);
  const trendsQuery = expandTemplate(getPrompt(customConfig, 'perplexityTrendsQuery'), prompt);

  // Base queries for standard research
  const baseQueries = [
    searchWithPerplexity(marketDataQuery, perplexityApiKey, supabase),
    searchWithPerplexity(companiesQuery, perplexityApiKey, supabase),
    searchWithPerplexity(trendsQuery, perplexityApiKey, supabase),
  ];

  // Additional queries for deep research
  const deepQueries = deepResearch ? [
    searchWithPerplexity(
      `${prompt}
      
      Provide detailed competitive landscape analysis:
      1. Major players and their market share
      2. Recent mergers, acquisitions, or exits
      3. Competitive advantages and differentiators
      4. Pricing strategies in this market`,
      perplexityApiKey,
      supabase
    ),
    searchWithPerplexity(
      `${prompt}
      
      What are the regulatory factors, compliance requirements, and legal considerations 
      affecting businesses in this market? Include recent policy changes.`,
      perplexityApiKey,
      supabase
    ),
    searchWithPerplexity(
      `${prompt}
      
      Analyze the technology and innovation landscape:
      1. Key technologies being adopted
      2. Digital transformation trends
      3. Emerging tools and platforms
      4. Technology investment priorities`,
      perplexityApiKey,
      supabase
    ),
    searchWithPerplexity(
      `${prompt}
      
      Provide economic and demographic insights:
      1. Consumer spending patterns
      2. Demographic shifts affecting demand
      3. Economic factors and growth projections
      4. Seasonal trends and cyclical patterns`,
      perplexityApiKey,
      supabase
    ),
  ] : [];

  // Run all queries in parallel
  const allQueryResults = await Promise.all([...baseQueries, ...deepQueries]);
  
  const [marketDataResult, companiesResult, industryTrendsResult, ...deepResults] = allQueryResults;

  // Log cache performance
  const cacheHits = allQueryResults.filter(r => r.fromCache).length;
  const totalQueries = allQueryResults.length;
  console.log(`[research-market] Cache performance: ${cacheHits}/${totalQueries} queries served from cache`);

  // Combine all citations
  const allCitations = [
    ...new Set(allQueryResults.flatMap(r => r.citations))
  ];

  // Build combined research data
  let combinedPerplexityData = `
## Market Data and Statistics:
${marketDataResult.content}

## Companies in this Market:
${companiesResult.content}

## Industry Trends and Insights:
${industryTrendsResult.content}
`;

  // Add deep research sections if available
  if (deepResearch && deepResults.length >= 4) {
    combinedPerplexityData += `

## Competitive Landscape Analysis:
${deepResults[0].content}

## Regulatory & Compliance Factors:
${deepResults[1].content}

## Technology & Innovation:
${deepResults[2].content}

## Economic & Demographic Insights:
${deepResults[3].content}
`;
  }

  // Step 2: Use Lovable AI to structure the Perplexity data
  const reportSystemPrompt = (deepResearch 
    ? `You are a senior market research analyst. Your job is to take comprehensive research data and format it into an executive-level market research report.
       
Format the response in clean markdown with:
- An executive summary with key findings
- Bold headline with key opportunity metrics
- Multiple sections with clear headers (##)
- Data tables showing breakdowns
- Named company profiles with specific details
- Competitive analysis section
- Risk factors and considerations
- Strategic recommendations with action items

IMPORTANT: 
- Use ONLY the data provided - do not make up companies or statistics
- This is a final report - do NOT include follow-up questions or "(End of report)" text
- Present the real data in a professional, organized format
- Be thorough and comprehensive given the deep research data available`
    : `You are a market research analyst. Your job is to take raw research data and format it into a professional market research report. 
            
Format the response in clean markdown with:
- A bold headline with key opportunity metrics
- Multiple sections with clear headers (##)
- Data tables showing breakdowns
- Named company profiles with specific details
- Strategic recommendations

IMPORTANT: 
- Use ONLY the data provided - do not make up companies or statistics
- This is a final report - do NOT include follow-up questions or "(End of report)" text
- Present the real data in a professional, organized format`) + knowledgeContext;

  const reportUserPrompt = deepResearch
    ? `Based on the following comprehensive real-time research data, create an executive-level market research report.

Original Request: ${prompt}

Research Data:
${combinedPerplexityData}

Create the report with these sections IN THIS EXACT ORDER:
1. Executive Summary (3-4 key findings)
2. Detailed Market Breakdown by sector (table, sorted by count DESCENDING)
3. Market Size and Opportunity Analysis
4. Competitive Landscape
5. Key Industry Metrics and Spending Patterns
6. Technology and Innovation Trends
7. 5-7 Major Companies with Detailed Profiles
8. Regulatory Considerations
9. Risk Factors
10. Strategic Recommendations with Specific Action Items`
    : `Based on the following real-time research data, create a comprehensive market research report.

Original Request: ${prompt}

Research Data:
${combinedPerplexityData}

Create the report with these sections IN THIS EXACT ORDER:
1. FIRST: Detailed breakdown by sector showing the number of establishments. Sort by count in DESCENDING order. Title: "## Detailed Market Breakdown"
2. Market size and opportunity summary (narrative)
3. Key industry metrics and spending patterns
4. 3-5 major companies with specific details from the research
5. Strategic recommendations based on the trends and opportunities found`;

  const [aiResponse, tamResponse, prospectsResponse] = await Promise.all([
    fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: reportSystemPrompt },
          { role: 'user', content: reportUserPrompt }
        ],
      }),
    }),
    fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: `You are a data analyst. Extract and structure market breakdown data from research. Return ONLY a valid JSON array with no markdown formatting, no code blocks, just the raw JSON array.`
          },
          {
            role: 'user',
            content: `Based on this market research data, extract the sector breakdown:

${marketDataResult.content}

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure, sorted by establishments in descending order:
[
  {
    "sector": "Sector Name",
    "establishments": 1500,
    "percentage": 35
  }
]

Extract 5-8 sectors from the data. Use real numbers from the research when available, or make reasonable estimates based on the data. Ensure percentages add up to 100.`
          }
        ],
      }),
    }),
    fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: `You are a lead generation specialist. Extract real company information and format it as prospect data. Return ONLY a valid JSON array with no markdown formatting, no code blocks, just the raw JSON array.`
          },
          {
            role: 'user',
            content: `Based on this research about companies in the market, create a prospect list:

${companiesResult.content}

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure:
[
  {
    "company_name": "Real Company Name from research",
    "industry": "Industry Sector",
    "location": "City, State",
    "size": "51-200 employees",
    "lead_score": 725,
    "contacts": [
      {
        "name": "Name if found in research or realistic placeholder",
        "title": "Title from research or typical for company",
        "email": "firstname.lastname@company.com",
        "phone": "(555) 123-4567"
      }
    ]
  }
]

IMPORTANT:
- Use REAL company names from the research
- For the "size" field, use ONLY: "1-10 employees", "11-50 employees", "51-200 employees", "201-500 employees", "501-1000 employees", "1000+ employees"
- lead_score should be 300-850 (FICO-style)
- Include 2-3 contacts per company
- Generate ${deepResearch ? '30-40' : '20-25'} prospects from the research data`
          }
        ],
      }),
    })
  ]);

  return { aiResponse, tamResponse, prospectsResponse, citations: allCitations, cacheHits };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const { user, error: authError } = await verifyAuth(req);
    if (authError) return authError;
    
    console.log(`[research-market] Authenticated user: ${user.id}`);

    const { prompt, mode = 'perplexity', deepResearch = false, customConfig = null, knowledgeDocumentIds } = await req.json() as ResearchRequest;
    const userId = user.id;
    
    // Log if custom config is being used
    if (customConfig) {
      console.log('[research-market] Using custom prompt configuration');
    }

    if (!prompt) {
      return new Response(
        JSON.stringify({ error: 'Prompt is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const PERPLEXITY_API_KEY = Deno.env.get('PERPLEXITY_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase with service role for cache operations
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch knowledge base documents if provided
    let knowledgeContext = '';
    if (knowledgeDocumentIds && knowledgeDocumentIds.length > 0) {
      const knowledgeDocs = await fetchKnowledgeDocuments(knowledgeDocumentIds, supabaseUrl, supabaseKey);
      knowledgeContext = buildKnowledgeContext(knowledgeDocs);
      console.log(`[research-market] Built knowledge context with ${knowledgeDocs.length} documents, ${knowledgeContext.length} chars`);
    }

    console.log(`[research-market] Starting research for prompt (mode: ${mode}, deep: ${deepResearch}, knowledge docs: ${knowledgeDocumentIds?.length || 0}):`, prompt.substring(0, 100) + '...');

    let aiResponse, tamResponse, prospectsResponse, citations: string[] = [], cacheHits = 0;

    if (mode === 'perplexity') {
      if (!PERPLEXITY_API_KEY) {
        console.error('PERPLEXITY_API_KEY not configured, falling back to LLM mode');
        const result = await runLLMOnlyResearch(prompt, LOVABLE_API_KEY, customConfig, knowledgeContext);
        aiResponse = result.aiResponse;
        tamResponse = result.tamResponse;
        prospectsResponse = result.prospectsResponse;
        citations = [];
      } else {
        const result = await runPerplexityResearch(prompt, LOVABLE_API_KEY, PERPLEXITY_API_KEY, supabase, deepResearch, customConfig, knowledgeContext);
        aiResponse = result.aiResponse;
        tamResponse = result.tamResponse;
        prospectsResponse = result.prospectsResponse;
        citations = result.citations;
        cacheHits = result.cacheHits || 0;
      }
    } else {
      const result = await runLLMOnlyResearch(prompt, LOVABLE_API_KEY, customConfig, knowledgeContext);
      aiResponse = result.aiResponse;
      tamResponse = result.tamResponse;
      prospectsResponse = result.prospectsResponse;
      citations = [];
    }

    console.log('[research-market] All AI requests completed, processing responses...');

    // Process report response
    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('[research-market] Report AI error:', aiResponse.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to generate market research report' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResponse.json();
    const reportMarkdown = aiData.choices[0].message.content;

    // Process TAM response
    if (!tamResponse.ok) {
      const errorText = await tamResponse.text();
      console.error('[research-market] TAM AI error:', tamResponse.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to generate TAM breakdown' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const tamData = await tamResponse.json();
    let tamContent = tamData.choices[0].message.content;
    tamContent = tamContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let tamBreakdown;
    try {
      tamBreakdown = JSON.parse(tamContent);
    } catch (parseError) {
      console.error('[research-market] Failed to parse TAM JSON:', parseError, 'Content:', tamContent);
      tamBreakdown = [];
    }

    // Process prospects response
    if (!prospectsResponse.ok) {
      const errorText = await prospectsResponse.text();
      console.error('[research-market] Prospects AI error:', prospectsResponse.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to generate prospects' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const prospectsData = await prospectsResponse.json();
    let prospectsContent = prospectsData.choices[0].message.content;
    prospectsContent = prospectsContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let prospects;
    try {
      prospects = JSON.parse(prospectsContent);
    } catch (parseError) {
      console.error('[research-market] Failed to parse prospects JSON:', parseError, 'Content:', prospectsContent);
      return new Response(
        JSON.stringify({ error: 'Failed to parse prospect data' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[research-market] All data processed, saving to database...');

    // Insert research session
    const { data: session, error: sessionError } = await supabase
      .from('market_research_sessions')
      .insert({
        prompt,
        report_markdown: reportMarkdown,
      })
      .select()
      .single();

    if (sessionError) {
      console.error('[research-market] Error saving research session:', sessionError);
      return new Response(
        JSON.stringify({ error: 'Failed to save research session' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Insert prospects with user_id for RLS
    const prospectsToInsert = prospects.map((p: any) => ({
      session_id: session.id,
      company_name: p.company_name,
      industry: p.industry,
      location: p.location,
      size: p.size,
      contact_name: p.contacts?.[0]?.name || p.contact_name || '',
      title: p.contacts?.[0]?.title || p.title || '',
      email: p.contacts?.[0]?.email || p.email || '',
      lead_score: p.lead_score || 550,
      contacts: p.contacts || [],
      user_id: userId || null,
    }));

    const { error: prospectsError } = await supabase
      .from('prospects')
      .insert(prospectsToInsert);

    if (prospectsError) {
      console.error('[research-market] Error saving prospects:', prospectsError);
      return new Response(
        JSON.stringify({ error: 'Failed to save prospects' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[research-market] Market research completed successfully (mode: ${mode}, citations: ${citations.length})`);

    return new Response(
      JSON.stringify({
        sessionId: session.id,
        reportMarkdown,
        prospects,
        tamBreakdown,
        citations,
        researchMode: mode,
        cacheStats: mode === 'perplexity' ? { hits: cacheHits, total: 3 } : null,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[research-market] Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
