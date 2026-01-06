import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Minus, Plus } from "lucide-react";

interface PromptDiffProps {
  leftTitle: string;
  leftSubtitle?: string;
  leftContent: string;
  rightTitle: string;
  rightSubtitle?: string;
  rightContent: string;
  onBack?: () => void;
}

export function PromptDiff({
  leftTitle,
  leftSubtitle,
  leftContent,
  rightTitle,
  rightSubtitle,
  rightContent,
  onBack
}: PromptDiffProps) {
  const leftLines = leftContent.split('\n');
  const rightLines = rightContent.split('\n');
  
  const maxLines = Math.max(leftLines.length, rightLines.length);
  const diffLines: { type: 'same' | 'removed' | 'added' | 'changed'; leftLine?: string; rightLine?: string }[] = [];
  
  for (let i = 0; i < maxLines; i++) {
    const leftLine = leftLines[i];
    const rightLine = rightLines[i];
    
    if (leftLine === rightLine) {
      diffLines.push({ type: 'same', leftLine, rightLine });
    } else if (leftLine === undefined) {
      diffLines.push({ type: 'added', rightLine });
    } else if (rightLine === undefined) {
      diffLines.push({ type: 'removed', leftLine });
    } else {
      diffLines.push({ type: 'changed', leftLine, rightLine });
    }
  }

  // Count changes
  const changedCount = diffLines.filter(l => l.type !== 'same').length;

  return (
    <div className="space-y-4">
      {onBack && (
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 text-red-600 dark:text-red-400 rounded-md">
            <Minus className="h-3 w-3" />
            <span className="font-medium text-sm">{leftTitle}</span>
            {leftSubtitle && (
              <span className="text-xs text-muted-foreground">{leftSubtitle}</span>
            )}
          </div>
          <span className="text-muted-foreground">vs</span>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-md">
            <Plus className="h-3 w-3" />
            <span className="font-medium text-sm">{rightTitle}</span>
            {rightSubtitle && (
              <span className="text-xs text-muted-foreground">{rightSubtitle}</span>
            )}
          </div>
        </div>
        <span className="text-xs text-muted-foreground">
          {changedCount} line{changedCount !== 1 ? 's' : ''} changed
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Left (old) version */}
        <div className="rounded-lg border border-red-500/30 bg-red-500/5 overflow-hidden">
          <div className="px-3 py-1.5 bg-red-500/10 border-b border-red-500/20 flex items-center gap-2">
            <Minus className="h-3 w-3 text-red-500" />
            <span className="font-medium text-red-600 dark:text-red-400 text-xs uppercase tracking-wide">
              {leftTitle}
            </span>
          </div>
          <ScrollArea className="h-[400px]">
            <div className="p-3 font-mono text-xs leading-relaxed">
              {diffLines.map((line, i) => {
                if (line.type === 'same') {
                  return <div key={i} className="text-muted-foreground py-0.5">{line.leftLine || '\u00A0'}</div>;
                }
                if (line.type === 'removed' || line.type === 'changed') {
                  return (
                    <div key={i} className="bg-red-500/20 text-red-600 dark:text-red-400 py-0.5 px-1 -mx-1 rounded">
                      {line.leftLine || '\u00A0'}
                    </div>
                  );
                }
                return <div key={i} className="py-0.5">{'\u00A0'}</div>;
              })}
            </div>
          </ScrollArea>
        </div>
        
        {/* Right (new) version */}
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 overflow-hidden">
          <div className="px-3 py-1.5 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center gap-2">
            <Plus className="h-3 w-3 text-emerald-500" />
            <span className="font-medium text-emerald-600 dark:text-emerald-400 text-xs uppercase tracking-wide">
              {rightTitle}
            </span>
          </div>
          <ScrollArea className="h-[400px]">
            <div className="p-3 font-mono text-xs leading-relaxed">
              {diffLines.map((line, i) => {
                if (line.type === 'same') {
                  return <div key={i} className="text-muted-foreground py-0.5">{line.rightLine || '\u00A0'}</div>;
                }
                if (line.type === 'added' || line.type === 'changed') {
                  return (
                    <div key={i} className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 py-0.5 px-1 -mx-1 rounded">
                      {line.rightLine || '\u00A0'}
                    </div>
                  );
                }
                return <div key={i} className="py-0.5">{'\u00A0'}</div>;
              })}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
