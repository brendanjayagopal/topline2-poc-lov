import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link2, Mail, Copy, Check, Loader2, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ShareResearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sessionId: string | null;
  reportTitle?: string;
}

export const ShareResearchModal = ({ 
  open, 
  onOpenChange, 
  sessionId,
  reportTitle = "Market Research Report"
}: ShareResearchModalProps) => {
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [isSending, setIsSending] = useState(false);

  const generateShareLink = async () => {
    if (!sessionId) {
      toast.error("No report to share");
      return;
    }

    setIsGenerating(true);
    try {
      // Generate a unique share token
      const shareToken = crypto.randomUUID().replace(/-/g, '').substring(0, 16);
      
      // Update the session with the share token
      const { error } = await supabase
        .from("market_research_sessions")
        .update({ 
          share_token: shareToken,
          is_public: true 
        })
        .eq("id", sessionId);

      if (error) throw error;

      const link = `${window.location.origin}/shared/${shareToken}`;
      setShareLink(link);
      toast.success("Share link generated!");
    } catch (error) {
      console.error("Error generating share link:", error);
      toast.error("Failed to generate share link");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    if (!shareLink) return;
    
    try {
      await navigator.clipboard.writeText(shareLink);
      setIsCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleSendEmail = async () => {
    if (!recipientEmail) {
      toast.error("Please enter an email address");
      return;
    }

    if (!sessionId) {
      toast.error("No report to share");
      return;
    }

    // Generate share link first if not already generated
    let linkToShare = shareLink;
    if (!linkToShare) {
      setIsSending(true);
      try {
        const shareToken = crypto.randomUUID().replace(/-/g, '').substring(0, 16);
        
        const { error } = await supabase
          .from("market_research_sessions")
          .update({ 
            share_token: shareToken,
            is_public: true 
          })
          .eq("id", sessionId);

        if (error) throw error;
        linkToShare = `${window.location.origin}/shared/${shareToken}`;
        setShareLink(linkToShare);
      } catch (error) {
        console.error("Error generating share link:", error);
        toast.error("Failed to generate share link");
        setIsSending(false);
        return;
      }
    }

    setIsSending(true);
    try {
      const { error } = await supabase.functions.invoke("share-report-email", {
        body: {
          recipientEmail,
          reportTitle,
          shareLink: linkToShare,
        },
      });

      if (error) throw error;
      
      toast.success(`Report shared with ${recipientEmail}!`);
      setRecipientEmail("");
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error sending email:", error);
      if (error.message?.includes("RESEND_API_KEY")) {
        toast.error("Email service not configured. Please use the link sharing option.");
      } else {
        toast.error("Failed to send email. Please use the link sharing option.");
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Reset state when closing
      setShareLink(null);
      setIsCopied(false);
      setRecipientEmail("");
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Research Report
          </DialogTitle>
          <DialogDescription>
            Share this report with colleagues via link or email
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="link" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="link" className="gap-2">
              <Link2 className="h-4 w-4" />
              Share Link
            </TabsTrigger>
            <TabsTrigger value="email" className="gap-2">
              <Mail className="h-4 w-4" />
              Send Email
            </TabsTrigger>
          </TabsList>

          <TabsContent value="link" className="space-y-4 mt-4">
            {!shareLink ? (
              <div className="text-center py-6">
                <Link2 className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Generate a public link that anyone can use to view this report
                </p>
                <Button 
                  onClick={generateShareLink} 
                  disabled={isGenerating || !sessionId}
                  className="gap-2"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4" />
                      Generate Link
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Label>Shareable Link</Label>
                <div className="flex gap-2">
                  <Input 
                    value={shareLink} 
                    readOnly 
                    className="font-mono text-xs"
                  />
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={copyToClipboard}
                  >
                    {isCopied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Anyone with this link can view the report
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="email" className="space-y-4 mt-4">
            <div className="space-y-3">
              <Label htmlFor="email">Recipient Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="colleague@company.com"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
              />
            </div>
            <Button 
              onClick={handleSendEmail} 
              disabled={isSending || !sessionId || !recipientEmail}
              className="w-full gap-2"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  Send Report
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              An email with the report link will be sent to this address
            </p>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
