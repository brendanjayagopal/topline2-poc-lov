import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, RotateCcw, Sparkles, Play, Copy, Check, Bot, FolderOpen, Trash2, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { supabase } from "@/integrations/supabase/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const STORAGE_KEY = "market-research-config";
const PRESETS_STORAGE_KEY = "market-research-presets";

interface ConfigPreset {
  id: string;
  name: string;
  description: string;
  config: ConfigData;
  createdAt: string;
}

const builtInPresets: ConfigPreset[] = [
  {
    id: "aggressive-lead-gen",
    name: "Aggressive Lead Gen",
    description: "Optimized for maximum prospect generation with higher lead scores",
    config: {
      selectedModel: "google/gemini-2.5-pro",
      reportSystemPrompt: `You are an aggressive lead generation specialist. Generate market research focused on high-value prospects and quick wins. Prioritize:
- Companies with clear buying signals
- Decision makers with direct authority
- Markets with immediate opportunities
Be direct, action-oriented, and focus on revenue potential.`,
      reportUserPromptTemplate: `Create an aggressive lead generation report for: {prompt}

Focus on:
1. High-value target segments with immediate buying potential
2. Companies actively spending in this space
3. Decision makers and their contact strategies
4. Quick-win opportunities
5. Competitive weaknesses to exploit

This is a sales-focused report. Be aggressive and action-oriented.`,
      tamSystemPrompt: `You are a market research analyst focused on high-value segments. Generate TAM data prioritizing revenue potential. Return ONLY a valid JSON array.`,
      tamUserPromptTemplate: `Based on: "{prompt}", generate TAM breakdown focused on highest-value segments first.

Return ONLY a JSON array sorted by revenue potential:
[{"sector": "Sector Name", "establishments": 1500, "percentage": 35}]`,
      prospectsSystemPrompt: `You are an aggressive lead generation specialist. Generate high-quality prospects with high lead scores (700+). Focus on companies likely to convert. Return ONLY a valid JSON array.`,
      prospectsUserPromptTemplate: `Generate 30 high-quality prospects for: "{prompt}"

Focus on companies with:
- Clear budget authority
- Active buying signals
- Decision makers accessible

Return JSON array with lead_scores between 700-850 for quality prospects.`,
      perplexityMarketDataQuery: `{prompt}

Find companies actively spending and investing in this market. Focus on:
1. Recent funding or growth announcements
2. Companies with expanding budgets
3. Market leaders and fast-growing challengers`,
      perplexityCompaniesQuery: `{prompt}

List 30 companies actively investing in this space. Prioritize:
- Recently funded companies
- Companies announcing growth initiatives
- Decision maker names and titles`,
      perplexityTrendsQuery: `{prompt}

What companies are actively buying in this market right now? Recent announcements and opportunities.`,
    },
    createdAt: "2024-01-01",
  },
  {
    id: "conservative-analysis",
    name: "Conservative Analysis",
    description: "Thorough, data-driven analysis with verified information",
    config: {
      selectedModel: "google/gemini-2.5-flash",
      reportSystemPrompt: `You are a conservative market research analyst focused on accuracy and verification. Generate thoroughly researched reports that:
- Cite data sources when possible
- Use conservative estimates
- Highlight risks and limitations
- Provide balanced analysis
Prioritize accuracy over speed. When uncertain, indicate confidence levels.`,
      reportUserPromptTemplate: `Create a comprehensive, conservative market research report for: {prompt}

Include:
1. Market size with confidence ranges
2. Verified industry data with sources
3. Risk factors and limitations
4. Conservative growth projections
5. Balanced recommendations

Be thorough and cautious. Indicate uncertainty where appropriate.`,
      tamSystemPrompt: `You are a conservative market analyst. Generate TAM data with realistic, lower-bound estimates. Return ONLY a valid JSON array.`,
      tamUserPromptTemplate: `Based on: "{prompt}", generate conservative TAM estimates.

Return ONLY a JSON array with realistic estimates:
[{"sector": "Sector Name", "establishments": 1500, "percentage": 35}]

Use lower-bound estimates when uncertain.`,
      prospectsSystemPrompt: `You are a careful lead qualification specialist. Generate verified, high-quality prospects with varied lead scores based on actual qualification criteria. Return ONLY a valid JSON array.`,
      prospectsUserPromptTemplate: `Generate 20 well-qualified prospects for: "{prompt}"

Focus on:
- Verified company information
- Realistic lead scores (400-750 range based on fit)
- Multiple contacts per company

Return JSON array with varied, realistic lead_scores.`,
      perplexityMarketDataQuery: `{prompt}

Provide verified market data from reliable sources:
1. Industry reports and statistics
2. Government data if available
3. Trade association information`,
      perplexityCompaniesQuery: `{prompt}

List verified companies in this market with confirmed information:
- Company name and verified location
- Approximate size
- Industry classification`,
      perplexityTrendsQuery: `{prompt}

What are the verified trends based on industry reports and reliable sources?`,
    },
    createdAt: "2024-01-01",
  },
];

