// API client for frontend to backend communication

export interface HistoricalData {
  symbol: string
  dates: string[]
  open: number[]
  high: number[]
  low: number[]
  close: number[]
  volume: number[]
  metadata: {
    currency: string
    exchangeName: string
    instrumentType: string
    regularMarketPrice: number
  }
}

export interface ForecastData {
  symbol: string
  horizon: string
  forecast: {
    dates: string[]
    open: number[]
    high: number[]
    low: number[]
    close: number[]
    confidence_lower?: number[]
    confidence_upper?: number[]
  }
  metadata: {
    model: string
    confidence: number
    generatedAt: string
    horizonLength?: number
    dataPoints?: number
    performance?: {
      model: string
      rmse: number
      mae: number
      mape: number
    }
  }
}

export async function fetchHistoricalData(symbol: string, range = "1mo"): Promise<HistoricalData> {
  const response = await fetch(`/api/get_data?symbol=${encodeURIComponent(symbol)}&range=${range}`)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Failed to fetch historical data")
  }

  return response.json()
}

export async function generateForecast(
  symbol: string,
  horizon: string,
  historicalData?: HistoricalData,
  modelType = "ensemble",
): Promise<ForecastData> {
  const formattedHistoricalData = historicalData
    ? historicalData.dates.map((date, i) => ({
        timestamp: date,
        open: historicalData.open[i],
        high: historicalData.high[i],
        low: historicalData.low[i],
        close: historicalData.close[i],
        volume: historicalData.volume[i],
      }))
    : undefined

  const response = await fetch("/api/predict", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      symbol,
      horizon,
      historicalData: formattedHistoricalData,
      modelType, // Pass model type to API
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || "Failed to generate forecast")
  }

  return response.json()
}
