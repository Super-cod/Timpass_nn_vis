import weightsData from './weights.json';

// Types for our weights structure
type Weights = typeof weightsData;

export class CNN {
  weights: Weights;

  constructor() {
    this.weights = weightsData;
  }

  // Helper: 2D Convolution
  // Input: [channels, height, width]
  // Output: [outChannels, height, width] (assuming padding=1, stride=1, kernel=3)
  conv2d(input: number[][][], layerWeights: { weight: number[][][][], bias: number[] }): number[][][] {
    const inChannels = input.length;
    const height = input[0].length;
    const width = input[0][0].length;
    const outChannels = layerWeights.weight.length;
    const kernelSize = 3;
    const padding = 1;

    const output: number[][][] = [];

    for (let o = 0; o < outChannels; o++) {
      const outMap: number[][] = [];
      const bias = layerWeights.bias[o];

      for (let y = 0; y < height; y++) {
        const row: number[] = [];
        for (let x = 0; x < width; x++) {
          let sum = bias;

          for (let c = 0; c < inChannels; c++) {
            for (let ky = 0; ky < kernelSize; ky++) {
              for (let kx = 0; kx < kernelSize; kx++) {
                const iy = y + ky - padding;
                const ix = x + kx - padding;

                if (iy >= 0 && iy < height && ix >= 0 && ix < width) {
                  sum += input[c][iy][ix] * layerWeights.weight[o][c][ky][kx];
                }
              }
            }
          }
          row.push(sum);
        }
        outMap.push(row);
      }
      output.push(outMap);
    }
    return output;
  }

  // Helper: ReLU
  relu(input: number[][][]): number[][][] {
    return input.map(channel =>
      channel.map(row =>
        row.map(val => Math.max(0, val))
      )
    );
  }

  // Helper: MaxPool2d (2x2)
  maxPool2d(input: number[][][]): number[][][] {
    const inChannels = input.length;
    const height = input[0].length;
    const width = input[0][0].length;
    const outHeight = Math.floor(height / 2);
    const outWidth = Math.floor(width / 2);

    const output: number[][][] = [];

    for (let c = 0; c < inChannels; c++) {
      const outMap: number[][] = [];
      for (let y = 0; y < outHeight; y++) {
        const row: number[] = [];
        for (let x = 0; x < outWidth; x++) {
          let maxVal = -Infinity;
          for (let dy = 0; dy < 2; dy++) {
            for (let dx = 0; dx < 2; dx++) {
              maxVal = Math.max(maxVal, input[c][y * 2 + dy][x * 2 + dx]);
            }
          }
          row.push(maxVal);
        }
        outMap.push(row);
      }
      output.push(outMap);
    }
    return output;
  }

  // Helper: Flatten
  flatten(input: number[][][]): number[] {
    const flat: number[] = [];
    for (let c = 0; c < input.length; c++) {
      for (let y = 0; y < input[0].length; y++) {
        for (let x = 0; x < input[0][0].length; x++) {
          flat.push(input[c][y][x]);
        }
      }
    }
    return flat;
  }

  // Helper: Linear (Fully Connected)
  linear(input: number[], layerWeights: { weight: number[][], bias: number[] }): number[] {
    const output: number[] = [];
    for (let o = 0; o < layerWeights.weight.length; o++) {
      let sum = layerWeights.bias[o];
      for (let i = 0; i < input.length; i++) {
        sum += input[i] * layerWeights.weight[o][i];
      }
      output.push(sum);
    }
    return output;
  }

  // Helper: Softmax
  softmax(input: number[]): number[] {
    const max = Math.max(...input);
    const exps = input.map(val => Math.exp(val - max));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map(val => val / sum);
  }

  // Forward Pass
  // Returns all intermediate states for visualization
  forward(inputImage: number[][]) {
    // Normalize input to match PyTorch training
    // PyTorch uses: transforms.Normalize((0.1307,), (0.3081,))
    const mean = 0.1307;
    const std = 0.3081;

    const normalizedImage = inputImage.map(row =>
      row.map(val => (val - mean) / std)
    );

    // Input: [1, 28, 28]
    const input = [normalizedImage];

    // Layer 1
    const conv1 = this.conv2d(input, this.weights.conv1);
    const relu1 = this.relu(conv1);
    const pool1 = this.maxPool2d(relu1);

    // Layer 2
    const conv2 = this.conv2d(pool1, this.weights.conv2);
    const relu2 = this.relu(conv2);
    const pool2 = this.maxPool2d(relu2);

    // Dense
    const flat = this.flatten(pool2);
    const fc = this.linear(flat, this.weights.fc);
    const output = this.softmax(fc);

    return {
      input: [inputImage], // Return original for visualization
      conv1,
      relu1,
      pool1,
      conv2,
      relu2,
      pool2,
      flat,
      fc,
      output
    };
  }
}

export const cnn = new CNN();
