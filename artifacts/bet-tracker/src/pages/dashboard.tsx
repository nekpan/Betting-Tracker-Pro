import { useGetReportSummary, useGetProfitTrend, useListBets, useGetMarketReport, useGetLeagueReport } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/constants";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: summary } = useGetReportSummary();
  const { data: trend } = useGetProfitTrend();
  const { data: recentBets } = useListBets({ limit: 5 });
  
  if (!summary) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${summary.totalProfit >= 0 ? "text-green-500" : "text-red-500"}`}>
              {formatCurrency(summary.totalProfit)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">ROI: {formatPercent(summary.roi)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Stake</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalStake)}</div>
            <p className="text-xs text-muted-foreground mt-1">Return: {formatCurrency(summary.totalReturn)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Win Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercent(summary.winRate)}</div>
            <p className="text-xs text-muted-foreground mt-1">Yield: {formatPercent(summary.yield)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalBets}</div>
            <p className="text-xs text-muted-foreground mt-1">{summary.pendingBets} pending</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle>Cumulative Profit</CardTitle>
          </CardHeader>
          <CardContent className="pl-0 h-[300px]">
            {trend && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend}>
                  <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}€`} />
                  <Tooltip />
                  <Area type="step" dataKey="cumulativeProfit" stroke="#2563eb" fill="#2563eb" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Recent Bets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentBets?.data.map(bet => (
                <div key={bet.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{bet.date}</p>
                    <p className="text-xs text-muted-foreground">{bet.systemText} • {bet.selectionsCount} sel</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${bet.profit > 0 ? 'text-green-500' : bet.profit < 0 ? 'text-red-500' : ''}`}>
                      {bet.profit !== 0 ? formatCurrency(bet.profit) : formatCurrency(bet.stake)}
                    </p>
                    <Badge variant={bet.status === 'won' ? 'default' : bet.status === 'lost' ? 'destructive' : 'secondary'}>
                      {bet.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
