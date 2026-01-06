import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { nielsenDMAs } from "@/data/nielsen-dmas";
import { cn } from "@/lib/utils";

interface DMASelectorProps {
  selectedDMA: string | null;
  onDMAChange: (dma: string | null) => void;
}

export const DMASelector = ({ selectedDMA, onDMAChange }: DMASelectorProps) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (dmaName: string) => {
    onDMAChange(dmaName === selectedDMA ? null : dmaName);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <span className="truncate">
            {selectedDMA || "Select market..."}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Search markets..." />
          <CommandList>
            <CommandEmpty>No market found.</CommandEmpty>
            <CommandGroup>
              {nielsenDMAs.map((dma) => (
                <CommandItem
                  key={dma.code}
                  value={dma.name}
                  onSelect={() => handleSelect(dma.name)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedDMA === dma.name ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex flex-col">
                    <span>{dma.name}</span>
                    <span className="text-xs text-muted-foreground">
                      Rank #{dma.rank} - Code {dma.code}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
