import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, Minus, Plus, Clock, FileText, TrendingUp, TrendingDown, Equal, History, Download, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AVAILABLE_MODELS } from "./ModelSelector";
import { ShareModelComparisonModal } from "./ShareModelComparisonModal";
import jsPDF from "jspdf";

interface AIModelComparisonProps {
  stageName: string;
  outreachType: string;
  prompt: string;
  dataSources: string[];
  toneOfVoice: string;
  customTone?: string;
  emailTemplate?: string;
  systemPrompt: string;
  leftModel: string;
  rightModel: string;
}

interface GeneratedOutput {
  subject?: string;
  body?: string;
  coldCall?: string;
  voicemail?: string;
  post?: string;
}

interface ComparisonMetrics {
  leftLength: number;
  rightLength: number;
  leftTime: number;
  rightTime: number;
  leftWordCount: number;
  rightWordCount: number;
}

// Simple hash function for cache key generation
const hashString = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
};

export function AIModelComparison({
  stageName,
  outreachType,
  prompt,
  dataSources,
  toneOfVoice,
  customTone,
  emailTemplate,
  systemPrompt,
  leftModel,
  rightModel
}: AIModelComparisonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [leftOutput, setLeftOutput] = useState<GeneratedOutput | null>(null);
  const [rightOutput, setRightOutput] = useState<GeneratedOutput | null>(null);
  const [metrics, setMetrics] = useState<ComparisonMetrics | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);
  const [cacheDate, setCacheDate] = useState<string | null>(null);
  const [currentCacheKey, setCurrentCacheKey] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const getModelName = (modelId: string): string => {
    const model = AVAILABLE_MODELS.find(m => m.id === modelId);
    return model ? model.name : modelId;
  };

  // Generate cache key from all relevant inputs
  const generateCacheKey = useCallback((): string => {
    const inputString = JSON.stringify({
      stageName,
      outreachType,
      leftModel,
      rightModel,
      systemPrompt
    });
    return hashString(inputString);
  }, [stageName, outreachType, leftModel, rightModel, systemPrompt]);

  const checkCache = useCallback(async (): Promise<boolean> => {
    const cacheKey = generateCacheKey();
    
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.from('model_comparison_cache') as any)
        .select('*')
        .eq('cache_key', cacheKey)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      if (error) {
        console.error('Cache check error:', error);
        return false;
      }

      if (data) {
        setLeftOutput(data.left_output as unknown as GeneratedOutput);
        setRightOutput(data.right_output as unknown as GeneratedOutput);
        setMetrics(data.metrics as unknown as ComparisonMetrics);
        setIsFromCache(true);
        setCacheDate(data.created_at);
        setCurrentCacheKey(cacheKey);
        return true;
      }
    } catch (err) {
      console.error('Cache check failed:', err);
    }
    
    return false;
  }, [generateCacheKey]);

  const saveToCache = async (leftOut: GeneratedOutput, rightOut: GeneratedOutput, metricsData: ComparisonMetrics) => {
    const cacheKey = generateCacheKey();
    const systemPromptHash = hashString(systemPrompt);

    try {
      // First try to delete existing cache entry, then insert new one
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('model_comparison_cache') as any)
        .delete()
        .eq('cache_key', cacheKey);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.from('model_comparison_cache') as any).insert({
          cache_key: cacheKey,
          stage_name: stageName,
          outreach_type: outreachType,
          left_model: leftModel,
          right_model: rightModel,
          system_prompt_hash: systemPromptHash,
          left_output: leftOut,
          right_output: rightOut,
          metrics: metricsData,
          created_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        });
    } catch (err) {
      console.error('Failed to save to cache:', err);
    }
  };

  const generateWithModel = async (model: string): Promise<{ output: GeneratedOutput; time: number }> => {
    const startTime = performance.now();
    
    const { data, error } = await supabase.functions.invoke('generate-email', {
      body: {
        prompt,
        dataSources,
        emailTemplate: emailTemplate || "1",
        toneOfVoice,
        customTone,
        stageName,
        outreachType,
        customSystemPrompt: systemPrompt,
        model
      }
    });

    const endTime = performance.now();
    
    if (error) throw error;
    return { output: data as GeneratedOutput, time: endTime - startTime };
  };

  const getOutputText = (output: GeneratedOutput | null): string => {
    if (!output) return '';
    
    if (outreachType === 'Call / Voicemail') {
      return `COLD CALL:\n${output.coldCall || ''}\n\nVOICEMAIL:\n${output.voicemail || ''}`;
    }
    if (outreachType === 'Social Media') {
      return output.post || '';
    }
    return `SUBJECT: ${output.subject || ''}\n\nBODY:\n${output.body || ''}`;
  };

  const countWords = (text: string): number => {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  const handleCompare = useCallback(async (skipCache = false) => {
    // Check cache first unless explicitly skipping
    if (!skipCache) {
      const foundInCache = await checkCache();
      if (foundInCache) {
        toast.success('Loaded from previous comparison');
        return;
      }
    }

    setIsGenerating(true);
    setLeftOutput(null);
    setRightOutput(null);
    setMetrics(null);
    setIsFromCache(false);
    setCacheDate(null);
    setCurrentCacheKey(null);

    try {
      // Generate both outputs in parallel with different models
      const [leftResult, rightResult] = await Promise.all([
        generateWithModel(leftModel),
        generateWithModel(rightModel)
      ]);

      setLeftOutput(leftResult.output);
      setRightOutput(rightResult.output);

      const leftText = getOutputText(leftResult.output);
      const rightText = getOutputText(rightResult.output);

      const newMetrics: ComparisonMetrics = {
        leftLength: leftText.length,
        rightLength: rightText.length,
        leftTime: leftResult.time,
        rightTime: rightResult.time,
        leftWordCount: countWords(leftText),
        rightWordCount: countWords(rightText)
      };

      setMetrics(newMetrics);

      // Save to cache for future use and store the cache key
      const cacheKey = generateCacheKey();
      setCurrentCacheKey(cacheKey);
      await saveToCache(leftResult.output, rightResult.output, newMetrics);
    } catch (error) {
      console.error('Error generating outputs:', error);
      toast.error('Failed to generate AI outputs for comparison');
    } finally {
      setIsGenerating(false);
    }
  }, [leftModel, rightModel, checkCache, prompt, dataSources, emailTemplate, toneOfVoice, customTone, stageName, outreachType, systemPrompt]);

  // Auto-generate on mount
  useEffect(() => {
    handleCompare();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const leftText = getOutputText(leftOutput);
  const rightText = getOutputText(rightOutput);

  // Simple line diff
  const createDiff = (left: string, right: string) => {
    const leftLines = left.split('\n');
    const rightLines = right.split('\n');
    const maxLines = Math.max(leftLines.length, rightLines.length);
    const diffs: { type: 'same' | 'different'; leftLine?: string; rightLine?: string }[] = [];

    for (let i = 0; i < maxLines; i++) {
      const leftLine = leftLines[i];
      const rightLine = rightLines[i];
      
      if (leftLine === rightLine) {
        diffs.push({ type: 'same', leftLine, rightLine });
      } else {
        diffs.push({ type: 'different', leftLine, rightLine });
      }
    }

    return diffs;
  };

  const diffs = leftOutput && rightOutput ? createDiff(leftText, rightText) : [];

  const getComparisonIcon = (left: number, right: number) => {
    if (left < right) return <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />;
    if (left > right) return <TrendingDown className="h-3.5 w-3.5 text-red-500" />;
    return <Equal className="h-3.5 w-3.5 text-muted-foreground" />;
  };

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const getTimeDiff = (left: number, right: number) => {
    const diff = right - left;
    const percentage = ((diff / left) * 100).toFixed(0);
    if (Math.abs(diff) < 100) return 'Similar';
    if (diff > 0) return `${percentage}% faster`;
    return `${Math.abs(Number(percentage))}% slower`;
  };

  const getLengthDiff = (left: number, right: number) => {
    const diff = right - left;
    const percentage = ((diff / left) * 100).toFixed(0);
    if (Math.abs(diff) < 10) return 'Similar';
    if (diff > 0) return `${percentage}% longer`;
    return `${Math.abs(Number(percentage))}% shorter`;
  };

  const formatCacheDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const exportToPdf = () => {
    if (!leftOutput || !rightOutput || !metrics) return;

    const leftModelName = getModelName(leftModel);
    const rightModelName = getModelName(rightModel);
    const leftContent = getOutputText(leftOutput);
    const rightContent = getOutputText(rightOutput);

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - 2 * margin;
    let y = 20;

    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('AI Model Comparison Report', margin, y);
    y += 12;

    // Metadata
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Stage: ${stageName} | Outreach Type: ${outreachType}`, margin, y);
    y += 6;
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, y);
    y += 12;

    // Metrics table header
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Comparison Metrics', margin, y);
    y += 8;

    // Metrics
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const metricsData = [
      ['Metric', leftModelName, rightModelName, 'Difference'],
      ['Response Time', formatTime(metrics.leftTime), formatTime(metrics.rightTime), getTimeDiff(metrics.leftTime, metrics.rightTime)],
      ['Word Count', metrics.leftWordCount.toString(), metrics.rightWordCount.toString(), getLengthDiff(metrics.leftWordCount, metrics.rightWordCount)],
      ['Characters', metrics.leftLength.toString(), metrics.rightLength.toString(), getLengthDiff(metrics.leftLength, metrics.rightLength)]
    ];

    const colWidths = [35, 45, 45, 35];
    metricsData.forEach((row, rowIdx) => {
      let x = margin;
      row.forEach((cell, colIdx) => {
        if (rowIdx === 0) doc.setFont('helvetica', 'bold');
        else doc.setFont('helvetica', 'normal');
        doc.text(cell, x, y);
        x += colWidths[colIdx];
      });
      y += 6;
    });
    y += 8;

    // Left model output
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`${leftModelName} Output`, margin, y);
    y += 6;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const leftLines = doc.splitTextToSize(leftContent, contentWidth);
    leftLines.forEach((line: string) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += 5;
    });
    y += 10;

    // Right model output
    if (y > 240) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`${rightModelName} Output`, margin, y);
    y += 6;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const rightLines = doc.splitTextToSize(rightContent, contentWidth);
    rightLines.forEach((line: string) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += 5;
    });

    doc.save(`model-comparison-${stageName.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF exported successfully');
  };

  return (
    <>
    <div className="space-y-4 border rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Compare AI Models</h3>
          <p className="text-xs text-muted-foreground">
            Generate content with {getModelName(leftModel)} vs {getModelName(rightModel)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isFromCache && cacheDate && (
            <Badge variant="outline" className="text-xs gap-1">
              <History className="h-3 w-3" />
              Cached: {formatCacheDate(cacheDate)}
            </Badge>
          )}
          {leftOutput && rightOutput && metrics && (
            <>
              <Button
                onClick={() => setShowShareModal(true)}
                size="sm"
                variant="outline"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button
                onClick={exportToPdf}
                size="sm"
                variant="outline"
              >
                <Download className="h-4 w-4 mr-2" />
                PDF
              </Button>
            </>
          )}
          <Button
            onClick={() => handleCompare(true)}
            disabled={isGenerating}
            size="sm"
            variant={isFromCache ? "default" : "outline"}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                {isFromCache ? 'Regenerate Fresh' : 'Regenerate'}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Summary Metrics Card */}
      {metrics && (
        <Card className="bg-muted/50">
          <CardContent className="pt-4 pb-3">
            <div className="grid grid-cols-3 gap-4">
              {/* Response Time */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  Response Time
                  {isFromCache && <span className="text-muted-foreground/60">(from cache)</span>}
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <span className="font-medium text-red-600 dark:text-red-400">{formatTime(metrics.leftTime)}</span>
                    <span className="text-muted-foreground mx-1">vs</span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">{formatTime(metrics.rightTime)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    {getComparisonIcon(metrics.leftTime, metrics.rightTime)}
                    <span className="text-muted-foreground">{getTimeDiff(metrics.leftTime, metrics.rightTime)}</span>
                  </div>
                </div>
              </div>

              {/* Word Count */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" />
                  Word Count
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <span className="font-medium text-red-600 dark:text-red-400">{metrics.leftWordCount}</span>
                    <span className="text-muted-foreground mx-1">vs</span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">{metrics.rightWordCount}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    {getComparisonIcon(metrics.leftWordCount, metrics.rightWordCount)}
                    <span className="text-muted-foreground">{getLengthDiff(metrics.leftWordCount, metrics.rightWordCount)}</span>
                  </div>
                </div>
              </div>

              {/* Character Count */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <FileText className="h-3.5 w-3.5" />
                  Character Count
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <span className="font-medium text-red-600 dark:text-red-400">{metrics.leftLength}</span>
                    <span className="text-muted-foreground mx-1">vs</span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">{metrics.rightLength}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    {getComparisonIcon(metrics.leftLength, metrics.rightLength)}
                    <span className="text-muted-foreground">{getLengthDiff(metrics.leftLength, metrics.rightLength)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {(leftOutput || rightOutput || isGenerating) && (
        <div className="grid grid-cols-2 gap-4">
          {/* Left output - primary model */}
          <div className="rounded-lg border border-red-500/30 bg-red-500/5 overflow-hidden">
            <div className="px-3 py-1.5 bg-red-500/10 border-b border-red-500/20 flex items-center gap-2">
              <Minus className="h-3 w-3 text-red-500" />
              <span className="font-medium text-red-600 dark:text-red-400 text-xs uppercase tracking-wide">
                {getModelName(leftModel)}
              </span>
            </div>
            <ScrollArea className="h-[300px]">
              <div className="p-3 font-mono text-xs leading-relaxed">
                {isGenerating && !leftOutput ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Generating...
                  </div>
                ) : leftOutput ? (
                  diffs.map((diff, i) => {
                    if (diff.type === 'same') {
                      return <div key={i} className="text-muted-foreground py-0.5">{diff.leftLine || '\u00A0'}</div>;
                    }
                    return (
                      <div key={i} className="bg-red-500/20 text-red-600 dark:text-red-400 py-0.5 px-1 -mx-1 rounded">
                        {diff.leftLine || '\u00A0'}
                      </div>
                    );
                  })
                ) : null}
              </div>
            </ScrollArea>
          </div>

          {/* Right output - alternate model */}
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 overflow-hidden">
            <div className="px-3 py-1.5 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center gap-2">
              <Plus className="h-3 w-3 text-emerald-500" />
              <span className="font-medium text-emerald-600 dark:text-emerald-400 text-xs uppercase tracking-wide">
                {getModelName(rightModel)}
              </span>
            </div>
            <ScrollArea className="h-[300px]">
              <div className="p-3 font-mono text-xs leading-relaxed">
                {isGenerating && !rightOutput ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Generating...
                  </div>
                ) : rightOutput ? (
                  diffs.map((diff, i) => {
                    if (diff.type === 'same') {
                      return <div key={i} className="text-muted-foreground py-0.5">{diff.rightLine || '\u00A0'}</div>;
                    }
                    return (
                      <div key={i} className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 py-0.5 px-1 -mx-1 rounded">
                        {diff.rightLine || '\u00A0'}
                      </div>
                    );
                  })
                ) : null}
              </div>
            </ScrollArea>
          </div>
        </div>
      )}
    </div>

      <ShareModelComparisonModal
        open={showShareModal}
        onOpenChange={setShowShareModal}
        cacheKey={currentCacheKey || generateCacheKey()}
        leftModelName={getModelName(leftModel)}
        rightModelName={getModelName(rightModel)}
        stageName={stageName}
      />
    </>
  );
}
