import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface DataSourceCardProps {
  name: string;
  description: string;
  icon: React.ElementType;
  isSelected: boolean;
  onToggle: () => void;
}

export function DataSourceCard({ name, description, icon: Icon, isSelected, onToggle }: DataSourceCardProps) {
  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover:shadow-md hover:scale-[1.02]",
        isSelected && "ring-2 ring-primary"
      )}
      onClick={onToggle}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={isSelected}
            onCheckedChange={onToggle}
            onClick={(e) => e.stopPropagation()}
            className="mt-1"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Icon className="w-5 h-5 text-primary shrink-0" />
              <h4 className="font-medium text-sm leading-tight">{name}</h4>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
