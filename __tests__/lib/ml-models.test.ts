import { MovingAverageModel, ARIMAModel, EnsembleModel } from "@/lib/ml-models"

describe("ML Models", () => {
  const mockData = Array.from({ length: 50 }, (_, i) => ({
    timestamp: new Date(Date.now() - (50 - i) * 24 * 60 * 60 * 1000).toISOString(),
    open: 100 + Math.sin(i / 5) * 10,
    high: 105 + Math.sin(i / 5) * 10,
    low: 95 + Math.sin(i / 5) * 10,
    close: 100 + Math.sin(i / 5) * 10,
    volume: 1000000,
  }))

  describe("MovingAverageModel", () => {
    it("should create model with specified window", () => {
      const model = new MovingAverageModel(20)
      expect(model).toBeDefined()
    })

    it("should generate forecasts", () => {
      const model = new MovingAverageModel(20)
      const forecasts = model.forecast(mockData, 5)

      expect(forecasts).toHaveLength(5)
      expect(forecasts[0]).toHaveProperty("timestamp")
      expect(forecasts[0]).toHaveProperty("predicted_price")
      expect(forecasts[0]).toHaveProperty("confidence_lower")
      expect(forecasts[0]).toHaveProperty("confidence_upper")
    })

    it("should have confidence intervals around prediction", () => {
      const model = new MovingAverageModel(20)
      const forecasts = model.forecast(mockData, 3)

      forecasts.forEach((f) => {
        expect(f.confidence_lower).toBeLessThan(f.predicted_price)
        expect(f.confidence_upper).toBeGreaterThan(f.predicted_price)
      })
    })
  })

  describe("ARIMAModel", () => {
    it("should create ARIMA model", () => {
      const model = new ARIMAModel(5, 1, 0)
      expect(model).toBeDefined()
    })

    it("should generate forecasts", () => {
      const model = new ARIMAModel(5, 1, 0)
      const forecasts = model.forecast(mockData, 5)

      expect(forecasts).toHaveLength(5)
      expect(forecasts[0].predicted_price).toBeGreaterThan(0)
    })
  })

  describe("EnsembleModel", () => {
    it("should create ensemble model", () => {
      const model = new EnsembleModel()
      expect(model).toBeDefined()
    })

    it("should generate forecasts", async () => {
      const model = new EnsembleModel()
      await model.loadWeights()
      const forecasts = model.forecast(mockData, 5)

      expect(forecasts).toHaveLength(5)
    })

    it("should combine multiple model predictions", async () => {
      const model = new EnsembleModel()
      await model.loadWeights()
      const forecasts = model.forecast(mockData, 3)

      // Ensemble should produce reasonable predictions
      forecasts.forEach((f) => {
        expect(f.predicted_price).toBeGreaterThan(0)
        expect(f.predicted_price).toBeLessThan(1000000)
      })
    })
  })
})
