import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Sparkles, Loader2, Bot, Settings2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

import { ModelSelector } from "@/components/ai-config/ModelSelector";
import { PromptEditor } from "@/components/ai-config/PromptEditor";
import { VersionHistory } from "@/components/ai-config/VersionHistory";
import { PromptDiff } from "@/components/ai-config/PromptDiff";
import { AIOutputComparison } from "@/components/ai-config/AIOutputComparison";
import { AIModelComparison } from "@/components/ai-config/AIModelComparison";
import { ParameterManager } from "@/components/ai-config/ParameterManager";
import { ModelComparisonHistory } from "@/components/ai-config/ModelComparisonHistory";
import { EmailPreviewModal } from "@/components/EmailPreviewModal";

// Helper to fetch the real system prompt from the edge function
const fetchSystemPromptFromServer = async (
  prompt: string,
  dataSources: string[],
  emailTemplate: string,
  toneOfVoice: string,
  customTone: string | undefined,
  stageName: string,
  outreachType: string
): Promise<string> => {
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
      return 'Error loading system prompt from server.';
    }

    return data?.systemPrompt || 'No system prompt returned from server.';
  } catch (err) {
    console.error('Error fetching system prompt:', err);
    return 'Error loading system prompt from server.';
  }
};

interface StageConfig {
  id: string;
  stage_name: string;
  prompt: string;
  outreach_type: string;
  tone_of_voice: string;
  custom_tone: string | null;
  data_sources: string[];
  email_template: string | null;
  custom_system_prompt: string | null;
  ai_model: string;
  custom_parameters: string[];
}

interface PromptVersion {
  id: string;
  stage_name: string;
  prompt: string;
  version_number: number;
  created_at: string;
  created_by: string;
  notes: string | null;
}

