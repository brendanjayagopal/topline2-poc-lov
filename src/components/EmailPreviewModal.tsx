import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Copy, Save, Mail, Download, FileImage, RotateCcw } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { toast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getSampleData } from "@/lib/sample-data";
import farmersDogHero from "@/assets/farmers-dog-hero.png";
import iheartLogo from "@/assets/iheart-logo.png";
import broadcastRadioBanner from "@/assets/broadcast-radio-farmers-dog-banner.png";
import slominsSecurityHero from "@/assets/slomins-security-hero.jpg";
import { PowerPointSlidePreview } from "./PowerPointSlidePreview";
import { CaseStudyPreview } from "./CaseStudyPreview";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface EmailPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  emailData: {
    subject?: string;
    body?: string;
    post?: string;
    coldCall?: string;
    voicemail?: string;
    parameters: string[];
    dataSources: string[];
    outreachType?: string;
    emailTemplate?: string;
    stageName?: string;
    presentationTemplate?: string | null;
  };
  onSave: (subject: string, body: string) => void;
}

export function EmailPreviewModal({ open, onOpenChange, emailData, onSave }: EmailPreviewModalProps) {
  const isCallScript = emailData.outreachType === "Call / Voicemail";
  const isSocialMedia = emailData.outreachType === "Social Media";
  const isPowerPoint = emailData.outreachType === "PowerPoint Presentation";
  const isCaseStudy = emailData.outreachType === "Case Study";
  const isNewsletterTemplate = emailData.emailTemplate === "3";
  // Detect mid-flight newsletter by checking stage name or content patterns
  const isMidFlightNewsletter = isNewsletterTemplate && (
    emailData.stageName?.toLowerCase().includes('mid') ||
    emailData.body?.includes("CLICK THE LINKS") || 
    emailData.body?.includes("Talent_Spot") ||
    emailData.body?.includes("endorsing")
  );
  const isCampaignLaunchNewsletter = isNewsletterTemplate && !isMidFlightNewsletter;
  const [editedSubject, setEditedSubject] = useState(emailData.subject || "");
  const [editedBody, setEditedBody] = useState(emailData.body || "");
  const [editedPost, setEditedPost] = useState(emailData.post || "");
  const [editedColdCall, setEditedColdCall] = useState(emailData.coldCall || "");
  const [editedVoicemail, setEditedVoicemail] = useState(emailData.voicemail || "");
  const [hasEdits, setHasEdits] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [emailClient, setEmailClient] = useState<"gmail" | "outlook">("gmail");
  const [sampleData, setSampleData] = useState(getSampleData()); // Generate sample data once per modal open

  const handleParameterChange = (paramName: string, newValue: string) => {
    setSampleData(prev => ({
      ...prev,
      [paramName]: newValue
    }));
  };

  const handleResetParameters = () => {
    setSampleData(getSampleData());
    toast({
      title: "Parameters reset",
      description: "All parameter values have been reset to defaults.",
      duration: 2000,
    });
  };
  const [isExporting, setIsExporting] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isCallScript) {
      setEditedColdCall(emailData.coldCall || "");
      setEditedVoicemail(emailData.voicemail || "");
    } else if (isSocialMedia) {
      setEditedPost(emailData.post || "");
    } else {
      setEditedSubject(emailData.subject || "");
      setEditedBody(emailData.body || "");
    }
    setHasEdits(false);
  }, [emailData, open, isCallScript, isSocialMedia]); // Reset sample data when modal opens

  const handleSubjectChange = (value: string) => {
    setEditedSubject(value);
    setHasEdits(true);
  };

  const handleBodyChange = (value: string) => {
    setEditedBody(value);
    setHasEdits(true);
  };

  const handlePostChange = (value: string) => {
    setEditedPost(value);
    setHasEdits(true);
  };

  const handleColdCallChange = (value: string) => {
    setEditedColdCall(value);
    setHasEdits(true);
  };

  const handleVoicemailChange = (value: string) => {
    setEditedVoicemail(value);
    setHasEdits(true);
  };

  const handleCopyToClipboard = async () => {
    const content = isCallScript
      ? `COLD CALL SCRIPT:\n\n${editedColdCall}\n\n---\n\nVOICEMAIL SCRIPT:\n\n${editedVoicemail}`
      : isSocialMedia
      ? editedPost
      : `Subject: ${editedSubject}\n\n${editedBody}`;
    
    try {
      await navigator.clipboard.writeText(content);
      toast({
        title: "Copied to clipboard!",
        description: isCallScript 
          ? "The scripts have been copied to your clipboard." 
          : isSocialMedia
          ? "The LinkedIn post has been copied to your clipboard."
          : "The email has been copied to your clipboard.",
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy to clipboard. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleSave = () => {
    if (isCallScript) {
      onSave(editedColdCall, editedVoicemail);
    } else if (isSocialMedia) {
      onSave("", editedPost); // For social media, we don't have a subject, so pass empty string
    } else {
      onSave(editedSubject, editedBody);
    }
    setHasEdits(false);
    onOpenChange(false); // Auto-close modal after save
  };

  const handleCancel = () => {
    if (hasEdits) {
      setShowCancelConfirm(true);
    } else {
      onOpenChange(false);
    }
  };

  const handleConfirmCancel = () => {
    setShowCancelConfirm(false);
    onOpenChange(false);
  };

  const handleExportAsPNG = async () => {
    if (!slideRef.current) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(slideRef.current, {
        scale: 2,
        backgroundColor: '#1a1f2e',
        useCORS: true,
      });
      
      const link = document.createElement('a');
      link.download = 'mid-campaign-update.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      
      toast({
        title: "Exported as PNG",
        description: "The slide has been downloaded as an image.",
        duration: 3000,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export failed",
        description: "Could not export the slide. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAsPDF = async () => {
    if (!slideRef.current) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(slideRef.current, {
        scale: 2,
        backgroundColor: '#1a1f2e',
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2],
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save('mid-campaign-update.pdf');
      
      toast({
        title: "Exported as PDF",
        description: "The slide has been downloaded as a PDF.",
        duration: 3000,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export failed",
        description: "Could not export the slide. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCaseStudyAsPDF = async () => {
    if (!slideRef.current) return;
    
    setIsExporting(true);
    try {
      // Temporarily remove scroll constraints to capture full content
      const container = slideRef.current;
      const originalMaxHeight = container.style.maxHeight;
      const originalOverflow = container.style.overflow;
      container.style.maxHeight = 'none';
      container.style.overflow = 'visible';
      
      const canvas = await html2canvas(container, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        scrollY: -window.scrollY,
        windowHeight: container.scrollHeight,
      });
      
      // Restore scroll constraints
      container.style.maxHeight = originalMaxHeight;
      container.style.overflow = originalOverflow;
      
      const imgData = canvas.toDataURL('image/png');
      
      // Create PDF with portrait orientation for case study
      const pdfWidth = 612; // Letter size width in points
      const pdfHeight = (canvas.height / canvas.width) * pdfWidth;
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: [pdfWidth, pdfHeight],
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('end-campaign-recap.pdf');
      
      toast({
        title: "Exported as PDF",
        description: "The case study has been downloaded as a PDF.",
        duration: 3000,
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export failed",
        description: "Could not export the case study. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const renderWithHighlightedParams = (text: string) => {
    // Match both {{Parameter}} and [Parameter] formats
    const parts = text.split(/(\{\{[^}]+\}\}|\[[^\]]+\])/g);
    return parts.map((part, index) => {
      if (part.match(/\{\{[^}]+\}\}|\[[^\]]+\]/)) {
        return (
          <span
            key={index}
            className="bg-primary/20 text-primary px-1 rounded font-mono text-sm border border-primary/30"
          >
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const fillParametersWithSampleData = (text: string): string => {
    let result = text;
    emailData.parameters.forEach(param => {
      // Remove {{}} or [] from parameter name
      const paramName = param.replace(/[{}\[\]]/g, "");
      const sampleValue = sampleData[paramName] || `[${paramName}]`;
      
      // Replace both {{Parameter}} and [Parameter] formats
      result = result.replace(new RegExp(`\\{\\{${paramName}\\}\\}`, "g"), sampleValue);
      result = result.replace(new RegExp(`\\[${paramName}\\]`, "g"), sampleValue);
    });
    return result;
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent 
          className="max-w-4xl max-h-[95vh] overflow-hidden flex flex-col"
          onInteractOutside={(e) => {
            // Prevent modal from closing when clicking on toasts
            const target = e.target as HTMLElement;
            if (
              target.closest('[data-radix-toast-viewport]') ||
              target.closest('[data-toast-root]') ||
              target.closest('[data-radix-toast-root]')
            ) {
              e.preventDefault();
            }
          }}
        >
        <DialogHeader>
          <DialogTitle>
            {isCallScript 
              ? "Generated Call Scripts Preview" 
              : isSocialMedia
              ? "Generated LinkedIn Post Preview"
              : isPowerPoint
              ? "Generated Presentation Preview"
              : "Generated Email Preview"}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="edit" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="edit">Edit</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="parameters">Parameters</TabsTrigger>
          </TabsList>

          <TabsContent value="edit" className="flex-1 overflow-auto space-y-4 mt-4">
            {isCallScript ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="coldCall">Cold Call Script</Label>
                  <Textarea
                    id="coldCall"
                    value={editedColdCall}
                    onChange={(e) => handleColdCallChange(e.target.value)}
                    className="min-h-[200px] resize-none font-mono text-sm"
                  />
                  <div className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-md whitespace-pre-wrap">
                    {renderWithHighlightedParams(editedColdCall)}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="voicemail">Voicemail Script</Label>
                  <Textarea
                    id="voicemail"
                    value={editedVoicemail}
                    onChange={(e) => handleVoicemailChange(e.target.value)}
                    className="min-h-[150px] resize-none font-mono text-sm"
                  />
                  <div className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-md whitespace-pre-wrap">
                    {renderWithHighlightedParams(editedVoicemail)}
                  </div>
                </div>
              </>
            ) : isSocialMedia ? (
              <div className="space-y-2">
                <Label htmlFor="post">LinkedIn Post</Label>
                <Textarea
                  id="post"
                  value={editedPost}
                  onChange={(e) => handlePostChange(e.target.value)}
                  className="min-h-[300px] resize-none font-mono text-sm"
                  placeholder="Your LinkedIn post content..."
                />
                <div className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-md whitespace-pre-wrap">
                  {renderWithHighlightedParams(editedPost)}
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject Line</Label>
                  <Input
                    id="subject"
                    value={editedSubject}
                    onChange={(e) => handleSubjectChange(e.target.value)}
                    className="font-medium"
                  />
                  <div className="text-sm text-muted-foreground">
                    {renderWithHighlightedParams(editedSubject)}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="body">Email Body</Label>
                  <Textarea
                    id="body"
                    value={editedBody}
                    onChange={(e) => handleBodyChange(e.target.value)}
                    className="min-h-[300px] resize-none font-mono text-sm"
                  />
                  <div className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-md whitespace-pre-wrap">
                    {renderWithHighlightedParams(editedBody)}
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="preview" className="flex-1 overflow-auto space-y-4 mt-4">
            {isPowerPoint ? (
              <div className="space-y-4">
                {/* Export Buttons */}
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportAsPNG}
                    disabled={isExporting}
                  >
                    <FileImage className="w-4 h-4 mr-2" />
                    {isExporting ? "Exporting..." : "Export as PNG"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportAsPDF}
                    disabled={isExporting}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {isExporting ? "Exporting..." : "Export as PDF"}
                  </Button>
                </div>
                <PowerPointSlidePreview ref={slideRef} customTemplate={emailData.presentationTemplate} />
                <div className="text-xs text-muted-foreground italic text-center">
                  * This preview shows sample campaign metrics. Live data will come from your connected data sources.
                </div>
              </div>
            ) : isCaseStudy ? (
              <div className="space-y-4">
                {/* Export Buttons */}
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportCaseStudyAsPDF}
                    disabled={isExporting}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {isExporting ? "Exporting..." : "Export as PDF"}
                  </Button>
                </div>
                <div ref={slideRef} className="border rounded-lg overflow-hidden shadow-sm max-h-[500px] overflow-y-auto">
                  <CaseStudyPreview sampleData={sampleData} />
                </div>
                <div className="text-xs text-muted-foreground italic text-center">
                  * This preview shows sample campaign metrics. Live data will come from your connected data sources.
                </div>
              </div>
            ) : isCallScript ? (
              <div className="space-y-6">
                <div className="bg-muted/30 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 text-foreground">Cold Call Script</h3>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {fillParametersWithSampleData(editedColdCall)}
                  </div>
                </div>

                <div className="bg-muted/30 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 text-foreground">Voicemail Script</h3>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {fillParametersWithSampleData(editedVoicemail)}
                  </div>
                </div>

                <div className="text-xs text-muted-foreground italic">
                  * This preview uses sample data. Live data will come from your connected data sources.
                </div>
              </div>
            ) : isSocialMedia ? (
              <div className="space-y-6">
                {/* LinkedIn Post Card */}
                <div className="bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm max-w-[552px] mx-auto">
                  {/* Post Header */}
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-2">
                        {/* Profile Picture */}
                        <div className="w-12 h-12 rounded-full bg-[#0A66C2] flex items-center justify-center text-white font-semibold flex-shrink-0">
                          {sampleData.AE_Name?.split(' ').map(n => n[0]).join('') || 'SJ'}
                        </div>
                        
                        {/* Profile Info */}
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-[14px] text-[#000000DE] leading-tight hover:underline hover:text-[#0A66C2] cursor-pointer">
                            {sampleData.AE_Name}
                          </div>
                          <div className="text-[12px] text-[#00000099] leading-tight mt-0.5">
                            {sampleData.Title}
                          </div>
                          <div className="flex items-center gap-1 text-[12px] text-[#00000099] mt-0.5">
                            <span>Just now</span>
                            <span>•</span>
                            <svg className="w-3 h-3" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M8 1a7 7 0 107 7 7 7 0 00-7-7zM3 8a5 5 0 011-3l.55.55A1.5 1.5 0 015 6.62v1.07a.75.75 0 00.22.53l.56.56a.75.75 0 00.53.22H7v.69a.75.75 0 00.22.53l.56.56a.75.75 0 01.22.53V13a5 5 0 01-5-5zm6.24 4.83l2-2.46a.75.75 0 00.09-.8l-.58-1.16A.76.76 0 0010 8H7v-.19a.51.51 0 01.28-.45l.38-.19a.74.74 0 01.68 0L9 7.5l.38-.7a1 1 0 00.12-.48v-.85a.78.78 0 01.21-.53l1.07-1.09a5 5 0 01-1.54 9z"></path>
                            </svg>
                          </div>
                        </div>
                      </div>
                      
                      {/* Three dot menu */}
                      <button className="text-[#00000099] hover:bg-gray-100 rounded p-1">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M14 12a2 2 0 11-2-2 2 2 0 012 2zM4 10a2 2 0 102 2 2 2 0 00-2-2zm16 0a2 2 0 102 2 2 2 0 00-2-2z"></path>
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Post Content */}
                  <div className="px-4 pb-3">
                    <div className="text-[14px] text-[#000000E6] leading-[20px] whitespace-pre-wrap break-words">
                      {fillParametersWithSampleData(editedPost)}
                    </div>
                  </div>

                  {/* Engagement Stats */}
                  <div className="px-4 py-2 border-t border-gray-200">
                    <div className="flex items-center justify-between text-[12px] text-[#00000099]">
                      <div className="flex items-center gap-1">
                        <div className="flex -space-x-1">
                          <div className="w-4 h-4 rounded-full bg-[#0A66C2] flex items-center justify-center border border-white">
                            <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M8 0a8 8 0 018 8 8 8 0 01-8 8 8 8 0 01-8-8 8 8 0 018-8zm3.36 9.26c.30-.30.70-.53 1.14-.70.44-.17.92-.26 1.44-.26v1c-.66 0-1.22.26-1.66.72-.44.44-.72 1-.72 1.66h-1c0-.52.09-1 .26-1.44.17-.44.4-.84.70-1.14z"></path>
                            </svg>
                          </div>
                          <div className="w-4 h-4 rounded-full bg-[#6DAF00] flex items-center justify-center border border-white">
                            <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M12 2L4 10 1 7l-1 1 4 4 9-9z"></path>
                            </svg>
                          </div>
                          <div className="w-4 h-4 rounded-full bg-[#E16745] flex items-center justify-center border border-white">
                            <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 16 16" fill="currentColor">
                              <path d="M8 1a7 7 0 107 7 7 7 0 00-7-7zM2 8a6 6 0 0110.38 4.21A3.5 3.5 0 019 10.5H7a3.5 3.5 0 01-3.38 1.71A6 6 0 012 8z"></path>
                            </svg>
                          </div>
                        </div>
                        <span className="ml-1">47</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span>12 comments</span>
                        <span>•</span>
                        <span>8 reposts</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="border-t border-gray-200 px-1 py-1">
                    <div className="grid grid-cols-4 gap-1">
                      {/* Like Button */}
                      <button className="flex items-center justify-center gap-1.5 py-3 px-2 hover:bg-gray-100 rounded text-[#00000099] font-semibold text-[14px] transition-colors">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.46 11l-3.91-3.91a7 7 0 01-1.69-2.74l-.49-1.47A2.76 2.76 0 0010.76 1 2.75 2.75 0 008 3.74v1.12a9.19 9.19 0 00.46 2.85L8.89 9H4.12A2.12 2.12 0 002 11.12a2.16 2.16 0 00.92 1.76A2.11 2.11 0 002 14.62a2.14 2.14 0 001.28 2 2 2 0 00-.28 1 2.12 2.12 0 002 2.12v.14A2.12 2.12 0 007.12 22h7.49a8.08 8.08 0 003.58-.84l.31-.16H21V11zM19 19h-1l-.73.37a6.14 6.14 0 01-2.69.63H7.72a1 1 0 01-1-.72l-.25-.87-.85-.41A1 1 0 015 17l.17-1-.76-.74A1 1 0 014.27 14l.66-1.09-.73-1.1a.49.49 0 01.08-.7.48.48 0 01.34-.11h7.05l-1.31-3.92A7 7 0 0110 4.86V3.75a.77.77 0 01.75-.75.75.75 0 01.71.51L12 5a9 9 0 002.13 3.5l4.5 4.5H19z"></path>
                        </svg>
                        <span>Like</span>
                      </button>

                      {/* Comment Button */}
                      <button className="flex items-center justify-center gap-1.5 py-3 px-2 hover:bg-gray-100 rounded text-[#00000099] font-semibold text-[14px] transition-colors">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M7 9h10v1H7zm0 4h7v-1H7z"></path>
                          <path d="M20.16 4H3.84A1.84 1.84 0 002 5.84v10.32A1.84 1.84 0 003.84 18h.86l3.63 3.63a1 1 0 001.41 0L13.37 18h6.79A1.84 1.84 0 0022 16.16V5.84A1.84 1.84 0 0020.16 4zM4 16.16V5.84A.85.85 0 014.84 5h15.32a.85.85 0 01.84.84v10.32a.85.85 0 01-.84.84h-7.16a1 1 0 00-.71.29l-3.13 3.14-3.13-3.14a1 1 0 00-.71-.29H4.84a.85.85 0 01-.84-.84z"></path>
                        </svg>
                        <span>Comment</span>
                      </button>

                      {/* Repost Button */}
                      <button className="flex items-center justify-center gap-1.5 py-3 px-2 hover:bg-gray-100 rounded text-[#00000099] font-semibold text-[14px] transition-colors">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M13.96 5H6c-.55 0-1 .45-1 1v10H3V6c0-1.66 1.34-3 3-3h7.96L12 0h2l3 4-3 4h-2l1.96-3zm5.04 11H12l1.96-3h-2l-3 4 3 4h2l-1.96-3h7.04c.55 0 1-.45 1-1V7h2v10c0 1.66-1.34 3-3 3z"></path>
                        </svg>
                        <span>Repost</span>
                      </button>

                      {/* Send Button */}
                      <button className="flex items-center justify-center gap-1.5 py-3 px-2 hover:bg-gray-100 rounded text-[#00000099] font-semibold text-[14px] transition-colors">
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M21 3L0 10l7.66 4.26L16 8l-6.26 8.34L14 24z"></path>
                        </svg>
                        <span>Send</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground italic text-center">
                  * This preview uses sample data and approximates LinkedIn post rendering.
                </div>
              </div>
            ) : isNewsletterTemplate ? (
              <>
                {isMidFlightNewsletter ? (
                  /* Mid-Flight Update Newsletter Preview */
                  <div className="bg-white border rounded-lg overflow-hidden shadow-sm max-w-[600px] mx-auto">
                    {/* Broadcast Radio Banner */}
                    <div className="relative">
                      <img src={broadcastRadioBanner} alt="Broadcast Radio" className="w-full h-auto" />
                      <div className="absolute inset-0 flex items-center px-6">
                        <div className="text-white drop-shadow-lg">
                          <div className="text-xl font-bold tracking-wider">BROADCAST</div>
                          <div className="text-4xl font-black italic" style={{ fontFamily: 'Impact, sans-serif' }}>RADIO</div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Endorsement Text */}
                    <div className="px-8 py-6 bg-white">
                      <p className="text-[#333] text-[15px] leading-relaxed text-center mb-6">
                        <span className="font-bold">iHeartRadio POWER105.1</span> Angela Yee and Loren Lorosa know how to get their audiences excited. Take a listen below to hear how Angela & Loren are endorsing The Farmer's Dog!
                      </p>
                      
                      <h2 className="text-[#C8102E] text-2xl font-bold text-center mb-6">
                        CLICK THE LINKS BELOW!
                      </h2>
                      
                      {/* Talent Spot Buttons */}
                      <div className="space-y-4 max-w-md mx-auto">
                        <a href="#" className="block bg-[#C8102E] text-white text-center py-4 px-6 rounded font-semibold text-lg hover:bg-[#a00d24] transition-colors">
                          ANGELA YEE Spot 1 - The Farmer's Dog ▶
                        </a>
                        <a href="#" className="block bg-[#C8102E] text-white text-center py-4 px-6 rounded font-semibold text-lg hover:bg-[#a00d24] transition-colors">
                          ANGELA YEE Spot 2 - The Farmer's Dog ▶
                        </a>
                        <a href="#" className="block bg-[#C8102E] text-white text-center py-4 px-6 rounded font-semibold text-lg hover:bg-[#a00d24] transition-colors">
                          LOREN LOROSA Spot 1 - The Farmer's Dog ▶
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Campaign Launch Newsletter Preview */
                  <div className="bg-white border rounded-lg overflow-hidden shadow-sm max-w-[600px] mx-auto">
                    {/* Hero Banner - Red Background with "WE ARE LIVE!" */}
                    <div className="bg-[#C8102E] text-white text-center py-6 px-4">
                      {/* iHeartMedia Logo with text - matching brand style */}
                      <div className="flex items-center justify-center gap-2 mb-3">
                        <img src={iheartLogo} alt="iHeartMedia" className="h-8 w-auto" />
                        <span className="text-2xl font-bold tracking-tight">iHeartMedia</span>
                      </div>
                      <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-4" style={{ fontFamily: 'Impact, Haettenschweiler, Arial Narrow Bold, sans-serif' }}>
                        WE ARE LIVE!
                      </h1>
                      {/* Brand Name with Logo Style */}
                      <div className="flex items-center justify-center gap-2 text-xl font-semibold mb-1">
                        <span>{sampleData.Company_Name?.toUpperCase() || "THE FARMER'S DOG"}</span>
                      </div>
                      <div className="text-xs tracking-widest opacity-90">
                        — THE DIFFERENCE IS HUMAN —
                      </div>
                    </div>

                    {/* Campaign Hero Image */}
                    <div className="bg-white">
                      <img 
                        src={sampleData.Company_Name === "Slomin's Security" ? slominsSecurityHero : farmersDogHero} 
                        alt={`Campaign Hero - ${sampleData.Company_Name}`} 
                        className="w-full h-auto object-cover"
                      />
                    </div>

                    {/* Campaign Info Banner - Black Background */}
                    <div className="bg-black text-white text-center py-5 px-4">
                      <div className="text-lg mb-1">
                        <span className="text-[#C8102E] font-semibold">iHeartMedia</span>
                        <span className="mx-2 text-white">|</span>
                        <span className="text-[#C8102E] font-semibold">{sampleData.Company_Name} Campaign Launch</span>
                      </div>
                      <div className="text-sm font-bold tracking-wide text-white">
                        LAUNCH DATE: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()}
                      </div>
                    </div>

                    {/* Email Body Content */}
                    <div className="px-8 py-8 bg-white">
                      {/* Headline */}
                      <h2 className="text-[#C8102E] text-xl font-semibold text-center mb-4">
                        We're thrilled that {sampleData.Company_Name} will be returning
                      </h2>
                      
                      {/* Body Text - no signature for newsletter */}
                      <div className="text-[#333] text-[15px] leading-relaxed text-center mb-6">
                        to iHeartRadio and POWER105.1 with WAY Up with Angela Yee and in Q4 aligning with two new audio influencers ... Loren Lorosa of The Breakfast Club and DJ Clue. Below you'll find an overview of what to expect as our partnership comes to life across iHeart's platforms. Our team is committed to keeping you updated and making sure this partnership delivers every step of the way. Here's to a successful campaign ahead.
                      </div>

                      {/* CTA Button */}
                      <div className="text-center">
                        <span className="text-[#C8102E] font-bold text-xl cursor-pointer hover:underline">
                          LET'S GO!
                        </span>
                      </div>
                    </div>

                    {/* Click the Links Section */}
                    <div className="px-8 py-8 bg-white border-t border-gray-200">
                      <h2 className="text-[#C8102E] text-2xl font-bold text-center mb-8">
                        CLICK THE LINKS BELOW!
                      </h2>
                      
                      {/* Talent Spot Buttons */}
                      <div className="space-y-4 max-w-md mx-auto">
                        <a href="#" className="block bg-[#C8102E] text-white text-center py-4 px-6 font-semibold text-lg hover:bg-[#a00d24] transition-colors">
                          <span className="underline">ANGELA YEE Spot 1 - Slomin's Security</span> ▷
                        </a>
                        <a href="#" className="block bg-[#C8102E] text-white text-center py-4 px-6 font-semibold text-lg hover:bg-[#a00d24] transition-colors">
                          <span className="underline">ANGELA YEE Spot 2 - Slomin's Security</span> ▷
                        </a>
                        <a href="#" className="block bg-[#C8102E] text-white text-center py-4 px-6 font-semibold text-lg hover:bg-[#a00d24] transition-colors">
                          <span className="underline">ANGELA YEE Spot 3 - Slomin's Security</span> ▷
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                <div className="text-xs text-muted-foreground italic text-center mt-4">
                  * This preview uses sample data. Live data will come from your connected data sources.
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <Select value={emailClient} onValueChange={(value: "gmail" | "outlook") => setEmailClient(value)}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gmail">Gmail</SelectItem>
                      <SelectItem value="outlook">Outlook</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

            {emailClient === "gmail" && (
              <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
                {/* Gmail Header */}
                <div className="bg-white border-b px-6 py-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-sm">
                      {sampleData.AE_Name?.split(' ').map(n => n[0]).join('') || 'GG'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#202124] text-sm">
                          {sampleData.AE_Name}
                        </span>
                        <span className="text-xs text-[#5f6368]">
                          &lt;{sampleData.Email}&gt;
                        </span>
                      </div>
                      <div className="text-xs text-[#5f6368] mt-0.5">
                        to {sampleData["Prospect Name"]}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 text-[#202124] text-[22px] font-normal">
                    {fillParametersWithSampleData(editedSubject)}
                  </div>
                </div>

                {/* Gmail Body */}
                <div className="px-6 py-6 bg-white">
                  <div className="text-[#202124] text-[14px] leading-[20px] whitespace-pre-wrap font-sans">
                    {fillParametersWithSampleData(editedBody)}
                  </div>
                </div>
              </div>
            )}

            {emailClient === "outlook" && (
              <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
                {/* Outlook Header */}
                <div className="bg-[#f3f2f1] border-b px-6 py-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0078d4] flex items-center justify-center text-white font-semibold text-xs">
                      {sampleData.AE_Name?.split(' ').map(n => n[0]).join('') || 'GG'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[#323130] text-sm">
                        {sampleData.AE_Name}
                      </div>
                      <div className="text-xs text-[#605e5c] mt-0.5">
                        {sampleData.Email}
                      </div>
                      <div className="text-xs text-[#605e5c] mt-1">
                        To: Chris Vitale
                      </div>
                    </div>
                  </div>
                </div>

                {/* Outlook Subject */}
                <div className="bg-white px-6 py-4 border-b">
                  <div className="text-[#323130] text-lg font-semibold">
                    {fillParametersWithSampleData(editedSubject)}
                  </div>
                </div>

                {/* Outlook Body */}
                <div className="px-6 py-6 bg-white">
                  <div className="text-[#323130] text-[14px] leading-[20px] whitespace-pre-wrap font-sans">
                    {fillParametersWithSampleData(editedBody)}
                  </div>
                </div>
              </div>
            )}

                <div className="text-xs text-muted-foreground italic">
                  * This preview uses sample data and approximates email client rendering. Actual appearance may vary.
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="parameters" className="flex-1 overflow-auto mt-4">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex flex-wrap gap-2">
                  {emailData.dataSources.map((source) => (
                    <Badge key={source} variant="outline" className="text-xs">
                      {source}
                    </Badge>
                  ))}
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleResetParameters}
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset to Defaults
                </Button>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 font-semibold text-sm w-1/3">Parameter</th>
                      <th className="text-left p-3 font-semibold text-sm">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {emailData.parameters.map((param) => {
                      const paramName = param.replace(/[{}\[\]]/g, "");
                      return (
                        <tr key={param} className="hover:bg-muted/50">
                          <td className="p-3 font-mono text-sm text-primary">
                            {param}
                          </td>
                          <td className="p-3">
                            <Input
                              value={sampleData[paramName] || ""}
                              onChange={(e) => handleParameterChange(paramName, e.target.value)}
                              className="h-8 text-sm"
                              placeholder={`Enter ${paramName}...`}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="text-xs text-muted-foreground italic">
                * Edit values above to see live updates in the Preview tab.
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex gap-2 pt-4 border-t">
          <Button onClick={handleCopyToClipboard} variant="outline" className="flex-1">
            <Copy className="w-4 h-4 mr-2" />
            Copy to Clipboard
          </Button>
          <Button onClick={handleSave} className="flex-1">
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
          <Button onClick={handleCancel} variant="outline">
            Cancel
          </Button>
        </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showCancelConfirm} onOpenChange={setShowCancelConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes to this email. Are you sure you want to discard them?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Editing</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmCancel}>Discard Changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
