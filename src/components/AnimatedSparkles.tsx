import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnimatedSparklesProps {
  className?: string;
  text?: string;
  variant?: "default" | "onPrimary";
}

export function AnimatedSparkles({ className, text = "Generating...", variant = "default" }: AnimatedSparklesProps) {
  const iconColor = variant === "onPrimary" ? "text-primary-foreground" : "text-primary";
  
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Sparkles 
        className={cn("h-4 w-4 animate-sparkle-pulse", iconColor)}
        style={{ filter: 'drop-shadow(0 0 6px currentColor)' }}
      />
      <span>{text}</span>
    </div>
  );
}
