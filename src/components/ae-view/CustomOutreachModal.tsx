import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Sparkles, FileText, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { FARMERS_DOG_ACCOUNT, fillParametersWithSampleData } from "@/lib/sample-data";

const outreachTypes = [
  "Email",
  "Call / Voicemail",
  "Case Study",
  "CRM Integration",
  "External Workflow Trigger",
  "PowerPoint Presentation",
  "Social Media",
  "TopLine Custom Prompt",
];

const toneOptions = [
  { value: "executive", label: "Executive: Professional, concise, and data-focused for C-suite audiences" },
  { value: "performance", label: "Performance-Focused: Metrics-based, analytical approach for data-driven teams" },
  { value: "casual", label: "Casual: Friendly, conversational tone for relationship building" },
  { value: "custom", label: "Custom: User-defined" },
];

interface KnowledgeDocument {
  id: string;
  file_name: string;
  description: string | null;
  tags: string[] | null;
  is_processed: boolean | null;
}

export interface GeneratedOutreach {
  name: string;
  outreachType: string;
  subject?: string;
  body?: string;
  post?: string;
  coldCall?: string;
  voicemail?: string;
  parameters?: string[];
}

export interface GeneratedOutreachWithId extends GeneratedOutreach {
  id: string;
}

interface CustomOutreachModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTrackActivity: (type: string) => void;
  onSave?: (outreach: GeneratedOutreach) => void;
  onUpdate?: (outreach: GeneratedOutreachWithId) => void;
  editingOutreach?: GeneratedOutreachWithId | null;
}

