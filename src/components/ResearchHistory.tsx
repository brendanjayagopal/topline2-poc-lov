import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { History, Trash2, Eye, GitCompare, Loader2, AlertTriangle, X, Search, CalendarIcon, Pencil, Save, Star, Sparkles, Copy, RefreshCw, FileDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AnimatedSparkles } from "@/components/AnimatedSparkles";
import { ResearchMarkdown } from "@/components/ae-view/ResearchMarkdown";
import type { DateRange } from "react-day-picker";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ResearchSession {
  id: string;
  created_at: string;
  prompt: string;
  report_markdown: string;
  custom_name?: string | null;
  notes?: string | null;
  is_favorite?: boolean | null;
}

interface ResearchHistoryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLoadReport: (report: string, prompt: string) => void;
  currentSessionId?: string | null;
}

export const ResearchHistory = ({ 
  open, 
  onOpenChange, 
  onLoadReport,
  currentSessionId 
}: ResearchHistoryProps) => {
  const [sessions, setSessions] = useState<ResearchSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [selectedForCompare, setSelectedForCompare] = useState<ResearchSession | null>(null);
  const [compareSession, setCompareSession] = useState<ResearchSession | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<ResearchSession | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [sessionToEdit, setSessionToEdit] = useState<ResearchSession | null>(null);
  const [editName, setEditName] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [aiComparison, setAiComparison] = useState<string>("");
  const [isGeneratingComparison, setIsGeneratingComparison] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  
  // Filter and sort sessions (favorites first, then by date)
  const filteredSessions = useMemo(() => {
    let filtered = sessions;
    
    // Filter by favorites only
    if (showFavoritesOnly) {
      filtered = filtered.filter(session => session.is_favorite);
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(session => 
        session.prompt.toLowerCase().includes(query) ||
        (session.custom_name && session.custom_name.toLowerCase().includes(query)) ||
        (session.notes && session.notes.toLowerCase().includes(query)) ||
        format(new Date(session.created_at), "MMM d, yyyy").toLowerCase().includes(query)
      );
    }
    
    // Filter by date range
    if (dateRange?.from) {
      filtered = filtered.filter(session => {
        const sessionDate = new Date(session.created_at);
        const from = startOfDay(dateRange.from!);
        const to = dateRange.to ? endOfDay(dateRange.to) : endOfDay(dateRange.from!);
        return isWithinInterval(sessionDate, { start: from, end: to });
      });
    }
    
    // Sort: favorites first, then by date
    return filtered.sort((a, b) => {
      if (a.is_favorite && !b.is_favorite) return -1;
      if (!a.is_favorite && b.is_favorite) return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [sessions, searchQuery, dateRange, showFavoritesOnly]);

  const toggleFavorite = async (session: ResearchSession) => {
    const newValue = !session.is_favorite;
    try {
      const { error } = await supabase
        .from("market_research_sessions")
        .update({ is_favorite: newValue })
        .eq("id", session.id);

      if (error) throw error;
      
      setSessions(prev => prev.map(s => 
        s.id === session.id ? { ...s, is_favorite: newValue } : s
      ));
      toast.success(newValue ? "Added to favorites" : "Removed from favorites");
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error("Failed to update favorite");
    }
  };

  const startEditSession = (session: ResearchSession) => {
    setSessionToEdit(session);
    setEditName(session.custom_name || "");
    setEditNotes(session.notes || "");
  };

  const handleSaveEdit = async () => {
    if (!sessionToEdit) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("market_research_sessions")
        .update({
          custom_name: editName.trim() || null,
          notes: editNotes.trim() || null,
        })
        .eq("id", sessionToEdit.id);

      if (error) throw error;
      
      setSessions(prev => prev.map(s => 
        s.id === sessionToEdit.id 
          ? { ...s, custom_name: editName.trim() || null, notes: editNotes.trim() || null }
          : s
      ));
      setSessionToEdit(null);
      toast.success("Changes saved");
    } catch (error) {
      console.error("Error saving session:", error);
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setDateRange(undefined);
    setShowFavoritesOnly(false);
  };

  const hasActiveFilters = searchQuery.trim() || dateRange?.from || showFavoritesOnly;

  useEffect(() => {
    if (open) {
      fetchSessions();
      setSearchQuery("");
      setDateRange(undefined);
      setShowFavoritesOnly(false);
    }
  }, [open]);

  const fetchSessions = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("market_research_sessions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      toast.error("Failed to load research history");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadReport = (session: ResearchSession) => {
    onLoadReport(session.report_markdown, session.prompt);
    onOpenChange(false);
    toast.success("Report loaded from history");
  };

  const handleStartCompare = (session: ResearchSession) => {
    setSelectedForCompare(session);
  };

  const handleCompareWith = (session: ResearchSession) => {
    if (selectedForCompare) {
      setCompareSession(session);
      setShowCompare(true);
    }
  };

  const handleClearHistory = async () => {
    setIsClearing(true);
    try {
      // First delete all prospects linked to these sessions
      const sessionIds = sessions.map(s => s.id);
      if (sessionIds.length > 0) {
        const { error: prospectsError } = await supabase
          .from("prospects")
          .delete()
          .in("session_id", sessionIds);

        if (prospectsError) throw prospectsError;
      }

      // Then delete all sessions
      const { error } = await supabase
        .from("market_research_sessions")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000"); // Delete all

      if (error) throw error;
      
      setSessions([]);
      setShowClearConfirm(false);
      toast.success("Research history cleared");
    } catch (error) {
      console.error("Error clearing history:", error);
      toast.error("Failed to clear history");
    } finally {
      setIsClearing(false);
    }
  };

  const handleDeleteSession = async () => {
    if (!sessionToDelete) return;
    setIsDeleting(true);
    try {
      // First delete prospects linked to this session
      const { error: prospectsError } = await supabase
        .from("prospects")
        .delete()
        .eq("session_id", sessionToDelete.id);

      if (prospectsError) throw prospectsError;

      // Then delete the session
      const { error } = await supabase
        .from("market_research_sessions")
        .delete()
        .eq("id", sessionToDelete.id);

      if (error) throw error;
      
      setSessions(prev => prev.filter(s => s.id !== sessionToDelete.id));
      setSessionToDelete(null);
      toast.success("Research report deleted");
    } catch (error) {
      console.error("Error deleting session:", error);
      toast.error("Failed to delete report");
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelCompare = () => {
    setSelectedForCompare(null);
    setCompareSession(null);
    setShowCompare(false);
    setAiComparison("");
  };

  const generateAiComparison = async (forceRegenerate = false) => {
    if (!selectedForCompare || !compareSession) return;
    setIsGeneratingComparison(true);
    try {
      // Get the display titles for each report (same logic as in the UI)
      const report1Title = selectedForCompare.custom_name || extractMarketInfo(selectedForCompare.prompt).naics || "Report 1";
      const report2Title = compareSession.custom_name || extractMarketInfo(compareSession.prompt).naics || "Report 2";
      
      const { data, error } = await supabase.functions.invoke('compare-research', {
        body: {
          report1: selectedForCompare.report_markdown,
          report2: compareSession.report_markdown,
          report1Title,
          report2Title,
          report1Id: selectedForCompare.id,
          report2Id: compareSession.id,
          forceRegenerate,
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);
      
      setAiComparison(data.comparison);
      if (forceRegenerate) {
        toast.success("Comparison regenerated");
      } else if (data.cached) {
        toast.success("Loaded cached comparison");
      } else {
        toast.success("AI comparison generated");
      }
    } catch (error) {
      console.error("Error generating comparison:", error);
      toast.error(error instanceof Error ? error.message : "Failed to generate comparison");
    } finally {
      setIsGeneratingComparison(false);
    }
  };

  const copyComparison = async () => {
    try {
      await navigator.clipboard.writeText(aiComparison);
      toast.success("Comparison copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const downloadComparison = () => {
    const blob = new Blob([aiComparison], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comparison-${format(new Date(), 'yyyy-MM-dd-HHmm')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Comparison downloaded");
  };

  const clearComparison = () => {
    setAiComparison("");
  };

  const extractMarketInfo = (prompt: string) => {
    // Try different prompt patterns
    // Pattern 1: "Research the NAICS Title market in DMA Name"
    const match1 = prompt.match(/Research the (.+?) market in (.+?)(?:\.|$)/);
    if (match1) {
      return { naics: match1[1], dma: match1[2] };
    }
    
    // Pattern 2: Just use the prompt directly if short enough
    if (prompt.length < 100) {
      return { naics: prompt, dma: "" };
    }
    
    // Pattern 3: Truncate long prompts
    return { naics: prompt.substring(0, 50) + "...", dma: "" };
  };

  if (showCompare && selectedForCompare && compareSession) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[95vw] w-[1600px] h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <GitCompare className="h-5 w-5" />
                Compare Research Reports
              </DialogTitle>
              <div className="flex items-center gap-2">
                {!aiComparison ? (
                  <Button 
                    onClick={() => generateAiComparison()} 
                    disabled={isGeneratingComparison}
                    className="gap-2"
                  >
                    {isGeneratingComparison ? (
                      <AnimatedSparkles text="Generating comparison..." variant="onPrimary" />
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate AI Comparison
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="flex items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={() => generateAiComparison(true)} disabled={isGeneratingComparison}>
                          {isGeneratingComparison ? <Sparkles className="h-4 w-4 animate-sparkle-pulse text-primary" /> : <RefreshCw className="h-4 w-4" />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Force regenerate (bypass cache)</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={copyComparison}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Copy to clipboard</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={downloadComparison}>
                          <FileDown className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Save as file</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="outline" size="icon" onClick={clearComparison}>
                          <X className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Clear comparison</TooltipContent>
                    </Tooltip>
                  </div>
                )}
                <Button variant="ghost" size="sm" onClick={cancelCompare}>
                  <X className="h-4 w-4 mr-1" />
                  Back
                </Button>
              </div>
            </div>
            <DialogDescription>
              Side-by-side comparison of two research reports
            </DialogDescription>
          </DialogHeader>
          
          <div className={cn(
            "flex-1 grid gap-4 min-h-0 overflow-hidden",
            aiComparison ? "grid-cols-3" : "grid-cols-2"
          )}>
            {/* Left Report */}
            <div className="flex flex-col min-h-0 border rounded-lg overflow-hidden">
              <div className="p-3 bg-muted/50 border-b flex-shrink-0">
                <p className="text-sm font-medium">
                  {selectedForCompare.custom_name || extractMarketInfo(selectedForCompare.prompt).naics || "Report 1"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {extractMarketInfo(selectedForCompare.prompt).dma || ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(selectedForCompare.created_at), "MMM d, yyyy h:mm a")}
                </p>
              </div>
              <ScrollArea className="flex-1 p-4">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {selectedForCompare.report_markdown}
                  </ReactMarkdown>
                </div>
              </ScrollArea>
            </div>
            
            {/* Right Report */}
            <div className="flex flex-col min-h-0 border rounded-lg overflow-hidden">
              <div className="p-3 bg-muted/50 border-b flex-shrink-0">
                <p className="text-sm font-medium">
                  {compareSession.custom_name || extractMarketInfo(compareSession.prompt).naics || "Report 2"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {extractMarketInfo(compareSession.prompt).dma || ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(compareSession.created_at), "MMM d, yyyy h:mm a")}
                </p>
              </div>
              <ScrollArea className="flex-1 p-4">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {compareSession.report_markdown}
                  </ReactMarkdown>
                </div>
              </ScrollArea>
            </div>
            
            {/* AI Comparison Panel */}
            {aiComparison && (
              <div className="flex flex-col min-h-0 border rounded-lg overflow-hidden border-primary/50 bg-primary/5">
                <div className="p-3 bg-primary/10 border-b flex-shrink-0">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    AI Comparison Summary
                  </p>
                </div>
                <ScrollArea className="flex-1 p-4">
                  <ResearchMarkdown content={aiComparison} />
                </ScrollArea>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[95vw] w-[800px] h-[80vh] flex flex-col">
          <DialogHeader className="flex-shrink-0 pr-8">
            <div className="flex items-center justify-between gap-4">
              <DialogTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Research History
              </DialogTitle>
              {sessions.length > 0 && (
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={() => setShowClearConfirm(true)}
                  className="gap-1 flex-shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear All
                </Button>
              )}
            </div>
            <DialogDescription>
          {selectedForCompare 
            ? "Select another report to compare with" 
            : "View and compare past research reports"}
        </DialogDescription>
      </DialogHeader>

      {/* Search and Date Filter */}
      <div className="flex gap-2 flex-shrink-0">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal w-[200px]",
                !dateRange?.from && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <span className="truncate">
                    {format(dateRange.from, "MMM d")} - {format(dateRange.to, "MMM d")}
                  </span>
                ) : (
                  format(dateRange.from, "MMM d, yyyy")
                )
              ) : (
                <span>Date range</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={setDateRange}
              numberOfMonths={2}
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={showFavoritesOnly ? "default" : "outline"}
              size="icon"
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={cn(
                showFavoritesOnly && "bg-yellow-500 hover:bg-yellow-600 text-white"
              )}
            >
              <Star className={cn("h-4 w-4", showFavoritesOnly && "fill-current")} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {showFavoritesOnly ? "Show all sessions" : "Show favorites only"}
          </TooltipContent>
        </Tooltip>
        {hasActiveFilters && (
          <Button variant="ghost" size="icon" onClick={clearFilters} title="Clear filters">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {selectedForCompare && !showCompare && (
        <div className="flex items-center gap-2 p-2 bg-primary/10 rounded-lg">
          <GitCompare className="h-4 w-4 text-primary" />
          <span className="text-sm flex-1">
            Comparing: <strong>{extractMarketInfo(selectedForCompare.prompt).naics}</strong> 
            {" "}({format(new Date(selectedForCompare.created_at), "MMM d")})
          </span>
          <Button variant="ghost" size="sm" onClick={cancelCompare}>
            Cancel
          </Button>
        </div>
      )}

      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <History className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No research history yet</p>
            <p className="text-sm text-muted-foreground/70">
              Run your first market research to see it here
            </p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            {showFavoritesOnly ? (
              <>
                <Star className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No favorited sessions</p>
                <p className="text-sm text-muted-foreground/70">
                  Star a session to add it to your favorites
                </p>
              </>
            ) : (
              <>
                <Search className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No matching results</p>
                <p className="text-sm text-muted-foreground/70">
                  Try a different search term
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredSessions.map((session) => {
                  const { naics, dma } = extractMarketInfo(session.prompt);
                  const isCurrent = session.id === currentSessionId;
                  const isSelectedForCompare = selectedForCompare?.id === session.id;

                  return (
                    <div
                      key={session.id}
                      className={cn(
                        "p-4 rounded-lg border transition-all",
                        isCurrent && "border-primary/50 bg-primary/5",
                        isSelectedForCompare && "border-primary bg-primary/10",
                        !isCurrent && !isSelectedForCompare && "hover:bg-muted/50"
                      )}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium truncate">
                              {session.custom_name || naics}
                            </p>
                            {isCurrent && (
                              <span className="text-xs px-1.5 py-0.5 bg-primary/20 text-primary rounded">
                                Current
                              </span>
                            )}
                          </div>
                          {session.custom_name && (
                            <p className="text-xs text-muted-foreground truncate">{naics}</p>
                          )}
                          <p className="text-sm text-muted-foreground">{dma}</p>
                          {session.notes && (
                            <p className="text-xs text-muted-foreground/80 mt-1 italic line-clamp-2">
                              {session.notes}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground/70 mt-1">
                            {format(new Date(session.created_at), "MMM d, yyyy 'at' h:mm a")}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {selectedForCompare && !isSelectedForCompare ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => handleCompareWith(session)}
                                  className="gap-1"
                                >
                                  <GitCompare className="h-3.5 w-3.5" />
                                  Compare
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Compare with selected report</TooltipContent>
                            </Tooltip>
                          ) : (
                            <>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleLoadReport(session)}
                                    className="gap-1"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    Load
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Load this report into the editor</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleStartCompare(session)}
                                    className="h-8 w-8"
                                    disabled={sessions.length < 2}
                                  >
                                    <GitCompare className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Compare with another report</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => toggleFavorite(session)}
                                    className={cn(
                                      "h-8 w-8",
                                      session.is_favorite 
                                        ? "text-yellow-500 hover:text-yellow-600" 
                                        : "text-muted-foreground hover:text-yellow-500"
                                    )}
                                  >
                                    <Star className={cn("h-3.5 w-3.5", session.is_favorite && "fill-current")} />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  {session.is_favorite ? "Remove from favorites" : "Add to favorites"}
                                </TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => startEditSession(session)}
                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit name and notes</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setSessionToDelete(session)}
                                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Delete this report</TooltipContent>
                              </Tooltip>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
      </ScrollArea>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Clear All History?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all {sessions.length} research reports and their associated prospects. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isClearing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearHistory}
              disabled={isClearing}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isClearing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Clearing...
                </>
              ) : (
                "Clear All"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Single Session Confirmation */}
      <AlertDialog open={!!sessionToDelete} onOpenChange={(open) => !open && setSessionToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-destructive" />
              Delete Research Report?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this research report and its associated prospects. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSession}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Session Dialog */}
      <Dialog open={!!sessionToEdit} onOpenChange={(open) => !open && setSessionToEdit(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5" />
              Edit Research Report
            </DialogTitle>
            <DialogDescription>
              Add a custom name or notes to help identify this report.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Custom Name</Label>
              <Input
                id="edit-name"
                placeholder="Enter a custom name..."
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                placeholder="Add notes about this research..."
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSessionToEdit(null)} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isSaving} className="gap-2">
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
