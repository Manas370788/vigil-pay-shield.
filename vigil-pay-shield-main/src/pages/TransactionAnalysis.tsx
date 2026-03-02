import { useState } from "react";
import { Search, AlertTriangle, CheckCircle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { analyzeTransaction, AnalysisResult, Transaction } from "@/lib/fraudDetection";
import RiskMeter from "@/components/RiskMeter";
import StatusBadge from "@/components/StatusBadge";
import { useTransactions } from "@/hooks/useTransactions";

export default function TransactionAnalysis() {
  const { addTransaction } = useTransactions();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [form, setForm] = useState({
    amount: "",
    date: new Date().toISOString().split("T")[0],
    time: "14:30",
    senderUPI: "",
    receiverUPI: "",
    deviceType: "android",
    location: "Mumbai",
  });

  const handleAnalyze = () => {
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

    setResult(analysis);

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
  };

  const statusIcon = result?.status === "fraudulent" ? ShieldAlert : result?.status === "suspicious" ? AlertTriangle : CheckCircle;
  const StatusIcon = statusIcon;

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Transaction Analysis</h1>
        <p className="text-sm text-muted-foreground mt-1">Analyze individual UPI transactions for fraud risk</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="section-title">Transaction Details</h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground font-medium mb-1 block">Amount (₹)</label>
              <Input type="number" placeholder="e.g. 25000" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className="bg-secondary border-border" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">Transaction Date</label>
                <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="bg-secondary border-border" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">Transaction Time</label>
                <Input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} className="bg-secondary border-border" />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium mb-1 block">Sender UPI ID</label>
              <Input placeholder="sender@okaxis" value={form.senderUPI} onChange={e => setForm(f => ({ ...f, senderUPI: e.target.value }))} className="bg-secondary border-border" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-medium mb-1 block">Receiver UPI ID</label>
              <Input placeholder="receiver@ybl" value={form.receiverUPI} onChange={e => setForm(f => ({ ...f, receiverUPI: e.target.value }))} className="bg-secondary border-border" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground font-medium mb-1 block">Device Type</label>
                <Select value={form.deviceType} onValueChange={v => setForm(f => ({ ...f, deviceType: v }))}>
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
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
                  <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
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
          </div>
          <Button onClick={handleAnalyze} className="w-full mt-2" size="lg">
            <Search className="w-4 h-4 mr-2" />
            Analyze Transaction
          </Button>
        </div>

        {/* Result */}
        <div className="space-y-4">
          {result ? (
            <>
              <div className={`glass-card p-6 text-center ${result.status === "fraudulent" ? "glass-card-danger" : result.status === "suspicious" ? "glass-card-warning" : "glass-card-success"}`}>
                <StatusIcon className={`w-12 h-12 mx-auto mb-3 ${result.status === "fraudulent" ? "text-destructive" : result.status === "suspicious" ? "text-warning" : "text-success"}`} />
                <StatusBadge status={result.status} />
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Risk Score</p>
                    <p className="text-3xl font-bold font-mono mt-1">{result.riskScore}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Fraud Probability</p>
                    <p className="text-3xl font-bold font-mono mt-1">{result.fraudProbability}%</p>
                  </div>
                </div>
                <div className="mt-4">
                  <RiskMeter score={result.riskScore} size="lg" />
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="section-title mb-3">Risk Factors</h3>
                {result.factors.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No significant risk factors detected.</p>
                ) : (
                  <div className="space-y-3">
                    {result.factors.map((f, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-foreground">{f.label}</p>
                          <p className="text-xs text-muted-foreground">{f.description}</p>
                        </div>
                        <span className="text-sm font-mono font-bold text-warning">+{Math.round(f.impact)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="glass-card p-12 text-center">
              <Search className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">Enter transaction details and click Analyze to see results</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
