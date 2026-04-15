import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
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

interface Props {
  league: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

async function searchTeams(league: string, q: string): Promise<string[]> {
  if (!league) return [];
  const params = new URLSearchParams({ league, q });
  const res = await fetch(`/api/teams/search?${params}`);
  if (!res.ok) return [];
  const data = await res.json() as { data: string[] };
  return data.data;
}

export function TeamCombobox({ league, value, onChange, placeholder = "Search team…", disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const [debouncedQ, setDebouncedQ] = useState(value);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedQ(inputValue);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputValue]);

  const { data: teams = [], isLoading } = useQuery({
    queryKey: ["teams", league, debouncedQ],
    queryFn: () => searchTeams(league, debouncedQ),
    enabled: !!league && open,
    staleTime: 5 * 60 * 1000,
  });

  function handleOpenChange(next: boolean) {
    if (!next && inputValue.trim() && inputValue.trim() !== value) {
      onChange(inputValue.trim());
    }
    setOpen(next);
  }

  function handleSelect(team: string) {
    onChange(team);
    setInputValue(team);
    setOpen(false);
  }

  function handleUseTyped() {
    const trimmed = inputValue.trim();
    if (trimmed) {
      onChange(trimmed);
      setOpen(false);
    }
  }

  const showUseTyped =
    inputValue.trim().length > 0 &&
    !teams.some((t) => t.toLowerCase() === inputValue.trim().toLowerCase());

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled || !league}
          className="w-full justify-between font-normal"
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || (league ? placeholder : "Select league first")}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[260px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Type name or search…"
            value={inputValue}
            onValueChange={(v) => {
              setInputValue(v);
              if (v === "") onChange("");
            }}
          />
          <CommandList>
            {isLoading && (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )}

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

            {!isLoading && teams.length > 0 && (
              <CommandGroup heading="Official names">
                {teams.map((team) => (
                  <CommandItem
                    key={team}
                    value={team}
                    onSelect={() => handleSelect(team)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === team ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {team}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {!isLoading && teams.length === 0 && !showUseTyped && (
              <CommandEmpty>
                {league ? "No suggestions — type any name." : "Select a league first."}
              </CommandEmpty>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
