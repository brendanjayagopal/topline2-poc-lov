import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Database, Newspaper, UserCircle, TrendingUp, Grid3x3, Search, BarChart3, Globe, Sparkles, Radio, MapPin, Users, Shield, Mail, Monitor, Target, Map, PieChart, Layers, LineChart, HardDrive, GitBranch, Upload, Image, Navigation, Eye, Save, FileText, BookOpen } from "lucide-react";
import { useState, useEffect } from "react";
import { DataSourceCard } from "./DataSourceCard";
import { MonkeyIcon } from "./icons/MonkeyIcon";
import { EmailPreviewModal } from "./EmailPreviewModal";
import { RegenerationDialog } from "./RegenerationDialog";
import { PromptPreviewModal } from "./PromptPreviewModal";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface KnowledgeDocument {
  id: string;
  file_name: string;
  description: string | null;
  tags: string[] | null;
  is_processed: boolean | null;
}

interface StageConfigProps {
  stageName: string;
  stageDescription: string;
  onConfigUpdate?: () => void;
}

const templates = [
  { id: "1", name: "Professional Template" },
  { id: "2", name: "Casual Template" },
  { id: "3", name: "Newsletter Template" },
  { id: "4", name: "Report Template" },
];

const toneOptions = [
  { id: "executive", name: "Executive: Professional, concise, and data-focused for C-suite audiences" },
  { id: "performance", name: "Performance-Focused: Metrics-based, analytical approach for data-driven teams" },
  { id: "casual", name: "Casual: Friendly, conversational tone for relationship building" },
  { id: "custom", name: "Custom: User-defined" },
];

// Data sources organized by category
const dataSourceCategories: Record<string, string[]> = {
  "CRM & First-Party Data": [
    "Salesforce: CRM Data",
    "First Party Data",
  ],
  "Location & Foot Traffic": [
    "GroundTruth: Foot Traffic Impact",
    "Placer.ai: Location Analytics",
    "Unacast: Location Intelligence",
  ],
  "Consumer Insights & Research": [
    "Nielsen: Consumer Insights",
    "Scarborough: Local Market Research",
    "GWI: Global Consumer Research",
    "GfK/MRI: Consumer & Media Research",
    "AdMall: Market Intelligence & Research",
    "Marshall Marketing: Marketing Intelligence",
  ],
  "Digital Intelligence": [
    "SimilarWeb: Digital Intelligence",
    "Comscore: Digital Audience Measurement",
    "Digital Analytics",
  ],
  "News & Market Trends": [
    "TopLine Research: Business News",
    "TopLine: Buyer Personality Profile",
    "TopicPulse: Timely News and Statistics",
    "Category/Vertical Insights",
    "Local Market Trends",
  ],
  "Media & Attribution": [
    "Veritone: Spot Logs",
    "Eastlan: Ratings Data",
    "Media Audit: Ad Verification",
    "Chuy: Attribution Data",
  ],
};

// Flatten for backward compatibility
const availableDataInputs = Object.values(dataSourceCategories).flat();

const dataSourceIcons: Record<string, React.ElementType> = {
  "Salesforce: CRM Data": Database,
  "TopLine Research: Business News": Newspaper,
  "TopLine: Buyer Personality Profile": UserCircle,
  "TopicPulse: Timely News and Statistics": TrendingUp,
  "GroundTruth: Foot Traffic Impact": MapPin,
  "Placer.ai: Location Analytics": BarChart3,
  "SimilarWeb: Digital Intelligence": Globe,
  "Veritone: Spot Logs": Radio,
  "Nielsen: Consumer Insights": Users,
  "Scarborough: Local Market Research": MapPin,
  "Media Audit: Ad Verification": Shield,
  "AdMall: Market Intelligence & Research": Search,
  "Eastlan: Ratings Data": Radio,
  "Comscore: Digital Audience Measurement": Monitor,
  "Marshall Marketing: Marketing Intelligence": Target,
  "GWI: Global Consumer Research": Globe,
  "GfK/MRI: Consumer & Media Research": PieChart,
  "Category/Vertical Insights": Layers,
  "Local Market Trends": TrendingUp,
  "Digital Analytics": LineChart,
  "Chuy: Attribution Data": MonkeyIcon,
  "First Party Data": HardDrive,
  "Unacast: Location Intelligence": Navigation,
};

