import { GET } from "@/app/api/get_data/route"
import { NextRequest } from "next/server"

describe("/api/get_data", () => {
  it("should return 400 if symbol is missing", async () => {
    const request = new NextRequest("http://localhost:3000/api/get_data")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe("Symbol parameter is required")
  })

  it("should fetch data for valid symbol", async () => {
    const request = new NextRequest("http://localhost:3000/api/get_data?symbol=AAPL&range=1mo")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.symbol).toBe("AAPL")
    expect(data.dates).toBeDefined()
    expect(data.open).toBeDefined()
    expect(data.high).toBeDefined()
    expect(data.low).toBeDefined()
    expect(data.close).toBeDefined()
    expect(data.volume).toBeDefined()
  }, 10000) // Increase timeout for API call

  it("should return metadata with currency and exchange", async () => {
    const request = new NextRequest("http://localhost:3000/api/get_data?symbol=MSFT")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.metadata).toBeDefined()
    expect(data.metadata.currency).toBeDefined()
    expect(data.metadata.exchangeName).toBeDefined()
  }, 10000)
})
