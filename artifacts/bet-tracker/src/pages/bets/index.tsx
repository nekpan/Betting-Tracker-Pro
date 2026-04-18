import { useState } from "react";
import { useListBets, useGetBet, useDeleteBet, useUpdateSelectionResult, getListBetsQueryKey, getGetBetQueryKey, getGetReportSummaryQueryKey } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, Pencil, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ListBetsStatus, UpdateSelectionResultBodyResult } from "@workspace/api-client-react/src/generated/api.schemas";

export default function BetHistory() {
  const [statusFilter, setStatusFilter] = useState<ListBetsStatus>("all");
  const [selectedBetId, setSelectedBetId] = useState<string | null>(null);
  
  const { data: betsData } = useListBets({ status: statusFilter !== "all" ? statusFilter : undefined });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Bet History</h1>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ListBetsStatus)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Bets</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="settled">Settled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>System</TableHead>
                <TableHead>Selections</TableHead>
                <TableHead>Stake</TableHead>
                <TableHead>Profit</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {betsData?.data.map((bet) => (
                <TableRow key={bet.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedBetId(bet.id)}>
                  <TableCell>{bet.date}</TableCell>
                  <TableCell>{bet.systemText}</TableCell>
                  <TableCell>{bet.selectionsCount} ({bet.leagues.join(", ")})</TableCell>
                  <TableCell>{formatCurrency(bet.stake)}</TableCell>
                  <TableCell className={bet.profit > 0 ? "text-green-500 font-medium" : bet.profit < 0 ? "text-red-500 font-medium" : ""}>
                    {bet.status === "pending" ? "-" : formatCurrency(bet.profit)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={bet.status === 'won' ? 'default' : bet.status === 'lost' ? 'destructive' : bet.status === 'pending' ? 'outline' : 'secondary'}>
                      {bet.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {betsData?.data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No bets found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <BetDetailSheet betId={selectedBetId} onClose={() => setSelectedBetId(null)} />
    </div>
  );
}

function ResultButtons({
  current,
  onChange,
  disabled,
}: {
  current: string;
  onChange: (r: UpdateSelectionResultBodyResult) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-1">
      {(["pending", "win", "loss"] as UpdateSelectionResultBodyResult[]).map((r) => (
        <button
          key={r}
          type="button"
          disabled={disabled}
          onClick={() => onChange(r)}
          className={[
            "px-2 py-0.5 rounded text-xs font-medium border transition-colors",
            current === r
              ? r === "win"
                ? "bg-green-500 text-white border-green-500"
                : r === "loss"
                ? "bg-red-500 text-white border-red-500"
                : "bg-secondary text-secondary-foreground border-border"
              : "bg-transparent text-muted-foreground border-border hover:bg-muted",
          ].join(" ")}
        >
          {r === "pending" ? "?" : r === "win" ? "W" : "L"}
        </button>
      ))}
    </div>
  );
}

function BetDetailSheet({ betId, onClose }: { betId: string | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editOdds, setEditOdds] = useState("");

  const { data: bet } = useGetBet(betId || "", {
    query: { enabled: !!betId, queryKey: betId ? getGetBetQueryKey(betId) : [] },
  });

  const deleteBet = useDeleteBet();
  const updateSelection = useUpdateSelectionResult();

  const invalidate = (id: string) => {
    queryClient.invalidateQueries({ queryKey: getGetBetQueryKey(id) });
    queryClient.invalidateQueries({ queryKey: getListBetsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetReportSummaryQueryKey() });
  };

  const handleDelete = () => {
    if (!betId) return;
    deleteBet.mutate({ betId }, {
      onSuccess: () => {
        toast({ title: "Bet deleted" });
        invalidate(betId);
        onClose();
      },
      onError: () => toast({ title: "Failed to delete bet", variant: "destructive" }),
    });
  };

  const handleUpdateResult = (selectionId: number, result: UpdateSelectionResultBodyResult) => {
    if (!betId) return;
    updateSelection.mutate({ betId, selectionId, data: { result } }, {
      onSuccess: () => invalidate(betId),
      onError: () => toast({ title: "Failed to update result", variant: "destructive" }),
    });
  };

  const startEdit = (selectionId: number, currentOdds: number) => {
    setEditingId(selectionId);
    setEditOdds(currentOdds.toFixed(2));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditOdds("");
  };

  const saveEdit = (selectionId: number) => {
    if (!betId) return;
    const odds = parseFloat(editOdds);
    if (isNaN(odds) || odds <= 1) {
      toast({ title: "Odds must be greater than 1.0", variant: "destructive" });
      return;
    }
    updateSelection.mutate({ betId, selectionId, data: { odds } }, {
      onSuccess: () => {
        invalidate(betId);
        setEditingId(null);
        setEditOdds("");
        toast({ title: "Odds updated" });
      },
      onError: () => toast({ title: "Failed to update odds", variant: "destructive" }),
    });
  };

  return (
    <Sheet open={!!betId} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="mb-6">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-2xl">Bet Details</SheetTitle>
            <div className="flex items-center gap-3">
              <Badge
                variant={
                  bet?.status === "won"
                    ? "default"
                    : bet?.status === "lost"
                    ? "destructive"
                    : "outline"
                }
                className="text-sm px-3 py-1"
              >
                {bet?.status ?? "…"}
              </Badge>
              <Button variant="destructive" size="icon" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </SheetHeader>

        {bet && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="pt-4 pb-4">
                  <p className="text-xs font-medium text-muted-foreground">Date</p>
                  <p className="text-base font-bold">{bet.date}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <p className="text-xs font-medium text-muted-foreground">Total Stake</p>
                  <p className="text-base font-bold">{formatCurrency(bet.stake)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <p className="text-xs font-medium text-muted-foreground">Total Return</p>
                  <p className="text-base font-bold">{formatCurrency(bet.totalReturn)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4 pb-4">
                  <p className="text-xs font-medium text-muted-foreground">Profit</p>
                  <p className={`text-base font-bold ${bet.profit > 0 ? "text-green-500" : bet.profit < 0 ? "text-red-500" : ""}`}>
                    {formatCurrency(bet.profit)}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-semibold">Selections</h3>
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Match</TableHead>
                      <TableHead>Market</TableHead>
                      <TableHead>Odds</TableHead>
                      <TableHead>Result</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bet.selections.map((sel) => (
                      <TableRow key={sel.id}>
                        <TableCell className="text-xs">
                          <div className="font-medium">{sel.matchName}</div>
                          <div className="text-muted-foreground">{sel.league}</div>
                        </TableCell>
                        <TableCell className="text-xs">{sel.market}</TableCell>
                        <TableCell className="text-xs">
                          {editingId === sel.id ? (
                            <div className="flex items-center gap-1">
                              <Input
                                type="number"
                                step="0.01"
                                min="1.01"
                                value={editOdds}
                                onChange={(e) => setEditOdds(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") saveEdit(sel.id);
                                  if (e.key === "Escape") cancelEdit();
                                }}
                                className="w-20 h-7 text-xs"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => saveEdit(sel.id)}
                                className="text-green-600 hover:text-green-700"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="text-muted-foreground hover:text-foreground"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 group">
                              <span>{sel.odds.toFixed(2)}</span>
                              <button
                                type="button"
                                onClick={() => startEdit(sel.id, sel.odds)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                                title="Edit odds"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <ResultButtons
                            current={sel.result}
                            onChange={(r) => handleUpdateResult(sel.id, r)}
                            disabled={updateSelection.isPending}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-semibold">System Analysis</h3>
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>System</TableHead>
                      <TableHead>Combos</TableHead>
                      <TableHead>Stake/Combo</TableHead>
                      <TableHead>Return</TableHead>
                      <TableHead>Profit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bet.systems.map((sys) => (
                      <TableRow key={sys.id}>
                        <TableCell className="font-medium">{sys.systemName}</TableCell>
                        <TableCell>{sys.combosCount}</TableCell>
                        <TableCell>{formatCurrency(sys.stakePerCombo)}</TableCell>
                        <TableCell>{formatCurrency(sys.totalReturn)}</TableCell>
                        <TableCell className={sys.profit > 0 ? "text-green-500" : sys.profit < 0 ? "text-red-500" : ""}>
                          {formatCurrency(sys.profit)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
