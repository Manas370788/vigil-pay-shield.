import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { useTransactions } from "@/hooks/useTransactions";
import StatsCard from "@/components/StatsCard";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Eye, ShieldCheck, TrendingUp } from "lucide-react";

export default function AdminPanel() {
  const { transactions, stats, markReviewed } = useTransactions();
  const [localReviewed, setLocalReviewed] = useState<Set<string>>(new Set());

  const handleReview = (id: string) => {
    markReviewed(id);
    setLocalReviewed(prev => new Set(prev).add(id));
  };

  const trendData = useMemo(() => {
    const days: Record<string, { date: string; fraud: number; total: number }> = {};
    transactions.forEach(t => {
      const key = t.timestamp.toISOString().split("T")[0];
      if (!days[key]) days[key] = { date: key, fraud: 0, total: 0 };
      days[key].total++;
      if (t.status === "fraudulent") days[key].fraud++;
    });
    return Object.values(days).sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  }, [transactions]);

  const hourlyData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => ({ hour: `${i}:00`, count: 0, fraud: 0 }));
    transactions.forEach(t => {
      const h = parseInt(t.time.split(":")[0]);
      hours[h].count++;
      if (t.status === "fraudulent") hours[h].fraud++;
    });
    return hours;
  }, [transactions]);

  const unreviewedFlagged = transactions.filter(t => !t.reviewed && !localReviewed.has(t.id) && t.status !== "legitimate");

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
        <p className="text-sm text-muted-foreground mt-1">System statistics and fraud management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={TrendingUp} title="Avg Risk Score" value={stats.avgRisk} subtitle="Across all transactions" />
        <StatsCard icon={Eye} title="Reviewed" value={stats.reviewed} variant="success" subtitle={`${Math.round((stats.reviewed / stats.total) * 100)}% complete`} />
        <StatsCard icon={Clock} title="Pending Review" value={unreviewedFlagged.length} variant="warning" subtitle="Flagged transactions" />
        <StatsCard icon={ShieldCheck} title="Detection Rate" value={`${((stats.fraudulent / stats.total) * 100).toFixed(1)}%`} variant="danger" subtitle="Fraud ratio" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Fraud Trends (14 days)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
              <XAxis dataKey="date" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "hsl(222, 41%, 10%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: 8, color: "hsl(210, 40%, 92%)" }} />
              <Line type="monotone" dataKey="total" stroke="hsl(172, 66%, 50%)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="fraud" stroke="hsl(0, 72%, 55%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Hourly Distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
              <XAxis dataKey="hour" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 10 }} interval={3} />
              <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "hsl(222, 41%, 10%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: 8, color: "hsl(210, 40%, 92%)" }} />
              <Bar dataKey="count" fill="hsl(172, 66%, 50%)" radius={[4, 4, 0, 0]} opacity={0.7} />
              <Bar dataKey="fraud" fill="hsl(0, 72%, 55%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pending Review */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-4">Pending Review ({unreviewedFlagged.length})</h2>
        {unreviewedFlagged.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 mx-auto text-success/40 mb-2" />
            <p className="text-muted-foreground">All flagged transactions have been reviewed</p>
          </div>
        ) : (
          <div className="space-y-2">
            {unreviewedFlagged.slice(0, 10).map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg hover:bg-secondary/50 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-muted-foreground">{tx.id}</span>
                  <span className="font-mono font-medium text-sm">₹{tx.amount.toLocaleString()}</span>
                  <span className="text-xs text-muted-foreground">{tx.senderUPI} → {tx.receiverUPI}</span>
                  <StatusBadge status={tx.status} />
                </div>
                <Button size="sm" variant="outline" onClick={() => handleReview(tx.id)}>
                  <Eye className="w-3 h-3 mr-1" /> Mark Reviewed
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
