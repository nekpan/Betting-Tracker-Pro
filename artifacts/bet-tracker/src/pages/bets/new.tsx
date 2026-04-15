import { useState, useMemo } from "react";
import { TeamCombobox } from "@/components/team-combobox";
import { MarketCombobox } from "@/components/market-combobox";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Plus, Trash2 } from "lucide-react";
import { useLocation } from "wouter";
import { useCreateBet, useListLeagues, getListBetsQueryKey, getGetReportSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/constants";
import { parseSystemText } from "@/lib/math";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const selectionSchema = z.object({
  league: z.string().min(1, "Required"),
  teamHome: z.string().min(1, "Required"),
  teamAway: z.string().min(1, "Required"),
  market: z.string().min(1, "Required"),
  odds: z.coerce.number().min(1.01, "Must be > 1.0"),
  result: z.enum(["pending", "win", "loss"]).default("pending")
});

const formSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  systemText: z.string().min(1, "Required (e.g., 1/1, 2/5,3/5)"),
  selections: z.array(selectionSchema).min(1, "At least 1 selection required"),
  stakes: z.record(z.string(), z.coerce.number().min(0.01, "Must be > 0"))
});

type FormValues = z.infer<typeof formSchema>;

export default function NewBet() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: leaguesData } = useListLeagues();
  const createBet = useCreateBet();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date(),
      systemText: "1/1",
      selections: [
        { league: "", teamHome: "", teamAway: "", market: "", odds: 1.5, result: "pending" }
      ],
      stakes: {}
    },
  });

  const { fields, append, remove } = useFieldArray({
    name: "selections",
    control: form.control,
  });

  const watchSystemText = form.watch("systemText");
  const watchSelections = form.watch("selections");
  const watchStakes = form.watch("stakes");

  const systemAnalysis = useMemo(() => {
    return parseSystemText(watchSystemText, watchSelections.length);
  }, [watchSystemText, watchSelections.length]);

  const totalStake = useMemo(() => {
    if (!systemAnalysis.valid) return 0;
    return systemAnalysis.systems.reduce((acc, sys) => {
      const stakePerCombo = watchStakes[`${sys.k}/${sys.n}`] || 0;
      return acc + (stakePerCombo * sys.combos);
    }, 0);
  }, [systemAnalysis, watchStakes]);

  function onSubmit(data: FormValues) {
    if (!systemAnalysis.valid) {
      toast({ title: "Invalid system text", variant: "destructive" });
      return;
    }

    const systems = systemAnalysis.systems.map(sys => ({
      systemName: `${sys.k}/${sys.n}`,
      stakePerCombo: data.stakes[`${sys.k}/${sys.n}`] || 0
    }));

    if (systems.some(s => s.stakePerCombo <= 0)) {
      toast({ title: "All valid systems must have a stake > 0", variant: "destructive" });
      return;
    }

    createBet.mutate({
      data: {
        date: format(data.date, "yyyy-MM-dd"),
        systemText: data.systemText,
        selections: data.selections,
        systems
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBetsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetReportSummaryQueryKey() });
        toast({ title: "Bet created successfully" });
        setLocation("/bets");
      },
      onError: (e) => {
        toast({ title: "Failed to create bet", variant: "destructive" });
      }
    });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">New Bet</h1>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="systemText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>System</FormLabel>
                      <FormControl>
                        <Input placeholder="1/1 or 2/5,3/5" {...field} />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">
                        Number of selections: {watchSelections.length}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">System Staking</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!systemAnalysis.valid ? (
                  <p className="text-sm text-destructive">Invalid system format or n does not match selection count.</p>
                ) : (
                  <>
                    {systemAnalysis.systems.map((sys) => {
                      const name = `${sys.k}/${sys.n}`;
                      return (
                        <div key={name} className="flex items-center justify-between gap-4">
                          <div className="flex-1 text-sm">
                            <span className="font-semibold">{name}</span> ({sys.combos} combos)
                          </div>
                          <div className="w-32">
                            <FormField
                              control={form.control}
                              name={`stakes.${name}`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input type="number" step="0.01" placeholder="Stake/combo" {...field} />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-4 border-t flex justify-between items-center font-bold">
                      <span>Total Stake</span>
                      <span className="text-xl">{formatCurrency(totalStake)}</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Selections</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={() => append({ league: "", teamHome: "", teamAway: "", market: "", odds: 1.5, result: "pending" })}>
                <Plus className="w-4 h-4 mr-2" /> Add
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="flex flex-col gap-4 p-4 border rounded-md bg-muted/20">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 w-full">
                    <FormField
                      control={form.control}
                      name={`selections.${index}.league`}
                      render={({ field }) => {
                        const grouped = (leaguesData?.data ?? []).reduce<Record<string, typeof leaguesData.data>>((acc, l) => {
                          const key = l.country ?? "Other";
                          if (!acc[key]) acc[key] = [];
                          acc[key].push(l);
                          return acc;
                        }, {});
                        const sortedCountries = Object.keys(grouped).sort((a, b) => {
                          const priority = ["International", "England", "Spain", "Germany", "Italy", "France"];
                          const ai = priority.indexOf(a), bi = priority.indexOf(b);
                          if (ai !== -1 && bi !== -1) return ai - bi;
                          if (ai !== -1) return -1;
                          if (bi !== -1) return 1;
                          return a.localeCompare(b);
                        });
                        return (
                          <FormItem>
                            <FormLabel>League</FormLabel>
                            <Select onValueChange={(v) => { field.onChange(v); form.setValue(`selections.${index}.teamHome`, ""); form.setValue(`selections.${index}.teamAway`, ""); }} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select league" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="max-h-72">
                                {sortedCountries.map((country) => (
                                  <SelectGroup key={country}>
                                    <SelectLabel className="text-xs text-muted-foreground">{country}</SelectLabel>
                                    {grouped[country].map((l) => (
                                      <SelectItem key={l.id} value={l.name}>{l.name}</SelectItem>
                                    ))}
                                  </SelectGroup>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                    <FormField
                      control={form.control}
                      name={`selections.${index}.teamHome`}
                      render={({ field }) => {
                        const league = form.watch(`selections.${index}.league`);
                        return (
                          <FormItem>
                            <FormLabel>Home Team</FormLabel>
                            <FormControl>
                              <TeamCombobox
                                league={league}
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="Home team…"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                    <FormField
                      control={form.control}
                      name={`selections.${index}.teamAway`}
                      render={({ field }) => {
                        const league = form.watch(`selections.${index}.league`);
                        return (
                          <FormItem>
                            <FormLabel>Away Team</FormLabel>
                            <FormControl>
                              <TeamCombobox
                                league={league}
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="Away team…"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                    <FormField
                      control={form.control}
                      name={`selections.${index}.market`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Market</FormLabel>
                          <FormControl>
                            <MarketCombobox
                              value={field.value}
                              onChange={field.onChange}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`selections.${index}.odds`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Odds</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  {fields.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      className="text-destructive mt-8 md:mt-0"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={createBet.isPending || !systemAnalysis.valid}>
              {createBet.isPending ? "Creating..." : "Create Bet"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
