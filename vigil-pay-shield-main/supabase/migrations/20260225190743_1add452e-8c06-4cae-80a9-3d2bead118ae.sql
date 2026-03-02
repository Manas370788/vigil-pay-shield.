-- Create transactions table
CREATE TABLE public.transactions (
  id TEXT NOT NULL PRIMARY KEY,
  amount NUMERIC NOT NULL,
  time TEXT NOT NULL,
  sender_upi TEXT NOT NULL,
  receiver_upi TEXT NOT NULL,
  device_type TEXT NOT NULL,
  location TEXT NOT NULL,
  risk_score INTEGER NOT NULL DEFAULT 0,
  fraud_probability INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'legitimate' CHECK (status IN ('legitimate', 'suspicious', 'fraudulent')),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Public read/write access (no auth required for this demo app)
CREATE POLICY "Allow public read" ON public.transactions FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON public.transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON public.transactions FOR UPDATE USING (true);