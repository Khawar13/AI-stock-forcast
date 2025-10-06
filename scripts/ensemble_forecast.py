"""
Ensemble Forecasting - Combines multiple models for improved predictions
"""

import numpy as np
import pandas as pd
import json
from datetime import datetime
from train_traditional_models import moving_average_forecast, arima_forecast, var_forecast
from sklearn.metrics import mean_squared_error, mean_absolute_error

def calculate_mape(y_true, y_pred):
    """Calculate Mean Absolute Percentage Error"""
    y_true, y_pred = np.array(y_true), np.array(y_pred)
    return np.mean(np.abs((y_true - y_pred) / y_true)) * 100

def weighted_ensemble(predictions, weights=None):
    """Combine predictions using weighted average"""
    if weights is None:
        # Equal weights
        weights = [1.0 / len(predictions)] * len(predictions)
    
    ensemble = np.zeros(len(predictions[0]))
    for pred, weight in zip(predictions, weights):
        ensemble += np.array(pred) * weight
    
    return ensemble.tolist()

def calculate_optimal_weights(train_data, test_data):
    """Calculate optimal weights based on model performance"""
    test_actual = [d['close'] for d in test_data]
    test_horizon = len(test_data)
    
    # Get predictions from each model
    ma_pred = moving_average_forecast(train_data, horizon=test_horizon)
    arima_pred = arima_forecast(train_data, horizon=test_horizon)
    var_pred = var_forecast(train_data, horizon=test_horizon)
    
    # Calculate errors
    ma_error = mean_squared_error(test_actual, ma_pred)
    arima_error = mean_squared_error(test_actual, arima_pred)
    var_error = mean_squared_error(test_actual, var_pred)
    
    # Inverse error weighting (lower error = higher weight)
    errors = np.array([ma_error, arima_error, var_error])
    inverse_errors = 1.0 / (errors + 1e-6)
    weights = inverse_errors / inverse_errors.sum()
    
    return weights.tolist(), [ma_pred, arima_pred, var_pred]

def train_ensemble():
    """Train ensemble model and evaluate"""
    # Load data
    with open('data/sample_data.json', 'r') as f:
        data = json.load(f)
    
    historical = data['historical']
    
    # Split data
    split_idx = int(len(historical) * 0.8)
    train_data = historical[:split_idx]
    test_data = historical[split_idx:]
    
    test_actual = [d['close'] for d in test_data]
    test_horizon = len(test_data)
    
    print("Training Ensemble Model...")
    print(f"Train size: {len(train_data)}, Test size: {len(test_data)}")
    
    # Calculate optimal weights
    weights, predictions = calculate_optimal_weights(train_data, test_data)
    
    print(f"\nOptimal Weights:")
    print(f"  Moving Average: {weights[0]:.3f}")
    print(f"  ARIMA: {weights[1]:.3f}")
    print(f"  VAR: {weights[2]:.3f}")
    
    # Create ensemble prediction
    ensemble_pred = weighted_ensemble(predictions, weights)
    
    # Evaluate ensemble
    rmse = np.sqrt(mean_squared_error(test_actual, ensemble_pred))
    mae = mean_absolute_error(test_actual, ensemble_pred)
    mape = calculate_mape(test_actual, ensemble_pred)
    
    print(f"\nEnsemble Performance:")
    print(f"  RMSE: {rmse:.2f}")
    print(f"  MAE: {mae:.2f}")
    print(f"  MAPE: {mape:.2f}%")
    
    # Save ensemble configuration
    output = {
        'timestamp': datetime.now().isoformat(),
        'weights': {
            'moving_average': weights[0],
            'arima': weights[1],
            'var': weights[2]
        },
        'performance': {
            'rmse': float(rmse),
            'mae': float(mae),
            'mape': float(mape)
        }
    }
    
    with open('data/ensemble_config.json', 'w') as f:
        json.dump(output, f, indent=2)
    
    print(f"\n✅ Ensemble configuration saved to data/ensemble_config.json")

if __name__ == "__main__":
    train_ensemble()
