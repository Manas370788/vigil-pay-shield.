import { useState } from "react";
import { useTransactions } from "@/hooks/useTransactions";
import StatusBadge from "@/components/StatusBadge";
import RiskMeter from "@/components/RiskMeter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { analyzeTransaction, Transaction } from "@/lib/fraudDetection";

type Filter = "all" | "legitimate" | "suspicious" | "fraudulent";

export default function FraudMonitoring() {
  const { transactions, addTransaction } = useTransactions();
  const [filter, setFilter] = useState<Filter>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    amount: "",
    date: new Date().toISOString().split("T")[0],
    time: "14:30",
    senderUPI: "",
    receiverUPI: "",
    deviceType: "android",
    location: "Mumbai",
  });

  const handleInsert = () => {
    const amount = parseFloat(form.amount);
    if (!amount || !form.senderUPI || !form.receiverUPI) return;

    const analysis = analyzeTransaction({
      amount,
      time: form.time,
      senderUPI: form.senderUPI,
      receiverUPI: form.receiverUPI,
      deviceType: form.deviceType,
      location: form.location,
    });

    const tx: Transaction = {
      id: `TXN${Date.now().toString().slice(-6)}`,
      amount,
      time: form.time,
      senderUPI: form.senderUPI,
      receiverUPI: form.receiverUPI,
      deviceType: form.deviceType,
      location: form.location,
      riskScore: analysis.riskScore,
      fraudProbability: analysis.fraudProbability,
      status: analysis.status,
      timestamp: form.date ? new Date(`${form.date}T${form.time}`) : new Date(),
      reviewed: false,
    };
    addTransaction(tx);
    setForm({ amount: "", date: new Date().toISOString().split("T")[0], time: "14:30", senderUPI: "", receiverUPI: "", deviceType: "android", location: "Mumbai" });
    setDialogOpen(false);
  };

  const filtered = filter === "all" ? transactions : transactions.filter(t => t.status === filter);

  const filters: { label: string; value: Filter }[] = [
    { label: "All", value: "all" },
    { label: "Fraudulent", value: "fraudulent" },
    { label: "Suspicious", value: "suspicious" },
    { label: "Legitimate", value: "legitimate" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Fraud Monitoring</h1>
        <p className="text-sm text-muted-foreground mt-1">View and filter flagged transactions</p>
      </div>

      <div className="flex gap-2 flex-wrap items-center">
        {filters.map(f => (
          <Button
            key={f.value}
            variant={filter === f.value ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
        <span className="text-sm text-muted-foreground self-center ml-2">{filtered.length} results</span>
        <div className="ml-auto">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="w-4 h-4 mr-1" />Add Transaction</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Insert New Transaction</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground font-medium mb-1 block">Amount (₹)</label>
                  <Input type="number" placeholder="e.g. 25000" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground font-medium mb-1 block">Date</label>
                    <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground font-medium mb-1 block">Time</label>
                    <Input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-medium mb-1 block">Sender UPI ID</label>
                  <Input placeholder="sender@okaxis" value={form.senderUPI} onChange={e => setForm(f => ({ ...f, senderUPI: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-medium mb-1 block">Receiver UPI ID</label>
                  <Input placeholder="receiver@ybl" value={form.receiverUPI} onChange={e => setForm(f => ({ ...f, receiverUPI: e.target.value }))} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground font-medium mb-1 block">Device</label>
                    <Select value={form.deviceType} onValueChange={v => setForm(f => ({ ...f, deviceType: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="android">Android</SelectItem>
                        <SelectItem value="ios">iOS</SelectItem>
                        <SelectItem value="new">New Device</SelectItem>
                        <SelectItem value="unknown">Unknown</SelectItem>
                        <SelectItem value="rooted">Rooted</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground font-medium mb-1 block">Location</label>
                    <Select value={form.location} onValueChange={v => setForm(f => ({ ...f, location: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Mumbai">Mumbai</SelectItem>
                        <SelectItem value="Delhi">Delhi</SelectItem>
                        <SelectItem value="Bangalore">Bangalore</SelectItem>
                        <SelectItem value="Chennai">Chennai</SelectItem>
                        <SelectItem value="unknown">Unknown</SelectItem>
                        <SelectItem value="VPN">VPN</SelectItem>
                        <SelectItem value="foreign">Foreign</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleInsert} className="w-full">Insert & Analyze</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground text-left border-b border-border bg-secondary/30">
                <th className="p-4 font-medium">ID</th>
                <th className="p-4 font-medium">Amount</th>
                <th className="p-4 font-medium">Sender</th>
                <th className="p-4 font-medium">Receiver</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Time</th>
                <th className="p-4 font-medium">Device</th>
                <th className="p-4 font-medium">Location</th>
                <th className="p-4 font-medium">Risk</th>
                <th className="p-4 font-medium">Prob.</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(tx => (
                <tr key={tx.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="p-4 font-mono text-xs text-muted-foreground">{tx.id}</td>
                  <td className="p-4 font-mono font-medium">₹{tx.amount.toLocaleString()}</td>
                  <td className="p-4 text-xs text-muted-foreground max-w-[120px] truncate">{tx.senderUPI}</td>
                  <td className="p-4 text-xs text-muted-foreground max-w-[120px] truncate">{tx.receiverUPI}</td>
                  <td className="p-4 text-xs font-mono text-muted-foreground">{tx.timestamp.toLocaleDateString()}</td>
                  <td className="p-4 text-xs font-mono">{tx.time}</td>
                  <td className="p-4 text-xs capitalize">{tx.deviceType}</td>
                  <td className="p-4 text-xs">{tx.location}</td>
                  <td className="p-4 w-24"><RiskMeter score={tx.riskScore} /></td>
                  <td className="p-4 font-mono text-xs">{tx.fraudProbability}%</td>
                  <td className="p-4"><StatusBadge status={tx.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
