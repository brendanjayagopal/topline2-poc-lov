import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ModelOption {
  id: string;
  name: string;
  provider: string;
  description: string;
  tier: 'fast' | 'balanced' | 'premium';
}

const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: 'google/gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    provider: 'Google',
    description: 'Balanced speed and quality. Best for most use cases.',
    tier: 'balanced'
  },
  {
    id: 'google/gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash Lite',
    provider: 'Google',
    description: 'Fastest option. Good for simple tasks.',
    tier: 'fast'
  },
  {
    id: 'google/gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    provider: 'Google',
    description: 'Top-tier reasoning and complex tasks.',
    tier: 'premium'
  },
  {
    id: 'google/gemini-3-pro-preview',
    name: 'Gemini 3 Pro (Preview)',
    provider: 'Google',
    description: 'Next-gen Gemini. Cutting-edge capabilities.',
    tier: 'premium'
  },
  {
    id: 'openai/gpt-5',
    name: 'GPT-5',
    provider: 'OpenAI',
    description: 'Powerful reasoning, excellent for nuanced content.',
    tier: 'premium'
  },
  {
    id: 'openai/gpt-5-mini',
    name: 'GPT-5 Mini',
    provider: 'OpenAI',
    description: 'Strong performance at lower cost.',
    tier: 'balanced'
  },
  {
    id: 'openai/gpt-5-nano',
    name: 'GPT-5 Nano',
    provider: 'OpenAI',
    description: 'Fast and efficient for high-volume tasks.',
    tier: 'fast'
  }
];

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function ModelSelector({ 
  selectedModel, 
  onModelChange, 
  disabled,
  label = "AI Model",
  placeholder = "Select a model",
  className
}: ModelSelectorProps) {
  const selectedModelData = AVAILABLE_MODELS.find(m => m.id === selectedModel);

  return (
    <div className={`space-y-2 ${className || ''}`}>
      <Label className="text-sm font-medium">{label}</Label>
      <Select value={selectedModel} onValueChange={onModelChange} disabled={disabled}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder}>
            {selectedModelData ? `${selectedModelData.name} (${selectedModelData.provider})` : placeholder}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="bg-popover">
          {AVAILABLE_MODELS.map((model) => (
            <SelectItem key={model.id} value={model.id}>
              <div className="flex flex-col">
                <span className="font-medium">{model.name} <span className="text-muted-foreground font-normal">({model.provider})</span></span>
                <span className="text-xs text-muted-foreground">{model.description}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export { AVAILABLE_MODELS };
