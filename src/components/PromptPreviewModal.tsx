import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Copy, Check, Bot, Database, Hash, Settings2, Sparkles, Loader2, Cpu, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { supabase } from '@/integrations/supabase/client';

interface PromptPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stageName: string;
  outreachType: string;
  prompt: string;
  dataSources: string[];
  toneOfVoice: string;
  customTone?: string;
  emailTemplate?: string;
  customSystemPrompt?: string | null;
  onTestGeneration?: () => void;
  isGenerating?: boolean;
}

// Syntax highlighting component for prompt content
const HighlightedPrompt = ({ content }: { content: string }) => {
  const highlightContent = (text: string) => {
    const lines = text.split('\n');
    
    return lines.map((line, index) => {
      if (line.startsWith('## ')) {
        return (
          <div key={index} className="text-primary font-semibold mt-3 mb-1">
            {line}
          </div>
        );
      }
      
      if (/^\d+\.\s/.test(line)) {
        const match = line.match(/^(\d+\.)\s(.*)$/);
        if (match) {
          return (
            <div key={index} className="ml-2">
              <span className="text-amber-500 dark:text-amber-400 font-medium">{match[1]}</span>
              <span className="text-foreground"> {highlightParameters(match[2])}</span>
            </div>
          );
        }
      }
      
      if (line.startsWith('- ')) {
        return (
          <div key={index} className="ml-2">
            <span className="text-emerald-500 dark:text-emerald-400">•</span>
            <span className="text-foreground"> {highlightParameters(line.slice(2))}</span>
          </div>
        );
      }
      
      return (
        <div key={index} className="text-foreground/90">
          {highlightParameters(line)}
        </div>
      );
    });
  };

  const highlightParameters = (text: string) => {
    const parts = text.split(/(\{\{[^}]+\}\})/g);
    return parts.map((part, i) => {
      if (part.startsWith('{{') && part.endsWith('}}')) {
        return (
          <span key={i} className="bg-violet-500/20 text-violet-600 dark:text-violet-400 px-1 rounded font-mono text-xs">
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="font-mono text-sm leading-relaxed">
      {highlightContent(content)}
    </div>
  );
};

export function PromptPreviewModal({
  open,
  onOpenChange,
  stageName,
  outreachType,
  prompt,
  dataSources,
  toneOfVoice,
  customTone,
  emailTemplate,
  customSystemPrompt,
  onTestGeneration,
  isGenerating = false,
}: PromptPreviewModalProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string>('Loading...');
  const [aiModel, setAiModel] = useState<string>('');
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(false);

  // Fetch the actual system prompt from the edge function
  const fetchSystemPrompt = useCallback(async () => {
    setIsLoadingPrompt(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-email', {
        body: {
          prompt,
          dataSources,
          emailTemplate: emailTemplate || 'standard',
          toneOfVoice,
          customTone,
          stageName,
          outreachType,
          previewOnly: true
        }
      });

      if (error) {
        console.error('Error fetching system prompt:', error);
        setSystemPrompt('Error loading system prompt. Please try again.');
        return;
      }

      if (data?.systemPrompt) {
        setSystemPrompt(data.systemPrompt);
        setAiModel(data.model || 'google/gemini-2.5-flash');
      } else {
        setSystemPrompt('No system prompt returned from the server.');
        setAiModel('');
      }
    } catch (err) {
      console.error('Error fetching system prompt:', err);
      setSystemPrompt('Error loading system prompt. Please try again.');
    } finally {
      setIsLoadingPrompt(false);
    }
  }, [prompt, dataSources, emailTemplate, toneOfVoice, customTone, stageName, outreachType]);

  useEffect(() => {
    if (!open) return;
    fetchSystemPrompt();
  }, [open, fetchSystemPrompt]);

  const handleRefresh = () => {
    toast.info('Refreshing system prompt...');
    fetchSystemPrompt();
  };

  const fullPrompt = `=== SYSTEM PROMPT ===\n\n${systemPrompt}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullPrompt);
    setCopied(true);
    toast.success('Prompt copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfigure = () => {
    onOpenChange(false);
    navigate(`/ai-config?stage=${encodeURIComponent(stageName)}&type=${encodeURIComponent(outreachType)}`);
  };

  const getOutreachTypeLabel = (type: string) => {
    switch (type) {
      case 'call':
      case 'Call / Voicemail': 
        return 'Call / Voicemail Script';
      case 'presentation':
      case 'PowerPoint Presentation': 
        return 'Presentation';
      case 'email':
      case 'Email':
      default: 
        return 'Email';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>AI Prompt Preview: {stageName}</span>
            <div className="flex items-center gap-2 pr-8">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefresh}
                    disabled={isLoadingPrompt}
                  >
                    <RefreshCw className={`h-4 w-4 ${isLoadingPrompt ? 'animate-spin' : ''}`} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Refresh prompt from server</TooltipContent>
              </Tooltip>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                disabled={isLoadingPrompt}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleConfigure}
              >
                <Settings2 className="h-4 w-4 mr-2" />
                Configure
              </Button>
              {onTestGeneration && (
                <Button
                  size="sm"
                  onClick={() => {
                    onTestGeneration();
                    onOpenChange(false);
                  }}
                  disabled={isGenerating}
                  className="bg-primary hover:bg-primary/90"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Test AI Generation
                    </>
                  )}
                </Button>
              )}
            </div>
          </DialogTitle>
          <DialogDescription>
            This is the exact system prompt that will be sent to the AI when generating {getOutreachTypeLabel(outreachType).toLowerCase()} content.
            {customSystemPrompt && (
              <span className="ml-2 text-amber-500">(Using custom system prompt)</span>
            )}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Config badges */}
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="px-2 py-1 bg-primary/10 text-primary rounded-md flex items-center gap-1.5">
              <Hash className="h-3 w-3" />
              Type: {getOutreachTypeLabel(outreachType)}
            </span>
            <span className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md">
              Tone: {toneOfVoice === 'custom' && customTone ? customTone : toneOfVoice || 'Not set'}
            </span>
            <span className="px-2 py-1 bg-muted text-muted-foreground rounded-md flex items-center gap-1.5">
              <Database className="h-3 w-3" />
              Data Sources: {dataSources.length}
            </span>
            {aiModel && (
              <span className="px-2 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-md flex items-center gap-1.5">
                <Cpu className="h-3 w-3" />
                Model: {aiModel.replace('google/', '').replace('openai/', '')}
              </span>
            )}
          </div>
          
          <ScrollArea className="h-[50vh]">
            <div className="space-y-4 pr-4">
              {/* System Prompt Section */}
              <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 overflow-hidden">
                <div className="px-4 py-2 bg-blue-500/10 border-b border-blue-500/20 flex items-center gap-2">
                  <Bot className="h-4 w-4 text-blue-500" />
                  <span className="font-semibold text-blue-600 dark:text-blue-400 text-sm uppercase tracking-wide">
                    System Prompt
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {isLoadingPrompt ? 'Loading from server...' : 'Fetched from edge function (read-only)'}
                  </span>
                </div>
                <div className="p-4">
                  {isLoadingPrompt ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Fetching system prompt from server...</span>
                    </div>
                  ) : (
                    <HighlightedPrompt content={systemPrompt} />
                  )}
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-2 border-t">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1.5 cursor-help">
                      <span className="bg-violet-500/20 text-violet-600 dark:text-violet-400 px-1 rounded font-mono">{"{{param}}"}</span>
                      <span>Dynamic parameters</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs">
                    <p>Placeholders like <code className="bg-muted px-1 rounded">{"{{company_name}}"}</code> are automatically replaced with real values when generating content.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
