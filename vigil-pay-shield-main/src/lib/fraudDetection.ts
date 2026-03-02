export interface Transaction {
  id: string;
  amount: number;
  time: string; // HH:mm format
  senderUPI: string;
  receiverUPI: string;
  deviceType: string;
  location: string;
  riskScore: number;
  fraudProbability: number;
  status: "legitimate" | "suspicious" | "fraudulent";
  timestamp: Date;
  reviewed: boolean;
}

export interface AnalysisResult {
  riskScore: number;
  fraudProbability: number;
  status: "legitimate" | "suspicious" | "fraudulent";
  factors: { label: string; impact: number; description: string }[];
}

const HIGH_RISK_HOURS = [0, 1, 2, 3, 4, 23];
const SUSPICIOUS_AMOUNTS = 25000;
const FRAUD_THRESHOLD_AMOUNT = 50000;

const knownReceivers = new Set<string>();

export function analyzeTransaction(input: {
  amount: number;
  time: string;
  senderUPI: string;
  receiverUPI: string;
  deviceType: string;
  location: string;
}): AnalysisResult {
  const factors: AnalysisResult["factors"] = [];
  let riskScore = 0;

  // Amount analysis
  if (input.amount >= FRAUD_THRESHOLD_AMOUNT) {
    const impact = Math.min(35, 15 + (input.amount - FRAUD_THRESHOLD_AMOUNT) / 5000);
    riskScore += impact;
    factors.push({ label: "High Amount", impact, description: `₹${input.amount.toLocaleString()} exceeds safe threshold` });
  } else if (input.amount >= SUSPICIOUS_AMOUNTS) {
    const impact = 10 + (input.amount - SUSPICIOUS_AMOUNTS) / 5000;
    riskScore += impact;
    factors.push({ label: "Elevated Amount", impact, description: `₹${input.amount.toLocaleString()} is above average` });
  }

  // Time analysis
  const hour = parseInt(input.time.split(":")[0]);
  if (HIGH_RISK_HOURS.includes(hour)) {
    const impact = 20;
    riskScore += impact;
    factors.push({ label: "Odd Hours", impact, description: `Transaction at ${input.time} (high-risk window)` });
  }

  // New receiver
  if (!knownReceivers.has(input.receiverUPI)) {
    const impact = 15;
    riskScore += impact;
    factors.push({ label: "New Receiver", impact, description: `First transaction to ${input.receiverUPI}` });
    knownReceivers.add(input.receiverUPI);
  }

  // Device risk
  if (input.deviceType === "unknown" || input.deviceType === "rooted") {
    const impact = 20;
    riskScore += impact;
    factors.push({ label: "Risky Device", impact, description: `Device type: ${input.deviceType}` });
  } else if (input.deviceType === "new") {
    const impact = 10;
    riskScore += impact;
    factors.push({ label: "New Device", impact, description: "Transaction from unrecognized device" });
  }

  // Location
  const suspiciousLocations = ["unknown", "vpn", "foreign"];
  if (suspiciousLocations.includes(input.location.toLowerCase())) {
    const impact = 15;
    riskScore += impact;
    factors.push({ label: "Location Mismatch", impact, description: `Suspicious location: ${input.location}` });
  }

  // Add randomness for realism
  riskScore += Math.random() * 5 - 2.5;
  riskScore = Math.max(0, Math.min(100, Math.round(riskScore)));

  const fraudProbability = Math.min(99, Math.round(riskScore * 0.85 + Math.random() * 8));

  let status: AnalysisResult["status"] = "legitimate";
  if (riskScore >= 70) status = "fraudulent";
  else if (riskScore >= 40) status = "suspicious";

  return { riskScore, fraudProbability, status, factors };
}

// Generate mock data
const names = ["rahul", "priya", "amit", "sneha", "vikram", "neha", "arjun", "kavita", "rohan", "divya"];
const banks = ["okaxis", "oksbi", "okhdfcbank", "okicici", "paytm", "ybl", "ibl"];
const devices = ["android", "ios", "android", "android", "ios", "new", "unknown"];
const locations = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Pune", "Kolkata", "unknown", "VPN"];

function randomUPI() {
  return `${names[Math.floor(Math.random() * names.length)]}${Math.floor(Math.random() * 999)}@${banks[Math.floor(Math.random() * banks.length)]}`;
}

export function generateMockTransactions(count: number): Transaction[] {
  const transactions: Transaction[] = [];
  for (let i = 0; i < count; i++) {
    const amount = Math.random() > 0.7
      ? Math.round(Math.random() * 80000 + 20000)
      : Math.round(Math.random() * 5000 + 100);
    const hour = Math.floor(Math.random() * 24);
    const minute = Math.floor(Math.random() * 60);
    const time = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
    const device = devices[Math.floor(Math.random() * devices.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];
    const sender = randomUPI();
    const receiver = randomUPI();

    const result = analyzeTransaction({ amount, time, senderUPI: sender, receiverUPI: receiver, deviceType: device, location });

    const daysAgo = Math.floor(Math.random() * 30);
    const timestamp = new Date();
    timestamp.setDate(timestamp.getDate() - daysAgo);
    timestamp.setHours(hour, minute);

    transactions.push({
      id: `TXN${(100000 + i).toString()}`,
      amount,
      time,
      senderUPI: sender,
      receiverUPI: receiver,
      deviceType: device,
      location,
      riskScore: result.riskScore,
      fraudProbability: result.fraudProbability,
      status: result.status,
      timestamp,
      reviewed: Math.random() > 0.6,
    });
  }
  return transactions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}
