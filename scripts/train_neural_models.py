"""
Neural Network Time Series Forecasting Models
Implements LSTM and GRU models using PyTorch
"""

import numpy as np
import pandas as pd
import json
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

# Set random seeds for reproducibility
torch.manual_seed(42)
np.random.seed(42)

class TimeSeriesDataset(Dataset):
    """Dataset for time series data"""
    def __init__(self, data, seq_length=60):
        self.data = data
        self.seq_length = seq_length
        
    def __len__(self):
        return len(self.data) - self.seq_length
    
    def __getitem__(self, idx):
        x = self.data[idx:idx+self.seq_length]
        y = self.data[idx+self.seq_length]
        return torch.FloatTensor(x), torch.FloatTensor([y])

class LSTMModel(nn.Module):
    """LSTM model for time series forecasting"""
    def __init__(self, input_size=1, hidden_size=50, num_layers=2, dropout=0.2):
        super(LSTMModel, self).__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        
        self.lstm = nn.LSTM(input_size, hidden_size, num_layers, 
                           batch_first=True, dropout=dropout)
        self.fc = nn.Linear(hidden_size, 1)
        
    def forward(self, x):
        # x shape: (batch, seq_len, input_size)
        lstm_out, _ = self.lstm(x)
        # Take the last output
        out = self.fc(lstm_out[:, -1, :])
        return out

class GRUModel(nn.Module):
    """GRU model for time series forecasting"""
    def __init__(self, input_size=1, hidden_size=50, num_layers=2, dropout=0.2):
        super(GRUModel, self).__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        
        self.gru = nn.GRU(input_size, hidden_size, num_layers,
                         batch_first=True, dropout=dropout)
        self.fc = nn.Linear(hidden_size, 1)
        
    def forward(self, x):
        gru_out, _ = self.gru(x)
        out = self.fc(gru_out[:, -1, :])
        return out

def calculate_mape(y_true, y_pred):
    """Calculate Mean Absolute Percentage Error"""
    y_true, y_pred = np.array(y_true), np.array(y_pred)
    return np.mean(np.abs((y_true - y_pred) / y_true)) * 100

def prepare_data(data, seq_length=60):
    """Prepare data for neural network training"""
    prices = np.array([d['close'] for d in data]).reshape(-1, 1)
    
    # Normalize data
    scaler = MinMaxScaler()
    prices_scaled = scaler.fit_transform(prices)
    
    return prices_scaled, scaler

def train_model(model, train_loader, epochs=50, lr=0.001):
    """Train neural network model"""
    criterion = nn.MSELoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)
    
    model.train()
    for epoch in range(epochs):
        total_loss = 0
        for x_batch, y_batch in train_loader:
            optimizer.zero_grad()
            output = model(x_batch)
            loss = criterion(output, y_batch)
            loss.backward()
            optimizer.step()
            total_loss += loss.item()
        
        if (epoch + 1) % 10 == 0:
            avg_loss = total_loss / len(train_loader)
            print(f"   Epoch {epoch+1}/{epochs}, Loss: {avg_loss:.6f}")
    
    return model

def forecast_multistep(model, last_sequence, scaler, horizon=24):
    """Generate multi-step forecast"""
    model.eval()
    predictions = []
    current_seq = last_sequence.copy()
    
    with torch.no_grad():
        for _ in range(horizon):
            x = torch.FloatTensor(current_seq).unsqueeze(0)
            pred = model(x).item()
            predictions.append(pred)
            
            # Update sequence
            current_seq = np.append(current_seq[1:], [[pred]], axis=0)
    
    # Inverse transform predictions
    predictions = scaler.inverse_transform(np.array(predictions).reshape(-1, 1))
    return predictions.flatten().tolist()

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
    """Train all neural models and evaluate"""
    # Load sample data
    with open('data/sample_data.json', 'r') as f:
        data = json.load(f)
    
    historical = data['historical']
    
    # Prepare data
    seq_length = 60
    prices_scaled, scaler = prepare_data(historical, seq_length)
    
    # Split data: 80% train, 20% test
    split_idx = int(len(prices_scaled) * 0.8)
    train_data = prices_scaled[:split_idx]
    test_data = prices_scaled[split_idx:]
    
    # Create datasets
    train_dataset = TimeSeriesDataset(train_data, seq_length)
    train_loader = DataLoader(train_dataset, batch_size=32, shuffle=True)
    
    # Get test actual values
    test_actual = [d['close'] for d in historical[split_idx+seq_length:]]
    test_horizon = len(test_actual)
    
    print("Training Neural Models...")
    print(f"Train size: {len(train_data)}, Test size: {len(test_data)}")
    print(f"Sequence length: {seq_length}, Test horizon: {test_horizon}")
    
    results = []
    
    # Train LSTM
    print("\n1. Training LSTM...")
    lstm_model = LSTMModel(input_size=1, hidden_size=50, num_layers=2)
    lstm_model = train_model(lstm_model, train_loader, epochs=50)
    
    # Forecast with LSTM
    last_seq = train_data[-seq_length:]
    lstm_pred = forecast_multistep(lstm_model, last_seq, scaler, test_horizon)
    lstm_metrics = evaluate_model(test_actual, lstm_pred, "LSTM")
    results.append(lstm_metrics)
    print(f"   RMSE: {lstm_metrics['rmse']:.2f}, MAE: {lstm_metrics['mae']:.2f}, MAPE: {lstm_metrics['mape']:.2f}%")
    
    # Save LSTM model
    torch.save(lstm_model.state_dict(), 'data/lstm_model.pth')
    
    # Train GRU
    print("\n2. Training GRU...")
    gru_model = GRUModel(input_size=1, hidden_size=50, num_layers=2)
    gru_model = train_model(gru_model, train_loader, epochs=50)
    
    # Forecast with GRU
    gru_pred = forecast_multistep(gru_model, last_seq, scaler, test_horizon)
    gru_metrics = evaluate_model(test_actual, gru_pred, "GRU")
    results.append(gru_metrics)
    print(f"   RMSE: {gru_metrics['rmse']:.2f}, MAE: {gru_metrics['mae']:.2f}, MAPE: {gru_metrics['mape']:.2f}%")
    
    # Save GRU model
    torch.save(gru_model.state_dict(), 'data/gru_model.pth')
    
    # Save scaler parameters
    scaler_params = {
        'min': scaler.data_min_.tolist(),
        'max': scaler.data_max_.tolist(),
        'scale': scaler.scale_.tolist()
    }
    with open('data/scaler_params.json', 'w') as f:
        json.dump(scaler_params, f)
    
    # Save results
    output = {
        'timestamp': datetime.now().isoformat(),
        'models': results,
        'best_model': min(results, key=lambda x: x['rmse'])['model'],
        'seq_length': seq_length
    }
    
    with open('data/neural_model_results.json', 'w') as f:
        json.dump(output, f, indent=2)
    
    print(f"\n✅ Best Model: {output['best_model']}")
    print(f"Models saved: lstm_model.pth, gru_model.pth")
    print(f"Results saved to data/neural_model_results.json")

if __name__ == "__main__":
    train_and_evaluate()
