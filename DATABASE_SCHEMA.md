# Database Schema Documentation

This document defines the database schema for the Financial Forecasting Application. The schema can be implemented in MongoDB, PostgreSQL, MySQL, or Redis depending on your preference.

## Collections/Tables

### 1. instruments
Stores information about financial instruments (stocks, crypto, forex).

**MongoDB Schema:**
\`\`\`json
{
  "_id": ObjectId,
  "symbol": String,           // e.g., "AAPL", "BTC-USD"
  "name": String,             // e.g., "Apple Inc."
  "type": String,             // "stock", "crypto", "forex"
  "exchange": String,         // e.g., "NASDAQ", "Binance"
  "currency": String,         // e.g., "USD"
  "active": Boolean,
  "createdAt": Date,
  "updatedAt": Date
}
\`\`\`

**SQL Schema:**
\`\`\`sql
CREATE TABLE instruments (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL,
    exchange VARCHAR(100),
    currency VARCHAR(10),
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2. historical_prices
Stores historical OHLCV (Open, High, Low, Close, Volume) data.

**MongoDB Schema:**
\`\`\`json
{
  "_id": ObjectId,
  "symbol": String,
  "date": Date,
  "open": Number,
  "high": Number,
  "low": Number,
  "close": Number,
  "volume": Number,
  "adjustedClose": Number,
  "createdAt": Date
}
\`\`\`

**SQL Schema:**
\`\`\`sql
CREATE TABLE historical_prices (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    date DATE NOT NULL,
    open DECIMAL(18, 6) NOT NULL,
    high DECIMAL(18, 6) NOT NULL,
    low DECIMAL(18, 6) NOT NULL,
    close DECIMAL(18, 6) NOT NULL,
    volume BIGINT,
    adjusted_close DECIMAL(18, 6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(symbol, date),
    FOREIGN KEY (symbol) REFERENCES instruments(symbol)
);

CREATE INDEX idx_historical_prices_symbol_date ON historical_prices(symbol, date);
\`\`\`

### 3. forecasts
Stores generated forecast predictions.

**MongoDB Schema:**
\`\`\`json
{
  "_id": ObjectId,
  "symbol": String,
  "horizon": String,          // "1hr", "3hr", "24hr", "72hr"
  "model": String,            // "ARIMA", "LSTM", "Ensemble"
  "forecastDate": Date,       // When forecast was generated
  "predictions": [
    {
      "date": Date,
      "open": Number,
      "high": Number,
      "low": Number,
      "close": Number,
      "confidence": Number    // 0-1 confidence score
    }
  ],
  "metrics": {
    "rmse": Number,
    "mae": Number,
    "mape": Number
  },
  "createdAt": Date
}
\`\`\`

**SQL Schema:**
\`\`\`sql
CREATE TABLE forecasts (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    horizon VARCHAR(10) NOT NULL,
    model VARCHAR(50) NOT NULL,
    forecast_date TIMESTAMP NOT NULL,
    rmse DECIMAL(18, 6),
    mae DECIMAL(18, 6),
    mape DECIMAL(18, 6),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (symbol) REFERENCES instruments(symbol)
);

CREATE TABLE forecast_predictions (
    id SERIAL PRIMARY KEY,
    forecast_id INTEGER NOT NULL,
    prediction_date TIMESTAMP NOT NULL,
    open DECIMAL(18, 6) NOT NULL,
    high DECIMAL(18, 6) NOT NULL,
    low DECIMAL(18, 6) NOT NULL,
    close DECIMAL(18, 6) NOT NULL,
    confidence DECIMAL(5, 4),
    FOREIGN KEY (forecast_id) REFERENCES forecasts(id) ON DELETE CASCADE
);

CREATE INDEX idx_forecasts_symbol ON forecasts(symbol);
CREATE INDEX idx_forecast_predictions_forecast_id ON forecast_predictions(forecast_id);
\`\`\`

### 4. model_performance
Tracks performance metrics of different forecasting models.

**MongoDB Schema:**
\`\`\`json
{
  "_id": ObjectId,
  "model": String,
  "symbol": String,
  "horizon": String,
  "evaluationDate": Date,
  "metrics": {
    "rmse": Number,
    "mae": Number,
    "mape": Number,
    "accuracy": Number
  },
  "trainingData": {
    "startDate": Date,
    "endDate": Date,
    "samples": Number
  },
  "createdAt": Date
}
\`\`\`

**SQL Schema:**
\`\`\`sql
CREATE TABLE model_performance (
    id SERIAL PRIMARY KEY,
    model VARCHAR(50) NOT NULL,
    symbol VARCHAR(20) NOT NULL,
    horizon VARCHAR(10) NOT NULL,
    evaluation_date DATE NOT NULL,
    rmse DECIMAL(18, 6),
    mae DECIMAL(18, 6),
    mape DECIMAL(18, 6),
    accuracy DECIMAL(5, 4),
    training_start_date DATE,
    training_end_date DATE,
    training_samples INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (symbol) REFERENCES instruments(symbol)
);

CREATE INDEX idx_model_performance_model_symbol ON model_performance(model, symbol);
\`\`\`

## Indexes

For optimal query performance, create the following indexes:

**MongoDB:**
\`\`\`javascript
db.instruments.createIndex({ "symbol": 1 }, { unique: true })
db.historical_prices.createIndex({ "symbol": 1, "date": -1 })
db.forecasts.createIndex({ "symbol": 1, "forecastDate": -1 })
db.model_performance.createIndex({ "model": 1, "symbol": 1 })
\`\`\`

**PostgreSQL/MySQL:**
Already included in the SQL schemas above.

## Data Retention Policy

- **historical_prices**: Keep all data (no expiration)
- **forecasts**: Keep for 90 days, then archive or delete
- **model_performance**: Keep for 1 year

## Migration Notes

To migrate from JSON file storage to database:

1. Read existing JSON files
2. Parse and validate data
3. Insert into appropriate tables/collections
4. Verify data integrity
5. Update application to use database queries instead of file reads

## Example Queries

**Get latest price for a symbol:**
\`\`\`sql
SELECT * FROM historical_prices 
WHERE symbol = 'AAPL' 
ORDER BY date DESC 
LIMIT 1;
\`\`\`

**Get all forecasts for a symbol:**
\`\`\`sql
SELECT f.*, fp.* 
FROM forecasts f
JOIN forecast_predictions fp ON f.id = fp.forecast_id
WHERE f.symbol = 'BTC-USD'
ORDER BY f.forecast_date DESC;
\`\`\`

**Compare model performance:**
\`\`\`sql
SELECT model, AVG(rmse) as avg_rmse, AVG(mae) as avg_mae
FROM model_performance
WHERE symbol = 'AAPL'
GROUP BY model
ORDER BY avg_rmse ASC;
