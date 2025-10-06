import type { Instrument } from "../types"

export const INSTRUMENTS: Instrument[] = [
  // Stocks
  { id: "aapl", name: "Apple Inc.", symbol: "AAPL", type: "stock" },
  { id: "googl", name: "Alphabet Inc.", symbol: "GOOGL", type: "stock" },
  { id: "msft", name: "Microsoft Corporation", symbol: "MSFT", type: "stock" },
  { id: "amzn", name: "Amazon.com Inc.", symbol: "AMZN", type: "stock" },
  { id: "tsla", name: "Tesla Inc.", symbol: "TSLA", type: "stock" },

  // Cryptocurrencies
  { id: "btc", name: "Bitcoin", symbol: "BTC/USD", type: "crypto" },
  { id: "eth", name: "Ethereum", symbol: "ETH/USD", type: "crypto" },
  { id: "bnb", name: "Binance Coin", symbol: "BNB/USD", type: "crypto" },
  { id: "ada", name: "Cardano", symbol: "ADA/USD", type: "crypto" },
  { id: "sol", name: "Solana", symbol: "SOL/USD", type: "crypto" },

  // Forex
  { id: "eurusd", name: "Euro / US Dollar", symbol: "EUR/USD", type: "forex" },
  { id: "gbpusd", name: "British Pound / US Dollar", symbol: "GBP/USD", type: "forex" },
  { id: "usdjpy", name: "US Dollar / Japanese Yen", symbol: "USD/JPY", type: "forex" },
  { id: "audusd", name: "Australian Dollar / US Dollar", symbol: "AUD/USD", type: "forex" },
  { id: "usdcad", name: "US Dollar / Canadian Dollar", symbol: "USD/CAD", type: "forex" },
]

export const FORECAST_HORIZONS = [
  { value: "1hr", label: "1 Hour" },
  { value: "3hr", label: "3 Hours" },
  { value: "24hr", label: "24 Hours" },
  { value: "72hr", label: "72 Hours" },
] as const
