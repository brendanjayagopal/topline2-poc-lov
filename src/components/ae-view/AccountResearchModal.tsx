import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RefreshCw, Copy, Sparkles } from "lucide-react";
import { ResearchMarkdown } from "./ResearchMarkdown";
import { toast } from "@/hooks/use-toast";

interface AccountResearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  research: string;
  accountName: string;
  isLoading: boolean;
  onRegenerate: () => void;
}

export function AccountResearchModal({
  open,
  onOpenChange,
  research,
  accountName,
  isLoading,
  onRegenerate,
}: AccountResearchModalProps) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(research);
      toast({
        title: "Copied!",
        description: "Research copied to clipboard",
      });
    } catch {
      toast({
        title: "Failed to copy",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Research: {accountName}</DialogTitle>
        </DialogHeader>
        
        <div className="flex gap-2 mb-4">
          <Button variant="outline" size="sm" onClick={onRegenerate} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Regenerate
          </Button>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
        </div>

        <ScrollArea className="flex-1 pr-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <Sparkles className="h-10 w-10 text-primary animate-pulse" />
              <span className="text-muted-foreground">Researching {accountName}...</span>
            </div>
          ) : (
            <ResearchMarkdown content={research || "No research available. Click 'Research this account' to generate."} />
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