const dataSourceDescriptions: Record<string, string> = {
  "Salesforce: CRM Data": "Access lead information, account details, and contact data from your Salesforce CRM",
  "TopLine Research: Business News": "Latest business news and industry insights to personalize your outreach",
  "TopLine: Buyer Personality Profile": "Detailed buyer personas and behavioral insights for targeted messaging",
  "TopicPulse: Timely News and Statistics": "Real-time trending topics, news, and relevant statistics for your industry",
  "GroundTruth: Foot Traffic Impact": "Measure advertising-driven foot traffic and attribution with real-world visit data and conversion insights",
  "Placer.ai: Location Analytics": "Foot traffic data, visitor patterns, and physical location insights to understand market trends",
  "SimilarWeb: Digital Intelligence": "Website analytics, competitive intelligence, and digital market research for data-driven decisions",
  "Veritone: Spot Logs": "Broadcast ad verification and proof-of-performance metrics for radio and TV campaign tracking",
  "Nielsen: Consumer Insights": "Consumer demographics, behaviors, and local market insights across U.S. markets for targeted campaigns",
  "Scarborough: Local Market Research": "Local consumer insights including media patterns, shopping behaviors, lifestyle and demographics",
  "Media Audit: Ad Verification": "Independent third-party verification of advertising delivery and performance measurement",
  "AdMall: Market Intelligence & Research": "Top-tier media agency marketing research tools designed to boost performance",
  "Eastlan: Ratings Data": "Radio audience ratings and market research data covering 100+ US markets",
  "Comscore: Digital Audience Measurement": "Multi-platform digital audience analytics across desktop, mobile, and video consumption",
  "Marshall Marketing: Marketing Intelligence": "Marketing effectiveness data and campaign performance intelligence",
  "GWI: Global Consumer Research": "Global consumer behavior insights and audience research across 50+ markets worldwide",
  "GfK/MRI: Consumer & Media Research": "Consumer behavior insights, media consumption patterns, and market research data",
  "Category/Vertical Insights": "Industry-specific insights and vertical market intelligence for targeted messaging",
  "Local Market Trends": "Hyperlocal market dynamics, trends, and consumer behavior patterns",
  "Digital Analytics": "Website traffic, user behavior, and digital engagement metrics",
  "Chuy: Attribution Data": "Device specific attribution tracking using WiFi and Bluetooth signals",
  "First Party Data": "Your proprietary customer data including purchase history, interactions, and preferences",
  "Unacast: Location Intelligence": "Global foot traffic data and human mobility insights for consumer behavior analysis and offline attribution",
};

