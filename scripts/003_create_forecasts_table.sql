-- Create forecasts table to store model predictions
CREATE TABLE IF NOT EXISTS public.forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instrument_id UUID NOT NULL REFERENCES public.instruments(id) ON DELETE CASCADE,
  model_type VARCHAR(50) NOT NULL,
  horizon VARCHAR(10) NOT NULL,
  forecast_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  predicted_price DECIMAL(20, 8) NOT NULL,
  confidence_lower DECIMAL(20, 8),
  confidence_upper DECIMAL(20, 8),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_forecasts_instrument ON public.forecasts(instrument_id);
CREATE INDEX IF NOT EXISTS idx_forecasts_model ON public.forecasts(model_type);
CREATE INDEX IF NOT EXISTS idx_forecasts_timestamp ON public.forecasts(forecast_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_forecasts_created ON public.forecasts(created_at DESC);

-- Enable RLS
ALTER TABLE public.forecasts ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "forecasts_select_all"
  ON public.forecasts FOR SELECT
  USING (true);
