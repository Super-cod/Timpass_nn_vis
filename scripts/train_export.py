import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, transforms
import json
import os
import numpy as np

# Define the model
class SimpleCNN(nn.Module):
    def __init__(self):
        super(SimpleCNN, self).__init__()
        # Layer 1: 1 input channel -> 4 output channels, 3x3 kernel
        self.conv1 = nn.Conv2d(1, 4, kernel_size=3, padding=1)
        self.relu1 = nn.ReLU()
        self.pool1 = nn.MaxPool2d(2)
        
        # Layer 2: 4 input channels -> 8 output channels, 3x3 kernel
        self.conv2 = nn.Conv2d(4, 8, kernel_size=3, padding=1)
        self.relu2 = nn.ReLU()
        self.pool2 = nn.MaxPool2d(2)
        
        # Fully Connected
        # Input image is 28x28
        # After pool1 (2x2): 14x14
        # After pool2 (2x2): 7x7
        # Flatten: 8 channels * 7 * 7 = 392
        self.fc = nn.Linear(8 * 7 * 7, 10)

    def forward(self, x):
        x = self.conv1(x)
        x = self.relu1(x)
        x = self.pool1(x)
        x = self.conv2(x)
        x = self.relu2(x)
        x = self.pool2(x)
        x = x.view(x.size(0), -1)
        x = self.fc(x)
        return x

def train():
    # Setup
    transform = transforms.Compose([transforms.ToTensor(), transforms.Normalize((0.1307,), (0.3081,))])
    dataset = datasets.MNIST('./data', train=True, download=True, transform=transform)
    loader = torch.utils.data.DataLoader(dataset, batch_size=64, shuffle=True)
    
    model = SimpleCNN()
    optimizer = optim.Adam(model.parameters(), lr=0.001)
    criterion = nn.CrossEntropyLoss()
    
    # Train for 5 epochs for better accuracy (~97-98%)
    print("Training...")
    model.train()
    for epoch in range(5):
        print(f'\n=== Epoch {epoch + 1}/5 ===')
        for batch_idx, (data, target) in enumerate(loader):
            optimizer.zero_grad()
            output = model(data)
            loss = criterion(output, target)
            loss.backward()
            optimizer.step()
            
            if batch_idx % 200 == 0:
                print(f'Batch {batch_idx}/{len(loader)} Loss: {loss.item():.4f}')
    
    print('\nTraining complete!')
            
    # Export Weights
    print("Exporting weights...")
    weights = {
        "conv1": {
            "weight": model.conv1.weight.detach().numpy().tolist(), # [4, 1, 3, 3]
            "bias": model.conv1.bias.detach().numpy().tolist()      # [4]
        },
        "conv2": {
            "weight": model.conv2.weight.detach().numpy().tolist(), # [8, 4, 3, 3]
            "bias": model.conv2.bias.detach().numpy().tolist()      # [8]
        },
        "fc": {
            "weight": model.fc.weight.detach().numpy().tolist(),    # [10, 392]
            "bias": model.fc.bias.detach().numpy().tolist()         # [10]
        }
    }
    
    os.makedirs("src/lib", exist_ok=True)
    with open("src/lib/weights.json", "w") as f:
        json.dump(weights, f)
    print("Done! Saved to src/lib/weights.json")

if __name__ == "__main__":
    train()