export function StageConfig({ stageName, stageDescription, onConfigUpdate }: StageConfigProps) {
  const [prompt, setPrompt] = useState("");
  const [cardDescription, setCardDescription] = useState(stageDescription);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [selectedInputs, setSelectedInputs] = useState<string[]>([]);
  const [triggerRule, setTriggerRule] = useState("");
  const [isGridOpen, setIsGridOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toneOfVoice, setToneOfVoice] = useState("");
  const [customTone, setCustomTone] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState<{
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
  } | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [savedEmailExists, setSavedEmailExists] = useState(false);
  const [showRegenerationDialog, setShowRegenerationDialog] = useState(false);
  const [savedEmailId, setSavedEmailId] = useState<string | null>(null);
  const [parentStage, setParentStage] = useState<string>("");
  const [outreachType, setOutreachType] = useState<string>("Email");
  const [presentationTemplate, setPresentationTemplate] = useState<string | null>(null);
  const [isUploadingTemplate, setIsUploadingTemplate] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [customSystemPrompt, setCustomSystemPrompt] = useState<string | null>(null);
  
  // Knowledge base integration
  const [knowledgeDocuments, setKnowledgeDocuments] = useState<KnowledgeDocument[]>([]);
  const [selectedKnowledgeDocIds, setSelectedKnowledgeDocIds] = useState<string[]>([]);
  const [isKnowledgeOpen, setIsKnowledgeOpen] = useState(false);
  const [knowledgeSearchQuery, setKnowledgeSearchQuery] = useState("");

  // Get UI text based on outreach type
  const getUIText = () => {
    switch (outreachType) {
      case "Call / Voicemail":
        return {
          triggerDesc: "Define when scripts should be automatically generated",
          dataSourceDesc: "Select data sources that will be available to the AI when generating call scripts",
          promptLabel: "Script Instructions",
          promptDesc: "Define the instructions for AI to generate call scripts for this stage",
          promptPlaceholder: "e.g., Generate a professional call script for cold calling prospects. Focus on building rapport quickly and include key talking points...",
          toneLabel: "Script Tone",
          toneDesc: "Choose the tone style for AI-generated scripts",
          testButtonLabel: "Test AI Generation"
        };
      case "Social Media":
        return {
          triggerDesc: "Define when social media posts should be automatically generated",
          dataSourceDesc: "Select data sources that will be available to the AI when generating social posts",
          promptLabel: "Post Instructions",
          promptDesc: "Define the instructions for AI to generate social media posts for this stage",
          promptPlaceholder: "e.g., Generate engaging social media content that highlights our value proposition. Keep it conversational and include relevant hashtags...",
          toneLabel: "Post Tone",
          toneDesc: "Choose the tone style for AI-generated posts",
          testButtonLabel: "Test AI Generation"
        };
      case "Case Study":
        return {
          triggerDesc: "Define when case studies should be automatically generated",
          dataSourceDesc: "Select data sources that will be available to the AI when generating case studies",
          promptLabel: "Case Study Instructions",
          promptDesc: "Define the instructions for AI to generate case studies for this stage",
          promptPlaceholder: "e.g., Generate a compelling case study that demonstrates measurable results. Include problem, solution, and outcomes with specific metrics...",
          toneLabel: "Case Study Tone",
          toneDesc: "Choose the tone style for AI-generated case studies",
          testButtonLabel: "Test AI Generation"
        };
      case "CRM Integration":
        return {
          triggerDesc: "Define when CRM updates should be automatically triggered",
          dataSourceDesc: "Select data sources that will be used for CRM integration",
          promptLabel: "Integration Instructions",
          promptDesc: "Define the instructions for the CRM integration logic",
          promptPlaceholder: "e.g., Update lead status and add notes based on engagement metrics. Tag high-priority leads for immediate follow-up...",
          toneLabel: "Update Style",
          toneDesc: "Define how CRM updates should be formatted",
          testButtonLabel: "Test AI Generation"
        };
      case "External Workflow Trigger":
        return {
          triggerDesc: "Define when external workflows should be triggered",
          dataSourceDesc: "Select data sources that will be used in the workflow",
          promptLabel: "Workflow Instructions",
          promptDesc: "Define the instructions for the workflow trigger logic",
          promptPlaceholder: "e.g., Trigger Zapier workflow when prospect score reaches threshold. Include all relevant data points...",
          toneLabel: "Output Format",
          toneDesc: "Define the format for workflow data",
          testButtonLabel: "Test AI Generation"
        };
      case "PowerPoint Presentation":
        return {
          triggerDesc: "Define when presentations should be automatically generated",
          dataSourceDesc: "Select data sources that will be available for generating presentation metrics",
          promptLabel: "Presentation Instructions",
          promptDesc: "Define the instructions for AI to generate presentation content for this stage",
          promptPlaceholder: "e.g., Generate a mid-campaign performance slide with key metrics including audio reach, foot traffic, and digital impact...",
          toneLabel: "Presentation Style",
          toneDesc: "Choose the style for the generated presentation",
          testButtonLabel: "Test AI Generation"
        };
      case "TopLine Custom Prompt":
        return {
          triggerDesc: "Define when the custom prompt should be executed",
          dataSourceDesc: "Select data sources that will be available to the AI for your custom prompt",
          promptLabel: "Custom Instructions",
          promptDesc: "Define your custom AI instructions for this stage",
          promptPlaceholder: "e.g., Analyze prospect data and generate personalized insights based on their industry and engagement history...",
          toneLabel: "Output Style",
          toneDesc: "Define how the output should be formatted",
          testButtonLabel: "Test AI Generation"
        };
      default: // Email
        return {
          triggerDesc: "Define when emails should be automatically generated and sent",
          dataSourceDesc: "Select data sources that will be available to the AI when generating emails",
          promptLabel: "AI Prompt",
          promptDesc: "Define the instructions for AI to generate emails for this stage",
          promptPlaceholder: "e.g., Generate a professional email that introduces our services to potential leads. Focus on highlighting key benefits and include a clear call-to-action...",
          toneLabel: "Tone of Voice",
          toneDesc: "Choose the tone style for AI-generated emails",
          testButtonLabel: "Test AI Generation"
        };
    }
  };

  // Determine adaptive default outreach type based on stage name
  const getAdaptiveOutreachType = (stageName: string): string => {
    const name = stageName.toLowerCase();
    
    // Check for keywords in priority order
    if (name.includes("call") || name.includes("phone") || name.includes("voicemail")) {
      return "Call / Voicemail";
    }
    if (name.includes("case study") || name.includes("success story") || name.includes("testimonial")) {
      return "Case Study";
    }
    if (name.includes("social") || name.includes("linkedin") || name.includes("twitter") || name.includes("facebook") || name.includes("post")) {
      return "Social Media";
    }
    if (name.includes("crm") || name.includes("salesforce") || name.includes("update")) {
      return "CRM Integration";
    }
    if (name.includes("workflow") || name.includes("trigger") || name.includes("zapier") || name.includes("automation")) {
      return "External Workflow Trigger";
    }
    if (name.includes("custom") || name.includes("prompt")) {
      return "TopLine Custom Prompt";
    }
    
    // Default to Email for common email-related terms or as fallback
    return "Email";
  };

  const uiText = getUIText();

  // Check for saved email and load configuration on component mount
  useEffect(() => {
    checkForSavedEmail();
    loadConfiguration();
    loadKnowledgeDocuments();
  }, [stageName]);

  // Update card description when prop changes
  useEffect(() => {
    setCardDescription(stageDescription);
  }, [stageDescription]);

  // Load available knowledge documents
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

  const checkForSavedEmail = async () => {
    try {
      const { data, error } = await supabase
        .from("saved_emails")
        .select("*")
        .eq("stage_name", stageName)
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (data) {
        setSavedEmailExists(true);
        setSavedEmailId(data.id);
      } else {
        setSavedEmailExists(false);
        setSavedEmailId(null);
      }
    } catch (error) {
      console.error("Error checking for saved email:", error);
    }
  };

  const loadConfiguration = async () => {
    try {
      const { data, error } = await supabase
        .from("stage_configurations")
        .select("*")
        .eq("stage_name", stageName)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setPrompt(data.prompt || "");
        setCardDescription(data.stage_description || stageDescription);
        setSelectedTemplate(data.email_template || "");
        setSelectedInputs((data.data_sources as string[]) || []);
        setTriggerRule(data.trigger_rule || "");
        setToneOfVoice(data.tone_of_voice || "");
        setCustomTone(data.custom_tone || "");
        setParentStage(data.parent_stage || "");
        setCustomSystemPrompt(data.custom_system_prompt || null);
        // Load knowledge document IDs - handle the new column
        setSelectedKnowledgeDocIds((data as any).knowledge_document_ids || []);
        // Use saved outreach type if it exists, otherwise use adaptive default
        if (data.outreach_type) {
          setOutreachType(data.outreach_type);
        } else {
          const adaptiveType = getAdaptiveOutreachType(stageName);
          setOutreachType(adaptiveType);
        }
      } else {
        // No saved configuration - use adaptive default based on stage name
        const adaptiveType = getAdaptiveOutreachType(stageName);
        setOutreachType(adaptiveType);
        setCustomSystemPrompt(null);
        setSelectedKnowledgeDocIds([]);
      }
    } catch (error) {
      console.error("Error loading configuration:", error);
    }
  };

  const loadSavedEmail = async () => {
    try {
      const { data, error } = await supabase
        .from("saved_emails")
        .select("*")
        .eq("stage_name", stageName)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        // For Call/Voicemail, subject contains coldCall and body contains voicemail
        // For Social Media, body contains the post
        // For others, subject and body are used normally
        if (outreachType === "Call / Voicemail") {
          setGeneratedEmail({
            coldCall: data.subject,
            voicemail: data.body,
            parameters: data.parameters as string[],
            dataSources: data.data_sources as string[],
            emailTemplate: data.email_template || undefined,
            stageName: stageName,
            presentationTemplate: data.presentation_template || null,
            outreachType: outreachType,
          });
        } else if (outreachType === "Social Media") {
          setGeneratedEmail({
            post: data.body,
            parameters: data.parameters as string[],
            dataSources: data.data_sources as string[],
            emailTemplate: data.email_template || undefined,
            stageName: stageName,
            presentationTemplate: data.presentation_template || null,
            outreachType: outreachType,
          });
        } else {
          setGeneratedEmail({
            subject: data.subject,
            body: data.body,
            parameters: data.parameters as string[],
            dataSources: data.data_sources as string[],
            emailTemplate: data.email_template || undefined,
            stageName: stageName,
            presentationTemplate: data.presentation_template || null,
            outreachType: outreachType,
          });
        }
        setShowEmailModal(true);
      }
    } catch (error) {
      console.error("Error loading saved email:", error);
      toast({
        title: "Failed to load saved content",
        description: "Could not load the saved content. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const addDataInput = (input: string) => {
    if (input === "SELECT_ALL") {
      const unselectedInputs = availableDataInputs.filter(
        (item) => !selectedInputs.includes(item)
      );
      setSelectedInputs([...selectedInputs, ...unselectedInputs]);
    } else if (!selectedInputs.includes(input)) {
      setSelectedInputs([...selectedInputs, input]);
    }
  };

  const removeDataInput = (input: string) => {
    setSelectedInputs(selectedInputs.filter((i) => i !== input));
  };

  const toggleDataInput = (input: string) => {
    if (selectedInputs.includes(input)) {
      removeDataInput(input);
    } else {
      addDataInput(input);
    }
  };

  const selectAllSources = () => {
    setSelectedInputs([...availableDataInputs]);
  };

  const clearAllSources = () => {
    setSelectedInputs([]);
  };

  const filteredDataSources = availableDataInputs.filter((source) =>
    source.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter knowledge documents by search
  const filteredKnowledgeDocs = knowledgeDocuments.filter((doc) =>
    doc.file_name.toLowerCase().includes(knowledgeSearchQuery.toLowerCase()) ||
    (doc.description && doc.description.toLowerCase().includes(knowledgeSearchQuery.toLowerCase())) ||
    (doc.tags && doc.tags.some(tag => tag.toLowerCase().includes(knowledgeSearchQuery.toLowerCase())))
  );

  const toggleKnowledgeDoc = (docId: string) => {
    if (selectedKnowledgeDocIds.includes(docId)) {
      setSelectedKnowledgeDocIds(selectedKnowledgeDocIds.filter(id => id !== docId));
    } else {
      setSelectedKnowledgeDocIds([...selectedKnowledgeDocIds, docId]);
    }
  };

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from("stage_configurations")
        .upsert({
          stage_name: stageName,
          prompt,
          stage_description: cardDescription,
          email_template: selectedTemplate,
          data_sources: selectedInputs,
          trigger_rule: triggerRule,
          tone_of_voice: toneOfVoice,
          custom_tone: customTone,
          parent_stage: parentStage || null,
          outreach_type: outreachType,
          knowledge_document_ids: selectedKnowledgeDocIds,
        } as any, {
          onConflict: "stage_name",
        });

      if (error) throw error;

      // Clear saved content when templates are updated
      // This ensures new generations use the updated templates
      const { error: deleteError } = await supabase
        .from("saved_emails")
        .delete()
        .eq("stage_name", stageName);

      if (deleteError) {
        console.error("Error clearing saved content:", deleteError);
        // Don't throw - saving config succeeded, just log the error
      } else {
        // Update local state to reflect that saved content was cleared
        setSavedEmailExists(false);
        setSavedEmailId(null);
      }

      toast({
        title: "Configuration saved!",
        description: "Your stage configuration has been saved. Previous saved content has been cleared.",
        duration: 3000,
      });

      // Trigger parent component to refresh stages
      if (onConfigUpdate) {
        onConfigUpdate();
      }
    } catch (error) {
      console.error("Error saving configuration:", error);
      toast({
        title: "Save failed",
        description: "Could not save the configuration. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const handleTestEmailGeneration = () => {
    if (savedEmailExists) {
      setShowRegenerationDialog(true);
    } else {
      handleGenerateEmail();
    }
  };

  const handleGenerateEmail = async (retryCount = 0) => {
    // Validate required fields
    if (!prompt.trim()) {
      toast({
        title: "Missing AI Prompt",
        description: "Please provide an AI prompt before generating content.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    if (selectedInputs.length === 0) {
      toast({
        title: "No Data Sources Selected",
        description: "Please select at least one data source before generating content.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    setIsGenerating(true);
    console.log(`[StageConfig] Starting content generation for stage: ${stageName}, attempt: ${retryCount + 1}`);

    try {
      console.log(`[StageConfig] Invoking generate-email function...`);
      const startTime = Date.now();
      
      const { data, error } = await supabase.functions.invoke("generate-email", {
        body: {
          prompt,
          dataSources: selectedInputs,
          emailTemplate: selectedTemplate,
          toneOfVoice: toneOfVoice || "professional",
          customTone: toneOfVoice === "custom" ? customTone : undefined,
          stageName: stageName,
          outreachType: outreachType,
          knowledgeDocumentIds: selectedKnowledgeDocIds,
        },
      });

      const elapsed = Date.now() - startTime;
      console.log(`[StageConfig] Function response received in ${elapsed}ms`);

      if (error) {
        console.error(`[StageConfig] Function error:`, error);
        throw error;
      }

      if (outreachType === "Call / Voicemail") {
        if (!data || !data.coldCall || !data.voicemail) {
          throw new Error("Invalid response from AI");
        }
      } else if (outreachType === "Social Media") {
        if (!data || !data.post) {
          throw new Error("Invalid response from AI");
        }
      } else {
        if (!data || !data.subject || !data.body) {
          throw new Error("Invalid response from AI");
        }
      }

      console.log(`[StageConfig] Content generated successfully`);
      setGeneratedEmail({ ...data, outreachType, emailTemplate: selectedTemplate, stageName, presentationTemplate });
      setShowEmailModal(true);
      
      toast({
        title: outreachType === "Call / Voicemail" 
          ? "Scripts generated successfully!" 
          : outreachType === "Social Media"
          ? "LinkedIn post generated successfully!"
          : "Email generated successfully!",
        description: outreachType === "Call / Voicemail" 
          ? "Review and edit your AI-generated call scripts." 
          : outreachType === "Social Media"
          ? "Review and edit your AI-generated LinkedIn post."
          : "Review and edit your AI-generated email.",
        duration: 3000,
      });
    } catch (error: any) {
      console.error("[StageConfig] Error generating content:", error);
      
      const errorMsg = error.message || String(error);
      
      // Handle specific error types
      if (errorMsg.includes("429") || errorMsg.includes("rate limit")) {
        toast({
          title: "Rate Limit Exceeded",
          description: "Too many requests. Please wait a moment and try again.",
          variant: "destructive",
          duration: 5000,
        });
      } else if (errorMsg.includes("402") || errorMsg.includes("payment")) {
        toast({
          title: "Credits Required",
          description: "Please add credits to your workspace to continue.",
          variant: "destructive",
          duration: 5000,
        });
      } else if (errorMsg.includes("503") || errorMsg.includes("timeout") || errorMsg.includes("FunctionsFetchError")) {
        // Transient error - offer retry
        if (retryCount < 2) {
          toast({
            title: "Service Temporarily Unavailable",
            description: `Retrying... (attempt ${retryCount + 2}/3)`,
            duration: 2000,
          });
          setIsGenerating(false);
          setTimeout(() => handleGenerateEmail(retryCount + 1), 1500);
          return;
        } else {
          toast({
            title: "Service Unavailable",
            description: "The service is temporarily unavailable. Please try again in a few moments.",
            variant: "destructive",
            duration: 5000,
          });
        }
      } else if (errorMsg.includes("Failed to fetch") || errorMsg.includes("network")) {
        toast({
          title: "Network Error",
          description: "Please check your internet connection and try again.",
          variant: "destructive",
          duration: 5000,
        });
      } else {
        toast({
          title: "Generation Failed",
          description: "Failed to generate content. Please try again.",
          variant: "destructive",
          duration: 3000,
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveEmailChanges = async (subject: string, body: string) => {
    if (!generatedEmail) return;

    try {
      const { error } = await supabase
        .from("saved_emails")
        .upsert({
          id: savedEmailId || undefined,
          stage_name: stageName,
          subject,
          body,
          parameters: generatedEmail.parameters,
          data_sources: generatedEmail.dataSources,
          email_template: generatedEmail.emailTemplate || null,
          presentation_template: generatedEmail.presentationTemplate || null,
        }, {
          onConflict: "stage_name",
        });

      if (error) throw error;

      // Update local state
      setGeneratedEmail({
        ...generatedEmail,
        subject,
        body,
      });

      // Refresh saved email status
      await checkForSavedEmail();

      const contentType = outreachType === "Call / Voicemail" 
        ? "scripts" 
        : outreachType === "Social Media" 
        ? "post" 
        : "email";
      
      toast({
        title: `${outreachType === "Call / Voicemail" ? "Scripts" : outreachType === "Social Media" ? "Post" : "Email"} saved successfully!`,
        description: `Your ${contentType} has been saved to the database.`,
        duration: 3000,
      });
    } catch (error) {
      console.error("Error saving content:", error);
      const contentType = outreachType === "Call / Voicemail" 
        ? "scripts" 
        : outreachType === "Social Media" 
        ? "post" 
        : "email";
      
      toast({
        title: "Save failed",
        description: `Could not save the ${contentType}. Please try again.`,
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  return (
    <div className="flex-1 bg-background overflow-auto">
      <div className="max-w-4xl mx-auto px-8 pt-[18px] pb-6">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-foreground mb-1">{stageName}</h2>
          <p className="text-muted-foreground">{cardDescription}</p>
        </div>

        <div className="space-y-[22px]">
          {/* Trigger Rules Section */}
          <div className="space-y-1">
            <Label htmlFor="trigger" className="text-base font-medium">
              Trigger Rules
            </Label>
            <p className="text-sm text-muted-foreground">
              {uiText.triggerDesc}
            </p>
            <Input
              id="trigger"
              placeholder="e.g., When lead score > 70 OR 24 hours after form submission"
              value={triggerRule}
              onChange={(e) => setTriggerRule(e.target.value)}
            />
          </div>

          {/* Outreach Type Section */}
          <div className="space-y-1">
            <Label htmlFor="outreach-type" className="text-base font-medium">
              Outreach Type
            </Label>
            <p className="text-sm text-muted-foreground">
              Select the type of outreach for this stage
            </p>
            <Select value={outreachType} onValueChange={setOutreachType}>
              <SelectTrigger id="outreach-type">
                <SelectValue placeholder="Select outreach type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Email">Email</SelectItem>
                <SelectItem value="Call / Voicemail">Call / Voicemail</SelectItem>
                <SelectItem value="Case Study">Case Study</SelectItem>
                <SelectItem value="CRM Integration">CRM Integration</SelectItem>
                <SelectItem value="External Workflow Trigger">External Workflow Trigger</SelectItem>
                <SelectItem value="PowerPoint Presentation">PowerPoint Presentation</SelectItem>
                <SelectItem value="Social Media">Social Media</SelectItem>
                <SelectItem value="TopLine Custom Prompt">TopLine Custom Prompt</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Data Inputs Section */}
          <div className="space-y-3">
            <div>
              <Label htmlFor="data-inputs" className="text-base font-medium">
                Data Sources
              </Label>
              <p className="text-sm text-muted-foreground">
                {uiText.dataSourceDesc}
              </p>
              {selectedInputs.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedInputs.length} of {availableDataInputs.length} sources selected
                </p>
              )}
            </div>
            
            {selectedInputs.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedInputs.map((input) => {
                  const Icon = dataSourceIcons[input];
                  return (
                    <Badge
                      key={input}
                      variant="secondary"
                      className="px-3 py-1.5 text-sm flex items-center gap-2 hover:scale-105 transition-transform"
                    >
                      {Icon && <Icon className="w-4 h-4" />}
                      {input}
                      <button
                        onClick={() => removeDataInput(input)}
                        className="ml-1 hover:text-foreground transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  );
                })}
              </div>
            )}

            <Collapsible open={isGridOpen} onOpenChange={setIsGridOpen}>
              <div className="flex gap-2">
                <Select value="" onValueChange={addDataInput}>
                  <SelectTrigger id="data-inputs" className="flex-1">
                    <SelectValue placeholder="Quick add data source" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableDataInputs.some((input) => !selectedInputs.includes(input)) && (
                      <SelectItem value="SELECT_ALL">
                        <span className="font-medium">Select All</span>
                      </SelectItem>
                    )}
                    {Object.entries(dataSourceCategories).map(([category, sources]) => {
                      const availableSources = sources.filter((input) => !selectedInputs.includes(input));
                      if (availableSources.length === 0) return null;
                      return (
                        <SelectGroup key={category}>
                          <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{category}</SelectLabel>
                          {availableSources.map((input) => (
                            <SelectItem key={input} value={input}>
                              {input}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      );
                    })}
                  </SelectContent>
                </Select>

                {!isGridOpen && selectedInputs.length > 0 && (
                  <Button
                    variant="outline"
                    className="shrink-0"
                    onClick={clearAllSources}
                  >
                    Clear All
                  </Button>
                )}

                <CollapsibleTrigger asChild>
                  <Button
                    variant="outline"
                    className="shrink-0"
                  >
                    <Grid3x3 className="w-4 h-4 mr-2" />
                    {isGridOpen ? "View Less" : "View More"}
                  </Button>
                </CollapsibleTrigger>
              </div>

              <CollapsibleContent className="space-y-3 animate-accordion-down">
                <div className="border rounded-lg p-4 bg-muted/30">
                  {/* Search and Bulk Actions */}
                  <div className="flex gap-2 mb-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search data sources..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={selectAllSources}
                      disabled={selectedInputs.length === availableDataInputs.length}
                    >
                      Select All
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearAllSources}
                      disabled={selectedInputs.length === 0}
                    >
                      Clear All
                    </Button>
                  </div>

                  {/* Grid of Cards by Category */}
                  {filteredDataSources.length > 0 ? (
                    <div className="space-y-6">
                      {Object.entries(dataSourceCategories).map(([category, sources]) => {
                        const categorySources = sources.filter((source) => 
                          filteredDataSources.includes(source)
                        );
                        if (categorySources.length === 0) return null;
                        return (
                          <div key={category}>
                            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                              {category}
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              {categorySources.map((source) => (
                                <DataSourceCard
                                  key={source}
                                  name={source}
                                  description={dataSourceDescriptions[source]}
                                  icon={dataSourceIcons[source]}
                                  isSelected={selectedInputs.includes(source)}
                                  onToggle={() => toggleDataInput(source)}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No data sources match your search</p>
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Knowledge Base Documents Section */}
          <div className="space-y-3">
            <Collapsible open={isKnowledgeOpen} onOpenChange={setIsKnowledgeOpen}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Label className="text-base font-medium flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Knowledge Base Documents
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Include company knowledge to give AI context for personalized content
                  </p>
                  {selectedKnowledgeDocIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {selectedKnowledgeDocIds.map((docId) => {
                        const doc = knowledgeDocuments.find((d) => d.id === docId);
                        return doc ? (
                          <Badge
                            key={docId}
                            variant="secondary"
                            className="cursor-pointer group"
                            onClick={() => toggleKnowledgeDoc(docId)}
                          >
                            <FileText className="w-3 h-3 mr-1" />
                            {doc.file_name}
                            <X className="w-3 h-3 ml-1 opacity-50 group-hover:opacity-100" />
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="outline"
                    className="shrink-0"
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    {isKnowledgeOpen ? "Hide" : "Select Documents"}
                    {selectedKnowledgeDocIds.length > 0 && (
                      <Badge variant="default" className="ml-2 text-xs">
                        {selectedKnowledgeDocIds.length}
                      </Badge>
                    )}
                  </Button>
                </CollapsibleTrigger>
              </div>

              <CollapsibleContent className="space-y-3 animate-accordion-down">
                <div className="border rounded-lg p-4 bg-muted/30 mt-3">
                  {/* Search */}
                  <div className="flex gap-2 mb-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search documents..."
                        value={knowledgeSearchQuery}
                        onChange={(e) => setKnowledgeSearchQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedKnowledgeDocIds(knowledgeDocuments.map(d => d.id))}
                      disabled={selectedKnowledgeDocIds.length === knowledgeDocuments.length}
                    >
                      Select All
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedKnowledgeDocIds([])}
                      disabled={selectedKnowledgeDocIds.length === 0}
                    >
                      Clear All
                    </Button>
                  </div>

                  {/* Document List */}
                  {knowledgeDocuments.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No processed documents available</p>
                      <p className="text-xs mt-1">Upload documents in the Knowledge Base tab</p>
                    </div>
                  ) : filteredKnowledgeDocs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No documents match your search</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[200px]">
                      <div className="space-y-2">
                        {filteredKnowledgeDocs.map((doc) => (
                          <div
                            key={doc.id}
                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                              selectedKnowledgeDocIds.includes(doc.id)
                                ? "bg-primary/10 border-primary"
                                : "bg-background hover:bg-muted/50"
                            }`}
                            onClick={() => toggleKnowledgeDoc(doc.id)}
                          >
                            <Checkbox
                              checked={selectedKnowledgeDocIds.includes(doc.id)}
                              onCheckedChange={() => toggleKnowledgeDoc(doc.id)}
                              className="mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                                <span className="font-medium text-sm truncate">{doc.file_name}</span>
                              </div>
                              {doc.description && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                  {doc.description}
                                </p>
                              )}
                              {doc.tags && doc.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {doc.tags.slice(0, 3).map((tag) => (
                                    <Badge key={tag} variant="outline" className="text-xs px-1.5 py-0">
                                      {tag}
                                    </Badge>
                                  ))}
                                  {doc.tags.length > 3 && (
                                    <span className="text-xs text-muted-foreground">+{doc.tags.length - 3}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          <div className="space-y-1">
            <Label htmlFor="prompt" className="text-base font-medium">
              {uiText.promptLabel}
            </Label>
            <p className="text-sm text-muted-foreground">
              {uiText.promptDesc}
            </p>
            <Textarea
              id="prompt"
              placeholder={uiText.promptPlaceholder}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-20 resize-y"
            />
          </div>

          {/* Email Template Section - Only show for Email outreach type */}
          {outreachType === "Email" && (
            <div className="space-y-1">
              <Label htmlFor="template" className="text-base font-medium">
                Email Template
              </Label>
              <p className="text-sm text-muted-foreground">
                Select the template design for emails sent at this stage
              </p>
              <div className="flex gap-2">
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger id="template" className="flex-1">
                    <SelectValue placeholder="Select a template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button 
                  variant="default" 
                  className="shrink-0"
                >
                  <X className="w-4 h-4 mr-2 rotate-45" />
                  Create New
                </Button>
              </div>
            </div>
          )}

          {/* Tone of Voice Section */}
          <div className="space-y-1">
            <Label htmlFor="tone" className="text-base font-medium">
              {uiText.toneLabel}
            </Label>
            <p className="text-sm text-muted-foreground">
              {uiText.toneDesc}
            </p>
            <Select value={toneOfVoice} onValueChange={setToneOfVoice}>
              <SelectTrigger id="tone">
                <SelectValue placeholder="Select a tone" />
              </SelectTrigger>
              <SelectContent>
                {toneOptions.map((tone) => (
                  <SelectItem key={tone.id} value={tone.id}>
                    {tone.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {toneOfVoice === "custom" && (
              <div className="space-y-3 mt-2">
                <Textarea
                  placeholder={outreachType === "PowerPoint Presentation" 
                    ? "Describe your desired presentation style or upload a template below"
                    : "Describe your desired tone of voice (e.g., conversational yet authoritative, warm and approachable...)"
                  }
                  value={customTone}
                  onChange={(e) => setCustomTone(e.target.value)}
                  className="min-h-20 resize-none"
                />
                
                {/* Template Upload for PowerPoint */}
                {outreachType === "PowerPoint Presentation" && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Upload Template (Optional)</Label>
                    <p className="text-xs text-muted-foreground">
                      Upload an image of a slide template to use as the design reference
                    </p>
                    
                    {presentationTemplate ? (
                      <div className="relative border rounded-lg p-2 bg-muted/30">
                        <img 
                          src={presentationTemplate} 
                          alt="Template preview" 
                          className="w-full h-32 object-contain rounded"
                        />
                        <Button
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1"
                          onClick={() => setPresentationTemplate(null)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <label className="flex-1">
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setIsUploadingTemplate(true);
                                try {
                                  const reader = new FileReader();
                                  reader.onload = (event) => {
                                    setPresentationTemplate(event.target?.result as string);
                                    setIsUploadingTemplate(false);
                                  };
                                  reader.onerror = () => {
                                    toast({
                                      title: "Upload failed",
                                      description: "Could not read the image file",
                                      variant: "destructive",
                                    });
                                    setIsUploadingTemplate(false);
                                  };
                                  reader.readAsDataURL(file);
                                } catch (error) {
                                  toast({
                                    title: "Upload failed",
                                    description: "Could not upload the template image",
                                    variant: "destructive",
                                  });
                                  setIsUploadingTemplate(false);
                                }
                              }
                            }}
                          />
                          <Button 
                            variant="outline" 
                            className="w-full" 
                            disabled={isUploadingTemplate}
                            asChild
                          >
                            <span className="cursor-pointer">
                              {isUploadingTemplate ? (
                                <>
                                  <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
                                  Uploading...
                                </>
                              ) : (
                                <>
                                  <Upload className="w-4 h-4 mr-2" />
                                  Upload Template
                                </>
                              )}
                            </span>
                          </Button>
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button 
              variant="outline" 
              onClick={() => setShowPromptPreview(true)}
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview AI Prompt
            </Button>
            <Button 
              variant="outline" 
              onClick={handleTestEmailGeneration}
              disabled={isGenerating}
            >
              <Sparkles className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-sparkle-pulse' : ''}`} style={isGenerating ? { filter: 'drop-shadow(0 0 6px currentColor)' } : undefined} />
              {isGenerating ? "Generating..." : uiText.testButtonLabel}
            </Button>
            <Button onClick={handleSave} className="px-6">
              <Save className="w-4 h-4 mr-2" />
              Save Configuration
            </Button>
          </div>
        </div>
      </div>

      {/* Regeneration Dialog */}
      <RegenerationDialog
        open={showRegenerationDialog}
        onOpenChange={setShowRegenerationDialog}
        onRegenerate={handleGenerateEmail}
        onLoadExisting={loadSavedEmail}
      />

      {/* Email Preview Modal */}
      {generatedEmail && (
        <EmailPreviewModal
          open={showEmailModal}
          onOpenChange={setShowEmailModal}
          emailData={generatedEmail}
          onSave={handleSaveEmailChanges}
        />
      )}

      {/* Prompt Preview Modal */}
      <PromptPreviewModal
        open={showPromptPreview}
        onOpenChange={setShowPromptPreview}
        stageName={stageName}
        outreachType={outreachType === "Call / Voicemail" ? "call" : outreachType === "PowerPoint Presentation" ? "presentation" : "email"}
        prompt={prompt}
        dataSources={selectedInputs}
        toneOfVoice={toneOfVoice}
        customTone={customTone}
        emailTemplate={selectedTemplate}
        customSystemPrompt={customSystemPrompt}
        onTestGeneration={handleTestEmailGeneration}
        isGenerating={isGenerating}
      />
    </div>
  );
}
