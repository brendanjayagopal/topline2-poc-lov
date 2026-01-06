import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Download, Upload, FileText, ExternalLink, Globe, Microscope, History, Share2, Settings } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ProspectTable } from "@/components/ProspectTable";
import { ProspectHeatmap } from "@/components/ProspectHeatmap";
import { TamPieChart } from "@/components/TamPieChart";
import { DMASelector } from "@/components/DMASelector";
import { NAICSSelector } from "@/components/NAICSSelector";
import { ResearchProgress } from "@/components/ResearchProgress";
import { ResearchHistory } from "@/components/ResearchHistory";
import { ShareResearchModal } from "@/components/ShareResearchModal";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useNavigate, useSearchParams } from "react-router-dom";

type ResearchMode = "perplexity" | "llm";

interface Contact {
  name: string;
  title: string;
  email: string;
  phone: string;
}

interface Prospect {
  company_name: string;
  industry: string;
  location: string;
  size: string;
  contact_name: string;
  title: string;
  email: string;
  lead_score: number;
  contacts?: Contact[];
}

interface TamData {
  sector: string;
  establishments: number;
  percentage: number;
}

const STORAGE_KEY = "market-research-tab2-data";

interface StoredResearchData {
  selectedDMA: string | null;
  selectedNAICS: { code: string; title: string } | null;
  reportMarkdown: string | null;
  prospects: Prospect[];
  sessionId: string | null;
  tamBreakdown: TamData[];
  citations: string[];
  researchMode: ResearchMode;
  deepResearch: boolean;
}

