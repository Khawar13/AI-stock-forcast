-- Create instruments table to store financial instrument metadata
CREATE TABLE IF NOT EXISTS public.instruments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('stock', 'crypto', 'forex')),
  exchange VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_instruments_symbol ON public.instruments(symbol);
CREATE INDEX IF NOT EXISTS idx_instruments_type ON public.instruments(type);

-- Enable RLS (Row Level Security)
ALTER TABLE public.instruments ENABLE ROW LEVEL SECURITY;

-- Allow public read access to instruments (no auth required for viewing)
CREATE POLICY "instruments_select_all"
  ON public.instruments FOR SELECT
  USING (true);

-- Insert sample instruments
INSERT INTO public.instruments (symbol, name, type, exchange) VALUES
  ('AAPL', 'Apple Inc.', 'stock', 'NASDAQ'),
  ('GOOGL', 'Alphabet Inc.', 'stock', 'NASDAQ'),
  ('MSFT', 'Microsoft Corporation', 'stock', 'NASDAQ'),
  ('TSLA', 'Tesla Inc.', 'stock', 'NASDAQ'),
  ('AMZN', 'Amazon.com Inc.', 'stock', 'NASDAQ'),
  ('BTC-USD', 'Bitcoin USD', 'crypto', 'Crypto'),
  ('ETH-USD', 'Ethereum USD', 'crypto', 'Crypto'),
  ('EUR/USD', 'Euro / US Dollar', 'forex', 'Forex'),
  ('GBP/USD', 'British Pound / US Dollar', 'forex', 'Forex')
ON CONFLICT (symbol) DO NOTHING;
