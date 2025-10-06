"""
Traditional Time Series Forecasting Models
Implements ARIMA, Moving Average, and VAR models
"""

import numpy as np
import pandas as pd
import json
from datetime import datetime, timedelta
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.vector_ar.var_model import VAR
from sklearn.metrics import mean_squared_error, mean_absolute_error
import warnings
warnings.filterwarnings('ignore')

def calculate_mape(y_true, y_pred):
    """Calculate Mean Absolute Percentage Error"""
    y_true, y_pred = np.array(y_true), np.array(y_pred)
    return np.mean(np.abs((y_true - y_pred) / y_true)) * 100

def moving_average_forecast(data, window=20, horizon=24):
    """Simple Moving Average forecast"""
    prices = [d['close'] for d in data]
    ma = np.mean(prices[-window:])
    
    # Generate forecast with slight trend
    trend = (prices[-1] - prices[-window]) / window
    forecast = []
    for i in range(horizon):
        pred = ma + (trend * i)
        forecast.append(pred)
    
    return forecast

def arima_forecast(data, order=(5,1,0), horizon=24):
    """ARIMA model forecast"""
    prices = [d['close'] for d in data]
    
    try:
        model = ARIMA(prices, order=order)
        fitted_model = model.fit()
        forecast = fitted_model.forecast(steps=horizon)
        return forecast.tolist()
    except Exception as e:
        print(f"ARIMA error: {e}")
        # Fallback to moving average
        return moving_average_forecast(data, horizon=horizon)

def var_forecast(data, horizon=24):
    """Vector Autoregression forecast (multivariate)"""
    # Use OHLC data for VAR
    df = pd.DataFrame(data)
    df = df[['open', 'high', 'low', 'close']].astype(float)
    
    try:
        model = VAR(df)
        fitted_model = model.fit(maxlags=5)
        forecast = fitted_model.forecast(df.values[-fitted_model.k_ar:], steps=horizon)
        # Return close prices
        return forecast[:, 3].tolist()
    except Exception as e:
        print(f"VAR error: {e}")
        return moving_average_forecast(data, horizon=horizon)

def evaluate_model(actual, predicted, model_name):
    """Calculate evaluation metrics"""
    rmse = np.sqrt(mean_squared_error(actual, predicted))
    mae = mean_absolute_error(actual, predicted)
    mape = calculate_mape(actual, predicted)
    
    return {
        'model': model_name,
        'rmse': float(rmse),
        'mae': float(mae),
        'mape': float(mape)
    }

def train_and_evaluate():
    """Train all traditional models and evaluate"""
    # Load sample data
    with open('data/sample_data.json', 'r') as f:
        data = json.load(f)
    
    historical = data['historical']
    
    # Split data: 80% train, 20% test
    split_idx = int(len(historical) * 0.8)
    train_data = historical[:split_idx]
    test_data = historical[split_idx:]
    
    test_actual = [d['close'] for d in test_data]
    test_horizon = len(test_data)
    
    print("Training Traditional Models...")
    print(f"Train size: {len(train_data)}, Test size: {len(test_data)}")
    
    # Train and evaluate each model
    results = []
    
    # Moving Average
    print("\n1. Moving Average...")
    ma_pred = moving_average_forecast(train_data, window=20, horizon=test_horizon)
    ma_metrics = evaluate_model(test_actual, ma_pred, "Moving Average")
    results.append(ma_metrics)
    print(f"   RMSE: {ma_metrics['rmse']:.2f}, MAE: {ma_metrics['mae']:.2f}, MAPE: {ma_metrics['mape']:.2f}%")
    
    # ARIMA
    print("\n2. ARIMA(5,1,0)...")
    arima_pred = arima_forecast(train_data, order=(5,1,0), horizon=test_horizon)
    arima_metrics = evaluate_model(test_actual, arima_pred, "ARIMA")
    results.append(arima_metrics)
    print(f"   RMSE: {arima_metrics['rmse']:.2f}, MAE: {arima_metrics['mae']:.2f}, MAPE: {arima_metrics['mape']:.2f}%")
    
    # VAR
    print("\n3. VAR...")
    var_pred = var_forecast(train_data, horizon=test_horizon)
    var_metrics = evaluate_model(test_actual, var_pred, "VAR")
    results.append(var_metrics)
    print(f"   RMSE: {var_metrics['rmse']:.2f}, MAE: {var_metrics['mae']:.2f}, MAPE: {var_metrics['mape']:.2f}%")
    
    # Save results
    output = {
        'timestamp': datetime.now().isoformat(),
        'models': results,
        'best_model': min(results, key=lambda x: x['rmse'])['model']
    }
    
    with open('data/traditional_model_results.json', 'w') as f:
        json.dump(output, f, indent=2)
    
    print(f"\n✅ Best Model: {output['best_model']}")
    print(f"Results saved to data/traditional_model_results.json")

if __name__ == "__main__":
    train_and_evaluate()
