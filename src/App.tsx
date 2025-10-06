"use client"

import { useState, useEffect } from "react"
import Header from "./components/Header"
import ControlPanel from "./components/ControlPanel"
import CandlestickChart from "./components/CandlestickChart"
import type { Instrument, ForecastHorizon, ModelType, ForecastRequest } from "./types"
import { fetchHistoricalData, generateForecast, type HistoricalData, type ForecastData } from "../lib/api-client"

function App() {
  const [selectedInstrument, setSelectedInstrument] = useState<Instrument | null>(null)
  const [selectedHorizon, setSelectedHorizon] = useState<ForecastHorizon | null>(null)
  const [selectedModel, setSelectedModel] = useState<ModelType>("ensemble")
  const [loading, setLoading] = useState(false)
  const [historicalData, setHistoricalData] = useState<HistoricalData | null>(null)
  const [forecastData, setForecastData] = useState<ForecastData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadDemoData = async () => {
      try {
        const demoInstrument: Instrument = {
          symbol: "BTC-USD",
          name: "Bitcoin USD",
          type: "crypto",
        }
        setSelectedInstrument(demoInstrument)
        setSelectedHorizon("24hr")

        const historical = await fetchHistoricalData("BTC-USD", "1mo")
        setHistoricalData(historical)

        const forecast = await generateForecast("BTC-USD", "24hr", historical, "ensemble")
        setForecastData(forecast)
      } catch (err) {
        console.error("[v0] Error loading demo data:", err)
      }
    }

    loadDemoData()
  }, [])

  const handleGenerateForecast = async () => {
    if (!selectedInstrument || !selectedHorizon) return

    setLoading(true)
    setError(null)

    const forecastRequest: ForecastRequest = {
      instrument: selectedInstrument,
      horizon: selectedHorizon,
      modelType: selectedModel,
    }

    try {
      const historical = await fetchHistoricalData(selectedInstrument.symbol, "1mo")
      setHistoricalData(historical)

      const forecast = await generateForecast(selectedInstrument.symbol, selectedHorizon, historical, selectedModel)
      setForecastData(forecast)
    } catch (err) {
      console.error("[v0] Error generating forecast:", err)
      setError(err instanceof Error ? err.message : "Failed to generate forecast")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Control Panel - Left Side */}
          <div className="lg:col-span-1">
            <ControlPanel
              selectedInstrument={selectedInstrument}
              selectedHorizon={selectedHorizon}
              selectedModel={selectedModel}
              loading={loading}
              onSelectInstrument={setSelectedInstrument}
              onSelectHorizon={setSelectedHorizon}
              onSelectModel={setSelectedModel}
              onGenerateForecast={handleGenerateForecast}
            />
          </div>

          {/* Chart Display - Right Side */}
          <div className="lg:col-span-3">
            <CandlestickChart
              historicalData={historicalData}
              forecastData={forecastData}
              loading={loading}
              error={error}
              instrument={selectedInstrument}
              horizon={selectedHorizon}
            />
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-card rounded-xl border border-border p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">About This Application</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-muted-foreground">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h4 className="font-semibold text-foreground">Instruments</h4>
              </div>
              <p>Support for stocks, cryptocurrencies, and forex pairs with real-time data integration.</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                  <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                  </svg>
                </div>
                <h4 className="font-semibold text-foreground">AI Models</h4>
              </div>
              <p>Ensemble forecasting using ARIMA, LSTM, GRU, and Transformer architectures.</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <svg className="w-4 h-4 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                    />
                  </svg>
                </div>
                <h4 className="font-semibold text-foreground">Visualization</h4>
              </div>
              <p>Interactive candlestick charts with historical and predicted OHLC data overlay.</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-card border-t border-border mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-muted-foreground">
            CS4063 - Natural Language Processing | Financial Forecasting Application
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
