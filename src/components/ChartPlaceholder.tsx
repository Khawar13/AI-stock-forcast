import type React from "react"

interface ChartPlaceholderProps {
  hasData: boolean
}

const ChartPlaceholder: React.FC<ChartPlaceholderProps> = ({ hasData }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Candlestick Chart</h2>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full font-medium">Historical</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full font-medium">Predicted</span>
        </div>
      </div>

      <div
        className="relative bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden"
        style={{ height: "500px" }}
      >
        {!hasData ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
            <svg className="w-24 h-24 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <p className="text-lg font-medium">No forecast data yet</p>
            <p className="text-sm mt-2">Select an instrument and horizon, then generate a forecast</p>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="inline-block animate-pulse">
                <svg className="w-16 h-16 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                  />
                </svg>
              </div>
              <p className="text-lg font-semibold text-gray-700 mt-4">Chart will render here</p>
              <p className="text-sm text-gray-500 mt-2">Candlestick visualization with OHLC data</p>
              <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200 inline-block">
                <p className="text-xs text-gray-600 mb-2">Future Integration:</p>
                <code className="text-xs text-blue-600 font-mono">Plotly / Chart.js / Recharts</code>
              </div>
            </div>
          </div>
        )}

        {/* Mock candlestick pattern for visual reference */}
        {hasData && (
          <div className="absolute bottom-0 left-0 right-0 h-48 opacity-10">
            <svg width="100%" height="100%" viewBox="0 0 800 200" preserveAspectRatio="none">
              {/* Mock candlesticks */}
              <line x1="50" y1="150" x2="50" y2="50" stroke="green" strokeWidth="2" />
              <rect x="45" y="100" width="10" height="40" fill="green" />

              <line x1="100" y1="140" x2="100" y2="60" stroke="red" strokeWidth="2" />
              <rect x="95" y="80" width="10" height="50" fill="red" />

              <line x1="150" y1="130" x2="150" y2="70" stroke="green" strokeWidth="2" />
              <rect x="145" y="90" width="10" height="35" fill="green" />

              <line x1="200" y1="120" x2="200" y2="80" stroke="green" strokeWidth="2" />
              <rect x="195" y="95" width="10" height="20" fill="green" />

              <line x1="250" y1="110" x2="250" y2="90" stroke="red" strokeWidth="2" />
              <rect x="245" y="95" width="10" height="10" fill="red" />
            </svg>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500 uppercase">Open</p>
          <p className="text-lg font-bold text-gray-400">--</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500 uppercase">High</p>
          <p className="text-lg font-bold text-gray-400">--</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500 uppercase">Low</p>
          <p className="text-lg font-bold text-gray-400">--</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500 uppercase">Close</p>
          <p className="text-lg font-bold text-gray-400">--</p>
        </div>
      </div>
    </div>
  )
}

export default ChartPlaceholder
