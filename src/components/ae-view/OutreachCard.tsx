import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThumbsUp, ThumbsDown, Send, Mail, Phone, MessageSquare, Trash2, Pencil, Presentation, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { fillParametersWithSampleData, FARMERS_DOG_ACCOUNT, getSampleData } from "@/lib/sample-data";
import iheartLogo from "@/assets/iheart-logo.png";
import farmersDogHero from "@/assets/farmers-dog-hero.png";
import broadcastRadioBanner from "@/assets/broadcast-radio-farmers-dog-banner.png";
import slominsSecurityHero from "@/assets/slomins-security-hero.jpg";
import { PowerPointSlidePreview } from "../PowerPointSlidePreview";

interface OutreachCardProps {
  stageName: string;
  outreachType: string;
  subject?: string;
  body?: string;
  coldCall?: string;
  voicemail?: string;
  post?: string;
  parameters: string[];
  emailTemplate?: string;
  presentationTemplate?: string | null;
  isSelected: boolean;
  onSelect: () => void;
  onFeedback: (type: "thumbs_up" | "thumbs_down") => void;
  currentFeedback?: "thumbs_up" | "thumbs_down" | null;
  onSend: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
}

export function OutreachCard({
  stageName,
  outreachType,
  subject,
  body,
  coldCall,
  voicemail,
  post,
  parameters,
  emailTemplate,
  presentationTemplate,
  isSelected,
  onSelect,
  onFeedback,
  currentFeedback,
  onSend,
  onDelete,
  onEdit,
}: OutreachCardProps) {
  const isCallScript = outreachType === "Call / Voicemail";
  const isSocialMedia = outreachType === "Social Media";
  const isPowerPoint = outreachType === "PowerPoint Presentation";
  const isNewsletterTemplate = emailTemplate === "3";
  const sampleData = getSampleData();

  const getPreviewContent = () => {
    if (isCallScript && coldCall) {
      return fillParametersWithSampleData(coldCall, parameters);
    }
    if (isSocialMedia && post) {
      return fillParametersWithSampleData(post, parameters);
    }
    if (body) {
      return fillParametersWithSampleData(body, parameters);
    }
    return "No content available";
  };

  const getPreviewSubject = () => {
    if (subject) {
      return fillParametersWithSampleData(subject, parameters);
    }
    return "";
  };

  const getIcon = () => {
    if (isCallScript) return <Phone className="h-4 w-4" />;
    if (isSocialMedia) return <MessageSquare className="h-4 w-4" />;
    if (isPowerPoint) return <Presentation className="h-4 w-4" />;
    return <Mail className="h-4 w-4" />;
  };

  const handleSend = () => {
    if (isCallScript || isSocialMedia) {
      // For call scripts and social media, copy to clipboard and show toast
      const content = getPreviewContent();
      navigator.clipboard.writeText(content);
      toast.success("Content copied to clipboard");
      return;
    }
    onSend();
  };

  const previewContent = getPreviewContent();
  const previewSubject = getPreviewSubject();

  // Check if this is a mid-flight update newsletter
  const isMidFlightNewsletter = isNewsletterTemplate && stageName.toLowerCase().includes('mid');
  const isCampaignLaunchNewsletter = isNewsletterTemplate && !isMidFlightNewsletter;

  // PowerPoint Presentation card preview
  if (isPowerPoint) {
    return (
      <Card 
        className={cn(
          "h-full flex flex-col cursor-pointer transition-all hover:shadow-md overflow-hidden",
          isSelected && "ring-2 ring-primary border-primary"
        )}
        onClick={onSelect}
      >
        <CardHeader className="pb-1 pt-2 px-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-medium flex items-center gap-1">
              {getIcon()}
              <span className="truncate">{stageName}</span>
            </CardTitle>
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] text-muted-foreground">{outreachType}</span>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0 text-muted-foreground hover:text-primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                  }}
                >
                  <Pencil className="h-2.5 w-2.5" />
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0 text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0">
          {/* Mini PowerPoint Preview */}
          <div className="flex-1 overflow-hidden p-2">
            <PowerPointSlidePreview compact customTemplate={presentationTemplate} />
          </div>
          
          {/* Footer Actions */}
          <div className="flex items-center justify-between px-2 py-1.5 border-t bg-background">
            <div className="flex gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-6 w-6 p-0",
                  currentFeedback === "thumbs_up" && "bg-green-100 text-green-600"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onFeedback("thumbs_up");
                }}
              >
                <ThumbsUp className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-6 w-6 p-0",
                  currentFeedback === "thumbs_down" && "bg-red-100 text-red-600"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onFeedback("thumbs_down");
                }}
              >
                <ThumbsDown className="h-3 w-3" />
              </Button>
            </div>
            <Button
              size="sm"
              className="h-6 text-xs px-2"
              onClick={(e) => {
                e.stopPropagation();
                handleSend();
              }}
            >
              <Send className="h-2.5 w-2.5 mr-1" />
              Send
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Mid-flight update newsletter card preview
  if (isMidFlightNewsletter) {
    return (
      <Card 
        className={cn(
          "h-full flex flex-col cursor-pointer transition-all hover:shadow-md overflow-hidden",
          isSelected && "ring-2 ring-primary border-primary"
        )}
        onClick={onSelect}
      >
        <CardHeader className="pb-1 pt-2 px-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-medium flex items-center gap-1">
              {getIcon()}
              <span className="truncate">{stageName}</span>
            </CardTitle>
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] text-muted-foreground">{outreachType}</span>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0 text-muted-foreground hover:text-primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                  }}
                >
                  <Pencil className="h-2.5 w-2.5" />
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0 text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0">
          {/* Mini Mid-Flight Newsletter Preview */}
          <div className="flex-1 overflow-hidden">
            {/* Broadcast Radio Banner */}
            <div className="relative">
              <img src={broadcastRadioBanner} alt="Broadcast Radio" className="w-full h-12 object-cover" />
              <div className="absolute inset-0 flex items-center px-2">
                <div className="text-white drop-shadow-lg">
                  <div className="text-[8px] font-bold tracking-wider">BROADCAST</div>
                  <div className="text-[12px] font-black italic" style={{ fontFamily: 'Impact, sans-serif' }}>RADIO</div>
                </div>
              </div>
            </div>
            
            {/* Endorsement Text */}
            <div className="p-2 bg-white">
              <div className="text-[6px] text-gray-700 text-center mb-2">
                iHeartRadio POWER105.1 talent knows how to get their audiences excited about The Farmer's Dog!
              </div>
              
              <div className="text-[#C8102E] text-[7px] font-bold text-center mb-1.5">
                CLICK THE LINKS BELOW!
              </div>
              
              {/* Mini Link Buttons */}
              <div className="space-y-1">
                <div className="bg-[#C8102E] text-white text-[5px] py-1 px-1.5 rounded text-center font-semibold">
                  Talent Spot 1 - The Farmer's Dog ▶
                </div>
                <div className="bg-[#C8102E] text-white text-[5px] py-1 px-1.5 rounded text-center font-semibold">
                  Talent Spot 2 - The Farmer's Dog ▶
                </div>
                <div className="bg-[#C8102E] text-white text-[5px] py-1 px-1.5 rounded text-center font-semibold">
                  Talent Spot 3 - The Farmer's Dog ▶
                </div>
              </div>
            </div>
          </div>
          
          {/* Footer Actions */}
          <div className="flex items-center justify-between px-2 py-1.5 border-t bg-background">
            <div className="flex gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-6 w-6 p-0",
                  currentFeedback === "thumbs_up" && "bg-green-100 text-green-600"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onFeedback("thumbs_up");
                }}
              >
                <ThumbsUp className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-6 w-6 p-0",
                  currentFeedback === "thumbs_down" && "bg-red-100 text-red-600"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onFeedback("thumbs_down");
                }}
              >
                <ThumbsDown className="h-3 w-3" />
              </Button>
            </div>
            <Button
              size="sm"
              className="h-6 text-xs px-2"
              onClick={(e) => {
                e.stopPropagation();
                handleSend();
              }}
            >
              <Send className="h-2.5 w-2.5 mr-1" />
              Send
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Campaign launch newsletter template card preview
  if (isCampaignLaunchNewsletter) {
    return (
      <Card 
        className={cn(
          "h-full flex flex-col cursor-pointer transition-all hover:shadow-md overflow-hidden",
          isSelected && "ring-2 ring-primary border-primary"
        )}
        onClick={onSelect}
      >
        <CardHeader className="pb-1 pt-2 px-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-medium flex items-center gap-1">
              {getIcon()}
              <span className="truncate">{stageName}</span>
            </CardTitle>
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] text-muted-foreground">{outreachType}</span>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0 text-muted-foreground hover:text-primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                  }}
                >
                  <Pencil className="h-2.5 w-2.5" />
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0 text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0">
          {/* Mini Newsletter Preview */}
          <div className="flex-1 overflow-hidden">
            {/* Red Header with Logo */}
            <div className="bg-[#C8102E] text-white text-center py-2 px-2">
              <div className="flex items-center justify-center gap-1 mb-1">
                <img src={iheartLogo} alt="iHeartMedia" className="h-3 w-auto" />
                <span className="text-[8px] font-bold">iHeartMedia</span>
              </div>
              <div className="text-[10px] font-black tracking-tight" style={{ fontFamily: 'Impact, sans-serif' }}>
                WE ARE LIVE!
              </div>
              <div className="text-[6px] font-semibold mt-0.5">
                {sampleData.Company_Name?.toUpperCase() || "THE FARMER'S DOG"}
              </div>
            </div>
            
            {/* Mini Hero Image */}
            <div className="h-12 overflow-hidden">
              <img 
                src={sampleData.Company_Name === "Slomin's Security" ? slominsSecurityHero : farmersDogHero} 
                alt="Campaign Hero" 
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Black Info Banner */}
            <div className="bg-black text-white text-center py-1 px-1">
              <div className="text-[6px]">
                <span className="text-[#C8102E]">iHeartMedia</span>
                <span className="mx-1">|</span>
                <span className="text-[#C8102E]">{sampleData.Company_Name} Launch</span>
              </div>
              <div className="text-[5px] font-bold">
                {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()}
              </div>
            </div>
            
            {/* Mini Content Preview */}
            <div className="p-1.5 bg-white">
              <div className="text-[#C8102E] text-[6px] font-semibold text-center mb-0.5">
                We're thrilled that {sampleData.Company_Name} will be returning
              </div>
              <div className="text-[5px] text-gray-600 text-center line-clamp-2">
                to iHeartRadio with our audio influencers...
              </div>
            </div>
          </div>
          
          {/* Footer Actions */}
          <div className="flex items-center justify-between px-2 py-1.5 border-t bg-background">
            <div className="flex gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-6 w-6 p-0",
                  currentFeedback === "thumbs_up" && "bg-green-100 text-green-600"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onFeedback("thumbs_up");
                }}
              >
                <ThumbsUp className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-6 w-6 p-0",
                  currentFeedback === "thumbs_down" && "bg-red-100 text-red-600"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  onFeedback("thumbs_down");
                }}
              >
                <ThumbsDown className="h-3 w-3" />
              </Button>
            </div>
            <Button
              size="sm"
              className="h-6 text-xs px-2"
              onClick={(e) => {
                e.stopPropagation();
                handleSend();
              }}
            >
              <Send className="h-2.5 w-2.5 mr-1" />
              Send
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      className={cn(
        "h-full flex flex-col cursor-pointer transition-all hover:shadow-md",
        isSelected && "ring-2 ring-primary border-primary"
      )}
      onClick={onSelect}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            {getIcon()}
            <span className="truncate">{stageName}</span>
          </CardTitle>
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-xs text-muted-foreground">{outreachType}</span>
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
              >
                <Pencil className="h-3 w-3" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="flex-1 space-y-2">
          {previewSubject && !isCallScript && !isSocialMedia && (
            <div className="text-xs font-medium text-foreground truncate">
              Subject: {previewSubject}
            </div>
          )}
          <div className="text-xs text-muted-foreground line-clamp-5 whitespace-pre-wrap">
            {previewContent}
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-3 mt-3 border-t">
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-8 w-8 p-0",
                currentFeedback === "thumbs_up" && "bg-green-100 text-green-600"
              )}
              onClick={(e) => {
                e.stopPropagation();
                onFeedback("thumbs_up");
              }}
            >
              <ThumbsUp className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-8 w-8 p-0",
                currentFeedback === "thumbs_down" && "bg-red-100 text-red-600"
              )}
              onClick={(e) => {
                e.stopPropagation();
                onFeedback("thumbs_down");
              }}
            >
              <ThumbsDown className="h-4 w-4" />
            </Button>
          </div>
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleSend();
            }}
          >
            {isCallScript || isSocialMedia ? (
              <>
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </>
            ) : (
              <>
                <Send className="h-3 w-3 mr-1" />
                Send
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}