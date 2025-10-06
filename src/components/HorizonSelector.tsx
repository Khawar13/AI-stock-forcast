"use client"

import type React from "react"
import type { ForecastHorizon } from "../types"
import { FORECAST_HORIZONS } from "../data/instruments"

interface HorizonSelectorProps {
  selectedHorizon: ForecastHorizon | null
  onSelectHorizon: (horizon: ForecastHorizon) => void
}

const HorizonSelector: React.FC<HorizonSelectorProps> = ({ selectedHorizon, onSelectHorizon }) => {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-foreground">Forecast Horizon</label>
      <div className="grid grid-cols-2 gap-3">
        {FORECAST_HORIZONS.map((horizon) => (
          <button
            key={horizon.value}
            onClick={() => onSelectHorizon(horizon.value)}
            className={`px-4 py-3 rounded-lg font-medium transition-all ${
              selectedHorizon === horizon.value
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-105 border-2 border-primary"
                : "bg-secondary text-foreground border border-border hover:border-primary hover:bg-secondary/80"
            }`}
          >
            <div className="text-center">
              <div className="text-base font-bold">{horizon.label}</div>
              <div className="text-xs opacity-75">Prediction</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default HorizonSelector
