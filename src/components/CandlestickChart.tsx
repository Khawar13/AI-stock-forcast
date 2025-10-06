"use client"

import type React from "react"
import dynamic from "next/dynamic"
import type { Instrument, ForecastHorizon } from "../types"
import type { HistoricalData, ForecastData } from "../../lib/api-client"

// Dynamically import Plotly to avoid SSR issues
const Plot = dynamic(() => import("react-plotly.js"), { ssr: false })

interface CandlestickChartProps {
  historicalData: HistoricalData | null
  forecastData: ForecastData | null
  loading: boolean
  error: string | null
  instrument: Instrument | null
  horizon: ForecastHorizon | null
}

const CandlestickChart: React.FC<CandlestickChartProps> = ({
  historicalData,
  forecastData,
  loading,
  error,
  instrument,
  horizon,
}) => {
  const currentPrice = historicalData?.close[historicalData.close.length - 1] || 0
  const priceChange = historicalData
    ? historicalData.close[historicalData.close.length - 1] - historicalData.close[historicalData.close.length - 2]
    : 0
  const priceChangePercent = historicalData
    ? (priceChange / historicalData.close[historicalData.close.length - 2]) * 100
    : 0

  const hasData = historicalData !== null && forecastData !== null

  const plotData: any[] = [
    {
      x: historicalData?.dates || [],
      open: historicalData?.open || [],
      high: historicalData?.high || [],
      low: historicalData?.low || [],
      close: historicalData?.close || [],
      type: "candlestick",
      name: "Historical",
      increasing: { line: { color: "hsl(142, 76%, 36%)" } },
      decreasing: { line: { color: "hsl(0, 84%, 60%)" } },
      xaxis: "x",
      yaxis: "y",
    },
  ]

  if (forecastData) {
    // Add forecast candlesticks
    plotData.push({
      x: forecastData.forecast.dates,
      open: forecastData.forecast.open,
      high: forecastData.forecast.high,
      low: forecastData.forecast.low,
      close: forecastData.forecast.close,
      type: "candlestick",
      name: "Forecast",
      increasing: { line: { color: "hsl(217, 91%, 60%)", dash: "dot" } },
      decreasing: { line: { color: "hsl(217, 91%, 60%)", dash: "dot" } },
      opacity: 0.7,
      xaxis: "x",
      yaxis: "y",
    })

    if (forecastData.forecast.confidence_upper && forecastData.forecast.confidence_lower) {
      plotData.push({
        x: forecastData.forecast.dates,
        y: forecastData.forecast.confidence_upper,
        type: "scatter",
        mode: "lines",
        name: "Upper Confidence",
        line: { color: "hsl(217, 91%, 60%)", width: 1, dash: "dash" },
        opacity: 0.3,
        showlegend: false,
      })

      plotData.push({
        x: forecastData.forecast.dates,
        y: forecastData.forecast.confidence_lower,
        type: "scatter",
        mode: "lines",
        name: "Lower Confidence",
        line: { color: "hsl(217, 91%, 60%)", width: 1, dash: "dash" },
        fill: "tonexty",
        fillcolor: "rgba(96, 165, 250, 0.1)",
        opacity: 0.3,
        showlegend: false,
      })
    }
  }

  return (
    <div className="bg-card rounded-xl border border-border p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-foreground">{instrument?.symbol || "Select Instrument"}</h2>
            {hasData && (
              <span
                className={`px-2 py-1 rounded-md text-xs font-medium ${
                  priceChange >= 0 ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                }`}
              >
                {priceChange >= 0 ? "↑" : "↓"} {Math.abs(priceChangePercent).toFixed(2)}%
              </span>
            )}
          </div>
          {instrument && <p className="text-sm text-muted-foreground mt-1 truncate max-w-xs">{instrument.name}</p>}
          {historicalData?.metadata && (
            <p className="text-xs text-muted-foreground mt-1">
              {historicalData.metadata.exchangeName} • {historicalData.metadata.currency}
            </p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className="px-3 py-1.5 bg-accent/10 text-accent text-xs rounded-lg font-medium border border-accent/20">
            Historical
          </span>
          <span className="px-3 py-1.5 bg-primary/10 text-primary text-xs rounded-lg font-medium border border-primary/20">
            Predicted
          </span>
        </div>
      </div>

      <div
        className="relative bg-secondary/30 rounded-lg border border-border overflow-hidden"
        style={{ height: "500px" }}
      >
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-base font-medium text-foreground">Generating forecast...</p>
            <p className="text-sm mt-2">Fetching data and running ML models</p>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-destructive">
            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-base font-medium">Error loading data</p>
            <p className="text-sm mt-2 text-muted-foreground max-w-md text-center">{error}</p>
          </div>
        ) : !hasData ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
            <svg className="w-20 h-20 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <p className="text-base font-medium text-foreground">No forecast data yet</p>
            <p className="text-sm mt-2">Select an instrument and horizon, then generate a forecast</p>
          </div>
        ) : (
          <Plot
            data={plotData}
            layout={{
              autosize: true,
              paper_bgcolor: "rgba(0,0,0,0)",
              plot_bgcolor: "rgba(0,0,0,0)",
              font: { color: "hsl(210, 40%, 98%)", family: "Inter, sans-serif" },
              xaxis: {
                gridcolor: "hsl(217, 33%, 22%)",
                showgrid: true,
                zeroline: false,
              },
              yaxis: {
                gridcolor: "hsl(217, 33%, 22%)",
                showgrid: true,
                zeroline: false,
              },
              margin: { l: 50, r: 50, t: 20, b: 50 },
              showlegend: true,
              legend: {
                x: 0,
                y: 1,
                bgcolor: "rgba(0,0,0,0.3)",
                bordercolor: "hsl(217, 33%, 22%)",
                borderwidth: 1,
              },
              hovermode: "x unified",
            }}
            config={{
              displayModeBar: true,
              displaylogo: false,
              modeBarButtonsToRemove: ["lasso2d", "select2d"],
            }}
            style={{ width: "100%", height: "100%" }}
            useResizeHandler={true}
          />
        )}
      </div>

      {hasData && historicalData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 bg-secondary/50 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Open</p>
            <p className="text-lg font-bold text-foreground">
              ${historicalData.open[historicalData.open.length - 1].toFixed(2)}
            </p>
          </div>
          <div className="p-3 bg-secondary/50 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">High</p>
            <p className="text-lg font-bold text-accent">
              ${historicalData.high[historicalData.high.length - 1].toFixed(2)}
            </p>
          </div>
          <div className="p-3 bg-secondary/50 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Low</p>
            <p className="text-lg font-bold text-destructive">
              ${historicalData.low[historicalData.low.length - 1].toFixed(2)}
            </p>
          </div>
          <div className="p-3 bg-secondary/50 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Close</p>
            <p className="text-lg font-bold text-foreground">${currentPrice.toFixed(2)}</p>
          </div>
        </div>
      )}

      {forecastData && (
        <div className="pt-2 border-t border-border space-y-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Model:</span>
              <span className="font-semibold text-primary">{forecastData.metadata.model}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Confidence:</span>
              <span className="font-semibold text-foreground">
                {(forecastData.metadata.confidence * 100).toFixed(0)}%
              </span>
            </div>
            {forecastData.metadata.dataPoints && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Data Points:</span>
                <span className="font-semibold text-foreground">{forecastData.metadata.dataPoints}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Generated:</span>
              <span className="font-semibold text-foreground">
                {new Date(forecastData.metadata.generatedAt).toLocaleTimeString()}
              </span>
            </div>
          </div>

          {forecastData.metadata.performance && (
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-2 bg-primary/5 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground mb-0.5">RMSE</p>
                <p className="text-sm font-bold text-foreground">{forecastData.metadata.performance.rmse.toFixed(2)}</p>
              </div>
              <div className="p-2 bg-primary/5 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground mb-0.5">MAE</p>
                <p className="text-sm font-bold text-foreground">{forecastData.metadata.performance.mae.toFixed(2)}</p>
              </div>
              <div className="p-2 bg-primary/5 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground mb-0.5">MAPE</p>
                <p className="text-sm font-bold text-foreground">
                  {forecastData.metadata.performance.mape.toFixed(2)}%
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default CandlestickChart
