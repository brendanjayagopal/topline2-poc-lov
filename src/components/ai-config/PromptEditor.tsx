import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Save, RotateCcw, AlertTriangle, Check, RefreshCw, Sparkles } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface PromptEditorProps {
  value: string;
  defaultValue: string;
  savedValue: string | null;
  onChange: (value: string) => void;
  onSave: () => Promise<void>;
  onReset: () => Promise<void>;
  onRefresh?: () => Promise<void>;
  onCompareToDefault?: () => void;
  onDraftWithAI?: () => Promise<void>;
  isRefreshing?: boolean;
  isDraftingWithAI?: boolean;
  disabled?: boolean;
}

export function PromptEditor({
  value,
  defaultValue,
  savedValue,
  onChange,
  onSave,
  onReset,
  onRefresh,
  onCompareToDefault,
  onDraftWithAI,
  isRefreshing = false,
  isDraftingWithAI = false,
  disabled
}: PromptEditorProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);

  const hasChangesFromDefault = value !== defaultValue;
  const hasUnsavedChanges = value !== (savedValue || defaultValue);
  
  // Calculate character, word, and estimated token counts
  const charCount = value.length;
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  // Estimate tokens: ~4 characters per token for English text
  const estimatedTokens = Math.ceil(charCount / 4);

  // Sync scroll between textarea and highlight layer
  const handleScroll = () => {
    if (textareaRef.current && highlightRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave();
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setIsResetting(true);
    try {
      await onReset();
    } finally {
      setIsResetting(false);
    }
  };

  // Highlight parameters in the text
  const renderHighlightedText = (text: string) => {
    const parts = text.split(/(\{\{[^}]*\}\})/g);
    return parts.map((part, i) => {
      if (part.startsWith('{{') && part.endsWith('}}')) {
        return (
          <span 
            key={i} 
            className="bg-violet-500/30 text-violet-600 dark:text-violet-400 rounded-sm"
          >
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Label className="text-sm font-semibold">System Prompt</Label>
          {onDraftWithAI && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs gap-1.5"
                  onClick={onDraftWithAI}
                  disabled={disabled || isDraftingWithAI || !value.trim()}
                >
                  <Sparkles 
                    className={cn(
                      "h-3.5 w-3.5",
                      isDraftingWithAI && "animate-pulse text-primary"
                    )}
                    style={isDraftingWithAI ? { filter: 'drop-shadow(0 0 6px hsl(var(--primary)))' } : undefined}
                  />
                  {isDraftingWithAI ? "Optimizing..." : "Draft with AI"}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Use AI to optimize and refine this prompt</TooltipContent>
            </Tooltip>
          )}
          {onRefresh && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={onRefresh}
                  disabled={disabled || isRefreshing}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Refresh from server</TooltipContent>
            </Tooltip>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {hasChangesFromDefault ? (
            <span className="flex items-center gap-1 text-amber-500">
              <AlertTriangle className="h-3 w-3" />
              Modified from default
            </span>
          ) : savedValue ? (
            <span className="flex items-center gap-1 text-emerald-500">
              <Check className="h-3 w-3" />
              Custom prompt saved
            </span>
          ) : (
            <span>Using default prompt</span>
          )}
        </div>
      </div>

      {hasChangesFromDefault && (
        <Alert variant="destructive" className="border-amber-500/50 bg-amber-500/10 py-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <AlertDescription className="text-amber-700 dark:text-amber-300 text-xs">
            <strong>Warning:</strong> Editing the system prompt may affect parameter preservation and AI output quality.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-1">
        <div className="relative min-h-[400px] rounded-md border border-input bg-background">
          {/* Highlight layer - displays behind the textarea */}
          <div
            ref={highlightRef}
            className="absolute inset-0 p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words overflow-hidden pointer-events-none"
            aria-hidden="true"
          >
            {renderHighlightedText(value)}
          </div>
          {/* Transparent textarea for input */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            disabled={disabled}
            className={cn(
              "relative w-full h-full min-h-[400px] p-3 font-mono text-sm leading-relaxed resize-none",
              "bg-transparent caret-foreground",
              "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-md",
              "placeholder:text-muted-foreground",
              disabled && "cursor-not-allowed opacity-50",
              // Make text transparent so highlight layer shows through, but keep caret visible
              "text-transparent selection:bg-primary/20"
            )}
            placeholder="Enter your custom system prompt..."
            style={{ caretColor: 'hsl(var(--foreground))' }}
          />
        </div>
        <div className="flex justify-end text-xs text-muted-foreground">
          <span>{charCount.toLocaleString()} characters · {wordCount.toLocaleString()} words · ~{estimatedTokens.toLocaleString()} tokens</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t">
        <div className="text-sm text-muted-foreground">
          {hasUnsavedChanges ? (
            <span className="text-amber-500">You have unsaved changes</span>
          ) : savedValue ? (
            <span className="text-emerald-500">Custom system prompt is saved</span>
          ) : (
            <span>Using default system prompt</span>
          )}
        </div>
        <div className="flex gap-2">
          {hasChangesFromDefault && onCompareToDefault && (
            <Button
              variant="outline"
              size="sm"
              onClick={onCompareToDefault}
            >
              Compare to Default
            </Button>
          )}
          {hasChangesFromDefault && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={disabled || isResetting}
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              {isResetting ? 'Resetting...' : 'Restore Default'}
            </Button>
          )}
          <Button
            size="sm"
            onClick={handleSave}
            disabled={disabled || !hasUnsavedChanges || isSaving}
          >
            <Save className="h-4 w-4 mr-1" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
