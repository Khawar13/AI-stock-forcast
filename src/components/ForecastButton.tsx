"use client"

import type React from "react"

interface ForecastButtonProps {
  onClick: () => void
  disabled: boolean
  loading: boolean
}

const ForecastButton: React.FC<ForecastButtonProps> = ({ onClick, disabled, loading }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`w-full py-4 rounded-lg font-semibold text-base transition-all ${
        disabled || loading
          ? "bg-secondary text-muted-foreground cursor-not-allowed border border-border"
          : "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.02] active:scale-95"
      }`}
    >
      {loading ? (
        <div className="flex items-center justify-center gap-3">
          <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <span>Generating Forecast...</span>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span>Generate Forecast</span>
        </div>
      )}
    </button>
  )
}

export default ForecastButton
