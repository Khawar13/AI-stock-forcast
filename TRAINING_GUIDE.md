# Model Training Guide

## Prerequisites

### Install Python Dependencies
\`\`\`bash
pip install -r requirements.txt
\`\`\`

### Verify Installation
\`\`\`bash
python -c "import torch; import statsmodels; import sklearn; print('All dependencies installed!')"
\`\`\`

## Training Steps

### 1. Collect Data
Data is automatically collected via the API. To manually collect data:

\`\`\`bash
# Start the development server
npm run dev

# In another terminal, fetch data for your instrument
curl -X GET "http://localhost:3000/api/get_data?symbol=BTC-USD&period=1y&interval=1h"
\`\`\`

### 2. Train Traditional Models

\`\`\`bash
python scripts/train_traditional_models.py
\`\`\`

**Expected Output**:
\`\`\`
Training Traditional Models...
Train size: 5840, Test size: 1460

1. Moving Average...
   Epoch 10/50, Loss: 0.002341
   ...
   RMSE: 245.32, MAE: 198.45, MAPE: 2.34%

2. ARIMA(5,1,0)...
   RMSE: 198.76, MAE: 156.23, MAPE: 1.89%

3. VAR...
   RMSE: 212.45, MAE: 178.90, MAPE: 2.12%

✅ Best Model: ARIMA
Results saved to data/traditional_model_results.json
\`\`\`

### 3. Train Neural Models

\`\`\`bash
python scripts/train_neural_models.py
\`\`\`

**Expected Output**:
\`\`\`
Training Neural Models...
Train size: 5840, Test size: 1460
Sequence length: 60, Test horizon: 1400

1. Training LSTM...
   Epoch 10/50, Loss: 0.001234
   Epoch 20/50, Loss: 0.000876
   ...
   RMSE: 187.23, MAE: 145.67, MAPE: 1.76%

2. Training GRU...
   Epoch 10/50, Loss: 0.001198
   Epoch 20/50, Loss: 0.000845
   ...
   RMSE: 192.45, MAE: 149.32, MAPE: 1.82%

✅ Best Model: LSTM
Models saved: lstm_model.pth, gru_model.pth
Results saved to data/neural_model_results.json
\`\`\`

### 4. Train Ensemble

\`\`\`bash
python scripts/ensemble_forecast.py
\`\`\`

**Expected Output**:
\`\`\`
Training Ensemble Model...
Train size: 5840, Test size: 1460

Optimal Weights:
  Moving Average: 0.287
  ARIMA: 0.456
  VAR: 0.257

Ensemble Performance:
  RMSE: 175.34
  MAE: 138.21
  MAPE: 1.65%

✅ Ensemble configuration saved to data/ensemble_config.json
\`\`\`

## Model Comparison

After training all models, compare their performance:

\`\`\`bash
# View traditional model results
cat data/traditional_model_results.json

# View neural model results
cat data/neural_model_results.json

# View ensemble configuration
cat data/ensemble_config.json
\`\`\`

## Testing Predictions

### Test via API

\`\`\`bash
# Test with Moving Average
curl -X POST http://localhost:3000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "BTC-USD",
    "horizon": "24hr",
    "modelType": "moving_average",
    "historicalData": [...]
  }'

# Test with ARIMA
curl -X POST http://localhost:3000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "BTC-USD",
    "horizon": "24hr",
    "modelType": "arima",
    "historicalData": [...]
  }'

# Test with Ensemble (default)
curl -X POST http://localhost:3000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "BTC-USD",
    "horizon": "24hr",
    "modelType": "ensemble",
    "historicalData": [...]
  }'
\`\`\`

### Test via Frontend

1. Start the development server: `npm run dev`
2. Open http://localhost:3000
3. Select an instrument (e.g., BTC-USD)
4. Choose a forecast horizon (e.g., 24hr)
5. Click "Generate Forecast"
6. View the candlestick chart with predictions

## Troubleshooting

### Issue: "Module not found"
\`\`\`bash
# Reinstall dependencies
pip install -r requirements.txt --upgrade
\`\`\`

### Issue: "CUDA out of memory" (Neural models)
\`\`\`python
# Edit scripts/train_neural_models.py
# Reduce batch_size from 32 to 16 or 8
train_loader = DataLoader(train_dataset, batch_size=16, shuffle=True)
\`\`\`

### Issue: "Convergence warning" (ARIMA)
\`\`\`python
# This is normal for some datasets
# The model will fall back to Moving Average
# Or try different ARIMA parameters:
arima_forecast(data, order=(3,1,1), horizon=horizon)
\`\`\`

### Issue: "Insufficient data"
\`\`\`bash
# Collect more historical data
# Minimum required: 20 data points
# Recommended: 100+ data points for neural models
\`\`\`

## Performance Optimization

### Speed up training
\`\`\`python
# Reduce epochs for neural models
train_model(lstm_model, train_loader, epochs=30)  # Instead of 50

# Use smaller sequence length
train_dataset = TimeSeriesDataset(train_data, seq_length=30)  # Instead of 60
\`\`\`

### Improve accuracy
\`\`\`python
# Increase model complexity
lstm_model = LSTMModel(input_size=1, hidden_size=100, num_layers=3)

# Add more features (OHLCV instead of just close)
# Collect more historical data
# Use ensemble models
\`\`\`

## Next Steps

1. ✅ Train all models
2. ✅ Compare performance metrics
3. ✅ Test predictions via API
4. ⏳ Integrate with database for persistence
5. ⏳ Set up automated retraining pipeline
6. ⏳ Deploy to production

## Additional Resources

- [ARIMA Documentation](https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMA.html)
- [PyTorch LSTM Tutorial](https://pytorch.org/docs/stable/generated/torch.nn.LSTM.html)
- [Time Series Forecasting Best Practices](https://otexts.com/fpp3/)
