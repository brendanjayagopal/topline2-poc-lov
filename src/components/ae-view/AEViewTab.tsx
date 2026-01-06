import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { AccountHeader } from "./AccountHeader";
import { OutreachCard } from "./OutreachCard";
import { ActivityPanel } from "./ActivityPanel";
import { ResearchSection } from "./ResearchSection";
import { ChatResearcherModal } from "./ChatResearcherModal";
import { CustomOutreachModal, GeneratedOutreach, GeneratedOutreachWithId } from "./CustomOutreachModal";
import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { FARMERS_DOG_ACCOUNT, fillParametersWithSampleData } from "@/lib/sample-data";

interface StageWithEmail {
  id: string;
  stage_name: string;
  outreach_type: string;
  savedEmail?: {
    subject: string;
    body: string;
    parameters: string[];
    emailTemplate?: string;
    presentationTemplate?: string | null;
  } | null;
}

interface Activity {
  id: string;
  created_at: string;
  activity_type: string;
  outreach_card_name: string;
  metadata?: unknown;
}

interface Feedback {
  id: string;
  outreach_card_name: string;
  feedback_type: "thumbs_up" | "thumbs_down";
}

export function AEViewTab() {
  const [stages, setStages] = useState<StageWithEmail[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [selectedOutreach, setSelectedOutreach] = useState<string | null>(null);
  const [isResearching, setIsResearching] = useState(false);
  const [research, setResearch] = useState("");
  const [showChatModal, setShowChatModal] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customOutreaches, setCustomOutreaches] = useState<GeneratedOutreachWithId[]>([]);
  const [editingOutreach, setEditingOutreach] = useState<GeneratedOutreachWithId | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      loadStagesWithEmails(),
      loadActivities(),
      loadFeedbacks(),
      loadExistingResearch(),
      loadCustomOutreaches(),
    ]);
  };

  const loadCustomOutreaches = async () => {
    try {
      const { data, error } = await supabase
        .from("custom_outreaches")
        .select("*")
        .eq("account_name", FARMERS_DOG_ACCOUNT.name)
        .order("created_at", { ascending: true });

      if (error) throw error;
      
      const mapped: GeneratedOutreachWithId[] = (data || []).map(row => ({
        id: row.id,
        name: row.name,
        outreachType: row.outreach_type,
        subject: row.subject || undefined,
        body: row.body,
        parameters: [],
      }));
      setCustomOutreaches(mapped);
    } catch (error) {
      console.error("Error loading custom outreaches:", error);
    }
  };

  const loadStagesWithEmails = async () => {
    try {
      // Get all stages
      const { data: stagesData, error: stagesError } = await supabase
        .from("stage_configurations")
        .select("id, stage_name, outreach_type")
        .order("display_order", { ascending: true });

      if (stagesError) throw stagesError;

      // Get all saved emails
      const { data: emailsData, error: emailsError } = await supabase
        .from("saved_emails")
        .select("*");

      if (emailsError) throw emailsError;

      // Merge stages with their saved emails
      const stagesWithEmails: StageWithEmail[] = (stagesData || []).map(stage => {
        const savedEmail = emailsData?.find(e => e.stage_name === stage.stage_name);
        return {
          ...stage,
          outreach_type: stage.outreach_type || "Email",
          savedEmail: savedEmail ? {
            subject: savedEmail.subject,
            body: savedEmail.body,
            parameters: Array.isArray(savedEmail.parameters) 
              ? savedEmail.parameters as string[]
              : [],
            emailTemplate: savedEmail.email_template || undefined,
            presentationTemplate: savedEmail.presentation_template || null,
          } : null,
        };
      });

      setStages(stagesWithEmails);
    } catch (error) {
      console.error("Error loading stages:", error);
    }
  };

  const loadActivities = async () => {
    try {
      const { data, error } = await supabase
        .from("ae_activities")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error("Error loading activities:", error);
    }
  };

  const clearActivities = async () => {
    try {
      const { error } = await supabase
        .from("ae_activities")
        .delete()
        .gte("created_at", "1970-01-01");

      if (error) throw error;
      setActivities([]);
      toast({ title: "Activity cleared" });
    } catch (error) {
      console.error("Error clearing activities:", error);
      toast({ title: "Failed to clear activity", variant: "destructive" });
    }
  };

  const loadFeedbacks = async () => {
    try {
      const { data, error } = await supabase
        .from("ae_feedback")
        .select("*");

      if (error) throw error;
      setFeedbacks(data as Feedback[] || []);
    } catch (error) {
      console.error("Error loading feedbacks:", error);
    }
  };

  const loadExistingResearch = async () => {
    try {
      const { data, error } = await supabase
        .from("account_research")
        .select("research_markdown")
        .eq("account_name", FARMERS_DOG_ACCOUNT.name)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setResearch(data.research_markdown);
      }
    } catch (error) {
      console.error("Error loading research:", error);
    }
  };

  const trackActivity = async (type: string, cardName: string = "global") => {
    try {
      const { data, error } = await supabase
        .from("ae_activities")
        .insert({ activity_type: type, outreach_card_name: cardName })
        .select()
        .single();

      if (error) throw error;
      setActivities(prev => [data, ...prev]);
    } catch (error) {
      console.error("Error tracking activity:", error);
    }
  };

  const handleResearch = async () => {
    setIsResearching(true);
    trackActivity("research_triggered");

    try {
      const { data, error } = await supabase.functions.invoke("research-account", {
        body: {
          accountName: FARMERS_DOG_ACCOUNT.name,
          website: FARMERS_DOG_ACCOUNT.website,
          industry: FARMERS_DOG_ACCOUNT.industry,
          subIndustry: FARMERS_DOG_ACCOUNT.subIndustry,
        },
      });

      if (error) throw error;

      setResearch(data.research);

      // Save research to database
      await supabase.from("account_research").insert({
        account_name: FARMERS_DOG_ACCOUNT.name,
        research_markdown: data.research,
      });

      toast({
        title: "Research complete!",
        description: `Generated research for ${FARMERS_DOG_ACCOUNT.name}`,
      });
    } catch (error) {
      console.error("Research error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate research",
        variant: "destructive",
      });
    } finally {
      setIsResearching(false);
    }
  };

  const handleFeedback = async (stageName: string, type: "thumbs_up" | "thumbs_down") => {
    try {
      // Check if feedback already exists
      const existing = feedbacks.find(f => f.outreach_card_name === stageName);
      
      if (existing) {
        // Toggle off if same, update if different
        if (existing.feedback_type === type) {
          await supabase.from("ae_feedback").delete().eq("id", existing.id);
          setFeedbacks(prev => prev.filter(f => f.id !== existing.id));
        } else {
          await supabase.from("ae_feedback").update({ feedback_type: type }).eq("id", existing.id);
          setFeedbacks(prev => prev.map(f => f.id === existing.id ? { ...f, feedback_type: type } : f));
        }
      } else {
        const { data, error } = await supabase
          .from("ae_feedback")
          .insert({ outreach_card_name: stageName, feedback_type: type })
          .select()
          .single();

        if (error) throw error;
        setFeedbacks(prev => [...prev, data as Feedback]);
      }

      trackActivity(`feedback_${type}`, stageName);
    } catch (error) {
      console.error("Feedback error:", error);
    }
  };

  const handleSend = (stageName: string, subject: string, body: string, parameters: string[]) => {
    const filledSubject = fillParametersWithSampleData(subject, parameters);
    const filledBody = fillParametersWithSampleData(body, parameters);
    const mailto = `mailto:${FARMERS_DOG_ACCOUNT.contactEmail}?subject=${encodeURIComponent(filledSubject)}&body=${encodeURIComponent(filledBody)}`;
    window.open(mailto, "_blank");
    trackActivity("send_clicked", stageName);
  };

  const handleSelectOutreach = (stageName: string) => {
    setSelectedOutreach(stageName);
    trackActivity("outreach_viewed", stageName);
  };

  const handleCustomOutreachSave = async (outreach: GeneratedOutreach) => {
    try {
      const { data, error } = await supabase
        .from("custom_outreaches")
        .insert({
          name: outreach.name,
          outreach_type: outreach.outreachType,
          subject: outreach.subject || null,
          body: outreach.body,
          account_name: FARMERS_DOG_ACCOUNT.name,
        })
        .select()
        .single();

      if (error) throw error;
      
      setCustomOutreaches(prev => [...prev, {
        id: data.id,
        name: data.name,
        outreachType: data.outreach_type,
        subject: data.subject || undefined,
        body: data.body,
        parameters: [],
      }]);
      trackActivity("custom_outreach_saved", `Custom Outreach ${data.id.slice(0, 8)}`);
    } catch (error) {
      console.error("Error saving custom outreach:", error);
      toast({ title: "Failed to save outreach", variant: "destructive" });
    }
  };

  const handleCustomOutreachUpdate = async (outreach: GeneratedOutreachWithId) => {
    try {
      const { error } = await supabase
        .from("custom_outreaches")
        .update({
          name: outreach.name,
          outreach_type: outreach.outreachType,
          subject: outreach.subject || null,
          body: outreach.body,
        })
        .eq("id", outreach.id);

      if (error) throw error;
      
      setCustomOutreaches(prev => prev.map(o => o.id === outreach.id ? outreach : o));
      setEditingOutreach(null);
      trackActivity("custom_outreach_updated", `Custom Outreach ${outreach.id.slice(0, 8)}`);
    } catch (error) {
      console.error("Error updating custom outreach:", error);
      toast({ title: "Failed to update outreach", variant: "destructive" });
    }
  };

  const handleCustomOutreachEdit = (outreach: GeneratedOutreachWithId) => {
    setEditingOutreach(outreach);
    setShowCustomModal(true);
  };

  const handleCustomOutreachDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("custom_outreaches")
        .delete()
        .eq("id", id);

      if (error) throw error;
      
      setCustomOutreaches(prev => prev.filter(o => o.id !== id));
      toast({
        title: "Deleted",
        description: "Custom outreach removed.",
      });
    } catch (error) {
      console.error("Error deleting custom outreach:", error);
      toast({ title: "Failed to delete outreach", variant: "destructive" });
    }
  };

  const handleCustomOutreachSend = (outreach: GeneratedOutreachWithId) => {
    const isEmail = outreach.outreachType === "Email";
    if (isEmail && outreach.subject && outreach.body) {
      const subject = fillParametersWithSampleData(outreach.subject, outreach.parameters || []);
      const body = fillParametersWithSampleData(outreach.body, outreach.parameters || []);
      const mailto = `mailto:${FARMERS_DOG_ACCOUNT.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(mailto, "_blank");
    } else {
      const content = outreach.post || outreach.coldCall || outreach.body || "";
      const filled = fillParametersWithSampleData(content, outreach.parameters || []);
      navigator.clipboard.writeText(filled);
      toast({
        title: "Copied!",
        description: "Content copied to clipboard",
      });
    }
    trackActivity("send_clicked", `Custom Outreach ${outreach.id.slice(0, 8)}`);
  };

  return (
    <div className="h-full overflow-auto p-8 space-y-6">
      <AccountHeader
        onResearch={handleResearch}
        onChat={() => setShowChatModal(true)}
        isResearching={isResearching}
      />

      {/* Research Section */}
      <ResearchSection
        research={research}
        accountName={FARMERS_DOG_ACCOUNT.name}
        isLoading={isResearching}
        onRegenerate={handleResearch}
        website={FARMERS_DOG_ACCOUNT.website}
        industry={FARMERS_DOG_ACCOUNT.industry}
      />

      {/* Outreach Cards */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Outreach Sequence</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 auto-rows-fr">
          {stages
            .filter((stage) => stage.savedEmail?.body)
            .map((stage) => (
              <OutreachCard
                key={stage.id}
                stageName={stage.stage_name}
                outreachType={stage.outreach_type}
                subject={stage.savedEmail?.subject}
                body={stage.savedEmail?.body}
                parameters={stage.savedEmail?.parameters || []}
                emailTemplate={stage.savedEmail?.emailTemplate}
                presentationTemplate={stage.savedEmail?.presentationTemplate}
                isSelected={selectedOutreach === stage.stage_name}
                onSelect={() => handleSelectOutreach(stage.stage_name)}
                onFeedback={(type) => handleFeedback(stage.stage_name, type)}
                currentFeedback={feedbacks.find(f => f.outreach_card_name === stage.stage_name)?.feedback_type}
                onSend={() => {
                  if (stage.savedEmail) {
                    handleSend(
                      stage.stage_name,
                      stage.savedEmail.subject,
                      stage.savedEmail.body,
                      stage.savedEmail.parameters
                    );
                  }
                }}
              />
              ))}
          
          {/* Custom Outreach Cards - show all saved */}
          {customOutreaches.map((outreach) => {
            return (
              <OutreachCard
                key={outreach.id}
                stageName={outreach.name}
                outreachType={outreach.outreachType}
                subject={outreach.subject}
                body={outreach.body}
                coldCall={outreach.coldCall}
                voicemail={outreach.voicemail}
                post={outreach.post}
                parameters={outreach.parameters || []}
                isSelected={selectedOutreach === outreach.name}
                onSelect={() => handleSelectOutreach(outreach.name)}
                onFeedback={(type) => handleFeedback(outreach.name, type)}
                currentFeedback={feedbacks.find(f => f.outreach_card_name === outreach.name)?.feedback_type}
                onSend={() => handleCustomOutreachSend(outreach)}
                onDelete={() => handleCustomOutreachDelete(outreach.id)}
                onEdit={() => handleCustomOutreachEdit(outreach)}
              />
            );
          })}
          
          {/* Generate Custom Outreach Card */}
          <Card 
            className="h-full cursor-pointer transition-all hover:shadow-md border-dashed flex flex-col"
            onClick={() => {
              setEditingOutreach(null);
              setShowCustomModal(true);
            }}
          >
            <CardContent className="flex-1 flex flex-col items-center justify-center py-8">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Plus className="h-6 w-6 text-primary" />
              </div>
              <p className="font-medium text-foreground">Generate Custom Outreach</p>
              <p className="text-sm text-muted-foreground text-center mt-2">
                Create personalized content for this account
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Activity Panel */}
      <ActivityPanel activities={activities} selectedOutreach={selectedOutreach} onClear={clearActivities} />

      {/* Modals */}
      <ChatResearcherModal
        open={showChatModal}
        onOpenChange={setShowChatModal}
        existingResearch={research}
        onTrackActivity={(type) => trackActivity(type)}
      />

      <CustomOutreachModal
        open={showCustomModal}
        onOpenChange={(open) => {
          setShowCustomModal(open);
          if (!open) setEditingOutreach(null);
        }}
        onTrackActivity={(type) => trackActivity(type)}
        onSave={handleCustomOutreachSave}
        onUpdate={handleCustomOutreachUpdate}
        editingOutreach={editingOutreach}
      />
    </div>
  );
}
