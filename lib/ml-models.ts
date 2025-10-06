/**
 * TypeScript implementations of ML models for real-time inference
 */

interface PriceData {
  timestamp: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

interface ForecastResult {
  timestamp: string
  predicted_price: number
  confidence_lower: number
  confidence_upper: number
}

interface ModelMetrics {
  rmse: number
  mae: number
  mape: number
}

/**
 * Moving Average Model
 */
export class MovingAverageModel {
  private window: number

  constructor(window = 20) {
    this.window = window
  }

  forecast(data: PriceData[], horizon: number): ForecastResult[] {
    const prices = data.map((d) => d.close)
    const recentPrices = prices.slice(-this.window)
    const ma = recentPrices.reduce((a, b) => a + b, 0) / recentPrices.length

    // Calculate trend
    const trend = (prices[prices.length - 1] - prices[prices.length - this.window]) / this.window

    // Calculate volatility for confidence intervals
    const volatility = this.calculateVolatility(recentPrices)

    const forecasts: ForecastResult[] = []
    const lastTimestamp = new Date(data[data.length - 1].timestamp)

    for (let i = 0; i < horizon; i++) {
      const predictedPrice = ma + trend * i
      const confidenceRange = volatility * Math.sqrt(i + 1) * 1.96 // 95% confidence

      const forecastTime = new Date(lastTimestamp.getTime() + (i + 1) * 3600000) // +1 hour

      forecasts.push({
        timestamp: forecastTime.toISOString(),
        predicted_price: predictedPrice,
        confidence_lower: predictedPrice - confidenceRange,
        confidence_upper: predictedPrice + confidenceRange,
      })
    }

    return forecasts
  }

  private calculateVolatility(prices: number[]): number {
    const mean = prices.reduce((a, b) => a + b, 0) / prices.length
    const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length
    return Math.sqrt(variance)
  }
}

/**
 * ARIMA Model (Simplified implementation)
 */
export class ARIMAModel {
  private p: number // AR order
  private d: number // Differencing order
  private q: number // MA order

  constructor(p = 5, d = 1, q = 0) {
    this.p = p
    this.d = d
    this.q = q
  }

  forecast(data: PriceData[], horizon: number): ForecastResult[] {
    const prices = data.map((d) => d.close)

    // Apply differencing
    const diffPrices = this.difference(prices, this.d)

    // Fit AR model
    const arCoeffs = this.fitAR(diffPrices, this.p)

    // Generate forecasts
    const forecasts: ForecastResult[] = []
    const lastTimestamp = new Date(data[data.length - 1].timestamp)
    const currentDiff = diffPrices.slice(-this.p)
    let currentLevel = prices[prices.length - 1]

    const volatility = this.calculateVolatility(prices.slice(-50))

    for (let i = 0; i < horizon; i++) {
      // Predict next difference
      let nextDiff = 0
      for (let j = 0; j < this.p; j++) {
        nextDiff += arCoeffs[j] * currentDiff[currentDiff.length - 1 - j]
      }

      // Convert back to level
      const predictedPrice = currentLevel + nextDiff
      const confidenceRange = volatility * Math.sqrt(i + 1) * 1.96

      const forecastTime = new Date(lastTimestamp.getTime() + (i + 1) * 3600000)

      forecasts.push({
        timestamp: forecastTime.toISOString(),
        predicted_price: predictedPrice,
        confidence_lower: predictedPrice - confidenceRange,
        confidence_upper: predictedPrice + confidenceRange,
      })

      // Update for next iteration
      currentDiff.push(nextDiff)
      currentDiff.shift()
      currentLevel = predictedPrice
    }

    return forecasts
  }

  private difference(series: number[], order: number): number[] {
    let result = series
    for (let i = 0; i < order; i++) {
      result = result.slice(1).map((val, idx) => val - result[idx])
    }
    return result
  }

  private fitAR(series: number[], order: number): number[] {
    // Simplified AR fitting using Yule-Walker equations
    const n = series.length
    const mean = series.reduce((a, b) => a + b, 0) / n
    const centered = series.map((x) => x - mean)

    // Calculate autocorrelations
    const acf: number[] = []
    for (let lag = 0; lag <= order; lag++) {
      let sum = 0
      for (let i = lag; i < n; i++) {
        sum += centered[i] * centered[i - lag]
      }
      acf.push(sum / n)
    }

    // Solve Yule-Walker equations (simplified)
    const coeffs: number[] = []
    for (let i = 1; i <= order; i++) {
      coeffs.push(acf[i] / acf[0])
    }

    return coeffs
  }

  private calculateVolatility(prices: number[]): number {
    const returns = prices.slice(1).map((price, i) => Math.log(price / prices[i]))
    const mean = returns.reduce((a, b) => a + b, 0) / returns.length
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length
    return Math.sqrt(variance) * prices[prices.length - 1]
  }
}

/**
 * Ensemble Model - Combines multiple models
 */
export class EnsembleModel {
  private models: Array<{ model: any; weight: number }>

  constructor() {
    this.models = [
      { model: new MovingAverageModel(20), weight: 0.33 },
      { model: new ARIMAModel(5, 1, 0), weight: 0.67 },
    ]
  }

  async loadWeights(): Promise<void> {
    try {
      const response = await fetch("/data/ensemble_config.json")
      if (response.ok) {
        const config = await response.json()
        this.models[0].weight = config.weights.moving_average
        this.models[1].weight = config.weights.arima
      }
    } catch (error) {
      console.log("Using default ensemble weights")
    }
  }

  forecast(data: PriceData[], horizon: number): ForecastResult[] {
    // Get forecasts from all models
    const allForecasts = this.models.map(({ model }) => model.forecast(data, horizon))

    // Combine using weighted average
    const ensembleForecasts: ForecastResult[] = []

    for (let i = 0; i < horizon; i++) {
      let weightedPrice = 0
      let weightedLower = 0
      let weightedUpper = 0

      this.models.forEach(({ weight }, modelIdx) => {
        const forecast = allForecasts[modelIdx][i]
        weightedPrice += forecast.predicted_price * weight
        weightedLower += forecast.confidence_lower * weight
        weightedUpper += forecast.confidence_upper * weight
      })

      ensembleForecasts.push({
        timestamp: allForecasts[0][i].timestamp,
        predicted_price: weightedPrice,
        confidence_lower: weightedLower,
        confidence_upper: weightedUpper,
      })
    }

    return ensembleForecasts
  }
}

/**
 * Model evaluation utilities
 */
export function calculateMetrics(actual: number[], predicted: number[]): ModelMetrics {
  const n = actual.length

  // RMSE
  const mse = actual.reduce((sum, val, i) => sum + Math.pow(val - predicted[i], 2), 0) / n
  const rmse = Math.sqrt(mse)

  // MAE
  const mae = actual.reduce((sum, val, i) => sum + Math.abs(val - predicted[i]), 0) / n

  // MAPE
  const mape =
    (actual.reduce((sum, val, i) => {
      return sum + Math.abs((val - predicted[i]) / val)
    }, 0) /
      n) *
    100

  return { rmse, mae, mape }
}
