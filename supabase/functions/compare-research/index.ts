import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Generate a consistent cache key from two report IDs (order-independent)
function generateCacheKey(id1: string, id2: string): string {
  const sortedIds = [id1, id2].sort();
  return `${sortedIds[0]}_${sortedIds[1]}`;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { report1, report2, report1Title, report2Title, report1Id, report2Id, forceRegenerate } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Initialize Supabase client for cache operations
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Use provided titles or fallback to generic names
    const title1 = report1Title || "Report 1";
    const title2 = report2Title || "Report 2";

    // Check cache if we have report IDs and not forcing regeneration
    if (report1Id && report2Id && !forceRegenerate) {
      const cacheKey = generateCacheKey(report1Id, report2Id);
      
      // Look for unexpired cache entry
      const { data: cached } = await supabase
        .from('comparison_cache')
        .select('comparison_markdown')
        .eq('cache_key', cacheKey)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (cached) {
        console.log(`[compare-research] Cache hit for ${cacheKey}`);
        return new Response(JSON.stringify({ comparison: cached.comparison_markdown, cached: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      console.log(`[compare-research] Cache miss for ${cacheKey}, generating new comparison...`);
    }

    console.log(`[compare-research] Generating AI comparison for "${title1}" vs "${title2}"...`);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are a market research analyst specializing in comparative analysis. Follow the BLUF (Bottom Line Up Front) framework: lead with the key takeaway, then provide supporting evidence.

IMPORTANT: Always refer to the reports by their exact titles provided. Never use generic names like "Report 1" or "Report 2".

Format your response in clean markdown:

1. **BOTTOM LINE** (1-2 sentences)
   Start with the single most important conclusion. Which report should the reader use and why? Be direct and decisive.

2. **Key Differences** (bullet points)
   The critical distinctions that matter for decision-making.

3. **Key Similarities** (bullet points)
   Where both reports align.

4. **Supporting Analysis**
   - Market Size Comparison (if applicable)
   - Prospect Quality Comparison (if applicable)
   - Data depth and methodology differences

Keep it concise. Lead with what matters most.`
          },
          {
            role: 'user',
            content: `Please compare these two market research reports:

**"${title1}":**
${report1.substring(0, 8000)}

**"${title2}":**
${report2.substring(0, 8000)}

Provide a structured comparison highlighting the key differences and similarities between these reports. Always refer to them by their titles: "${title1}" and "${title2}".`
          }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[compare-research] AI gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add credits to continue.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const comparison = data.choices[0].message.content;

    console.log('[compare-research] Comparison generated successfully');

    // Store in cache if we have report IDs
    if (report1Id && report2Id) {
      const cacheKey = generateCacheKey(report1Id, report2Id);
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      // Upsert to handle potential race conditions
      const { error: cacheError } = await supabase
        .from('comparison_cache')
        .upsert({
          cache_key: cacheKey,
          report1_id: report1Id,
          report2_id: report2Id,
          comparison_markdown: comparison,
          expires_at: expiresAt.toISOString(),
        }, { onConflict: 'cache_key' });

      if (cacheError) {
        console.error('[compare-research] Failed to cache comparison:', cacheError);
      } else {
        console.log(`[compare-research] Cached comparison with key ${cacheKey}`);
      }
    }

    return new Response(JSON.stringify({ comparison, cached: false }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[compare-research] Error:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
