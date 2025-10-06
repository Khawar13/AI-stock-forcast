import { createClient } from "@/lib/supabase/server"

export interface Instrument {
  id: string
  symbol: string
  name: string
  type: "stock" | "crypto" | "forex"
  exchange: string | null
  created_at: string
  updated_at: string
}

export interface HistoricalPrice {
  id: string
  instrument_id: string
  timestamp: string
  open: number
  high: number
  low: number
  close: number
  volume: number | null
  created_at: string
}

export interface Forecast {
  id: string
  instrument_id: string
  model_type: string
  horizon: string
  forecast_timestamp: string
  predicted_price: number
  confidence_lower: number | null
  confidence_upper: number | null
  metadata: any
  created_at: string
}

export interface ModelPerformance {
  id: string
  model_type: string
  instrument_id: string
  horizon: string
  rmse: number | null
  mae: number | null
  mape: number | null
  evaluation_date: string
  metadata: any
  created_at: string
}

/**
 * Get instrument by symbol
 */
export async function getInstrumentBySymbol(symbol: string): Promise<Instrument | null> {
  const supabase = await createClient()

  const { data, error } = await supabase.from("instruments").select("*").eq("symbol", symbol).single()

  if (error) {
    console.error("Error fetching instrument:", error)
    return null
  }

  return data
}

/**
 * Get historical prices for an instrument
 */
export async function getHistoricalPrices(instrumentId: string, limit = 100): Promise<HistoricalPrice[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("historical_prices")
    .select("*")
    .eq("instrument_id", instrumentId)
    .order("timestamp", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching historical prices:", error)
    return []
  }

  return data || []
}

/**
 * Store historical prices in bulk
 */
export async function storeHistoricalPrices(prices: Omit<HistoricalPrice, "id" | "created_at">[]): Promise<boolean> {
  const supabase = await createClient()

  const { error } = await supabase.from("historical_prices").upsert(prices, { onConflict: "instrument_id,timestamp" })

  if (error) {
    console.error("Error storing historical prices:", error)
    return false
  }

  return true
}

/**
 * Store forecast predictions
 */
export async function storeForecast(forecast: Omit<Forecast, "id" | "created_at">): Promise<boolean> {
  const supabase = await createClient()

  const { error } = await supabase.from("forecasts").insert(forecast)

  if (error) {
    console.error("Error storing forecast:", error)
    return false
  }

  return true
}

/**
 * Get recent forecasts for an instrument
 */
export async function getRecentForecasts(instrumentId: string, modelType?: string, limit = 50): Promise<Forecast[]> {
  const supabase = await createClient()

  let query = supabase
    .from("forecasts")
    .select("*")
    .eq("instrument_id", instrumentId)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (modelType) {
    query = query.eq("model_type", modelType)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching forecasts:", error)
    return []
  }

  return data || []
}

/**
 * Store model performance metrics
 */
export async function storeModelPerformance(
  performance: Omit<ModelPerformance, "id" | "created_at">,
): Promise<boolean> {
  const supabase = await createClient()

  const { error } = await supabase.from("model_performance").insert(performance)

  if (error) {
    console.error("Error storing model performance:", error)
    return false
  }

  return true
}

/**
 * Get model performance metrics
 */
export async function getModelPerformance(instrumentId: string, modelType?: string): Promise<ModelPerformance[]> {
  const supabase = await createClient()

  let query = supabase
    .from("model_performance")
    .select("*")
    .eq("instrument_id", instrumentId)
    .order("evaluation_date", { ascending: false })

  if (modelType) {
    query = query.eq("model_type", modelType)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching model performance:", error)
    return []
  }

  return data || []
}
