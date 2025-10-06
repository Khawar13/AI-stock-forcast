import { POST } from "@/app/api/predict/route"
import { NextRequest } from "next/server"

describe("/api/predict", () => {
  const mockHistoricalData = Array.from({ length: 30 }, (_, i) => ({
    timestamp: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000).toISOString(),
    open: 100 + Math.random() * 10,
    high: 105 + Math.random() * 10,
    low: 95 + Math.random() * 10,
    close: 100 + Math.random() * 10,
    volume: 1000000 + Math.random() * 500000,
  }))

  it("should return 400 if symbol or horizon is missing", async () => {
    const request = new NextRequest("http://localhost:3000/api/predict", {
      method: "POST",
      body: JSON.stringify({}),
    })
    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe("Symbol and horizon are required")
  })

  it("should generate forecast with moving average model", async () => {
    const request = new NextRequest("http://localhost:3000/api/predict", {
      method: "POST",
      body: JSON.stringify({
        symbol: "AAPL",
        horizon: "24hr",
        historicalData: mockHistoricalData,
        modelType: "moving_average",
      }),
    })
    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.symbol).toBe("AAPL")
    expect(data.horizon).toBe("24hr")
    expect(data.forecast.dates).toHaveLength(24)
    expect(data.metadata.model).toContain("Moving Average")
  })

  it("should generate forecast with ARIMA model", async () => {
    const request = new NextRequest("http://localhost:3000/api/predict", {
      method: "POST",
      body: JSON.stringify({
        symbol: "AAPL",
        horizon: "3hr",
        historicalData: mockHistoricalData,
        modelType: "arima",
      }),
    })
    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.forecast.dates).toHaveLength(3)
    expect(data.metadata.model).toContain("ARIMA")
  })

  it("should include confidence intervals in forecast", async () => {
    const request = new NextRequest("http://localhost:3000/api/predict", {
      method: "POST",
      body: JSON.stringify({
        symbol: "AAPL",
        horizon: "1hr",
        historicalData: mockHistoricalData,
        modelType: "ensemble",
      }),
    })
    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.forecast.confidence_lower).toBeDefined()
    expect(data.forecast.confidence_upper).toBeDefined()
    expect(data.forecast.confidence_lower.length).toBe(1)
  })
})
