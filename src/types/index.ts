export type InstrumentType = "stock" | "crypto" | "forex"

export type ForecastHorizon = "1hr" | "3hr" | "24hr" | "72hr"

export type ModelType = "ensemble" | "moving_average" | "arima"

export interface Instrument {
  id: string
  name: string
  symbol: string
  type: InstrumentType
}

export interface ForecastRequest {
  instrument: Instrument
  horizon: ForecastHorizon
  modelType?: ModelType
}

export interface ForecastData {
  timestamp: string
  open: number
  high: number
  low: number
  close: number
  predicted?: boolean
}
