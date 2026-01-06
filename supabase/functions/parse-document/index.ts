import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { documentId } = await req.json();

    if (!documentId) {
      return new Response(
        JSON.stringify({ success: false, error: "Document ID is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get document metadata
    const { data: document, error: docError } = await supabase
      .from("knowledge_documents")
      .select("*")
      .eq("id", documentId)
      .single();

    if (docError || !document) {
      return new Response(
        JSON.stringify({ success: false, error: "Document not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update status to processing
    await supabase
      .from("knowledge_documents")
      .update({ processing_status: "processing", processing_error: null })
      .eq("id", documentId);

    // Download the file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("knowledge-base")
      .download(document.file_path);

    if (downloadError || !fileData) {
      await supabase
        .from("knowledge_documents")
        .update({ 
          processing_status: "error", 
          processing_error: "Failed to download file" 
        })
        .eq("id", documentId);

      return new Response(
        JSON.stringify({ success: false, error: "Failed to download file" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let extractedContent = "";
    const fileType = document.file_type.toLowerCase();
    const fileName = document.file_name.toLowerCase();

    try {
      // Handle different file types
      if (
        fileType.includes("text/plain") ||
        fileName.endsWith(".txt") ||
        fileName.endsWith(".md") ||
        fileName.endsWith(".markdown")
      ) {
        // Plain text files
        extractedContent = await fileData.text();
      } else if (fileType.includes("json") || fileName.endsWith(".json")) {
        // JSON files - pretty print
        const text = await fileData.text();
        try {
          const jsonData = JSON.parse(text);
          extractedContent = JSON.stringify(jsonData, null, 2);
        } catch {
          extractedContent = text;
        }
      } else if (
        fileType.includes("csv") ||
        fileName.endsWith(".csv")
      ) {
        // CSV files
        extractedContent = await fileData.text();
      } else if (
        fileType.includes("pdf") ||
        fileName.endsWith(".pdf") ||
        fileType.includes("word") ||
        fileName.endsWith(".doc") ||
        fileName.endsWith(".docx") ||
        fileType.includes("excel") ||
        fileName.endsWith(".xls") ||
        fileName.endsWith(".xlsx")
      ) {
        // For PDFs and Office docs, use AI to describe/summarize
        // Convert to base64 for AI processing
        const arrayBuffer = await fileData.arrayBuffer();
        const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
        
        // Use Lovable AI to extract/summarize content
        const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
        
        if (lovableApiKey) {
          const aiResponse = await fetch("https://ai.lovable.dev/api/chat", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${lovableApiKey}`,
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash",
              messages: [
                {
                  role: "user",
                  content: [
                    {
                      type: "text",
                      text: `Extract and summarize all the key information from this document "${document.file_name}". 
                      
Provide:
1. A brief summary (2-3 sentences)
2. Key points and facts
3. Any important data, statistics, or figures
4. Main topics covered

Format the output clearly with sections. This extracted content will be used as context for AI-powered sales outreach and research.`,
                    },
                    {
                      type: "file",
                      file: {
                        filename: document.file_name,
                        file_data: `data:${document.file_type};base64,${base64}`,
                      },
                    },
                  ],
                },
              ],
            }),
          });

          if (aiResponse.ok) {
            const aiData = await aiResponse.json();
            extractedContent = aiData.choices?.[0]?.message?.content || "";
          } else {
            throw new Error("AI processing failed");
          }
        } else {
          extractedContent = `[Binary document: ${document.file_name}] - AI extraction not available. Please ensure LOVABLE_API_KEY is configured.`;
        }
      } else {
        // Unknown file type - try to read as text
        try {
          extractedContent = await fileData.text();
        } catch {
          extractedContent = `[Unsupported file type: ${document.file_type}]`;
        }
      }

      // Truncate if too long (max ~100k chars for reasonable storage)
      if (extractedContent.length > 100000) {
        extractedContent = extractedContent.substring(0, 100000) + "\n\n[Content truncated due to length...]";
      }

      // Update document with extracted content
      const { error: updateError } = await supabase
        .from("knowledge_documents")
        .update({
          extracted_content: extractedContent,
          processing_status: "completed",
          is_processed: true,
          processing_error: null,
        })
        .eq("id", documentId);

      if (updateError) {
        throw new Error("Failed to save extracted content");
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: "Document processed successfully",
          contentLength: extractedContent.length,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );

    } catch (processingError) {
      const errorMessage = processingError instanceof Error 
        ? processingError.message 
        : "Unknown processing error";

      await supabase
        .from("knowledge_documents")
        .update({
          processing_status: "error",
          processing_error: errorMessage,
        })
        .eq("id", documentId);

      return new Response(
        JSON.stringify({ success: false, error: errorMessage }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

  } catch (error) {
    console.error("Error parsing document:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to parse document";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