// Available Lovable AI models
const availableModels = [
  { id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash", description: "Fast & balanced (default)" },
  { id: "google/gemini-2.5-flash-lite", name: "Gemini 2.5 Flash Lite", description: "Fastest & cheapest" },
  { id: "google/gemini-2.5-pro", name: "Gemini 2.5 Pro", description: "Most capable, complex reasoning" },
  { id: "google/gemini-3-pro-preview", name: "Gemini 3 Pro Preview", description: "Next-gen Gemini" },
  { id: "openai/gpt-5", name: "GPT-5", description: "Powerful all-rounder" },
  { id: "openai/gpt-5-mini", name: "GPT-5 Mini", description: "Cost-effective performance" },
  { id: "openai/gpt-5-nano", name: "GPT-5 Nano", description: "Speed & cost optimized" },
];

interface ConfigData {
  selectedModel: string;
  reportSystemPrompt: string;
  reportUserPromptTemplate: string;
  tamSystemPrompt: string;
  tamUserPromptTemplate: string;
  prospectsSystemPrompt: string;
  prospectsUserPromptTemplate: string;
  perplexityMarketDataQuery: string;
  perplexityCompaniesQuery: string;
  perplexityTrendsQuery: string;
}

const defaultConfig: ConfigData = {
  selectedModel: "google/gemini-2.5-flash",
  reportSystemPrompt: `You are a market research analyst specializing in creating comprehensive market sizing reports. Generate detailed, data-driven market research reports that include:
- A bold headline with key opportunity metrics
- Multiple sections with clear headers
- Data tables showing breakdowns (sectors, geographic distribution, etc.)
- Named company profiles with specific details
- Strategic recommendations
Format the response in clean markdown. Use tables where appropriate. Be specific with numbers and data points.
IMPORTANT: This is a final report. Do NOT include any follow-up questions or "(End of report)" text at the end.`,
  
  reportUserPromptTemplate: `Create a comprehensive market research report for: {prompt}

Include sections IN THIS EXACT ORDER:
1. FIRST: Detailed breakdown by sector/NAICS codes showing the number of establishments. This table MUST be sorted by "Estimated # establishments" in DESCENDING order (highest to lowest). Title this section "Detailed Market Breakdown" with a ## header.
2. Market size and opportunity summary (narrative summary only, no tables)
3. Key industry metrics and spending patterns
4. 3-5 major companies in this market with specific details (names, locations, size, key contacts)
5. Strategic recommendations

Format with markdown headers (##), tables for company details and the detailed breakdown, and bullet points. 
CRITICAL: The detailed breakdown table MUST be sorted by establishments in descending order.
This is a final deliverable report - do NOT include follow-up questions or "(End of report)" text.`,

  tamSystemPrompt: `You are a market research analyst. Generate Total Addressable Market (TAM) breakdown data in JSON format. Return ONLY a valid JSON array with no markdown formatting, no code blocks, just the raw JSON array.`,
  
  tamUserPromptTemplate: `Based on this market research prompt: "{prompt}", generate a Total Addressable Market breakdown by sector/segment.

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure, sorted by establishments in descending order:
[
  {
    "sector": "Sector Name",
    "establishments": 1500,
    "percentage": 35
  }
]

Generate 5-8 realistic sectors with their estimated number of establishments and percentage of total market. Make sure percentages add up to 100.`,

  prospectsSystemPrompt: `You are a lead generation specialist. Based on market research context, generate realistic prospect data in JSON format. Return ONLY a valid JSON array with no markdown formatting, no code blocks, just the raw JSON array. Each prospect must include a lead_score between 300-850 (FICO-style scale) and 2-3 contacts with their name, title, email, and phone number.`,
  
  prospectsUserPromptTemplate: `Based on this market research: "{prompt}", generate 25 realistic prospect entries. 

Return ONLY a JSON array (no markdown, no code blocks) with this exact structure:
[
  {
    "company_name": "Company Name",
    "industry": "Industry Sector",
    "location": "City, State",
    "size": "51-200 employees",
    "lead_score": 725,
    "contacts": [
      {
        "name": "First Last",
        "title": "Chief Marketing Officer",
        "email": "first.last@company.com",
        "phone": "(555) 123-4567"
      }
    ]
  }
]

IMPORTANT: For the "size" field, use ONLY these non-overlapping ranges:
- "1-10 employees"
- "11-50 employees"
- "51-200 employees"
- "201-500 employees"
- "501-1000 employees"
- "1000+ employees"

The lead_score should be between 300-850 (like a FICO credit score). Higher scores indicate prospects more likely to respond to outreach.`,

  perplexityMarketDataQuery: `{prompt}

Provide specific data on:
1. Total number of businesses/establishments in this market
2. Breakdown by industry sector with estimated counts
3. Total advertising and marketing spend in this market
4. Key market statistics and trends`,

  perplexityCompaniesQuery: `{prompt}

List 20-30 specific real companies that operate in this market. For each company provide:
- Company name
- Exact location (city, state)
- Company size (number of employees)
- Industry/sector
- Key decision makers (names and titles if available)

Focus on real, currently operating businesses.`,

  perplexityTrendsQuery: `{prompt}

What are the current trends, challenges, and opportunities in this market? 
Include recent news and developments.`,
};

export default function MarketResearchConfig() {
  const navigate = useNavigate();
  const [config, setConfig] = useState<ConfigData>(defaultConfig);
  const [hasChanges, setHasChanges] = useState(false);
  const [testPrompt, setTestPrompt] = useState("Run market research to identify prospects in the New York, NY area. Start with a high level breakdown of the number and percentage of establishments sorted in descending order of counts, then zoom in on 541810 - Advertising Agencies so I can see how many there are in the New York, NY area, and the dollar value of their advertising spend. Conclude the research with a list of prospects I should target.");
  const [testResult, setTestResult] = useState<string>("");
  const [isTesting, setIsTesting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  // Preset management state
  const [customPresets, setCustomPresets] = useState<ConfigPreset[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [newPresetDescription, setNewPresetDescription] = useState("");

  // Load config and presets from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setConfig({ ...defaultConfig, ...parsed });
      } catch (e) {
        console.error("Failed to parse stored config:", e);
      }
    }
    
    const storedPresets = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (storedPresets) {
      try {
        setCustomPresets(JSON.parse(storedPresets));
      } catch (e) {
        console.error("Failed to parse stored presets:", e);
      }
    }
  }, []);

  const allPresets = [...builtInPresets, ...customPresets];

  const handleLoadPreset = (presetId: string) => {
    const preset = allPresets.find(p => p.id === presetId);
    if (preset) {
      setConfig(preset.config);
      setSelectedPresetId(presetId);
      setHasChanges(true);
      toast.success(`Loaded preset: ${preset.name}`);
    }
  };

  const handleSaveAsPreset = () => {
    if (!newPresetName.trim()) {
      toast.error("Please enter a preset name");
      return;
    }
    
    const newPreset: ConfigPreset = {
      id: `custom-${Date.now()}`,
      name: newPresetName.trim(),
      description: newPresetDescription.trim() || "Custom configuration preset",
      config: { ...config },
      createdAt: new Date().toISOString(),
    };
    
    const updatedPresets = [...customPresets, newPreset];
    setCustomPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
    setSelectedPresetId(newPreset.id);
    setSaveDialogOpen(false);
    setNewPresetName("");
    setNewPresetDescription("");
    toast.success(`Saved preset: ${newPreset.name}`);
  };

  const handleDeletePreset = (presetId: string) => {
    const preset = customPresets.find(p => p.id === presetId);
    if (!preset) {
      toast.error("Cannot delete built-in presets");
      return;
    }
    
    const updatedPresets = customPresets.filter(p => p.id !== presetId);
    setCustomPresets(updatedPresets);
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(updatedPresets));
    if (selectedPresetId === presetId) {
      setSelectedPresetId(null);
    }
    toast.success(`Deleted preset: ${preset.name}`);
  };

  const handleChange = (field: keyof ConfigData, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    setHasChanges(false);
    toast.success("Configuration saved");
  };

  const handleReset = () => {
    setConfig(defaultConfig);
    localStorage.removeItem(STORAGE_KEY);
    setHasChanges(false);
    toast.success("Configuration reset to defaults");
  };

  const handleCopy = (field: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
    toast.success("Copied to clipboard");
  };

  const handleTest = async () => {
    if (!testPrompt.trim()) {
      toast.error("Please enter a test prompt");
      return;
    }

    setIsTesting(true);
    setTestResult("");

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        toast.error("Please sign in to test");
        setIsTesting(false);
        return;
      }

      // For now, we'll just show a preview of the expanded prompts
      const expandedReport = config.reportUserPromptTemplate.replace("{prompt}", testPrompt);
      const expandedTam = config.tamUserPromptTemplate.replace("{prompt}", testPrompt);
      const expandedProspects = config.prospectsUserPromptTemplate.replace("{prompt}", testPrompt);

      setTestResult(`## Expanded Report Prompt

${expandedReport}

---

## Expanded TAM Prompt

${expandedTam}

---

## Expanded Prospects Prompt

${expandedProspects}

---

*Note: To fully test these prompts, run a market research query from the main interface. The prompts above show how your templates will be expanded with the test input.*`);

      toast.success("Prompt preview generated");
    } catch (error) {
      console.error("Test error:", error);
      toast.error("Failed to run test");
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto p-6 space-y-6 max-w-6xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/?tab=research2")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Market Research Configuration</h1>
              <p className="text-muted-foreground">Customize AI prompts, model selection and templates for market research</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleReset} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset to Defaults
            </Button>
            <Button onClick={handleSave} disabled={!hasChanges} className="gap-2">
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </div>

        {/* Presets Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-primary" />
              Configuration Presets
            </CardTitle>
            <CardDescription>
              Load a preset configuration or save your current settings as a new preset for quick access.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-end gap-4">
              <div className="space-y-2 flex-1 min-w-[200px] max-w-md">
                <Label>Load Preset</Label>
                <Select
                  value={selectedPresetId || ""}
                  onValueChange={handleLoadPreset}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a preset to load..." />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Built-in Presets</div>
                    {builtInPresets.map((preset) => (
                      <SelectItem key={preset.id} value={preset.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{preset.name}</span>
                          <span className="text-xs text-muted-foreground">{preset.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                    {customPresets.length > 0 && (
                      <>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-2">Custom Presets</div>
                        {customPresets.map((preset) => (
                          <SelectItem key={preset.id} value={preset.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{preset.name}</span>
                              <span className="text-xs text-muted-foreground">{preset.description}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex gap-2">
                <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Save as Preset
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Save Configuration Preset</DialogTitle>
                      <DialogDescription>
                        Save your current configuration as a preset for quick access later.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="preset-name">Preset Name</Label>
                        <Input
                          id="preset-name"
                          placeholder="e.g., High Volume Prospecting"
                          value={newPresetName}
                          onChange={(e) => setNewPresetName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="preset-description">Description (optional)</Label>
                        <Input
                          id="preset-description"
                          placeholder="Brief description of this preset"
                          value={newPresetDescription}
                          onChange={(e) => setNewPresetDescription(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
                      <Button onClick={handleSaveAsPreset}>Save Preset</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                
                {selectedPresetId && customPresets.some(p => p.id === selectedPresetId) && (
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => handleDeletePreset(selectedPresetId)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
            
            {selectedPresetId && (
              <p className="text-xs text-muted-foreground mt-3">
                Currently loaded: <Badge variant="secondary" className="ml-1">{allPresets.find(p => p.id === selectedPresetId)?.name}</Badge>
                {hasChanges && <span className="text-amber-500 ml-2">(modified)</span>}
              </p>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="llm" className="space-y-4">
          <TabsList>
            <TabsTrigger value="llm">LLM Prompts</TabsTrigger>
            <TabsTrigger value="perplexity">Web Search Queries</TabsTrigger>
            <TabsTrigger value="test">Test & Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="llm" className="space-y-4">
            {/* Model Selection Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-primary" />
                  Model Selection
                </CardTitle>
                <CardDescription>
                  Choose the AI model to use for generating market research. Different models have different capabilities and costs.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-3">
                    <Label>AI Model</Label>
                    <Select
                      value={config.selectedModel}
                      onValueChange={(value) => handleChange("selectedModel", value)}
                    >
                      <SelectTrigger className="w-full max-w-md">
                        <SelectValue placeholder="Select a model" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableModels.map((model) => (
                          <SelectItem key={model.id} value={model.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{model.name}</span>
                              <span className="text-xs text-muted-foreground">{model.description}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Currently selected: <Badge variant="outline" className="ml-1">{availableModels.find(m => m.id === config.selectedModel)?.name || config.selectedModel}</Badge>
                    </p>
                  </div>
                  
                  <div className="rounded-md border border-border bg-muted/50 p-3 space-y-3">
                    <p className="text-sm font-medium">How this model is used:</p>
                    <div className="space-y-3">
                      <div className="text-xs">
                        <p className="font-medium text-foreground mb-1">LLM-Only Mode:</p>
                        <p className="text-muted-foreground">The selected model generates all research content directly, including reports, TAM breakdowns, and prospect lists.</p>
                      </div>
                      <div className="text-xs">
                        <p className="font-medium text-foreground mb-1">Web Search / Deep Research:</p>
                        <p className="text-muted-foreground">Perplexity's <Badge variant="outline" className="text-xs py-0 px-1">sonar-pro</Badge> or <Badge variant="outline" className="text-xs py-0 px-1">sonar-deep-research</Badge> models perform web searches. The selected model then processes and formats the search results into your final report.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Prompts Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  LLM-Based Research Prompts
                </CardTitle>
                <CardDescription>
                  These prompts are used when Web Search is disabled. They control how the AI generates market research reports, TAM breakdowns, and prospect lists.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="report">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Report Generation</Badge>
                        Main market research report
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>System Prompt</Label>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopy("reportSystem", config.reportSystemPrompt)}
                          >
                            {copiedField === "reportSystem" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </Button>
                        </div>
                        <Textarea
                          value={config.reportSystemPrompt}
                          onChange={(e) => handleChange("reportSystemPrompt", e.target.value)}
                          className="min-h-[200px] font-mono text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>User Prompt Template</Label>
                          <Badge variant="secondary" className="text-xs">Use {"{prompt}"} as placeholder</Badge>
                        </div>
                        <Textarea
                          value={config.reportUserPromptTemplate}
                          onChange={(e) => handleChange("reportUserPromptTemplate", e.target.value)}
                          className="min-h-[300px] font-mono text-sm"
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="tam">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">TAM Breakdown</Badge>
                        Total Addressable Market data
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>System Prompt</Label>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopy("tamSystem", config.tamSystemPrompt)}
                          >
                            {copiedField === "tamSystem" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </Button>
                        </div>
                        <Textarea
                          value={config.tamSystemPrompt}
                          onChange={(e) => handleChange("tamSystemPrompt", e.target.value)}
                          className="min-h-[100px] font-mono text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>User Prompt Template</Label>
                          <Badge variant="secondary" className="text-xs">Use {"{prompt}"} as placeholder</Badge>
                        </div>
                        <Textarea
                          value={config.tamUserPromptTemplate}
                          onChange={(e) => handleChange("tamUserPromptTemplate", e.target.value)}
                          className="min-h-[200px] font-mono text-sm"
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="prospects">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Prospect Generation</Badge>
                        Lead list with contacts
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>System Prompt</Label>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopy("prospectsSystem", config.prospectsSystemPrompt)}
                          >
                            {copiedField === "prospectsSystem" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </Button>
                        </div>
                        <Textarea
                          value={config.prospectsSystemPrompt}
                          onChange={(e) => handleChange("prospectsSystemPrompt", e.target.value)}
                          className="min-h-[100px] font-mono text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>User Prompt Template</Label>
                          <Badge variant="secondary" className="text-xs">Use {"{prompt}"} as placeholder</Badge>
                        </div>
                        <Textarea
                          value={config.prospectsUserPromptTemplate}
                          onChange={(e) => handleChange("prospectsUserPromptTemplate", e.target.value)}
                          className="min-h-[300px] font-mono text-sm"
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="perplexity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Web Search Query Templates
                </CardTitle>
                <CardDescription>
                  These templates are used when Web Search is enabled. They define the queries sent to Perplexity for real-time market data.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="market-data">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Market Data</Badge>
                        Statistics and breakdowns
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Query Template</Label>
                          <Badge variant="secondary" className="text-xs">Use {"{prompt}"} as placeholder</Badge>
                        </div>
                        <Textarea
                          value={config.perplexityMarketDataQuery}
                          onChange={(e) => handleChange("perplexityMarketDataQuery", e.target.value)}
                          className="min-h-[200px] font-mono text-sm"
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="companies">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Companies</Badge>
                        Real company discovery
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Query Template</Label>
                          <Badge variant="secondary" className="text-xs">Use {"{prompt}"} as placeholder</Badge>
                        </div>
                        <Textarea
                          value={config.perplexityCompaniesQuery}
                          onChange={(e) => handleChange("perplexityCompaniesQuery", e.target.value)}
                          className="min-h-[200px] font-mono text-sm"
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="trends">
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Trends</Badge>
                        Industry insights
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Query Template</Label>
                          <Badge variant="secondary" className="text-xs">Use {"{prompt}"} as placeholder</Badge>
                        </div>
                        <Textarea
                          value={config.perplexityTrendsQuery}
                          onChange={(e) => handleChange("perplexityTrendsQuery", e.target.value)}
                          className="min-h-[200px] font-mono text-sm"
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="test" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="h-5 w-5 text-primary" />
                  Test & Preview
                </CardTitle>
                <CardDescription>
                  Enter a sample prompt to see how your templates will be expanded. This helps you validate your configuration before running actual research.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Test Prompt</Label>
                  <Textarea
                    value={testPrompt}
                    onChange={(e) => setTestPrompt(e.target.value)}
                    placeholder="Enter a market research prompt to test..."
                    className="min-h-[100px]"
                  />
                </div>
                <Button onClick={handleTest} disabled={isTesting} className="gap-2">
                  {isTesting ? (
                    <>
                      <Sparkles className="h-4 w-4 animate-spin" />
                      Generating Preview...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Preview Expanded Prompts
                    </>
                  )}
                </Button>

                {testResult && (
                  <Card className="mt-4">
                    <CardHeader>
                      <CardTitle className="text-lg">Preview Result</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[500px] rounded-md border p-4">
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {testResult}
                          </ReactMarkdown>
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
