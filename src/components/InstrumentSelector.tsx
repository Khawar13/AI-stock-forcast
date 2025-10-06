"use client"

import React from "react"
import type { Instrument, InstrumentType } from "../types"
import { INSTRUMENTS } from "../data/instruments"

interface InstrumentSelectorProps {
  selectedInstrument: Instrument | null
  onSelectInstrument: (instrument: Instrument) => void
}

const InstrumentSelector: React.FC<InstrumentSelectorProps> = ({ selectedInstrument, onSelectInstrument }) => {
  const [filterType, setFilterType] = React.useState<InstrumentType | "all">("all")

  const filteredInstruments =
    filterType === "all" ? INSTRUMENTS : INSTRUMENTS.filter((inst) => inst.type === filterType)

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Instrument Type</label>
        <div className="flex gap-2 flex-wrap">
          {(["all", "stock", "crypto", "forex"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                filterType === type
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground border border-border"
              }`}
            >
              {type === "all" ? "All" : type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="instrument" className="block text-sm font-medium text-foreground mb-2">
          Select Financial Instrument
        </label>
        <select
          id="instrument"
          value={selectedInstrument?.id || ""}
          onChange={(e) => {
            const instrument = INSTRUMENTS.find((inst) => inst.id === e.target.value)
            if (instrument) onSelectInstrument(instrument)
          }}
          className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all truncate"
        >
          <option value="">-- Choose an instrument --</option>
          {filteredInstruments.map((instrument) => (
            <option key={instrument.id} value={instrument.id}>
              {instrument.symbol} - {instrument.name}
            </option>
          ))}
        </select>
      </div>

      {selectedInstrument && (
        <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded uppercase shrink-0">
              {selectedInstrument.type}
            </span>
            <span className="font-semibold text-foreground shrink-0">{selectedInstrument.symbol}</span>
            <span className="text-muted-foreground shrink-0">-</span>
            <span className="text-muted-foreground truncate">{selectedInstrument.name}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default InstrumentSelector
