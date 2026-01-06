import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Plus, Hash, MousePointerClick } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Default parameters that are always available
const DEFAULT_PARAMETERS = [
  { name: 'Prospect Name', description: 'Name of the prospect/contact' },
  { name: 'Your Name', description: 'Your name (the sender)' },
  { name: 'Your Company', description: 'Your company name' },
  { name: 'Industry', description: 'The prospect\'s industry' },
];

interface ParameterManagerProps {
  customParameters: string[];
  onAddParameter: (name: string) => void;
  onInsertParameter: (parameter: string) => void;
  disabled?: boolean;
}

export function ParameterManager({
  customParameters,
  onAddParameter,
  onInsertParameter,
  disabled
}: ParameterManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [newParamName, setNewParamName] = useState('');
  const [showAddPopover, setShowAddPopover] = useState(false);

  const allParameters = [
    ...DEFAULT_PARAMETERS,
    ...customParameters.map(p => ({ name: p, description: 'Custom parameter' }))
  ];

  const handleAddParameter = () => {
    if (!newParamName.trim()) return;
    
    // Format the parameter name (Title Case with underscores)
    const formatted = newParamName
      .trim()
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
    
    // Check if already exists
    if (allParameters.some(p => p.name.toLowerCase() === formatted.toLowerCase())) {
      return;
    }
    
    onAddParameter(formatted);
    setNewParamName('');
    setShowAddPopover(false);
  };

  const handleInsert = (paramName: string) => {
    onInsertParameter(`{{${paramName}}}`);
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="border rounded-lg">
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-between p-3 h-auto font-normal hover:bg-muted/50"
          disabled={disabled}
        >
          <div className="flex items-center gap-2">
            <Hash className="h-4 w-4 text-violet-500 shrink-0" />
            <span className="font-semibold text-sm">Dynamic Parameters</span>
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {allParameters.length}
            </Badge>
          </div>
          {isOpen ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
        </Button>
      </CollapsibleTrigger>
      
      <CollapsibleContent>
        <div className="border-t p-3 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Click to insert at cursor
            </p>
            <Popover open={showAddPopover} onOpenChange={setShowAddPopover}>
              <PopoverTrigger asChild>
                <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0" title="Add custom parameter">
                  <Plus className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64" align="end">
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs">Parameter Name</Label>
                    <Input
                      value={newParamName}
                      onChange={(e) => setNewParamName(e.target.value)}
                      placeholder="e.g., Campaign Name"
                      className="h-8 text-sm"
                      onKeyDown={(e) => e.key === 'Enter' && handleAddParameter()}
                    />
                    <p className="text-xs text-muted-foreground">
                      Will be formatted as {`{{${newParamName || 'Parameter_Name'}}}`}
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={handleAddParameter}
                    disabled={!newParamName.trim()}
                    className="w-full"
                  >
                    Add Parameter
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <ScrollArea className="max-h-[200px]">
            <div className="space-y-4">
              {/* Default parameters */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide block">
                  Default Parameters
                </span>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_PARAMETERS.map((param) => (
                    <Badge
                      key={param.name}
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary/20 hover:text-primary transition-colors font-mono text-xs"
                      onClick={() => handleInsert(param.name)}
                      title={param.description}
                    >
                      <MousePointerClick className="h-2.5 w-2.5 mr-1 opacity-50" />
                      {`{{${param.name}}}`}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Custom parameters */}
              {customParameters.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide block">
                    Custom Parameters
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {customParameters.map((param) => (
                      <Badge
                        key={param}
                        variant="outline"
                        className="cursor-pointer hover:bg-primary/20 hover:text-primary transition-colors font-mono text-xs border-violet-500/30 text-violet-600 dark:text-violet-400"
                        onClick={() => handleInsert(param)}
                      >
                        <MousePointerClick className="h-2.5 w-2.5 mr-1 opacity-50" />
                        {`{{${param}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
