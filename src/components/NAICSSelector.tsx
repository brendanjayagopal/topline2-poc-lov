import { useState, useMemo } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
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
import { naicsCodes, getCodesByLevel, getCodesByParent, type NAICSCode } from "@/data/naics-codes";

interface NAICSSelectorProps {
  selectedNAICS: { code: string; title: string } | null;
  onNAICSChange: (naics: { code: string; title: string } | null) => void;
}

export const NAICSSelector = ({ selectedNAICS, onNAICSChange }: NAICSSelectorProps) => {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Build the hierarchical options list based on current selection
  const hierarchicalOptions = useMemo(() => {
    const options: Array<{ code: string; title: string; level: number; isParent: boolean }> = [];

    if (!selectedNAICS) {
      // No selection - show all 2-digit codes
      const level2 = getCodesByLevel(2);
      level2.forEach(item => {
        options.push({ ...item, isParent: false });
      });
    } else {
      // Build the selection path
      const selectionPath: NAICSCode[] = [];
      let currentCode = selectedNAICS.code;
      
      while (currentCode) {
        const code = naicsCodes.find(n => n.code === currentCode);
        if (code) {
          selectionPath.unshift(code);
          currentCode = code.parentCode || "";
        } else {
          break;
        }
      }

      // Add all codes in the path and their children
      if (selectionPath.length > 0) {
        // Add 2-digit parent (or selected if it's 2-digit)
        const level2Code = selectionPath[0];
        options.push({ ...level2Code, isParent: selectionPath.length > 1 });

        if (selectionPath.length >= 2) {
          // Add 3-digit children of 2-digit OR the selected 3-digit
          const level3Code = selectionPath[1];
          options.push({ ...level3Code, isParent: selectionPath.length > 2 });
        }

        if (selectionPath.length >= 3) {
          // Add 4-digit children of 3-digit OR the selected 4-digit
          const level4Code = selectionPath[2];
          options.push({ ...level4Code, isParent: selectionPath.length > 3 });
        }

        if (selectionPath.length >= 4) {
          // Add 5-digit children of 4-digit OR the selected 5-digit
          const level5Code = selectionPath[3];
          options.push({ ...level5Code, isParent: false });
        }

        // Now add the children of the deepest selected level
        const deepestCode = selectionPath[selectionPath.length - 1];
        const children = getCodesByParent(deepestCode.code);
        
        children.forEach(child => {
          options.push({ ...child, isParent: false });
        });
      }
    }

    return options;
  }, [selectedNAICS]);

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery) return hierarchicalOptions;
    
    const query = searchQuery.toLowerCase();
    return hierarchicalOptions.filter(option => 
      option.code.toLowerCase().includes(query) || 
      option.title.toLowerCase().includes(query)
    );
  }, [hierarchicalOptions, searchQuery]);

  const handleSelect = (value: string) => {
    const selected = naicsCodes.find(n => n.code === value);
    if (selected) {
      onNAICSChange({ code: selected.code, title: selected.title });
      // Don't close the popover - let user continue navigating
      setSearchQuery(""); // Clear search when selecting
    }
  };

  const getDisplayValue = () => {
    if (!selectedNAICS) {
      return "Select industry sector...";
    }
    return `${selectedNAICS.code} - ${selectedNAICS.title}`;
  };

  const getIndentation = (level: number) => {
    switch (level) {
      case 2: return "pl-0";
      case 3: return "pl-4";
      case 4: return "pl-8";
      case 5: return "pl-12";
      default: return "pl-0";
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Industry Sector *</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {getDisplayValue()}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[600px] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput 
              placeholder="Search industry sectors..." 
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList>
              <CommandEmpty>No industry sector found.</CommandEmpty>
              <CommandGroup>
                {filteredOptions.map((option) => (
                  <CommandItem
                    key={option.code}
                    value={option.code}
                    onSelect={handleSelect}
                    className={cn(
                      getIndentation(option.level),
                      option.isParent && "font-semibold"
                    )}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedNAICS?.code === option.code ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {option.code} - {option.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};
