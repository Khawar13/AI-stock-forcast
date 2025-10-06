import { NextResponse } from "next/server"
import { getInstrumentBySymbol, getHistoricalPrices, storeHistoricalPrices } from "@/lib/db/queries"

// Yahoo Finance API endpoint (free, no API key required)
const YAHOO_FINANCE_API = "https://query1.finance.yahoo.com/v8/finance/chart"

interface YahooFinanceData {
  timestamp: number[]
  open: number[]
  high: number[]
  low: number[]
  close: number[]
  volume: number[]
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const symbol = searchParams.get("symbol")
    const range = searchParams.get("range") || "1mo" // Default to 1 month
    const useCache = searchParams.get("cache") !== "false" // Default to using cache

    if (!symbol) {
      return NextResponse.json({ error: "Symbol parameter is required" }, { status: 400 })
    }

    console.log("[v0] Fetching data for symbol:", symbol, "range:", range)

    const instrument = await getInstrumentBySymbol(symbol)

    if (useCache && instrument) {
      const cachedPrices = await getHistoricalPrices(instrument.id, 100)
      if (cachedPrices.length > 0) {
        console.log("[v0] Using cached data from database:", cachedPrices.length, "records")

        // Format cached data
        const formattedData = {
          symbol: symbol,
          dates: cachedPrices.map((p) => new Date(p.timestamp).toISOString().split("T")[0]),
          open: cachedPrices.map((p) => Number(p.open)),
          high: cachedPrices.map((p) => Number(p.high)),
          low: cachedPrices.map((p) => Number(p.low)),
          close: cachedPrices.map((p) => Number(p.close)),
          volume: cachedPrices.map((p) => Number(p.volume || 0)),
          metadata: {
            source: "database_cache",
            cached: true,
          },
        }

        return NextResponse.json(formattedData)
      }
    }

    const response = await fetch(`${YAHOO_FINANCE_API}/${symbol}?range=${range}&interval=1d`, {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    })

    if (!response.ok) {
      console.log("[v0] Yahoo Finance API error:", response.status)
      return NextResponse.json({ error: "Failed to fetch data from Yahoo Finance" }, { status: response.status })
    }

    const data = await response.json()

    // Extract OHLCV data
    const result = data.chart.result[0]
    const timestamps = result.timestamp
    const quote = result.indicators.quote[0]

    const cleanedData: YahooFinanceData = {
      timestamp: timestamps,
      open: quote.open.map((v: number | null) => v ?? 0),
      high: quote.high.map((v: number | null) => v ?? 0),
      low: quote.low.map((v: number | null) => v ?? 0),
      close: quote.close.map((v: number | null) => v ?? 0),
      volume: quote.volume.map((v: number | null) => v ?? 0),
    }

    if (instrument) {
      const pricesToStore = cleanedData.timestamp.map((ts, i) => ({
        instrument_id: instrument!.id,
        timestamp: new Date(ts * 1000).toISOString(),
        open: cleanedData.open[i],
        high: cleanedData.high[i],
        low: cleanedData.low[i],
        close: cleanedData.close[i],
        volume: cleanedData.volume[i],
      }))

      await storeHistoricalPrices(pricesToStore)
      console.log("[v0] Stored", pricesToStore.length, "prices in database")
    }

    // Convert timestamps to dates
    const formattedData = {
      symbol: symbol,
      dates: cleanedData.timestamp.map((ts) => new Date(ts * 1000).toISOString().split("T")[0]),
      open: cleanedData.open,
      high: cleanedData.high,
      low: cleanedData.low,
      close: cleanedData.close,
      volume: cleanedData.volume,
      metadata: {
        currency: result.meta.currency,
        exchangeName: result.meta.exchangeName,
        instrumentType: result.meta.instrumentType,
        regularMarketPrice: result.meta.regularMarketPrice,
        cached: false,
      },
    }

    console.log("[v0] Successfully fetched", formattedData.dates.length, "data points")

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error("[v0] Error in get_data API:", error)
    return NextResponse.json({ error: "Internal server error", details: String(error) }, { status: 500 })
  }
}
