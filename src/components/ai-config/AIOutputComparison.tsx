import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Sparkles, Minus, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface AIOutputComparisonProps {
  stageName: string;
  outreachType: string;
  prompt: string;
  dataSources: string[];
  toneOfVoice: string;
  customTone?: string;
  emailTemplate?: string;
  leftPrompt: string;
  leftTitle: string;
  rightPrompt: string;
  rightTitle: string;
  model: string;
}

interface GeneratedOutput {
  subject?: string;
  body?: string;
  coldCall?: string;
  voicemail?: string;
  post?: string;
}

export function AIOutputComparison({
  stageName,
  outreachType,
  prompt,
  dataSources,
  toneOfVoice,
  customTone,
  emailTemplate,
  leftPrompt,
  leftTitle,
  rightPrompt,
  rightTitle,
  model
}: AIOutputComparisonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [leftOutput, setLeftOutput] = useState<GeneratedOutput | null>(null);
  const [rightOutput, setRightOutput] = useState<GeneratedOutput | null>(null);

  const generateWithPrompt = async (systemPrompt: string): Promise<GeneratedOutput> => {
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

    if (error) throw error;
    return data as GeneratedOutput;
  };

  const handleCompare = async () => {
    setIsGenerating(true);
    setLeftOutput(null);
    setRightOutput(null);

    try {
      // Generate both outputs in parallel
      const [left, right] = await Promise.all([
        generateWithPrompt(leftPrompt),
        generateWithPrompt(rightPrompt)
      ]);

      setLeftOutput(left);
      setRightOutput(right);
    } catch (error) {
      console.error('Error generating outputs:', error);
      toast.error('Failed to generate AI outputs for comparison');
    } finally {
      setIsGenerating(false);
    }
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

  return (
    <div className="space-y-4 border rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Compare AI Output</h3>
          <p className="text-xs text-muted-foreground">
            Generate content with both prompts to compare results
          </p>
        </div>
        <Button
          onClick={handleCompare}
          disabled={isGenerating}
          size="sm"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              {leftOutput ? 'Regenerate' : 'Compare AI Output'}
            </>
          )}
        </Button>
      </div>

      {(leftOutput || rightOutput || isGenerating) && (
        <div className="grid grid-cols-2 gap-4">
          {/* Left output */}
          <div className="rounded-lg border border-red-500/30 bg-red-500/5 overflow-hidden">
            <div className="px-3 py-1.5 bg-red-500/10 border-b border-red-500/20 flex items-center gap-2">
              <Minus className="h-3 w-3 text-red-500" />
              <span className="font-medium text-red-600 dark:text-red-400 text-xs uppercase tracking-wide">
                {leftTitle}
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

          {/* Right output */}
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 overflow-hidden">
            <div className="px-3 py-1.5 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center gap-2">
              <Plus className="h-3 w-3 text-emerald-500" />
              <span className="font-medium text-emerald-600 dark:text-emerald-400 text-xs uppercase tracking-wide">
                {rightTitle}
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
  );
}
