import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Eye, Send, ThumbsUp, ThumbsDown, Search, MessageCircle, Sparkles, ChevronDown, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Activity {
  id: string;
  created_at: string;
  activity_type: string;
  outreach_card_name: string;
  metadata?: unknown;
}

interface ActivityPanelProps {
  activities: Activity[];
  selectedOutreach: string | null;
  onClear?: () => void;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case "outreach_viewed":
      return <Eye className="h-4 w-4 text-blue-500" />;
    case "send_clicked":
      return <Send className="h-4 w-4 text-green-500" />;
    case "feedback_thumbs_up":
      return <ThumbsUp className="h-4 w-4 text-green-500" />;
    case "feedback_thumbs_down":
      return <ThumbsDown className="h-4 w-4 text-red-500" />;
    case "research_triggered":
      return <Search className="h-4 w-4 text-purple-500" />;
    case "chat_sent":
      return <MessageCircle className="h-4 w-4 text-primary" />;
    case "custom_outreach_generated":
      return <Sparkles className="h-4 w-4 text-yellow-500" />;
    default:
      return <Eye className="h-4 w-4 text-muted-foreground" />;
  }
};

const getActivityLabel = (type: string) => {
  switch (type) {
    case "outreach_viewed":
      return "Outreach viewed";
    case "send_clicked":
      return "Email sent";
    case "feedback_thumbs_up":
      return "Thumbs up given";
    case "feedback_thumbs_down":
      return "Thumbs down given";
    case "research_triggered":
      return "Research triggered";
    case "chat_sent":
      return "Chat message sent";
    case "custom_outreach_generated":
      return "Custom outreach generated";
    default:
      return type.replace(/_/g, " ");
  }
};

export function ActivityPanel({ activities, selectedOutreach, onClear }: ActivityPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  
  const filteredActivities = selectedOutreach
    ? activities.filter(a => a.outreach_card_name === selectedOutreach || a.outreach_card_name === "global")
    : activities;

  return (
    <Card className="h-full">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="p-0 h-auto hover:bg-transparent">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? '' : '-rotate-90'}`} />
                  Activity {selectedOutreach ? `for: ${selectedOutreach}` : "(All)"}
                </CardTitle>
              </Button>
            </CollapsibleTrigger>
            {onClear && filteredActivities.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>
            <ScrollArea className="h-[200px]">
              {filteredActivities.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No activity yet
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {getActivityIcon(activity.activity_type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground">
                          {getActivityLabel(activity.activity_type)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
