import { NextResponse } from "next/server"
import { EnsembleModel, MovingAverageModel, ARIMAModel } from "@/lib/ml-models"
import { getInstrumentBySymbol, storeForecast, getModelPerformance } from "@/lib/db/queries"

interface PriceData {
  timestamp: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

// Helper function to convert forecast to OHLC format
function forecastToOHLC(
  forecasts: Array<{ timestamp: string; predicted_price: number; confidence_lower: number; confidence_upper: number }>,
) {
  return forecasts.map((f) => {
    const close = f.predicted_price
    const range = f.confidence_upper - f.confidence_lower
    const volatility = range / 4 // Approximate volatility from confidence interval

    const open = close + (Math.random() - 0.5) * volatility * 0.5
    const high = Math.max(open, close) + Math.random() * volatility * 0.3
    const low = Math.min(open, close) - Math.random() * volatility * 0.3

    return {
      timestamp: f.timestamp,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      confidence_lower: Number(f.confidence_lower.toFixed(2)),
      confidence_upper: Number(f.confidence_upper.toFixed(2)),
    }
  })
}

// Determine forecast horizon length
function getHorizonLength(horizon: string): number {
  switch (horizon) {
    case "1hr":
      return 1
    case "3hr":
      return 3
    case "24hr":
      return 24
    case "72hr":
      return 72
    default:
      return 24
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { symbol, horizon, historicalData, modelType = "ensemble" } = body

    if (!symbol || !horizon) {
      return NextResponse.json({ error: "Symbol and horizon are required" }, { status: 400 })
    }

    console.log("[v0] Generating ML forecast for:", symbol, "horizon:", horizon, "model:", modelType)

    // Validate historical data
    if (!historicalData || !Array.isArray(historicalData) || historicalData.length < 20) {
      return NextResponse.json(
        { error: "Insufficient historical data. Need at least 20 data points." },
        { status: 400 },
      )
    }

    const horizonLength = getHorizonLength(horizon)

    // Select and initialize model
    let model: any
    let modelName: string

    switch (modelType) {
      case "moving_average":
        model = new MovingAverageModel(20)
        modelName = "Moving Average (MA-20)"
        break
      case "arima":
        model = new ARIMAModel(5, 1, 0)
        modelName = "ARIMA(5,1,0)"
        break
      case "ensemble":
      default:
        model = new EnsembleModel()
        await model.loadWeights()
        modelName = "Ensemble (MA + ARIMA)"
        break
    }

    console.log("[v0] Using model:", modelName)

    // Generate forecast using ML model
    const forecasts = model.forecast(historicalData, horizonLength)
    const forecastOHLC = forecastToOHLC(forecasts)

    // Calculate model confidence based on recent volatility
    const recentPrices = historicalData.slice(-20).map((d: PriceData) => d.close)
    const volatility = calculateVolatility(recentPrices)
    const avgPrice = recentPrices.reduce((a: number, b: number) => a + b, 0) / recentPrices.length
    const confidence = Math.max(0.5, Math.min(0.95, 1 - volatility / avgPrice))

    const instrument = await getInstrumentBySymbol(symbol)
    if (instrument) {
      // Store each forecast point
      for (const forecast of forecasts) {
        await storeForecast({
          instrument_id: instrument.id,
          model_type: modelType,
          horizon: horizon,
          forecast_timestamp: forecast.timestamp,
          predicted_price: forecast.predicted_price,
          confidence_lower: forecast.confidence_lower,
          confidence_upper: forecast.confidence_upper,
          metadata: {
            model_name: modelName,
            confidence: confidence,
            data_points: historicalData.length,
          },
        })
      }
      console.log("[v0] Stored", forecasts.length, "forecasts in database")
    }

    let performanceMetrics = null
    if (instrument) {
      const dbMetrics = await getModelPerformance(instrument.id, modelType)
      if (dbMetrics.length > 0) {
        const latest = dbMetrics[0]
        performanceMetrics = {
          model: modelName,
          rmse: Number(latest.rmse),
          mae: Number(latest.mae),
          mape: Number(latest.mape),
          evaluation_date: latest.evaluation_date,
        }
      }
    }

    // Fallback to file-based metrics if database is empty
    if (!performanceMetrics) {
      try {
        const metricsResponse = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/data/traditional_model_results.json`,
        )
        if (metricsResponse.ok) {
          const metricsData = await metricsResponse.json()
          performanceMetrics = metricsData.models.find((m: any) =>
            m.model.toLowerCase().includes(modelType.toLowerCase()),
          )
        }
      } catch (error) {
        console.log("[v0] Could not load performance metrics from file")
      }
    }

    const response = {
      symbol,
      horizon,
      forecast: {
        dates: forecastOHLC.map((d) => d.timestamp),
        open: forecastOHLC.map((d) => d.open),
        high: forecastOHLC.map((d) => d.high),
        low: forecastOHLC.map((d) => d.low),
        close: forecastOHLC.map((d) => d.close),
        confidence_lower: forecastOHLC.map((d) => d.confidence_lower),
        confidence_upper: forecastOHLC.map((d) => d.confidence_upper),
      },
      metadata: {
        model: modelName,
        confidence: Number(confidence.toFixed(3)),
        generatedAt: new Date().toISOString(),
        horizonLength,
        dataPoints: historicalData.length,
        performance: performanceMetrics,
      },
    }

    console.log("[v0] ML forecast generated successfully with", forecastOHLC.length, "predictions")

    return NextResponse.json(response)
  } catch (error) {
    console.error("[v0] Error in predict API:", error)
    return NextResponse.json({ error: "Internal server error", details: String(error) }, { status: 500 })
  }
}

// Helper function to calculate volatility
function calculateVolatility(prices: number[]): number {
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length
  const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length
  return Math.sqrt(variance)
}
