import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, ArrowLeft, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { format } from "date-fns";
import { Logo } from "@/components/Logo";

interface SharedReportData {
  id: string;
  created_at: string;
  prompt: string;
  report_markdown: string;
}

const SharedReport = () => {
  const { shareToken } = useParams<{ shareToken: string }>();
  const [report, setReport] = useState<SharedReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!shareToken) {
        setError("Invalid share link");
        setIsLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from("market_research_sessions")
          .select("id, created_at, prompt, report_markdown")
          .eq("share_token", shareToken)
          .eq("is_public", true)
          .maybeSingle();

        if (fetchError) throw fetchError;

        if (!data) {
          setError("Report not found or no longer shared");
        } else {
          setReport(data);
        }
      } catch (err) {
        console.error("Error fetching shared report:", err);
        setError("Failed to load report");
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [shareToken]);

  const extractMarketInfo = (prompt: string) => {
    const match = prompt.match(/Research the (.+?) market in (.+?)(?:\.|$)/);
    if (match) {
      return { naics: match[1], dma: match[2] };
    }
    return { naics: "Market Research", dma: "" };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
          <p className="text-muted-foreground">Loading report...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h2 className="text-lg font-semibold mb-2">Report Not Found</h2>
            <p className="text-muted-foreground mb-4">
              {error || "This report may have been removed or the link is invalid."}
            </p>
            <Button asChild variant="outline">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go to Home
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { naics, dma } = extractMarketInfo(report.prompt);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Logo className="h-8 w-8" />
            <span className="font-semibold">Topline</span>
          </Link>
          <Button asChild variant="outline" size="sm">
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to App
            </Link>
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{naics}</CardTitle>
                {dma && (
                  <p className="text-muted-foreground mt-1">{dma}</p>
                )}
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {format(new Date(report.created_at), "MMM d, yyyy")}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {report.report_markdown}
              </ReactMarkdown>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            This report was generated with{" "}
            <Link to="/" className="text-primary hover:underline">
              Topline Market Research
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default SharedReport;
