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
import { COUNTRY_FLAGS } from "@/lib/constants";
import type { League } from "@workspace/api-client-react/src/generated/api.schemas";

interface Props {
  leagues: League[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function groupByCountry(leagues: League[]) {
  const map: Record<string, League[]> = {};
  for (const l of leagues) {
    const c = l.country ?? "Other";
    if (!map[c]) map[c] = [];
    map[c].push(l);
  }
  return map;
}

export function LeagueCombobox({ leagues, value, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const query = search.toLowerCase();

  const grouped = groupByCountry(leagues);
  const sortedCountries = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

  const filteredCountries = sortedCountries
    .map((country) => ({
      country,
      items: grouped[country].filter(
        (l) =>
          l.name.toLowerCase().includes(query) ||
          country.toLowerCase().includes(query)
      ),
    }))
    .filter((g) => g.items.length > 0);

  const selectedLabel = leagues.find((l) => l.name === value)?.name ?? value;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className="w-full justify-between font-normal"
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value ? selectedLabel : "Select league"}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search leagues…"
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className="max-h-72 overflow-y-scroll">
            {filteredCountries.length === 0 && (
              <CommandEmpty>No leagues found.</CommandEmpty>
            )}
            {filteredCountries.map(({ country, items }) => (
              <CommandGroup
                key={country}
                heading={
                  <span className="font-bold text-foreground">
                    {COUNTRY_FLAGS[country] ?? "🌐"} {country}
                  </span>
                }
              >
                {items.map((league) => (
                  <CommandItem
                    key={league.id}
                    value={league.name}
                    onSelect={() => {
                      onChange(league.name);
                      setSearch("");
                      setOpen(false);
                    }}
                    className="pl-6"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4 shrink-0",
                        value === league.name ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {league.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
