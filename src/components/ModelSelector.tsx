"use client"

import type React from "react"
import type { ModelType } from "../types"

interface ModelSelectorProps {
  selectedModel: ModelType
  onSelectModel: (model: ModelType) => void
}

const models: Array<{ value: ModelType; label: string; description: string }> = [
  {
    value: "ensemble",
    label: "Ensemble",
    description: "Combined MA + ARIMA (Best accuracy)",
  },
  {
    value: "moving_average",
    label: "Moving Average",
    description: "Fast, simple trend following",
  },
  {
    value: "arima",
    label: "ARIMA",
    description: "Statistical time series model",
  },
]

const ModelSelector: React.FC<ModelSelectorProps> = ({ selectedModel, onSelectModel }) => {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-foreground">ML Model</label>
      <div className="space-y-2">
        {models.map((model) => (
          <button
            key={model.value}
            onClick={() => onSelectModel(model.value)}
            className={`w-full text-left p-3 rounded-lg border transition-all ${
              selectedModel === model.value
                ? "bg-primary/10 border-primary text-foreground"
                : "bg-card border-border text-muted-foreground hover:border-primary/50 hover:bg-primary/5"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{model.label}</div>
                <div className="text-xs mt-0.5 opacity-80 line-clamp-1">{model.description}</div>
              </div>
              {selectedModel === model.value && (
                <svg className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">💡 Ensemble combines multiple models for improved accuracy</p>
    </div>
  )
}

export default ModelSelector
