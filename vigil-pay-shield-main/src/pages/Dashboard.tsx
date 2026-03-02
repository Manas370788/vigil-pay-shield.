import { Activity, AlertTriangle, CheckCircle, ShieldAlert } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import StatsCard from "@/components/StatsCard";
import StatusBadge from "@/components/StatusBadge";
import RiskMeter from "@/components/RiskMeter";
import { useTransactions } from "@/hooks/useTransactions";
import { useMemo } from "react";

export default function Dashboard() {
  const { transactions, stats } = useTransactions();

  const chartData = useMemo(() => {
    const days: Record<string, { date: string; fraud: number; suspicious: number; legitimate: number }> = {};
    transactions.forEach(t => {
      const key = t.timestamp.toISOString().split("T")[0];
      if (!days[key]) days[key] = { date: key, fraud: 0, suspicious: 0, legitimate: 0 };
      days[key][t.status === "fraudulent" ? "fraud" : t.status === "suspicious" ? "suspicious" : "legitimate"]++;
    });
    return Object.values(days).sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
  }, [transactions]);

  const pieData = [
    { name: "Legitimate", value: stats.legitimate, color: "hsl(152, 60%, 45%)" },
    { name: "Suspicious", value: stats.suspicious, color: "hsl(38, 92%, 50%)" },
    { name: "Fraudulent", value: stats.fraudulent, color: "hsl(0, 72%, 55%)" },
  ];

  const recentTx = transactions.slice(0, 8);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time UPI fraud monitoring overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={Activity} title="Total Transactions" value={stats.total} subtitle="Last 30 days" />
        <StatsCard icon={ShieldAlert} title="Fraud Detected" value={stats.fraudulent} variant="danger" subtitle={`${((stats.fraudulent / stats.total) * 100).toFixed(1)}% of total`} />
        <StatsCard icon={AlertTriangle} title="Suspicious" value={stats.suspicious} variant="warning" subtitle="Requires review" />
        <StatsCard icon={CheckCircle} title="Legitimate" value={stats.legitimate} variant="success" subtitle="Verified safe" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="section-title mb-4">Transaction Trends</h2>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gFraud" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(0, 72%, 55%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(0, 72%, 55%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gSafe" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(172, 66%, 50%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(172, 66%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
              <XAxis dataKey="date" tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "hsl(222, 41%, 10%)", border: "1px solid hsl(222, 30%, 18%)", borderRadius: 8, color: "hsl(210, 40%, 92%)" }} />
              <Area type="monotone" dataKey="legitimate" stroke="hsl(172, 66%, 50%)" fill="url(#gSafe)" strokeWidth={2} />
              <Area type="monotone" dataKey="fraud" stroke="hsl(0, 72%, 55%)" fill="url(#gFraud)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="glass-card p-6">
          <h2 className="section-title mb-4">Distribution</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" strokeWidth={0}>
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="font-medium font-mono text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="glass-card p-6">
        <h2 className="section-title mb-4">Recent Transactions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground text-left border-b border-border">
                <th className="pb-3 font-medium">ID</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Sender</th>
                <th className="pb-3 font-medium">Receiver</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Risk</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentTx.map(tx => (
                <tr key={tx.id} className="hover:bg-secondary/50 transition-colors">
                  <td className="py-3 font-mono text-xs text-muted-foreground">{tx.id}</td>
                  <td className="py-3 font-mono font-medium">₹{tx.amount.toLocaleString()}</td>
                  <td className="py-3 text-xs text-muted-foreground">{tx.senderUPI}</td>
                  <td className="py-3 text-xs text-muted-foreground">{tx.receiverUPI}</td>
                  <td className="py-3 text-xs font-mono text-muted-foreground">{tx.timestamp.toLocaleDateString()}</td>
                  <td className="py-3 w-32"><RiskMeter score={tx.riskScore} /></td>
                  <td className="py-3"><StatusBadge status={tx.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
