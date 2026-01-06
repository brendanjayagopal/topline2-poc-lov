import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { PipelineSidebar, Stage } from "@/components/PipelineSidebar";
import { StageConfig } from "@/components/StageConfig";
import { MarketResearchTab2 } from "@/components/MarketResearchTab2";
import { AEViewTab } from "@/components/ae-view/AEViewTab";
import { KnowledgeBaseTab } from "@/components/KnowledgeBaseTab";
import { DraggableTabs } from "@/components/DraggableTabs";
import { DashboardContent } from "@/components/DashboardContent";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [stages, setStages] = useState<Stage[]>([]);
  const [selectedStageId, setSelectedStageId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  const handleStageSelect = (stageId: string) => {
    setSelectedStageId(stageId);
  };

  const currentStage = stages.find((s) => s.id === selectedStageId) || stages[0];

  // Load stages from database
  useEffect(() => {
    loadStages();
  }, []);

  const loadStages = async () => {
    try {
      const { data, error } = await supabase
        .from("stage_configurations")
        .select("*")
        .order("display_order", { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        // Map database records to Stage interface
        const loadedStages: Stage[] = data.map((config) => ({
          id: config.id,
          label: config.stage_name,
          description: config.stage_description || config.prompt || "Configure this stage",
          icon: "Mail", // Default icon, could be stored in DB if needed
          parentId: config.parent_stage || undefined,
        }));
        setStages(loadedStages);

        const loadedIds = new Set(loadedStages.map((s) => s.id));

        // Only update selectedStageId if it's empty or the current selection no longer exists.
        // IMPORTANT: keep this updater pure (no toasts / side-effects) to avoid render-phase updates.
        setSelectedStageId((currentId) => {
          const exists = currentId ? loadedIds.has(currentId) : false;
          if (!currentId || !exists) return loadedStages[0].id;
          return currentId;
        });
      } else {
        // Initialize with default stages if none exist
        await initializeDefaultStages();
      }
    } catch (error) {
      console.error("Error loading stages:", error);
      toast({
        title: "Error",
        description: "Failed to load stages",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const initializeDefaultStages = async () => {
    const defaultStages = [
      {
        stage_name: "Lead Generation",
        prompt: "Initial outreach to prospects",
        stage_description: "Initial outreach to prospects",
        data_sources: [],
        parent_stage: null,
        display_order: 0,
      },
      {
        stage_name: "Follow Up",
        prompt: "Follow up with leads",
        stage_description: "Follow up with leads",
        data_sources: [],
        parent_stage: null,
        display_order: 1,
      },
      {
        stage_name: "Onboarding",
        prompt: "Welcome and setup new clients",
        stage_description: "Welcome and setup new clients",
        data_sources: [],
        parent_stage: null,
        display_order: 2,
      },
    ];

    try {
      const { data, error } = await supabase
        .from("stage_configurations")
        .insert(defaultStages)
        .select();

      if (error) throw error;

      if (data) {
        const loadedStages: Stage[] = data.map((config) => ({
          id: config.id,
          label: config.stage_name,
          description: config.stage_description || config.prompt || "Configure this stage",
          icon: "Mail",
          parentId: config.parent_stage || undefined,
        }));
        setStages(loadedStages);
        setSelectedStageId(loadedStages[0].id);
      }
    } catch (error) {
      console.error("Error initializing stages:", error);
    }
  };

  const handleAddStage = async (afterIndex?: number, retryCount = 0) => {
    // Get the max display_order to add at the end, or calculate based on afterIndex
    let displayOrder = stages.length;
    
    if (afterIndex !== undefined) {
      displayOrder = afterIndex + 1;
    }

    // Generate unique stage name by checking database (not just local state)
    const { data: existingStages } = await supabase
      .from("stage_configurations")
      .select("stage_name");
    
    const existingNames = new Set((existingStages || []).map(s => s.stage_name));
    let stageName = "New Stage";
    let counter = 1;
    while (existingNames.has(stageName)) {
      counter++;
      stageName = `New Stage ${counter}`;
    }

    const newStageData = {
      stage_name: stageName,
      prompt: "Configure this stage",
      stage_description: "Configure this stage",
      data_sources: [],
      parent_stage: null,
      display_order: displayOrder,
    };

    console.log(`[Index] Adding stage: ${stageName}, attempt: ${retryCount + 1}`);

    try {
      const { data, error } = await supabase
        .from("stage_configurations")
        .insert([newStageData])
        .select()
        .single();

      if (error) throw error;

      // Update display_order for stages after the insertion point in parallel
      if (afterIndex !== undefined) {
        const stagesToUpdate = stages.slice(afterIndex + 1);
        const updatePromises = stagesToUpdate.map((stage, i) =>
          supabase
            .from("stage_configurations")
            .update({ display_order: displayOrder + i + 1 })
            .eq("id", stage.id)
        );
        await Promise.all(updatePromises);
      }

      // Reload stages to ensure consistency
      await loadStages();
      setSelectedStageId(data.id);
      console.log(`[Index] Stage added successfully: ${data.id}`);
    } catch (error: any) {
      console.error("[Index] Error adding stage:", error);
      
      const errorMsg = error.message || String(error);
      
      // Retry on transient errors
      if ((errorMsg.includes("Failed to fetch") || errorMsg.includes("network") || errorMsg.includes("timeout")) && retryCount < 2) {
        toast({
          title: "Connection issue",
          description: `Retrying... (attempt ${retryCount + 2}/3)`,
          duration: 2000,
        });
        setTimeout(() => handleAddStage(afterIndex, retryCount + 1), 1500);
        return;
      }
      
      toast({
        title: "Error",
        description: "Failed to add stage. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRemoveStage = async (stageId: string) => {
    if (stages.length === 1) return;

    try {
      // First, fetch the full stage configuration before deleting (for undo)
      const { data: stageToDelete, error: fetchError } = await supabase
        .from("stage_configurations")
        .select("*")
        .eq("id", stageId)
        .single();

      if (fetchError) throw fetchError;

      // Clear parentId for any children of the removed stage (in DB)
      await supabase
        .from("stage_configurations")
        .update({ parent_stage: null })
        .eq("parent_stage", stageId);

      // Delete the stage
      const { error } = await supabase
        .from("stage_configurations")
        .delete()
        .eq("id", stageId);

      if (error) throw error;

      // Reload stages from database to ensure consistency
      await loadStages();
      
      // If the deleted stage was selected, select the first stage
      if (selectedStageId === stageId) {
        const remainingStages = stages.filter((s) => s.id !== stageId);
        if (remainingStages.length > 0) {
          setSelectedStageId(remainingStages[0].id);
        }
      }

      // Show undo toast
      toast({
        title: "Stage deleted",
        description: `"${stageToDelete.stage_name}" was removed`,
        duration: 5000,
        action: (
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                // Restore the deleted stage
                const { id, created_at, updated_at, ...restoreData } = stageToDelete;
                const { error: restoreError } = await supabase
                  .from("stage_configurations")
                  .insert([restoreData]);

                if (restoreError) throw restoreError;

                await loadStages();
                toast({
                  title: "Stage restored",
                  description: `"${stageToDelete.stage_name}" has been restored`,
                });
              } catch (restoreErr) {
                console.error("Error restoring stage:", restoreErr);
                toast({
                  title: "Error",
                  description: "Failed to restore stage",
                  variant: "destructive",
                });
              }
            }}
          >
            Undo
          </Button>
        ),
      });
    } catch (error) {
      console.error("Error removing stage:", error);
      toast({
        title: "Error",
        description: "Failed to remove stage",
        variant: "destructive",
      });
    }
  };

  const handleUpdateStage = async (stageId: string, updates: Partial<Stage>) => {
    try {
      const dbUpdates: any = {};
      if (updates.label !== undefined) dbUpdates.stage_name = updates.label;
      if (updates.description !== undefined) dbUpdates.stage_description = updates.description;
      if (updates.parentId !== undefined) dbUpdates.parent_stage = updates.parentId || null;

      const { error } = await supabase
        .from("stage_configurations")
        .update(dbUpdates)
        .eq("id", stageId);

      if (error) throw error;

      setStages(stages.map((s) => (s.id === stageId ? { ...s, ...updates } : s)));
    } catch (error) {
      console.error("Error updating stage:", error);
      toast({
        title: "Error",
        description: "Failed to update stage",
        variant: "destructive",
      });
    }
  };

  const handleReorderStages = async (newStages: Stage[]) => {
    setStages(newStages);
    
    // Update display_order and parent_stage in database for all stages in parallel
    try {
      const updatePromises = newStages.map((stage, i) =>
        supabase
          .from("stage_configurations")
          .update({ 
            display_order: i,
            parent_stage: stage.parentId || null
          })
          .eq("id", stage.id)
      );
      
      const results = await Promise.all(updatePromises);
      const errors = results.filter(r => r.error);
      
      if (errors.length > 0) {
        throw errors[0].error;
      }
    } catch (error) {
      console.error("Error updating stage order:", error);
      toast({
        title: "Error",
        description: "Failed to save stage order",
        variant: "destructive",
      });
      // Reload stages to restore consistent state
      loadStages();
    }
  };

  const handleDuplicateStage = async (stageId: string) => {
    try {
      // Get the original stage configuration from database
      const { data: originalConfig, error: fetchError } = await supabase
        .from("stage_configurations")
        .select("*")
        .eq("id", stageId)
        .single();

      if (fetchError) throw fetchError;

      // Find the original stage index for insertion
      const originalIndex = stages.findIndex((s) => s.id === stageId);
      const displayOrder = originalIndex + 1;

      // Generate unique stage name
      let stageName = `${originalConfig.stage_name} (Copy)`;
      let counter = 1;
      while (stages.some(s => s.label === stageName)) {
        counter++;
        stageName = `${originalConfig.stage_name} (Copy ${counter})`;
      }

      // Create new stage with copied configuration (all fields)
      const newStageData = {
        stage_name: stageName,
        prompt: originalConfig.prompt,
        stage_description: originalConfig.stage_description || originalConfig.prompt,
        data_sources: originalConfig.data_sources,
        parent_stage: originalConfig.parent_stage,
        display_order: displayOrder,
        email_template: originalConfig.email_template,
        tone_of_voice: originalConfig.tone_of_voice,
        custom_tone: originalConfig.custom_tone,
        trigger_rule: originalConfig.trigger_rule,
        outreach_type: originalConfig.outreach_type,
        call_script_template: originalConfig.call_script_template,
        voicemail_template: originalConfig.voicemail_template,
      };

      const { data, error } = await supabase
        .from("stage_configurations")
        .insert([newStageData])
        .select()
        .single();

      if (error) throw error;

      // Update display_order for stages after the insertion point
      const stagesToUpdate = stages.slice(originalIndex + 1);
      const updatePromises = stagesToUpdate.map((stage, i) =>
        supabase
          .from("stage_configurations")
          .update({ display_order: displayOrder + i + 1 })
          .eq("id", stage.id)
      );
      await Promise.all(updatePromises);

      // Reload stages to ensure consistency
      await loadStages();
      setSelectedStageId(data.id);

      toast({
        title: "Stage duplicated",
        description: `Created "${stageName}" with all configuration copied`,
        duration: 3000,
      });
    } catch (error) {
      console.error("Error duplicating stage:", error);
      toast({
        title: "Error",
        description: "Failed to duplicate stage",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      {isLoading ? (
        <div className="flex h-[calc(100vh-64px)]">
          <div className="w-80 border-r bg-sidebar p-4 space-y-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <div className="flex-1 p-8 space-y-4">
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      ) : (
        <DraggableTabs
          className="h-[calc(100vh-64px)]"
          defaultValue="campaigns"
          tabs={[
            {
              id: "dashboard",
              label: "Dashboard",
              value: "dashboard",
              content: (
                <div className="h-full overflow-auto">
                  <DashboardContent />
                </div>
              ),
            },
            {
              id: "research2",
              label: "Market Research",
              value: "research2",
              content: (
                <div className="h-full overflow-auto p-8">
                  <MarketResearchTab2 />
                </div>
              ),
            },
            {
              id: "campaigns",
              label: "Campaign Config",
              value: "campaigns",
              content: (
                <div className="flex h-full">
                  <PipelineSidebar
                    stages={stages}
                    selectedStageId={selectedStageId}
                    onStageSelect={handleStageSelect}
                    onAddStage={handleAddStage}
                    onRemoveStage={handleRemoveStage}
                    onUpdateStage={handleUpdateStage}
                    onReorderStages={handleReorderStages}
                    onDuplicateStage={handleDuplicateStage}
                  />
                  <div className="flex-1">
                    {currentStage && (
                      <StageConfig
                        stageName={currentStage.label}
                        stageDescription={currentStage.description}
                        onConfigUpdate={loadStages}
                      />
                    )}
                  </div>
                </div>
              ),
            },
            {
              id: "knowledge",
              label: "Knowledge Base",
              value: "knowledge",
              content: <KnowledgeBaseTab />,
            },
            {
              id: "ae-view",
              label: "AE eXperience",
              value: "ae-view",
              content: <AEViewTab />,
            },
          ]}
        />
      )}
    </div>
  );
};

export default Index;
