-- Create model_performance table to track model accuracy
CREATE TABLE IF NOT EXISTS public.model_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_type VARCHAR(50) NOT NULL,
  instrument_id UUID NOT NULL REFERENCES public.instruments(id) ON DELETE CASCADE,
  horizon VARCHAR(10) NOT NULL,
  rmse DECIMAL(20, 8),
  mae DECIMAL(20, 8),
  mape DECIMAL(20, 8),
  evaluation_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_model_performance_model ON public.model_performance(model_type);
CREATE INDEX IF NOT EXISTS idx_model_performance_instrument ON public.model_performance(instrument_id);
CREATE INDEX IF NOT EXISTS idx_model_performance_date ON public.model_performance(evaluation_date DESC);

-- Enable RLS
ALTER TABLE public.model_performance ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "model_performance_select_all"
  ON public.model_performance FOR SELECT
  USING (true);
