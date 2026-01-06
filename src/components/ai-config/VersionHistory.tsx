import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, GitCompare, RotateCcw, MessageSquare, ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface PromptVersion {
  id: string;
  stage_name: string;
  prompt: string;
  version_number: number;
  created_at: string;
  created_by: string;
  notes: string | null;
}

interface VersionHistoryProps {
  stageName: string;
  currentPrompt: string;
  onRestore: (version: PromptVersion) => void;
  onCompare: (version1: PromptVersion, version2: PromptVersion) => void;
  disabled?: boolean;
}

export function VersionHistory({
  stageName,
  currentPrompt,
  onRestore,
  onCompare,
  disabled
}: VersionHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [versions, setVersions] = useState<PromptVersion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedVersions, setSelectedVersions] = useState<[PromptVersion | null, PromptVersion | null]>([null, null]);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    if (isOpen && stageName) {
      loadVersionHistory();
    }
  }, [isOpen, stageName]);

  const loadVersionHistory = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('prompt_versions')
        .select('*')
        .eq('stage_name', stageName)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setVersions(data || []);
    } catch (error) {
      console.error('Error loading version history:', error);
      toast.error('Failed to load version history');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleVersion = (version: PromptVersion) => {
    setSelectedVersions(prev => {
      if (prev[0]?.id === version.id) {
        return [prev[1], null];
      }
      if (prev[1]?.id === version.id) {
        return [prev[0], null];
      }
      if (!prev[0]) {
        return [version, prev[1]];
      }
      if (!prev[1]) {
        return [prev[0], version];
      }
      return [prev[1], version];
    });
  };

  const handleCompare = () => {
    if (selectedVersions[0] && selectedVersions[1]) {
      onCompare(selectedVersions[0], selectedVersions[1]);
    }
  };

  const handleRestore = async (version: PromptVersion) => {
    setIsRestoring(true);
    try {
      // Save current version before restoring
      if (currentPrompt) {
        const { data: latestVersion } = await supabase
          .from('prompt_versions')
          .select('version_number')
          .eq('stage_name', stageName)
          .order('version_number', { ascending: false })
          .limit(1)
          .maybeSingle();

        const nextVersionNumber = (latestVersion?.version_number || 0) + 1;

        await supabase
          .from('prompt_versions')
          .insert({
            stage_name: stageName,
            prompt: currentPrompt,
            version_number: nextVersionNumber,
            notes: 'Auto-saved before restore',
          });
      }

      onRestore(version);
      toast.success(`Restored version ${version.version_number}`);
      loadVersionHistory();
    } catch (error) {
      console.error('Error restoring version:', error);
      toast.error('Failed to restore version');
    } finally {
      setIsRestoring(false);
    }
  };

  const selectedCount = selectedVersions.filter(Boolean).length;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="border rounded-lg">
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-between p-4 h-auto font-normal hover:bg-muted/50"
          disabled={disabled}
        >
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-amber-500" />
            <span className="font-semibold text-sm">Prompt History</span>
            {versions.length > 0 && (
              <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                {versions.length}
              </Badge>
            )}
          </div>
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </CollapsibleTrigger>
      
      <CollapsibleContent>
        <div className="border-t p-3 space-y-3">
          {versions.length >= 2 && (
            <div className="flex items-center justify-between">
              {compareMode ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Select 2 versions ({selectedCount}/2)
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setCompareMode(false);
                      setSelectedVersions([null, null]);
                    }}
                    className="h-6 text-xs"
                  >
                    Cancel
                  </Button>
                  {selectedCount === 2 && (
                    <Button
                      size="sm"
                      onClick={handleCompare}
                      className="h-6 text-xs"
                    >
                      <GitCompare className="h-3 w-3 mr-1" />
                      Compare
                    </Button>
                  )}
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setCompareMode(true)}
                  className="h-6 text-xs"
                >
                  <GitCompare className="h-3 w-3 mr-1" />
                  Compare Versions
                </Button>
              )}
            </div>
          )}

          <ScrollArea className="max-h-[300px]">
            {isLoading ? (
              <div className="text-sm text-muted-foreground text-center py-4">Loading history...</div>
            ) : versions.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-4">
                No version history yet. Versions are saved when you edit the prompt.
              </div>
            ) : (
              <div className="space-y-1">
                {versions.map((version) => (
                  <div
                    key={version.id}
                    className={`p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors ${
                      compareMode && (selectedVersions[0]?.id === version.id || selectedVersions[1]?.id === version.id)
                        ? 'bg-muted'
                        : ''
                    }`}
                    onClick={() => compareMode && handleToggleVersion(version)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {compareMode && (
                          <Checkbox
                            checked={selectedVersions[0]?.id === version.id || selectedVersions[1]?.id === version.id}
                            onCheckedChange={() => handleToggleVersion(version)}
                            onClick={(e) => e.stopPropagation()}
                          />
                        )}
                        <span className="text-xs font-medium bg-amber-500/20 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded">
                          v{version.version_number}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(version.created_at), 'MMM d, yyyy h:mm a')}
                        </span>
                      </div>
                      {!compareMode && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRestore(version);
                          }}
                          disabled={isRestoring}
                          className="h-6 w-6"
                          title="Restore"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                    {version.notes && (
                      <div className="mt-1.5 ml-7 flex items-start gap-1.5">
                        <MessageSquare className="h-3 w-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span className="text-xs text-muted-foreground italic line-clamp-2">
                          {version.notes}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
