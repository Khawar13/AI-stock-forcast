"use client"

import type React from "react"
import type { Instrument, ForecastHorizon, ModelType } from "../types"
import InstrumentSelector from "./InstrumentSelector"
import HorizonSelector from "./HorizonSelector"
import ModelSelector from "./ModelSelector"
import ForecastButton from "./ForecastButton"

interface ControlPanelProps {
  selectedInstrument: Instrument | null
  selectedHorizon: ForecastHorizon | null
  selectedModel: ModelType
  loading: boolean
  onSelectInstrument: (instrument: Instrument) => void
  onSelectHorizon: (horizon: ForecastHorizon) => void
  onSelectModel: (model: ModelType) => void
  onGenerateForecast: () => void
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  selectedInstrument,
  selectedHorizon,
  selectedModel,
  loading,
  onSelectInstrument,
  onSelectHorizon,
  onSelectModel,
  onGenerateForecast,
}) => {
  const canGenerate = selectedInstrument !== null && selectedHorizon !== null

  return (
    <div className="bg-card rounded-xl border border-border p-6 space-y-6 h-fit sticky top-24">
      <div className="border-b border-border pb-4">
        <h2 className="text-lg font-bold text-foreground">Forecast Configuration</h2>
        <p className="text-xs text-muted-foreground mt-1">Configure your prediction parameters</p>
      </div>

      <InstrumentSelector selectedInstrument={selectedInstrument} onSelectInstrument={onSelectInstrument} />

      <div className="border-t border-border pt-6">
        <HorizonSelector selectedHorizon={selectedHorizon} onSelectHorizon={onSelectHorizon} />
      </div>

      <div className="border-t border-border pt-6">
        <ModelSelector selectedModel={selectedModel} onSelectModel={onSelectModel} />
      </div>

      <div className="border-t border-border pt-6">
        <ForecastButton onClick={onGenerateForecast} disabled={!canGenerate} loading={loading} />
      </div>

      {!canGenerate && (
        <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
          <p className="text-xs text-primary">⚠️ Select instrument and horizon to continue</p>
        </div>
      )}
    </div>
  )
}

export default ControlPanel