export const MarketResearchTab2 = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedDMA, setSelectedDMA] = useState<string | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.selectedDMA || null;
    }
    return null;
  });
  const [selectedNAICS, setSelectedNAICS] = useState<{ code: string; title: string } | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.selectedNAICS || null;
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [reportMarkdown, setReportMarkdown] = useState<string | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.reportMarkdown || null;
    }
    return null;
  });
  const [prospects, setProspects] = useState<Prospect[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.prospects || [];
    }
    return [];
  });
  const [sessionId, setSessionId] = useState<string | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.sessionId || null;
    }
    return null;
  });
  const [tamBreakdown, setTamBreakdown] = useState<TamData[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.tamBreakdown || [];
    }
    return [];
  });
  const [citations, setCitations] = useState<string[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.citations || [];
    }
    return [];
  });
  const [researchMode, setResearchMode] = useState<ResearchMode>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.researchMode || "perplexity";
    }
    return "perplexity";
  });
  const [deepResearch, setDeepResearch] = useState<boolean>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: StoredResearchData = JSON.parse(stored);
      return data.deepResearch || false;
    }
    return false;
  });
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Load session from URL params if provided
  useEffect(() => {
    const sessionIdFromUrl = searchParams.get('sessionId');
    if (sessionIdFromUrl) {
      // Load the session from the database
      const loadSessionFromUrl = async () => {
        try {
          const { data, error } = await supabase
            .from('market_research_sessions')
            .select('id, prompt, report_markdown, custom_name')
            .eq('id', sessionIdFromUrl)
            .maybeSingle();
          
          if (error) throw error;
          
          if (data) {
            setReportMarkdown(data.report_markdown);
            setSessionId(data.id);
            // Clear other data since we're loading from history
            setProspects([]);
            setTamBreakdown([]);
            setCitations([]);
            toast.success(`Loaded research: ${data.custom_name || data.prompt.slice(0, 40)}...`);
          }
          
          // Clear the sessionId from URL after loading
          searchParams.delete('sessionId');
          setSearchParams(searchParams, { replace: true });
        } catch (error) {
          console.error('Error loading session from URL:', error);
          toast.error('Failed to load research session');
        }
      };
      
      loadSessionFromUrl();
    }
  }, [searchParams, setSearchParams]);

  // Persist data to localStorage whenever it changes
  useEffect(() => {
    const data: StoredResearchData = {
      selectedDMA,
      selectedNAICS,
      reportMarkdown,
      prospects,
      sessionId,
      tamBreakdown,
      citations,
      researchMode,
      deepResearch,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [selectedDMA, selectedNAICS, reportMarkdown, prospects, sessionId, tamBreakdown, citations, researchMode, deepResearch]);

  const handleRunResearch = async () => {
    if (!selectedDMA) {
      toast.error("Please select a market (DMA)");
      return;
    }

    if (!selectedNAICS) {
      toast.error("Please select an industry sector");
      return;
    }

    // Construct the prompt behind the scenes
    const sectorText = `${selectedNAICS.code} - ${selectedNAICS.title}`;
    
    const constructedPrompt = `Run market research to identify prospects in the ${selectedDMA} area. Start with a high level breakdown of the number and percentage of establishments sorted in descending order of counts (based on 2-digit NAICS codes), then zoom in on ${sectorText} so I can see how many there are in the ${selectedDMA} area, and the dollar value of their advertising spend. Conclude the research with a list of prospects I should target.`;

    // Load custom config from localStorage if available
    const CONFIG_STORAGE_KEY = "market-research-config";
    let customConfig = null;
    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (stored) {
        customConfig = JSON.parse(stored);
      }
    } catch (e) {
      console.warn("Failed to load custom config:", e);
    }

    setIsLoading(true);
    try {
      // Get the user's session token for authentication
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        toast.error("Please sign in to run market research");
        setIsLoading(false);
        return;
      }

      // Use fetch directly with longer timeout (5 minutes) for long-running AI requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5 * 60 * 1000);
      
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/research-market`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
            'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({ 
            prompt: constructedPrompt, 
            mode: researchMode,
            deepResearch: deepResearch && researchMode === 'perplexity',
            customConfig,
          }),
          signal: controller.signal,
        }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to run research');
      }
      
      const data = await response.json();

      setReportMarkdown(data.reportMarkdown);
      setProspects(data.prospects);
      setSessionId(data.sessionId);
      // Sort TAM breakdown by establishments in descending order
      const sortedTam = (data.tamBreakdown || []).sort((a: TamData, b: TamData) => b.establishments - a.establishments);
      setTamBreakdown(sortedTam);
      setCitations(data.citations || []);
      toast.success("Market research completed!");
    } catch (error) {
      console.error('Error running research:', error);
      toast.error("Failed to generate market research");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportToSalesforce = () => {
    toast.info("Salesforce integration coming soon!");
  };

  const handleDownloadCSV = () => {
    if (prospects.length === 0) {
      toast.error("No prospects to download");
      return;
    }

    const headers = ["Company Name", "Industry", "Location", "Size", "Contact Name", "Title", "Email"];
    const csvContent = [
      headers.join(","),
      ...prospects.map(p => [
        `"${p.company_name}"`,
        `"${p.industry}"`,
        `"${p.location}"`,
        `"${p.size}"`,
        `"${p.contact_name}"`,
        `"${p.title}"`,
        `"${p.email}"`,
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prospects_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Prospects exported to CSV");
  };

  const handleNewResearch = () => {
    setSelectedDMA(null);
    setSelectedNAICS(null);
    setReportMarkdown(null);
    setProspects([]);
    setSessionId(null);
    setTamBreakdown([]);
    setCitations([]);
    setDeepResearch(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleLoadFromHistory = (report: string, prompt: string) => {
    // Parse prompt to extract DMA and NAICS info
    setReportMarkdown(report);
    // Clear other data since we're loading from history
    setProspects([]);
    setTamBreakdown([]);
    setCitations([]);
    setSessionId(null);
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) {
      toast.error("No report to export");
      return;
    }

    setIsExportingPDF(true);
    toast.info("Generating PDF... This may take a moment");

    try {
      // Dynamically import the libraries to avoid build issues
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'),
        import('html2canvas')
      ]);

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      const contentWidth = pageWidth - 2 * margin;

      // Capture the report content as canvas
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        windowWidth: 1200,
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = margin;

      // Add first page
      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
      heightLeft -= (pageHeight - 2 * margin);

      // Add additional pages if content exceeds one page
      while (heightLeft > 0) {
        position = heightLeft - imgHeight + margin;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
        heightLeft -= (pageHeight - 2 * margin);
      }

      // Save the PDF
      const fileName = `market_research_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsExportingPDF(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Market Research</CardTitle>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate("/market-research/config")}
                      disabled={isLoading}
                      className="gap-2"
                    >
                      <Settings className="h-4 w-4" />
                      Configure
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Configure AI prompts and templates</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowHistory(true)}
                      disabled={isLoading}
                      className="gap-2"
                    >
                      <History className="h-4 w-4" />
                      History
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View and compare past research reports</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <CardDescription>
            Select your target market and industry sector
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Market (DMA) <span className="text-destructive">*</span>
            </label>
            <DMASelector 
              selectedDMA={selectedDMA}
              onDMAChange={setSelectedDMA}
            />
          </div>

          <div className="space-y-2">
            <NAICSSelector
              selectedNAICS={selectedNAICS}
              onNAICSChange={setSelectedNAICS}
            />
          </div>

          <div className="flex gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={researchMode === 'perplexity' ? 'default' : 'outline'}
                    onClick={() => setResearchMode(researchMode === 'perplexity' ? 'llm' : 'perplexity')}
                    disabled={isLoading}
                    className="gap-2"
                  >
                    <Globe className="h-4 w-4" />
                    Web Search
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{researchMode === 'perplexity' ? 'Using real-time web search for current data' : 'Click to enable real-time web search'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={deepResearch ? 'default' : 'outline'}
                    onClick={() => setDeepResearch(!deepResearch)}
                    disabled={isLoading || researchMode !== 'perplexity'}
                    className="gap-2"
                  >
                    <Microscope className="h-4 w-4" />
                    Deep Research
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{deepResearch 
                    ? 'Deep research enabled: More comprehensive analysis with additional queries' 
                    : researchMode !== 'perplexity' 
                      ? 'Enable Web Search first to use Deep Research'
                      : 'Click to enable deeper, more comprehensive research'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <Button
              onClick={handleRunResearch}
              disabled={isLoading || !selectedDMA || !selectedNAICS}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Sparkles className="mr-2 h-4 w-4 animate-shimmer" />
                  {deepResearch ? "Running Deep Research..." : "Generating Research..."}
                </>
              ) : (
                "Run Research"
              )}
            </Button>
            <Button 
              onClick={handleNewResearch} 
              variant="outline"
              disabled={isLoading || (!selectedDMA && !selectedNAICS && !reportMarkdown)}
            >
              Clear All
            </Button>
          </div>
          
          <ResearchProgress isLoading={isLoading} deepResearch={deepResearch} useWebSearch={researchMode === 'perplexity'} />
        </CardContent>
      </Card>

      {/* Results Section */}
      {reportMarkdown && (
        <>
          {/* Market Research Report */}
          <Card ref={reportRef}>
            <CardHeader>
              <CardTitle>Market Research Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/20 rounded-xl p-6 border border-border/50 overflow-hidden">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ children }) => (
                        <h1 className="text-2xl font-bold text-foreground mb-4 pb-3 border-b border-border flex items-center gap-3">
                          <span className="w-1.5 h-7 bg-primary rounded-full flex-shrink-0" />
                          <span>{children}</span>
                        </h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="text-xl font-semibold text-foreground mt-8 mb-4 flex items-center gap-2">
                          <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                          <span>{children}</span>
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-lg font-semibold text-foreground mt-6 mb-3 pl-4 border-l-2 border-primary/60">
                          {children}
                        </h3>
                      ),
                      h4: ({ children }) => (
                        <h4 className="text-base font-medium text-foreground/90 mt-4 mb-2">
                          {children}
                        </h4>
                      ),
                      p: ({ children }) => (
                        <p className="text-foreground/90 leading-relaxed mb-4">
                          {children}
                        </p>
                      ),
                      ul: ({ children }) => (
                        <ul className="space-y-2 mb-5 ml-2">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="space-y-2 mb-5 ml-2 list-decimal list-inside">
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => (
                        <li className="text-foreground/90 flex items-start gap-3">
                          <span className="w-2 h-2 bg-primary/70 rounded-full mt-2 flex-shrink-0" />
                          <span className="flex-1">{children}</span>
                        </li>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-semibold text-foreground">{children}</strong>
                      ),
                      em: ({ children }) => (
                        <em className="italic text-foreground/80">{children}</em>
                      ),
                      a: ({ href, children }) => (
                        <a 
                          href={href} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80 underline underline-offset-2"
                        >
                          {children}
                        </a>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="border-l-4 border-primary/40 pl-4 py-3 my-5 bg-muted/40 rounded-r-lg italic">
                          {children}
                        </blockquote>
                      ),
                      hr: () => <hr className="my-8 border-t-2 border-border/50" />,
                      table: ({ children }) => (
                        <div className="my-6 overflow-x-auto rounded-xl border border-border shadow-sm">
                          <table className="w-full text-sm">{children}</table>
                        </div>
                      ),
                      thead: ({ children }) => (
                        <thead className="bg-muted/60 border-b border-border">{children}</thead>
                      ),
                      tbody: ({ children }) => (
                        <tbody className="divide-y divide-border/50">{children}</tbody>
                      ),
                      tr: ({ children }) => (
                        <tr className="hover:bg-muted/40 transition-colors">{children}</tr>
                      ),
                      th: ({ children }) => (
                        <th className="px-4 py-3 text-left font-semibold text-foreground text-xs uppercase tracking-wider">
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td className="px-4 py-3 text-foreground/90">{children}</td>
                      ),
                    }}
                  >
                    {reportMarkdown || ""}
                  </ReactMarkdown>
                </div>
              </div>
              
              {/* Total Addressable Market Table and Chart - positioned after report */}
              {tamBreakdown.length > 0 && (
                <div className="border-t pt-6 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-foreground">High-level establishments breakdown</h3>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-border">
                        <thead className="bg-muted">
                          <tr>
                            <th className="px-4 py-2 text-left text-sm font-semibold text-foreground">Sector</th>
                            <th className="px-4 py-2 text-right text-sm font-semibold text-foreground">Establishments</th>
                            <th className="px-4 py-2 text-right text-sm font-semibold text-foreground">Percentage</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {tamBreakdown.map((item, index) => (
                            <tr key={index}>
                              <td className="px-4 py-2 text-sm text-foreground">{item.sector}</td>
                              <td className="px-4 py-2 text-sm text-foreground text-right">{item.establishments.toLocaleString()}</td>
                              <td className="px-4 py-2 text-sm text-foreground text-right">{item.percentage}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-4 text-foreground">Total Addressable Market Breakdown (Visual)</h3>
                    <TamPieChart data={tamBreakdown} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Prospect Concentration Heatmap */}
          {prospects.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Prospect Concentration by Location</CardTitle>
                <CardDescription>
                  Geographic distribution showing top locations by prospect count
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProspectHeatmap prospects={prospects} />
              </CardContent>
            </Card>
          )}

          {/* Prospect List */}
          <Card>
            <CardHeader>
              <CardTitle>Prospect List</CardTitle>
              <CardDescription>
                AI-generated prospects based on the market research above
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ProspectTable prospects={prospects} />

              <div className="flex gap-2 flex-wrap">
                <Button 
                  onClick={handleExportPDF} 
                  variant="default" 
                  disabled={isExportingPDF}
                  className="flex-1 min-w-[150px]"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  {isExportingPDF ? "Generating PDF..." : "Export PDF"}
                </Button>
                <Button 
                  onClick={() => setShowShare(true)} 
                  variant="default" 
                  className="flex-1 min-w-[150px]"
                >
                  <Share2 className="mr-2 h-4 w-4" />
                  Share Report
                </Button>
                <Button onClick={handleExportToSalesforce} variant="outline" className="flex-1 min-w-[150px]">
                  <Upload className="mr-2 h-4 w-4" />
                  Export to Salesforce
                </Button>
                <Button onClick={handleDownloadCSV} variant="outline" className="flex-1 min-w-[150px]">
                  <Download className="mr-2 h-4 w-4" />
                  Download CSV
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Sources Section */}
          {citations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ExternalLink className="h-5 w-5" />
                  Sources ({citations.length})
                </CardTitle>
                <CardDescription>
                  Real-time data sources used to generate this research
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {citations.map((citation, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-muted-foreground text-sm min-w-[24px]">{index + 1}.</span>
                      <a
                        href={citation}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline break-all"
                      >
                        {citation}
                      </a>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <ResearchHistory
        open={showHistory}
        onOpenChange={setShowHistory}
        onLoadReport={handleLoadFromHistory}
        currentSessionId={sessionId}
      />

      <ShareResearchModal
        open={showShare}
        onOpenChange={setShowShare}
        sessionId={sessionId}
        reportTitle={selectedNAICS ? `${selectedNAICS.title} in ${selectedDMA}` : "Market Research Report"}
      />
    </div>
  );
};