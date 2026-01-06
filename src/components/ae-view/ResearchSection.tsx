import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { RefreshCw, Copy, Sparkles, ChevronDown, FileDown } from "lucide-react";
import { ResearchMarkdown } from "./ResearchMarkdown";
import { QuickStats } from "./QuickStats";
import { toast } from "@/hooks/use-toast";
import { useState, useRef, useEffect } from "react";
import jsPDF from "jspdf";

interface ResearchSectionProps {
  research: string;
  accountName: string;
  isLoading: boolean;
  onRegenerate: () => void;
  website?: string;
  industry?: string;
}

export function ResearchSection({
  research,
  accountName,
  isLoading,
  onRegenerate,
  website,
  industry,
}: ResearchSectionProps) {
  const [height, setHeight] = useState(() => {
    const saved = localStorage.getItem("ae-research-section-height");
    return saved !== null ? Number(saved) : 300;
  });
  const [isOpen, setIsOpen] = useState(() => {
    const saved = localStorage.getItem("ae-research-section-open");
    return saved !== null ? saved === "true" : true;
  });
  const [isExporting, setIsExporting] = useState(false);
  const isResizing = useRef(false);
  const startY = useRef(0);
  const startHeight = useRef(0);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    localStorage.setItem("ae-research-section-open", String(open));
  };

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

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      let yPosition = margin;

      // Helper to add new page if needed
      const checkNewPage = (neededHeight: number) => {
        if (yPosition + neededHeight > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
          return true;
        }
        return false;
      };

      // Header with green accent
      pdf.setFillColor(34, 197, 94); // Primary green
      pdf.rect(0, 0, pageWidth, 35, "F");
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont("helvetica", "bold");
      pdf.text(`Account Research`, margin, 18);
      
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "normal");
      pdf.text(accountName, margin, 28);
      
      yPosition = 45;

      // Quick stats box
      pdf.setFillColor(245, 245, 245);
      pdf.roundedRect(margin, yPosition, contentWidth, 20, 3, 3, "F");
      
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(9);
      let statsX = margin + 5;
      
      if (website) {
        pdf.text(`Website: ${website}`, statsX, yPosition + 8);
        statsX += 60;
      }
      if (industry) {
        pdf.text(`Industry: ${industry}`, statsX, yPosition + 8);
        statsX += 60;
      }
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, statsX, yPosition + 8);
      
      yPosition += 30;

      // Process markdown content
      pdf.setTextColor(30, 30, 30);
      const lines = research.split("\n");
      
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          yPosition += 3;
          continue;
        }

        checkNewPage(15);

        // Headers
        if (trimmed.startsWith("# ")) {
          yPosition += 5;
          pdf.setFontSize(18);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(34, 197, 94);
          const headerText = trimmed.replace(/^#\s*/, "");
          pdf.text(headerText, margin, yPosition);
          yPosition += 10;
          pdf.setTextColor(30, 30, 30);
        } else if (trimmed.startsWith("## ")) {
          yPosition += 4;
          pdf.setFontSize(14);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(50, 50, 50);
          const headerText = trimmed.replace(/^##\s*/, "");
          pdf.text(headerText, margin, yPosition);
          yPosition += 8;
          pdf.setTextColor(30, 30, 30);
        } else if (trimmed.startsWith("### ")) {
          yPosition += 3;
          pdf.setFontSize(12);
          pdf.setFont("helvetica", "bold");
          const headerText = trimmed.replace(/^###\s*/, "");
          pdf.text(headerText, margin, yPosition);
          yPosition += 7;
        } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          // Bullet points
          pdf.setFontSize(10);
          pdf.setFont("helvetica", "normal");
          const bulletText = trimmed.replace(/^[-*]\s*/, "");
          const cleanText = bulletText.replace(/\*\*/g, "").replace(/\*/g, "");
          
          // Draw bullet
          pdf.setFillColor(34, 197, 94);
          pdf.circle(margin + 2, yPosition - 1.5, 1, "F");
          
          // Wrap text
          const splitText = pdf.splitTextToSize(cleanText, contentWidth - 10);
          for (let i = 0; i < splitText.length; i++) {
            checkNewPage(6);
            pdf.text(splitText[i], margin + 6, yPosition);
            yPosition += 5;
          }
          yPosition += 1;
        } else if (trimmed.startsWith("---")) {
          // Horizontal rule
          yPosition += 3;
          pdf.setDrawColor(200, 200, 200);
          pdf.line(margin, yPosition, pageWidth - margin, yPosition);
          yPosition += 5;
        } else if (/^\d+\./.test(trimmed)) {
          // Numbered list
          pdf.setFontSize(10);
          pdf.setFont("helvetica", "normal");
          const cleanText = trimmed.replace(/\*\*/g, "").replace(/\*/g, "");
          const splitText = pdf.splitTextToSize(cleanText, contentWidth - 5);
          for (let i = 0; i < splitText.length; i++) {
            checkNewPage(6);
            pdf.text(splitText[i], margin + 3, yPosition);
            yPosition += 5;
          }
          yPosition += 1;
        } else {
          // Regular paragraph
          pdf.setFontSize(10);
          pdf.setFont("helvetica", "normal");
          const cleanText = trimmed.replace(/\*\*/g, "").replace(/\*/g, "");
          const splitText = pdf.splitTextToSize(cleanText, contentWidth);
          for (let i = 0; i < splitText.length; i++) {
            checkNewPage(6);
            pdf.text(splitText[i], margin, yPosition);
            yPosition += 5;
          }
          yPosition += 2;
        }
      }

      // Footer on each page
      const pageCount = pdf.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text(
          `Page ${i} of ${pageCount} | Generated by Topline`,
          pageWidth / 2,
          pageHeight - 10,
          { align: "center" }
        );
      }

      // Save the PDF
      const fileName = `${accountName.replace(/[^a-zA-Z0-9]/g, "_")}_Research_${new Date().toISOString().split("T")[0]}.pdf`;
      pdf.save(fileName);

      toast({
        title: "PDF exported!",
        description: `Saved as ${fileName}`,
      });
    } catch (error) {
      console.error("PDF export error:", error);
      toast({
        title: "Export failed",
        description: "Could not generate PDF",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isResizing.current = true;
    startY.current = e.clientY;
    startHeight.current = height;
    document.body.style.cursor = "ns-resize";
    document.body.style.userSelect = "none";
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;
      const delta = e.clientY - startY.current;
      const newHeight = Math.max(150, Math.min(800, startHeight.current + delta));
      setHeight(newHeight);
    };

    const handleMouseUp = () => {
      if (isResizing.current) {
        localStorage.setItem("ae-research-section-height", String(height));
      }
      isResizing.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [height]);

  return (
    <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
      <Card className="relative">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CollapsibleTrigger asChild>
              <button className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                <CardTitle className="text-lg">Account Research: {accountName}</CardTitle>
              </button>
            </CollapsibleTrigger>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onRegenerate} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                {research ? "Regenerate" : "Generate"}
              </Button>
              {research && (
                <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={isExporting}>
                  <FileDown className={`h-4 w-4 mr-2 ${isExporting ? "animate-pulse" : ""}`} />
                  {isExporting ? "Exporting..." : "Export PDF"}
                </Button>
              )}
              {research && (
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>
            <div 
              className="overflow-auto pr-2 border rounded-md bg-muted/30 p-4"
              style={{ height: `${height}px` }}
            >
              {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <Sparkles className="h-10 w-10 text-primary animate-sparkle-pulse drop-shadow-[0_0_12px_hsl(var(--primary))]" />
              <span className="text-muted-foreground">Researching {accountName}...</span>
            </div>
              ) : research ? (
                <>
                  <QuickStats 
                    research={research} 
                    accountName={accountName}
                    website={website}
                    industry={industry}
                  />
                  <ResearchMarkdown content={research} />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <p>No research available yet.</p>
                  <p className="text-sm">Click "Generate" to research this account.</p>
                </div>
              )}
            </div>
            
            {/* Resize handle */}
            <div
              className="absolute bottom-2 right-2 w-4 h-4 cursor-ns-resize flex items-center justify-center"
              onMouseDown={handleMouseDown}
            >
              <div className="w-3 h-1 bg-muted-foreground/40 rounded-full" />
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
