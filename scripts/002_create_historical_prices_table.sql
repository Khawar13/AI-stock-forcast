-- Create historical_prices table to store OHLCV data
CREATE TABLE IF NOT EXISTS public.historical_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instrument_id UUID NOT NULL REFERENCES public.instruments(id) ON DELETE CASCADE,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  open DECIMAL(20, 8) NOT NULL,
  high DECIMAL(20, 8) NOT NULL,
  low DECIMAL(20, 8) NOT NULL,
  close DECIMAL(20, 8) NOT NULL,
  volume BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(instrument_id, timestamp)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_historical_prices_instrument ON public.historical_prices(instrument_id);
CREATE INDEX IF NOT EXISTS idx_historical_prices_timestamp ON public.historical_prices(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_historical_prices_instrument_timestamp ON public.historical_prices(instrument_id, timestamp DESC);

-- Enable RLS
ALTER TABLE public.historical_prices ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "historical_prices_select_all"
  ON public.historical_prices FOR SELECT
  USING (true);