export function CustomOutreachModal({
  open,
  onOpenChange,
  onTrackActivity,
  onSave,
  onUpdate,
  editingOutreach,
}: CustomOutreachModalProps) {
  const [outreachType, setOutreachType] = useState("Email");
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState("executive");
  const [customTone, setCustomTone] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<{
    subject?: string;
    body?: string;
    post?: string;
    coldCall?: string;
    voicemail?: string;
    parameters?: string[];
  } | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // Knowledge base integration
  const [knowledgeDocuments, setKnowledgeDocuments] = useState<KnowledgeDocument[]>([]);
  const [selectedKnowledgeDocIds, setSelectedKnowledgeDocIds] = useState<string[]>([]);
  const [showKnowledgePicker, setShowKnowledgePicker] = useState(false);

  const isEditing = !!editingOutreach;

  // Load knowledge documents on mount
  useEffect(() => {
    loadKnowledgeDocuments();
  }, []);

  const loadKnowledgeDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from("knowledge_documents")
        .select("id, file_name, description, tags, is_processed")
        .eq("is_processed", true)
        .order("file_name");

      if (error) throw error;
      setKnowledgeDocuments(data || []);
    } catch (error) {
      console.error("Error loading knowledge documents:", error);
    }
  };

  const toggleKnowledgeDoc = (docId: string) => {
    if (selectedKnowledgeDocIds.includes(docId)) {
      setSelectedKnowledgeDocIds(selectedKnowledgeDocIds.filter(id => id !== docId));
    } else {
      setSelectedKnowledgeDocIds([...selectedKnowledgeDocIds, docId]);
    }
  };

  // Initialize form when editing
  useEffect(() => {
    if (editingOutreach && open) {
      setOutreachType(editingOutreach.outreachType);
      setName(editingOutreach.name || "");
      setGeneratedContent({
        subject: editingOutreach.subject,
        body: editingOutreach.body,
        post: editingOutreach.post,
        coldCall: editingOutreach.coldCall,
        voicemail: editingOutreach.voicemail,
        parameters: editingOutreach.parameters,
      });
    } else if (!open) {
      // Reset when closing
      setOutreachType("Email");
      setName("");
      setPrompt("");
      setTone("executive");
      setCustomTone("");
      setGeneratedContent(null);
      setSelectedKnowledgeDocIds([]);
      setShowKnowledgePicker(false);
    }
  }, [editingOutreach, open]);

  // Auto-scroll to preview when content is generated
  useEffect(() => {
    if (generatedContent && previewRef.current) {
      previewRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [generatedContent]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Error",
        description: "Please enter instructions for the AI",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    onTrackActivity("custom_outreach_generated");

    try {
      const { data, error } = await supabase.functions.invoke("generate-email", {
        body: {
          stageName: "Custom Outreach",
          prompt: `${prompt}\n\nAccount: ${FARMERS_DOG_ACCOUNT.name}\nWebsite: ${FARMERS_DOG_ACCOUNT.website}\nIndustry: ${FARMERS_DOG_ACCOUNT.industry}`,
          dataSources: [],
          toneOfVoice: tone,
          customTone: tone === "custom" ? customTone : undefined,
          outreachType,
          knowledgeDocumentIds: selectedKnowledgeDocIds,
        },
      });

      if (error) throw error;

      setGeneratedContent({
        subject: data.subject,
        body: data.body,
        post: data.post,
        coldCall: data.coldCall,
        voicemail: data.voicemail,
        parameters: data.parameters || [],
      });

      toast({
        title: "Content generated!",
        description: "Your custom outreach has been created.",
      });
    } catch (error) {
      console.error("Generation error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate content",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = () => {
    if (!generatedContent) return;

    const isEmail = outreachType === "Email";
    if (isEmail && generatedContent.subject && generatedContent.body) {
      const subject = fillParametersWithSampleData(generatedContent.subject, generatedContent.parameters || []);
      const body = fillParametersWithSampleData(generatedContent.body, generatedContent.parameters || []);
      const mailto = `mailto:${FARMERS_DOG_ACCOUNT.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(mailto, "_blank");
    } else {
      // For call scripts or social media, copy to clipboard
      const content = generatedContent.post || generatedContent.coldCall || generatedContent.body || "";
      const filled = fillParametersWithSampleData(content, generatedContent.parameters || []);
      navigator.clipboard.writeText(filled);
      toast({
        title: "Copied!",
        description: "Content copied to clipboard",
      });
    }
  };

  const renderPreview = () => {
    if (!generatedContent) return null;

    const isCallScript = outreachType === "Call / Voicemail";
    const isSocialMedia = outreachType === "Social Media";

    if (isCallScript) {
      return (
        <div className="space-y-4">
          {generatedContent.coldCall && (
            <div>
              <Label className="text-xs font-medium">Cold Call Script</Label>
              <div className="mt-1 p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">
                {fillParametersWithSampleData(generatedContent.coldCall, generatedContent.parameters || [])}
              </div>
            </div>
          )}
          {generatedContent.voicemail && (
            <div>
              <Label className="text-xs font-medium">Voicemail Script</Label>
              <div className="mt-1 p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">
                {fillParametersWithSampleData(generatedContent.voicemail, generatedContent.parameters || [])}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (isSocialMedia && generatedContent.post) {
      return (
        <div>
          <Label className="text-xs font-medium">LinkedIn Post</Label>
          <div className="mt-1 p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">
            {fillParametersWithSampleData(generatedContent.post, generatedContent.parameters || [])}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {generatedContent.subject && (
          <div>
            <Label className="text-xs font-medium">Subject</Label>
            <div className="mt-1 p-2 bg-muted rounded-md text-sm">
              {fillParametersWithSampleData(generatedContent.subject, generatedContent.parameters || [])}
            </div>
          </div>
        )}
        {generatedContent.body && (
          <div>
            <Label className="text-xs font-medium">Body</Label>
            <div className="mt-1 p-3 bg-muted rounded-md text-sm whitespace-pre-wrap max-h-[200px] overflow-y-auto">
              {fillParametersWithSampleData(generatedContent.body, generatedContent.parameters || [])}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{isEditing ? "Edit Custom Outreach" : "Generate Custom Outreach"}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0 pr-4">
          <div className="space-y-6 pb-4">
            {/* Show form when no content generated yet */}
            {!generatedContent && (
              <>
                {/* Outreach Type */}
                <div className="space-y-2">
                  <Label>Outreach Type</Label>
                  <Select value={outreachType} onValueChange={setOutreachType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {outreachTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Name */}
                <div className="space-y-2">
                  <Label>Name (optional)</Label>
                  <input
                    type="text"
                    placeholder="E.g., Trade Show Follow-up"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                </div>

                {/* Tone */}
                <div className="space-y-2">
                  <Label>Tone of Voice</Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {toneOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {tone === "custom" && (
                    <Textarea
                      placeholder="Describe your custom tone of voice..."
                      value={customTone}
                      onChange={(e) => setCustomTone(e.target.value)}
                      className="mt-2 min-h-[60px] max-h-[80px]"
                    />
                  )}
                </div>

                {/* Knowledge Base Documents */}
                {knowledgeDocuments.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        Knowledge Base Context
                      </Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowKnowledgePicker(!showKnowledgePicker)}
                      >
                        {selectedKnowledgeDocIds.length > 0 && (
                          <Badge variant="secondary" className="mr-2">
                            {selectedKnowledgeDocIds.length} selected
                          </Badge>
                        )}
                        {showKnowledgePicker ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    
                    {selectedKnowledgeDocIds.length > 0 && !showKnowledgePicker && (
                      <div className="flex flex-wrap gap-1">
                        {selectedKnowledgeDocIds.map((docId) => {
                          const doc = knowledgeDocuments.find((d) => d.id === docId);
                          return doc ? (
                            <Badge key={docId} variant="outline" className="text-xs">
                              <FileText className="w-3 h-3 mr-1" />
                              {doc.file_name}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    )}

                    {showKnowledgePicker && (
                      <div className="border rounded-lg p-3 bg-muted/30 max-h-[150px] overflow-y-auto space-y-2">
                        {knowledgeDocuments.map((doc) => (
                          <div
                            key={doc.id}
                            className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                              selectedKnowledgeDocIds.includes(doc.id)
                                ? "bg-primary/10"
                                : "hover:bg-muted"
                            }`}
                            onClick={() => toggleKnowledgeDoc(doc.id)}
                          >
                            <Checkbox
                              checked={selectedKnowledgeDocIds.includes(doc.id)}
                              onCheckedChange={() => toggleKnowledgeDoc(doc.id)}
                            />
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm truncate flex-1">{doc.file_name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Prompt */}
                <div className="space-y-2">
                  <Label>Instructions for AI {isEditing && "(for regeneration)"}</Label>
                  <Textarea
                    placeholder="Describe what you want the AI to write. E.g., 'Write a follow-up email about our conversation at the trade show...'"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="min-h-[60px] max-h-[80px]"
                  />
                </div>

                {/* Generate Button */}
                <Button onClick={handleGenerate} disabled={isGenerating} className="w-full">
                  {isGenerating ? (
                    <>
                      <Sparkles className="h-4 w-4 mr-2 animate-sparkle-pulse" style={{ filter: 'drop-shadow(0 0 6px currentColor)' }} />
                      {isEditing ? "Regenerating..." : "Generating..."}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      {isEditing ? "Regenerate" : "Generate"}
                    </>
                  )}
                </Button>
              </>
            )}

            {/* Preview - shown after content is generated */}
            {generatedContent && (
              <div ref={previewRef} className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Preview</Label>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setGeneratedContent(null)}>
                      Regenerate
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleSend}>
                      {outreachType === "Email" ? "Send Email" : "Copy to Clipboard"}
                    </Button>
                    <Button size="sm" onClick={() => {
                      if (generatedContent) {
                        const outreachName = name.trim() || `Custom ${outreachType}`;
                        const outreachData = {
                          name: outreachName,
                          outreachType,
                          subject: generatedContent.subject,
                          body: generatedContent.body,
                          post: generatedContent.post,
                          coldCall: generatedContent.coldCall,
                          voicemail: generatedContent.voicemail,
                          parameters: generatedContent.parameters,
                        };
                        
                        if (isEditing && onUpdate && editingOutreach) {
                          onUpdate({ ...outreachData, id: editingOutreach.id });
                          toast({
                            title: "Updated!",
                            description: "Custom outreach has been updated.",
                          });
                        } else if (onSave) {
                          onSave(outreachData);
                          toast({
                            title: "Saved!",
                            description: "Custom outreach added to your sequence.",
                          });
                        }
                        onOpenChange(false);
                      }
                    }}>
                      {isEditing ? "Update" : "Save"}
                    </Button>
                  </div>
                </div>
                {renderPreview()}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
