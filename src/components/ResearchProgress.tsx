import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Search, Brain, FileText, Database, CheckCircle, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface ResearchProgressProps {
  isLoading: boolean;
  deepResearch?: boolean;
  useWebSearch?: boolean;
}

const getStandardSteps = (useWebSearch: boolean) => [
  { 
    name: "Gathering Data", 
    description: useWebSearch 
      ? "Searching sources on the web in real-time" 
      : "Gathering market data using AI models",
    icon: useWebSearch ? Search : Brain, 
    duration: 30,
  },
  { 
    name: "Analyzing Market", 
    description: "Processing market data and company information",
    icon: Brain, 
    duration: 25,
  },
  { 
    name: "Formatting Report", 
    description: "Structuring findings into professional report",
    icon: FileText, 
    duration: 20,
  },
  { 
    name: "Saving Results", 
    description: "Storing prospects and research data",
    icon: Database, 
    duration: 15,
  },
];

const DEEP_RESEARCH_STEPS = [
  { 
    name: "Gathering Data", 
    description: "Searching sources on the web in real-time",
    icon: Search, 
    duration: 20,
  },
  { 
    name: "Competitive Landscape", 
    description: "Analyzing market competitors and positioning",
    icon: Search, 
    duration: 25,
  },
  { 
    name: "Regulatory Analysis", 
    description: "Researching industry regulations and compliance",
    icon: Search, 
    duration: 25,
  },
  { 
    name: "Technology Trends", 
    description: "Identifying technology adoption and innovation",
    icon: Search, 
    duration: 25,
  },
  { 
    name: "Economic Insights", 
    description: "Analyzing demographic and economic factors",
    icon: Search, 
    duration: 25,
  },
  { 
    name: "Synthesizing Research", 
    description: "Processing all gathered intelligence",
    icon: Brain, 
    duration: 30,
  },
  { 
    name: "Formatting Report", 
    description: "Structuring findings into executive report",
    icon: FileText, 
    duration: 20,
  },
  { 
    name: "Saving Results", 
    description: "Storing prospects and research data",
    icon: Database, 
    duration: 10,
  },
];

export const ResearchProgress = ({ isLoading, deepResearch = false, useWebSearch = true }: ResearchProgressProps) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState(() => {
    const saved = localStorage.getItem("research-progress-expanded");
    return saved !== null ? saved === "true" : true;
  });

  const steps = deepResearch ? DEEP_RESEARCH_STEPS : getStandardSteps(useWebSearch);
  const estimatedDuration = steps.reduce((acc, step) => acc + step.duration, 0);

  const handleExpandedChange = (open: boolean) => {
    setIsExpanded(open);
    localStorage.setItem("research-progress-expanded", String(open));
  };

  useEffect(() => {
    if (isLoading && !startTime) {
      setStartTime(Date.now());
      setElapsedTime(0);
    } else if (!isLoading) {
      setStartTime(null);
      setElapsedTime(0);
    }
  }, [isLoading, startTime]);

  useEffect(() => {
    if (!isLoading || !startTime) return;

    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 100);

    return () => clearInterval(interval);
  }, [isLoading, startTime]);

  if (!isLoading) return null;

  const progress = Math.min((elapsedTime / estimatedDuration) * 100, 98);

  // Determine current step
  let cumulativeDuration = 0;
  let currentStepIndex = 0;
  for (let i = 0; i < steps.length; i++) {
    cumulativeDuration += steps[i].duration;
    if (elapsedTime < cumulativeDuration) {
      currentStepIndex = i;
      break;
    }
    if (i === steps.length - 1) {
      currentStepIndex = i;
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Collapsible open={isExpanded} onOpenChange={handleExpandedChange}>
      <div className="mt-4 space-y-4 p-5 bg-muted/30 rounded-xl border border-border">
        {/* Header */}
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between hover:opacity-80 transition-opacity">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="text-sm font-medium">Research in Progress</span>
              <span className="text-xs text-muted-foreground">
                Step {currentStepIndex + 1} of {steps.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono bg-background px-2 py-1 rounded">
                {formatTime(elapsedTime)}
              </span>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          </button>
        </CollapsibleTrigger>

        {/* Progress bar */}
        <Progress value={progress} className="h-1.5" />

        {/* Steps - Collapsible */}
        <CollapsibleContent className="space-y-2">
          {steps.map((step, idx) => {
            const StepIcon = step.icon;
            const isCompleted = idx < currentStepIndex;
            const isActive = idx === currentStepIndex;
            const isPending = idx > currentStepIndex;

            return (
              <div
                key={idx}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg transition-all duration-300",
                  isActive && "bg-primary/10 border border-primary/20",
                  isCompleted && "opacity-60",
                  isPending && "opacity-40"
                )}
              >
                {/* Step indicator */}
                <div
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300",
                    isCompleted && "bg-primary/20 text-primary",
                    isActive && "bg-primary text-primary-foreground",
                    isPending && "bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : isActive ? (
                    <StepIcon className="h-4 w-4 animate-pulse" />
                  ) : (
                    <StepIcon className="h-4 w-4" />
                  )}
                </div>

                {/* Step content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-sm font-medium",
                        isActive && "text-primary",
                        isCompleted && "text-foreground",
                        isPending && "text-muted-foreground"
                      )}
                    >
                      {step.name}
                    </span>
                    {isActive && (
                      <span className="text-xs px-1.5 py-0.5 bg-primary/20 text-primary rounded animate-pulse">
                        In Progress
                      </span>
                    )}
                    {isCompleted && (
                      <span className="text-xs px-1.5 py-0.5 bg-green-500/20 text-green-600 dark:text-green-400 rounded">
                        Complete
                      </span>
                    )}
                  </div>
                  <p
                    className={cn(
                      "text-xs truncate",
                      isActive ? "text-muted-foreground" : "text-muted-foreground/60"
                    )}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Footer */}
          <p className="text-xs text-center text-muted-foreground pt-2">
            {elapsedTime > estimatedDuration ? (
              "Almost done, finalizing results..."
            ) : (
              `Estimated time remaining: ~${Math.max(1, Math.ceil((estimatedDuration - elapsedTime) / 60))} minute${Math.ceil((estimatedDuration - elapsedTime) / 60) !== 1 ? 's' : ''}`
            )}
          </p>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};
