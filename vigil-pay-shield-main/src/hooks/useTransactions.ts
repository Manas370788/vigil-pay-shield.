import { useState, useMemo, useEffect, useCallback } from "react";
import { Transaction, generateMockTransactions } from "@/lib/fraudDetection";
import { supabase } from "@/integrations/supabase/client";

type DbTransaction = {
  id: string;
  amount: number;
  time: string;
  sender_upi: string;
  receiver_upi: string;
  device_type: string;
  location: string;
  risk_score: number;
  fraud_probability: number;
  status: string;
  timestamp: string;
  reviewed: boolean;
};

function dbToTransaction(row: DbTransaction): Transaction {
  return {
    id: row.id,
    amount: Number(row.amount),
    time: row.time,
    senderUPI: row.sender_upi,
    receiverUPI: row.receiver_upi,
    deviceType: row.device_type,
    location: row.location,
    riskScore: row.risk_score,
    fraudProbability: row.fraud_probability,
    status: row.status as Transaction["status"],
    timestamp: new Date(row.timestamp),
    reviewed: row.reviewed,
  };
}

function txToDb(tx: Transaction) {
  return {
    id: tx.id,
    amount: tx.amount,
    time: tx.time,
    sender_upi: tx.senderUPI,
    receiver_upi: tx.receiverUPI,
    device_type: tx.deviceType,
    location: tx.location,
    risk_score: tx.riskScore,
    fraud_probability: tx.fraudProbability,
    status: tx.status,
    timestamp: tx.timestamp.toISOString(),
    reviewed: tx.reviewed,
  };
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .order("timestamp", { ascending: false });

    if (error) {
      console.error("Error fetching transactions:", error);
      return;
    }

    if (data && data.length > 0) {
      setTransactions((data as DbTransaction[]).map(dbToTransaction));
    } else {
      // Seed with mock data on first load
      const mockData = generateMockTransactions(50);
      const dbRows = mockData.map(txToDb);
      const { error: insertError } = await supabase
        .from("transactions")
        .insert(dbRows);
      if (insertError) {
        console.error("Error seeding transactions:", insertError);
        setTransactions(mockData);
      } else {
        setTransactions(mockData);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const stats = useMemo(() => {
    const total = transactions.length || 1;
    const fraudulent = transactions.filter(t => t.status === "fraudulent").length;
    const suspicious = transactions.filter(t => t.status === "suspicious").length;
    const legitimate = transactions.filter(t => t.status === "legitimate").length;
    const reviewed = transactions.filter(t => t.reviewed).length;
    const avgRisk = Math.round(transactions.reduce((a, t) => a + t.riskScore, 0) / total);
    return { total: transactions.length, fraudulent, suspicious, legitimate, reviewed, avgRisk };
  }, [transactions]);

  const addTransaction = async (tx: Transaction) => {
    setTransactions(prev => [tx, ...prev]);
    const { error } = await supabase.from("transactions").insert(txToDb(tx));
    if (error) console.error("Error adding transaction:", error);
  };

  const markReviewed = async (id: string) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, reviewed: true } : t));
    const { error } = await supabase
      .from("transactions")
      .update({ reviewed: true })
      .eq("id", id);
    if (error) console.error("Error marking reviewed:", error);
  };

  return { transactions, stats, addTransaction, markReviewed, loading };
}
