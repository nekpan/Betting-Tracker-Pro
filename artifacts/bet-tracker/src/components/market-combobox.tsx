import { useState } from "react";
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
import { MARKETS } from "@/lib/constants";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function MarketCombobox({ value, onChange, placeholder = "Select or type…", disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  const filtered = MARKETS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      item.toLowerCase().includes(inputValue.toLowerCase())
    ),
  })).filter((group) => group.items.length > 0);

  const exactMatch = MARKETS.flatMap((g) => g.items).some(
    (item) => item.toLowerCase() === inputValue.toLowerCase()
  );

  const showUseTyped = inputValue.trim().length > 0 && !exactMatch;

  function handleOpenChange(next: boolean) {
    if (!next && inputValue.trim() && inputValue.trim() !== value) {
      onChange(inputValue.trim());
    }
    setOpen(next);
  }

  function handleSelect(item: string) {
    onChange(item);
    setInputValue(item);
    setOpen(false);
  }

  function handleUseTyped() {
    const trimmed = inputValue.trim();
    if (trimmed) {
      onChange(trimmed);
      setOpen(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className="w-full justify-between font-normal"
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Type to search…"
            value={inputValue}
            onValueChange={(v) => {
              setInputValue(v);
              if (v === "") onChange("");
            }}
          />
          <CommandList className="max-h-64">
            {showUseTyped && (
              <CommandGroup heading="Use as typed">
                <CommandItem
                  value={`__custom__${inputValue.trim()}`}
                  onSelect={handleUseTyped}
                  className="text-muted-foreground italic"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === inputValue.trim() ? "opacity-100" : "opacity-0"
                    )}
                  />
                  "{inputValue.trim()}"
                </CommandItem>
              </CommandGroup>
            )}

            {filtered.length > 0 &&
              filtered.map((group) => (
                <CommandGroup key={group.group} heading={group.group}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item}
                      value={item}
                      onSelect={() => handleSelect(item)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          value === item ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {item}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}

            {filtered.length === 0 && !showUseTyped && (
              <CommandEmpty>No markets found.</CommandEmpty>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
