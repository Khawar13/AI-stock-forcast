# Machine Learning Models Documentation

## Overview
This application implements multiple forecasting models for financial time series prediction, including both traditional statistical methods and neural network approaches.

## Implemented Models

### Traditional Models

#### 1. Moving Average (MA)
- **Type**: Statistical
- **Implementation**: `lib/ml-models.ts` - `MovingAverageModel`
- **Parameters**: 
  - `window`: 20 (default)
- **Description**: Calculates the average of the last N prices and projects forward with trend adjustment
- **Best for**: Short-term forecasts, stable markets
- **Training**: `scripts/train_traditional_models.py`

#### 2. ARIMA (AutoRegressive Integrated Moving Average)
- **Type**: Statistical
- **Implementation**: `lib/ml-models.ts` - `ARIMAModel`
- **Parameters**: 
  - `p`: 5 (AR order)
  - `d`: 1 (differencing order)
  - `q`: 0 (MA order)
- **Description**: Models time series using autoregression and differencing
- **Best for**: Medium-term forecasts, trending markets
- **Training**: `scripts/train_traditional_models.py`

#### 3. VAR (Vector Autoregression)
- **Type**: Statistical (Multivariate)
- **Implementation**: `scripts/train_traditional_models.py`
- **Description**: Uses multiple variables (OHLC) for prediction
- **Best for**: Complex market dynamics
- **Training**: Python script only (requires statsmodels)

### Neural Network Models

#### 4. LSTM (Long Short-Term Memory)
- **Type**: Deep Learning
- **Implementation**: `scripts/train_neural_models.py`
- **Architecture**:
  - Input size: 1 (close price)
  - Hidden size: 50
  - Layers: 2
  - Dropout: 0.2
- **Description**: Recurrent neural network with memory cells
- **Best for**: Long-term dependencies, complex patterns
- **Training**: Requires PyTorch, 50 epochs

#### 5. GRU (Gated Recurrent Unit)
- **Type**: Deep Learning
- **Implementation**: `scripts/train_neural_models.py`
- **Architecture**:
  - Input size: 1
  - Hidden size: 50
  - Layers: 2
  - Dropout: 0.2
- **Description**: Simplified LSTM variant with fewer parameters
- **Best for**: Faster training, similar performance to LSTM
- **Training**: Requires PyTorch, 50 epochs

### Ensemble Model

#### 6. Ensemble (MA + ARIMA)
- **Type**: Hybrid
- **Implementation**: `lib/ml-models.ts` - `EnsembleModel`
- **Description**: Combines multiple models using weighted averaging
- **Weights**: Optimized based on validation performance
- **Best for**: Robust predictions across different market conditions
- **Training**: `scripts/ensemble_forecast.py`

## Model Performance Metrics

### Evaluation Metrics

1. **RMSE (Root Mean Squared Error)**
   - Measures average prediction error
   - Lower is better
   - Penalizes large errors more heavily

2. **MAE (Mean Absolute Error)**
   - Average absolute difference between predicted and actual
   - Lower is better
   - More interpretable than RMSE

3. **MAPE (Mean Absolute Percentage Error)**
   - Percentage-based error metric
   - Lower is better
   - Good for comparing across different price scales

## Training Pipeline

### Step 1: Data Preparation
\`\`\`bash
# Data is automatically fetched from Yahoo Finance API
# See app/api/get_data/route.ts
\`\`\`

### Step 2: Train Traditional Models
\`\`\`bash
python scripts/train_traditional_models.py
\`\`\`
**Output**:
- `data/traditional_model_results.json` - Performance metrics
- Console output with RMSE, MAE, MAPE for each model

### Step 3: Train Neural Models
\`\`\`bash
python scripts/train_neural_models.py
\`\`\`
**Output**:
- `data/lstm_model.pth` - Trained LSTM weights
- `data/gru_model.pth` - Trained GRU weights
- `data/scaler_params.json` - Normalization parameters
- `data/neural_model_results.json` - Performance metrics

### Step 4: Train Ensemble
\`\`\`bash
python scripts/ensemble_forecast.py
\`\`\`
**Output**:
- `data/ensemble_config.json` - Optimal weights for ensemble

## API Integration

### Predict Endpoint
**URL**: `POST /api/predict`

**Request Body**:
\`\`\`json
{
  "symbol": "BTC-USD",
  "horizon": "24hr",
  "historicalData": [...],
  "modelType": "ensemble"
}
\`\`\`

**Model Types**:
- `"moving_average"` - MA model only
- `"arima"` - ARIMA model only
- `"ensemble"` - Combined MA + ARIMA (default)

**Response**:
\`\`\`json
{
  "symbol": "BTC-USD",
  "horizon": "24hr",
  "forecast": {
    "dates": [...],
    "open": [...],
    "high": [...],
    "low": [...],
    "close": [...],
    "confidence_lower": [...],
    "confidence_upper": [...]
  },
  "metadata": {
    "model": "Ensemble (MA + ARIMA)",
    "confidence": 0.85,
    "generatedAt": "2025-01-07T...",
    "performance": {
      "rmse": 125.45,
      "mae": 98.32,
      "mape": 2.15
    }
  }
}
\`\`\`

## Model Selection Guide

| Scenario | Recommended Model | Reason |
|----------|------------------|---------|
| Short-term (1-3hr) | Moving Average | Fast, captures immediate trends |
| Medium-term (24hr) | ARIMA or Ensemble | Better trend modeling |
| Long-term (72hr) | LSTM or Ensemble | Captures complex patterns |
| High volatility | Ensemble | Robust across conditions |
| Low volatility | Moving Average | Simple and effective |

## Future Improvements

### Planned Enhancements
1. **Transformer Models**: Attention-based architecture for long sequences
2. **Feature Engineering**: Add technical indicators (RSI, MACD, Bollinger Bands)
3. **Sentiment Analysis**: Incorporate news and social media sentiment
4. **Multi-asset Models**: Cross-asset correlation modeling
5. **Online Learning**: Continuous model updates with new data
6. **Hyperparameter Tuning**: Automated optimization using grid search
7. **Model Explainability**: SHAP values and feature importance

### Database Integration
- Store model predictions in database
- Track model performance over time
- A/B testing different models
- Automated retraining pipeline

## Dependencies

### Python Requirements
\`\`\`txt
numpy>=1.24.0
pandas>=2.0.0
torch>=2.0.0
statsmodels>=0.14.0
scikit-learn>=1.3.0
\`\`\`

### TypeScript/Node.js
- All models implemented in `lib/ml-models.ts`
- No external ML libraries required for inference
- Real-time predictions in API routes

## References

1. Box, G. E. P., & Jenkins, G. M. (1976). Time Series Analysis: Forecasting and Control
2. Hochreiter, S., & Schmidhuber, J. (1997). Long Short-Term Memory
3. Cho, K., et al. (2014). Learning Phrase Representations using RNN Encoder-Decoder
4. Hyndman, R. J., & Athanasopoulos, G. (2018). Forecasting: Principles and Practice