export default function AIConfig() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const stageName = searchParams.get('stage') || '';
  const outreachType = searchParams.get('type') || 'Email';

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [config, setConfig] = useState<StageConfig | null>(null);
  
  // Editing state
  const [selectedModel, setSelectedModel] = useState('google/gemini-2.5-flash');
  const [alternateModel, setAlternateModel] = useState('google/gemini-2.5-flash');
  const [editedSystemPrompt, setEditedSystemPrompt] = useState('');
  const [defaultSystemPrompt, setDefaultSystemPrompt] = useState('');
  const [customParameters, setCustomParameters] = useState<string[]>([]);
  
  // Compare mode state
  const [compareMode, setCompareMode] = useState<'off' | 'versions' | 'default' | 'models'>('off');
  const [compareVersions, setCompareVersions] = useState<[PromptVersion | null, PromptVersion | null]>([null, null]);
  
  // Test generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [isRefreshingPrompt, setIsRefreshingPrompt] = useState(false);
  const [isDraftingWithAI, setIsDraftingWithAI] = useState(false);

  useEffect(() => {
    if (stageName) {
      loadConfiguration();
    }
  }, [stageName]);

  const loadConfiguration = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('stage_configurations')
        .select('*')
        .eq('stage_name', stageName)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const stageConfig: StageConfig = {
          id: data.id,
          stage_name: data.stage_name,
          prompt: data.prompt || '',
          outreach_type: data.outreach_type || 'Email',
          tone_of_voice: data.tone_of_voice || 'friendly',
          custom_tone: data.custom_tone,
          data_sources: Array.isArray(data.data_sources) ? data.data_sources as string[] : [],
          email_template: data.email_template,
          custom_system_prompt: data.custom_system_prompt,
          ai_model: data.ai_model || 'google/gemini-2.5-flash',
          custom_parameters: Array.isArray(data.custom_parameters) ? data.custom_parameters as string[] : [],
        };
        
        setConfig(stageConfig);
        setSelectedModel(stageConfig.ai_model);
        setAlternateModel(stageConfig.ai_model); // Default alternate to current model
        setCustomParameters(stageConfig.custom_parameters);
        
        // Fetch the real system prompt from the edge function
        const serverPrompt = await fetchSystemPromptFromServer(
          stageConfig.prompt,
          stageConfig.data_sources,
          stageConfig.email_template || 'standard',
          stageConfig.tone_of_voice,
          stageConfig.custom_tone || undefined,
          stageConfig.stage_name,
          stageConfig.outreach_type
        );
        
        setDefaultSystemPrompt(serverPrompt);
        setEditedSystemPrompt(stageConfig.custom_system_prompt || serverPrompt);
      }
    } catch (error) {
      console.error('Error loading configuration:', error);
      toast.error('Failed to load configuration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSystemPrompt = async () => {
    if (!config) return;
    
    setIsSaving(true);
    try {
      // Save the custom system prompt if it differs from default, otherwise clear it
      const promptToSave = editedSystemPrompt !== defaultSystemPrompt ? editedSystemPrompt : null;
      
      const { error } = await supabase
        .from('stage_configurations')
        .update({ 
          custom_system_prompt: promptToSave,
          ai_model: selectedModel,
          custom_parameters: customParameters
        })
        .eq('id', config.id);

      if (error) throw error;
      
      // Update local config
      setConfig(prev => prev ? { ...prev, custom_system_prompt: promptToSave, ai_model: selectedModel, custom_parameters: customParameters } : null);
      
      // Save version history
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
          prompt: editedSystemPrompt,
          version_number: nextVersionNumber,
          notes: 'Saved from AI Configuration'
        });

      toast.success('Configuration saved');
    } catch (error) {
      console.error('Error saving:', error);
      toast.error('Failed to save configuration');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSystemPrompt = async () => {
    if (!config) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('stage_configurations')
        .update({ custom_system_prompt: null })
        .eq('id', config.id);

      if (error) throw error;
      
      setEditedSystemPrompt(defaultSystemPrompt);
      setConfig(prev => prev ? { ...prev, custom_system_prompt: null } : null);
      toast.success('System prompt reset to default');
    } catch (error) {
      console.error('Error resetting:', error);
      toast.error('Failed to reset system prompt');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRefreshSystemPrompt = async () => {
    if (!config) return;
    
    setIsRefreshingPrompt(true);
    try {
      const serverPrompt = await fetchSystemPromptFromServer(
        config.prompt,
        config.data_sources,
        config.email_template || 'standard',
        config.tone_of_voice,
        config.custom_tone || undefined,
        config.stage_name,
        config.outreach_type
      );
      
      setDefaultSystemPrompt(serverPrompt);
      // Only update edited prompt if user hasn't made custom changes
      if (!config.custom_system_prompt) {
        setEditedSystemPrompt(serverPrompt);
      }
      toast.success('System prompt refreshed from server');
    } catch (error) {
      console.error('Error refreshing prompt:', error);
      toast.error('Failed to refresh system prompt');
    } finally {
      setIsRefreshingPrompt(false);
    }
  };

  const handleModelChange = async (model: string) => {
    setSelectedModel(model);
    // Also update alternate model to match when main model changes
    setAlternateModel(model);
    
    if (config) {
      try {
        await supabase
          .from('stage_configurations')
          .update({ ai_model: model })
          .eq('id', config.id);
        
        setConfig(prev => prev ? { ...prev, ai_model: model } : null);
        toast.success('Model updated');
      } catch (error) {
        console.error('Error updating model:', error);
        toast.error('Failed to update model');
      }
    }
  };

  const handleAlternateModelChange = (model: string) => {
    setAlternateModel(model);
  };

  const handleAddParameter = async (paramName: string) => {
    const newParams = [...customParameters, paramName];
    setCustomParameters(newParams);
    
    if (config) {
      try {
        await supabase
          .from('stage_configurations')
          .update({ custom_parameters: newParams })
          .eq('id', config.id);
        
        toast.success(`Added parameter: {{${paramName}}}`);
      } catch (error) {
        console.error('Error adding parameter:', error);
        toast.error('Failed to add parameter');
      }
    }
  };

  const handleInsertParameter = (parameter: string) => {
    // Insert parameter at the end of the prompt (in a real implementation, this would insert at cursor)
    setEditedSystemPrompt(prev => prev + ' ' + parameter);
    toast.success(`Inserted ${parameter}`);
  };

  const handleVersionRestore = (version: PromptVersion) => {
    setEditedSystemPrompt(version.prompt);
    setCompareMode('off');
    toast.success(`Loaded version ${version.version_number}`);
  };

  const handleVersionCompare = (v1: PromptVersion, v2: PromptVersion) => {
    setCompareVersions([v1, v2]);
    setCompareMode('versions');
  };

  const handleTestGeneration = async () => {
    if (!config) return;
    
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-email', {
        body: {
          prompt: config.prompt,
          dataSources: config.data_sources,
          emailTemplate: config.email_template || "1",
          toneOfVoice: config.tone_of_voice,
          customTone: config.custom_tone,
          stageName: config.stage_name,
          outreachType: config.outreach_type,
          model: selectedModel
        }
      });

      if (error) throw error;
      
      setGeneratedContent({
        ...data,
        parameters: data.parameters || [],
        dataSources: config.data_sources,
        outreachType: config.outreach_type,
        emailTemplate: config.email_template,
        stageName: config.stage_name
      });
      setShowPreviewModal(true);
    } catch (error) {
      console.error('Error generating:', error);
      toast.error('Failed to generate content');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveGenerated = (subject: string, body: string) => {
    toast.success('Content saved');
    setShowPreviewModal(false);
  };

  const handleDraftWithAI = async () => {
    if (!editedSystemPrompt.trim()) return;
    
    setIsDraftingWithAI(true);
    try {
      const { data, error } = await supabase.functions.invoke('optimize-prompt', {
        body: { prompt: editedSystemPrompt }
      });
      
      if (error) throw error;
      
      if (data?.optimizedPrompt) {
        setEditedSystemPrompt(data.optimizedPrompt);
        toast.success("Prompt optimized! Review the changes and save when ready.");
      } else {
        throw new Error("No optimized prompt returned");
      }
    } catch (error: any) {
      console.error('Error optimizing prompt:', error);
      if (error?.message?.includes('429') || error?.status === 429) {
        toast.error("Rate limit exceeded. Please try again in a moment.");
      } else if (error?.message?.includes('402') || error?.status === 402) {
        toast.error("AI credits exhausted. Please add credits to continue.");
      } else {
        toast.error("Failed to optimize prompt. Please try again.");
      }
    } finally {
      setIsDraftingWithAI(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <div className="relative">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
        <div className="text-center space-y-1">
          <p className="font-medium text-foreground">Loading AI Configuration</p>
          <p className="text-sm text-muted-foreground">Fetching system prompt from server...</p>
        </div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-muted-foreground">Configuration not found for stage: {stageName}</p>
        <Button variant="outline" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/workspace')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Workspace
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-primary" />
              <h1 className="font-semibold">AI Configuration</h1>
              <span className="text-muted-foreground">•</span>
              <span className="text-sm text-muted-foreground">{stageName}</span>
            </div>
          </div>
          <Button
            onClick={handleTestGeneration}
            disabled={isGenerating}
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
        </div>
      </header>

      {/* Main Content */}
      <main className="container px-4 py-6">
        {compareMode === 'versions' && compareVersions[0] && compareVersions[1] ? (
          <div className="space-y-6">
            <PromptDiff
              leftTitle={`Version ${compareVersions[0].version_number}`}
              leftSubtitle={new Date(compareVersions[0].created_at).toLocaleDateString()}
              leftContent={compareVersions[0].prompt}
              rightTitle={`Version ${compareVersions[1].version_number}`}
              rightSubtitle={new Date(compareVersions[1].created_at).toLocaleDateString()}
              rightContent={compareVersions[1].prompt}
              onBack={() => setCompareMode('off')}
            />
            
            <AIOutputComparison
              stageName={stageName}
              outreachType={config.outreach_type}
              prompt={config.prompt}
              dataSources={config.data_sources}
              toneOfVoice={config.tone_of_voice}
              customTone={config.custom_tone || undefined}
              emailTemplate={config.email_template || undefined}
              leftPrompt={compareVersions[0].prompt}
              leftTitle={`v${compareVersions[0].version_number}`}
              rightPrompt={compareVersions[1].prompt}
              rightTitle={`v${compareVersions[1].version_number}`}
              model={selectedModel}
            />
          </div>
        ) : compareMode === 'default' ? (
          <div className="space-y-6">
            <PromptDiff
              leftTitle="Default Prompt"
              leftContent={defaultSystemPrompt}
              rightTitle="Your Edits"
              rightContent={editedSystemPrompt}
              onBack={() => setCompareMode('off')}
            />
            
            <AIOutputComparison
              stageName={stageName}
              outreachType={config.outreach_type}
              prompt={config.prompt}
              dataSources={config.data_sources}
              toneOfVoice={config.tone_of_voice}
              customTone={config.custom_tone || undefined}
              emailTemplate={config.email_template || undefined}
              leftPrompt={defaultSystemPrompt}
              leftTitle="Default"
              rightPrompt={editedSystemPrompt}
              rightTitle="Your Edits"
              model={selectedModel}
            />
          </div>
        ) : compareMode === 'models' ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Comparing AI Models</h2>
              <Button variant="outline" onClick={() => setCompareMode('off')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Config
              </Button>
            </div>
            <AIModelComparison
              stageName={stageName}
              outreachType={config.outreach_type}
              prompt={config.prompt}
              dataSources={config.data_sources}
              toneOfVoice={config.tone_of_voice}
              customTone={config.custom_tone || undefined}
              emailTemplate={config.email_template || undefined}
              systemPrompt={editedSystemPrompt}
              leftModel={selectedModel}
              rightModel={alternateModel}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Settings2 className="h-4 w-4" />
                    Configuration
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {config.outreach_type} • {config.tone_of_voice} tone
                  </CardDescription>
                </CardHeader>
              </Card>

              <VersionHistory
                stageName={stageName}
                currentPrompt={editedSystemPrompt}
                onRestore={handleVersionRestore}
                onCompare={handleVersionCompare}
              />

              <ParameterManager
                customParameters={customParameters}
                onAddParameter={handleAddParameter}
                onInsertParameter={handleInsertParameter}
              />

              <ModelComparisonHistory
                stageName={stageName}
                onViewComparison={(leftModel, rightModel) => {
                  setSelectedModel(leftModel);
                  setAlternateModel(rightModel);
                  setCompareMode('models');
                }}
              />

            </div>

            {/* Main Editor */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex items-end gap-4">
                <div className="flex-1 max-w-xs">
                  <ModelSelector
                    label="AI Model"
                    selectedModel={selectedModel}
                    onModelChange={handleModelChange}
                  />
                </div>
                <div className="flex-1 max-w-xs">
                  <ModelSelector
                    label="Alternate AI Model"
                    selectedModel={alternateModel}
                    onModelChange={handleAlternateModelChange}
                    placeholder="Select to compare..."
                  />
                </div>
                {alternateModel && alternateModel !== selectedModel && (
                  <Button onClick={() => setCompareMode('models')}>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Compare AI Models
                  </Button>
                )}
              </div>
              
              <Card className="h-full">
                <CardContent className="pt-6">
                  <PromptEditor
                    value={editedSystemPrompt}
                    defaultValue={defaultSystemPrompt}
                    savedValue={config.custom_system_prompt}
                    onChange={setEditedSystemPrompt}
                    onSave={handleSaveSystemPrompt}
                    onReset={handleResetSystemPrompt}
                    onRefresh={handleRefreshSystemPrompt}
                    onCompareToDefault={() => setCompareMode('default')}
                    onDraftWithAI={handleDraftWithAI}
                    isRefreshing={isRefreshingPrompt}
                    isDraftingWithAI={isDraftingWithAI}
                    disabled={isSaving}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>

      {/* Email Preview Modal */}
      {generatedContent && (
        <EmailPreviewModal
          open={showPreviewModal}
          onOpenChange={setShowPreviewModal}
          emailData={generatedContent}
          onSave={handleSaveGenerated}
        />
      )}
    </div>
  );
}
