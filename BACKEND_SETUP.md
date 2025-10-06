# Backend Setup Guide

This document explains the backend architecture and how to set it up.

## Architecture Overview

The application uses **Next.js API Routes** as the backend, which provides:
- RESTful API endpoints
- Server-side data processing
- Integration with external APIs (Yahoo Finance)
- Future ML model integration

## API Endpoints

### 1. GET /api/get_data
Fetches historical price data for a financial instrument.

**Parameters:**
- `symbol` (required): Stock/crypto/forex symbol (e.g., "AAPL", "BTC-USD")
- `range` (optional): Time range - "1d", "5d", "1mo", "3mo", "6mo", "1y", "5y" (default: "1mo")

**Example Request:**
\`\`\`bash
curl "http://localhost:3000/api/get_data?symbol=AAPL&range=1mo"
\`\`\`

**Response:**
\`\`\`json
{
  "symbol": "AAPL",
  "dates": ["2024-12-10", "2024-12-11", ...],
  "open": [150.23, 151.45, ...],
  "high": [152.10, 153.20, ...],
  "low": [149.80, 150.90, ...],
  "close": [151.50, 152.30, ...],
  "volume": [50000000, 48000000, ...],
  "metadata": {
    "currency": "USD",
    "exchangeName": "NASDAQ",
    "instrumentType": "EQUITY",
    "regularMarketPrice": 152.30
  }
}
\`\`\`

### 2. POST /api/predict
Generates price forecasts for a financial instrument.

**Request Body:**
\`\`\`json
{
  "symbol": "AAPL",
  "horizon": "24hr",
  "historicalData": {
    "close": [150.23, 151.45, ...]
  }
}
\`\`\`

**Response:**
\`\`\`json
{
  "symbol": "AAPL",
  "horizon": "24hr",
  "forecast": {
    "dates": ["2025-01-11T00:00:00Z", ...],
    "open": [152.50, 153.20, ...],
    "high": [153.80, 154.50, ...],
    "low": [151.90, 152.60, ...],
    "close": [153.10, 153.90, ...]
  },
  "metadata": {
    "model": "Ensemble (ARIMA + LSTM)",
    "confidence": 0.75,
    "generatedAt": "2025-01-10T12:00:00Z"
  }
}
\`\`\`

## Data Collection

### Yahoo Finance API
The application uses Yahoo Finance's public API to fetch historical data:
- **Free** - No API key required
- **Rate Limits** - Reasonable for development
- **Data Available** - Stocks, crypto, forex, indices

### Data Cleaning Process
1. Fetch raw data from Yahoo Finance
2. Handle null/missing values (replace with 0 or interpolate)
3. Convert timestamps to ISO date strings
4. Validate OHLC relationships (high >= open/close, low <= open/close)
5. Format for frontend consumption

## Current Storage: JSON Files

For development, data is stored in JSON files in the `/data` directory:
- `sample_data.json` - Instrument metadata
- Future: `historical_data.json` - Cached historical prices
- Future: `forecasts.json` - Generated forecasts

## Database Migration (Future)

When ready to migrate to a database:

1. **Choose Database:**
   - PostgreSQL (recommended for SQL)
   - MongoDB (recommended for NoSQL)
   - Redis (for caching)

2. **Install Dependencies:**
   \`\`\`bash
   # For PostgreSQL
   npm install pg @types/pg
   
   # For MongoDB
   npm install mongodb
   
   # For Redis
   npm install redis
   \`\`\`

3. **Update API Routes:**
   - Replace JSON file reads with database queries
   - Implement connection pooling
   - Add error handling

4. **Run Migrations:**
   - Create tables/collections using `DATABASE_SCHEMA.md`
   - Import existing JSON data
   - Set up indexes

## Environment Variables

Create a `.env.local` file:
\`\`\`env
# Database (when ready)
DATABASE_URL=postgresql://user:password@localhost:5432/forecast_db
# or
MONGODB_URI=mongodb://localhost:27017/forecast_db

# API Keys (if needed)
# ALPHA_VANTAGE_KEY=your_key_here
\`\`\`

## Testing API Endpoints

### Using curl:
\`\`\`bash
# Test get_data
curl "http://localhost:3000/api/get_data?symbol=AAPL&range=1mo"

# Test predict
curl -X POST http://localhost:3000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"symbol":"AAPL","horizon":"24hr"}'
\`\`\`

### Using the Frontend:
1. Select an instrument
2. Choose a forecast horizon
3. Click "Generate Forecast"
4. Check browser console for API logs

## Error Handling

The API includes comprehensive error handling:
- 400: Bad Request (missing parameters)
- 404: Not Found (invalid symbol)
- 500: Internal Server Error (API failures)
- Network errors are caught and logged

## Performance Considerations

- **Caching**: Implement Redis for frequently accessed data
- **Rate Limiting**: Add rate limiting for production
- **Data Validation**: Validate all inputs before processing
- **Async Processing**: Use background jobs for ML model training

## Next Steps

1. ✅ API routes created
2. ✅ Data collection from Yahoo Finance
3. ✅ Data cleaning implemented
4. ⏳ Database integration (when ready)
5. ⏳ ML model integration (Phase 3)
6. ⏳ Caching layer (Redis)
7. ⏳ Authentication (if needed)
