import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Bot, ChevronRight, Loader2, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AVAILABLE_MODELS } from "./ModelSelector";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface ComparisonRecord {
  id: string;
  cache_key: string;
  stage_name: string;
  outreach_type: string;
  left_model: string;
  right_model: string;
  created_at: string;
  metrics: {
    leftTime: number;
    rightTime: number;
    leftWordCount: number;
    rightWordCount: number;
  };
}

interface ModelComparisonHistoryProps {
  stageName: string;
  onViewComparison: (leftModel: string, rightModel: string) => void;
}

export function ModelComparisonHistory({ stageName, onViewComparison }: ModelComparisonHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState<ComparisonRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getModelName = (modelId: string): string => {
    const model = AVAILABLE_MODELS.find(m => m.id === modelId);
    return model ? model.name : modelId.split('/').pop() || modelId;
  };

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.from('model_comparison_cache') as any)
        .select('id, cache_key, stage_name, outreach_type, left_model, right_model, created_at, metrics')
        .eq('stage_name', stageName)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setHistory(data || []);
    } catch (err) {
      console.error('Failed to load comparison history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && stageName) {
      loadHistory();
    }
  }, [isOpen, stageName]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.from('model_comparison_cache') as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
      setHistory(prev => prev.filter(h => h.id !== id));
      toast.success('Comparison deleted');
    } catch (err) {
      console.error('Failed to delete comparison:', err);
      toast.error('Failed to delete comparison');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="border rounded-lg">
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-between p-4 h-auto font-normal hover:bg-muted/50"
        >
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" />
            <span className="font-semibold text-sm">Model Comparisons</span>
            {history.length > 0 && (
              <Badge variant="secondary" className="text-xs ml-1">
                {history.length}
              </Badge>
            )}
          </div>
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </CollapsibleTrigger>
      
      <CollapsibleContent>
        <div className="border-t p-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          ) : history.length === 0 ? (
            <div className="py-4 text-center text-sm text-muted-foreground">
              No comparison history yet
            </div>
          ) : (
            <ScrollArea className="h-[180px]">
              <div className="space-y-1">
                {history.map((record) => (
                  <div
                    key={record.id}
                    className="group/item relative flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => onViewComparison(record.left_model, record.right_model)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 text-xs font-medium truncate">
                        <span className="text-red-600 dark:text-red-400 truncate">
                          {getModelName(record.left_model)}
                        </span>
                        <span className="text-muted-foreground shrink-0">vs</span>
                        <span className="text-emerald-600 dark:text-emerald-400 truncate">
                          {getModelName(record.right_model)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                        <span>{formatDate(record.created_at)}</span>
                        {record.metrics && (
                          <span className="truncate">
                            {record.metrics.leftWordCount} vs {record.metrics.rightWordCount} words
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0 opacity-0 group-hover/item:opacity-100 transition-opacity"
                      onClick={(e) => handleDelete(record.id, e)}
                      aria-label="Delete comparison"
                      title="Delete"
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
