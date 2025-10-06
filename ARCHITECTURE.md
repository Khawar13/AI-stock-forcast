# Financial Forecasting Application - Architecture

## System Overview

This is a full-stack financial forecasting application that predicts stock, cryptocurrency, and forex prices using machine learning models. The system combines real-time data collection, multiple ML models, and an interactive web interface.

## Architecture Diagram

\`\`\`
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  React Frontend (Next.js App Router)                     │   │
│  │  - Instrument Selector                                   │   │
│  │  - Forecast Horizon Selector                             │   │
│  │  - Model Type Selector                                   │   │
│  │  - Plotly Candlestick Chart with Confidence Intervals    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓ HTTP/REST
┌─────────────────────────────────────────────────────────────────┐
│                         API LAYER                                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Next.js API Routes                                      │   │
│  │  - GET  /api/get_data    (Historical Price Data)        │   │
│  │  - POST /api/predict     (ML Forecast Generation)       │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                        │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │  Data Collection │  │   ML Models      │  │  DB Queries  │  │
│  │  - Yahoo Finance │  │  - Moving Avg    │  │  - Supabase  │  │
│  │  - Data Cleaning │  │  - ARIMA         │  │  - CRUD Ops  │  │
│  │  - Preprocessing │  │  - Ensemble      │  │  - Caching   │  │
│  └──────────────────┘  └──────────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                       DATA LAYER                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Supabase PostgreSQL Database                            │   │
│  │  - instruments          (Financial instruments)          │   │
│  │  - historical_prices    (OHLCV data)                     │   │
│  │  - forecasts            (Model predictions)              │   │
│  │  - model_performance    (Evaluation metrics)             │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Yahoo Finance API (Real-time market data)               │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
\`\`\`

## Component Details

### 1. Frontend Layer
- **Technology**: React 18 + TypeScript + Next.js 15
- **UI Framework**: Tailwind CSS + shadcn/ui
- **Visualization**: Plotly.js for candlestick charts
- **State Management**: React hooks (useState, useEffect)

**Key Components**:
- `App.tsx` - Main application container
- `InstrumentSelector.tsx` - Dropdown for selecting stocks/crypto/forex
- `HorizonSelector.tsx` - Buttons for forecast time horizons
- `ModelSelector.tsx` - Dropdown for ML model selection
- `CandlestickChart.tsx` - Interactive price chart with forecasts

### 2. API Layer
- **Technology**: Next.js API Routes (serverless functions)
- **Authentication**: None (public API for demo)
- **Rate Limiting**: Not implemented (recommended for production)

**Endpoints**:
- `GET /api/get_data?symbol=AAPL&range=1mo&cache=true`
  - Fetches historical OHLCV data
  - Supports caching from database
  - Falls back to Yahoo Finance API
  
- `POST /api/predict`
  - Body: `{ symbol, horizon, historicalData, modelType }`
  - Generates ML forecasts
  - Stores predictions in database
  - Returns OHLC forecast with confidence intervals

### 3. Business Logic Layer

**Data Collection** (`lib/api-client.ts`):
- Fetches data from Yahoo Finance API
- Cleans null values and formats timestamps
- Converts to standardized OHLCV format

**ML Models** (`lib/ml-models.ts`):
- **Moving Average (MA-20)**: Simple trend-following model
- **ARIMA(5,1,0)**: Statistical time series model
- **Ensemble**: Weighted combination of MA + ARIMA

**Database Queries** (`lib/db/queries.ts`):
- CRUD operations for all tables
- Caching layer for historical data
- Forecast storage and retrieval
- Performance metrics tracking

### 4. Data Layer

**Supabase PostgreSQL Database**:

**Tables**:
1. `instruments` - Financial instrument metadata
   - Columns: id, symbol, name, type, exchange
   - Indexes: symbol, type
   
2. `historical_prices` - OHLCV price data
   - Columns: id, instrument_id, timestamp, open, high, low, close, volume
   - Indexes: instrument_id, timestamp, (instrument_id, timestamp)
   
3. `forecasts` - Model predictions
   - Columns: id, instrument_id, model_type, horizon, forecast_timestamp, predicted_price, confidence_lower, confidence_upper, metadata
   - Indexes: instrument_id, model_type, forecast_timestamp
   
4. `model_performance` - Evaluation metrics
   - Columns: id, model_type, instrument_id, horizon, rmse, mae, mape, evaluation_date, metadata
   - Indexes: model_type, instrument_id, evaluation_date

**Security**: Row Level Security (RLS) enabled with public read access

### 5. ML Training Pipeline

**Python Scripts** (`scripts/`):
- `train_traditional_models.py` - Trains MA, ARIMA, VAR models
- `train_neural_models.py` - Trains LSTM, GRU models
- `ensemble_forecast.py` - Creates weighted ensemble

**Model Evaluation**:
- RMSE (Root Mean Square Error)
- MAE (Mean Absolute Error)
- MAPE (Mean Absolute Percentage Error)

## Data Flow

### Historical Data Retrieval
1. User selects instrument (e.g., AAPL)
2. Frontend calls `/api/get_data?symbol=AAPL`
3. API checks database cache
4. If cache miss, fetches from Yahoo Finance
5. Stores data in database
6. Returns formatted OHLCV data
7. Frontend displays candlestick chart

### Forecast Generation
1. User selects horizon (e.g., 24hr) and model (e.g., Ensemble)
2. Frontend calls `/api/predict` with historical data
3. API initializes selected ML model
4. Model generates predictions with confidence intervals
5. API stores forecasts in database
6. Returns forecast OHLC data
7. Frontend overlays forecast on chart with shaded confidence bands

## Technology Stack

**Frontend**:
- React 18.3
- TypeScript 5.7
- Next.js 15.5
- Tailwind CSS 3.4
- Plotly.js 2.35
- shadcn/ui components

**Backend**:
- Next.js API Routes
- Supabase PostgreSQL
- @supabase/ssr 0.7

**ML/Data Science**:
- Python 3.9+
- NumPy, Pandas
- Statsmodels (ARIMA, VAR)
- TensorFlow/Keras (LSTM, GRU)
- Scikit-learn (metrics)

**DevOps**:
- Git version control
- Jest testing framework
- Vercel deployment (recommended)

## Deployment Architecture

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│  Vercel Edge Network (CDN)                                   │
│  - Static assets (JS, CSS, images)                          │
│  - Edge caching                                              │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  Vercel Serverless Functions                                 │
│  - API Routes (/api/*)                                       │
│  - Auto-scaling                                              │
│  - Cold start optimization                                   │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  Supabase Cloud                                              │
│  - PostgreSQL database                                       │
│  - Connection pooling                                        │
│  - Automatic backups                                         │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Performance Considerations

1. **Caching Strategy**:
   - Database caching for historical prices
   - Reduces API calls to Yahoo Finance
   - Configurable cache invalidation

2. **Database Optimization**:
   - Indexes on frequently queried columns
   - Composite indexes for multi-column queries
   - UNIQUE constraints to prevent duplicates

3. **API Optimization**:
   - Serverless functions for auto-scaling
   - Minimal cold start time
   - Efficient data serialization

4. **Frontend Optimization**:
   - Code splitting with Next.js
   - Lazy loading of Plotly charts
   - Optimized re-renders with React.memo

## Security Considerations

1. **Database Security**:
   - Row Level Security (RLS) enabled
   - Public read-only access (suitable for demo)
   - No user authentication required

2. **API Security**:
   - Input validation on all endpoints
   - Error handling without exposing internals
   - Rate limiting recommended for production

3. **Data Privacy**:
   - No personal user data collected
   - Public market data only
   - GDPR compliant

## Future Enhancements

1. **Authentication**: Add user accounts for personalized watchlists
2. **Real-time Updates**: WebSocket integration for live prices
3. **Advanced Models**: Transformer models, attention mechanisms
4. **Backtesting**: Historical forecast accuracy analysis
5. **Alerts**: Price alerts and forecast notifications
6. **Mobile App**: React Native mobile application
7. **API Rate Limiting**: Implement rate limiting for production
8. **Caching Layer**: Redis for high-performance caching
