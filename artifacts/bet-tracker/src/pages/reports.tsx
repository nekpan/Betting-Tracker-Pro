import { useGetMonthlyReport, useGetLeagueReport, useGetMarketReport } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/constants";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

export default function Reports() {
  const { data: monthlyData } = useGetMonthlyReport();
  const { data: leagueData } = useGetLeagueReport();
  const { data: marketData } = useGetMarketReport();

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Reports</h1>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] mb-8">
            {monthlyData && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}€`} />
                  <Tooltip />
                  <Bar dataKey="profit" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead className="text-right">Bets</TableHead>
                <TableHead className="text-right">Stake</TableHead>
                <TableHead className="text-right">Return</TableHead>
                <TableHead className="text-right">Profit</TableHead>
                <TableHead className="text-right">ROI</TableHead>
                <TableHead className="text-right">Yield</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlyData?.map((row) => (
                <TableRow key={row.month}>
                  <TableCell className="font-medium">{row.month}</TableCell>
                  <TableCell className="text-right">{row.bets}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.stake)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.totalReturn)}</TableCell>
                  <TableCell className={`text-right font-medium ${row.profit > 0 ? "text-green-500" : row.profit < 0 ? "text-red-500" : ""}`}>
                    {formatCurrency(row.profit)}
                  </TableCell>
                  <TableCell className={`text-right ${row.roi > 0 ? "text-green-500" : row.roi < 0 ? "text-red-500" : ""}`}>
                    {formatPercent(row.roi)}
                  </TableCell>
                  <TableCell className={`text-right ${row.yield > 0 ? "text-green-500" : row.yield < 0 ? "text-red-500" : ""}`}>
                    {formatPercent(row.yield)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Performance by League</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>League</TableHead>
                  <TableHead className="text-right">Count</TableHead>
                  <TableHead className="text-right">W - L - P</TableHead>
                  <TableHead className="text-right">Hit Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leagueData?.map((row) => (
                  <TableRow key={row.league}>
                    <TableCell className="font-medium">{row.league}</TableCell>
                    <TableCell className="text-right">{row.count}</TableCell>
                    <TableCell className="text-right">
                      <span className="text-green-500">{row.wins}</span> - <span className="text-red-500">{row.losses}</span> - {row.pending}
                    </TableCell>
                    <TableCell className={`text-right ${row.hitRate >= 50 ? "text-green-500" : "text-red-500"}`}>
                      {formatPercent(row.hitRate)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance by Market</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Market</TableHead>
                  <TableHead className="text-right">Count</TableHead>
                  <TableHead className="text-right">W - L - P</TableHead>
                  <TableHead className="text-right">Hit Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {marketData?.map((row) => (
                  <TableRow key={row.market}>
                    <TableCell className="font-medium">{row.market}</TableCell>
                    <TableCell className="text-right">{row.count}</TableCell>
                    <TableCell className="text-right">
                      <span className="text-green-500">{row.wins}</span> - <span className="text-red-500">{row.losses}</span> - {row.pending}
                    </TableCell>
                    <TableCell className={`text-right ${row.hitRate >= 50 ? "text-green-500" : "text-red-500"}`}>
                      {formatPercent(row.hitRate)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
