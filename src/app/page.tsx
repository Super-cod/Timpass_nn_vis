'use client';

import { useState, useEffect } from 'react';
import InputPad from '@/components/InputPad';
import NetworkViz from '@/components/NetworkViz';
import { cnn } from '@/lib/cnn';

export default function Home() {
  const [activations, setActivations] = useState<any>(null);
  const [selectedNeuron, setSelectedNeuron] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const emptyInput = Array(28).fill(0).map(() => Array(28).fill(0));
    const result = cnn.forward(emptyInput);
    setActivations(result);
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  const handleDraw = (data: number[][]) => {
    const result = cnn.forward(data);
    setActivations(result);
  };

  const handleNeuronSelect = (neuron: any) => {
    setSelectedNeuron(neuron);
  };

  const predictedDigit = activations ? activations.output.indexOf(Math.max(...activations.output)) : 0;
  const confidence = activations ? Math.max(...activations.output) * 100 : 0;

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-white">
      {/* Enhanced Header */}
      <header className="relative p-6 border-b border-neutral-800/50 bg-neutral-900/80 backdrop-blur-xl sticky top-0 z-50 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5"></div>
        <div className="relative flex justify-between items-center max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Neural Network Visualizer
              </h1>
              <p className="text-sm text-neutral-400 mt-1">
                Interactive 3D CNN Visualization • Real-time Inference
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-neutral-500 font-medium">Architecture</p>
              <p className="text-sm text-neutral-300">2× Conv-ReLU-Pool → Dense</p>
            </div>
            <div className="h-10 w-px bg-neutral-700"></div>
            <div className="text-right">
              <p className="text-xs text-neutral-500 font-medium">Accuracy</p>
              <p className="text-sm text-green-400 font-semibold">~97%</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Panel: Input */}
        <div className="w-full lg:w-1/5 p-6 flex flex-col border-r border-neutral-800/50 bg-neutral-900/40 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-neutral-200">Draw Input</h2>
          </div>

          <div className="mb-6">
            <InputPad onDraw={handleDraw} />
          </div>

          <div className="space-y-4">
            {/* Prediction Card */}
            {activations && (
              <div className="relative overflow-hidden p-5 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 shadow-lg">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="relative">
                  <h3 className="text-sm font-medium text-blue-200 mb-3">Prediction</h3>
                  <div className="flex items-end gap-3">
                    <span className="text-6xl font-bold bg-gradient-to-br from-blue-400 to-purple-400 bg-clip-text text-transparent">
                      {predictedDigit}
                    </span>
                    <div className="pb-2">
                      <p className="text-xs text-neutral-400">Confidence</p>
                      <p className="text-lg font-bold text-green-400">{confidence.toFixed(1)}%</p>
                    </div>
                  </div>
                  <div className="mt-3 h-2 bg-neutral-800/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                      style={{ width: `${confidence}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="p-4 rounded-xl bg-neutral-800/50 border border-neutral-700/50">
              <h3 className="font-medium text-neutral-300 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                How to Use
              </h3>
              <ul className="text-sm text-neutral-400 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">•</span>
                  <span>Draw any digit (0-9) in the canvas</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 mt-0.5">•</span>
                  <span>Watch the network process in real-time</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400 mt-0.5">•</span>
                  <span>Click neurons to inspect weights & activations</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Center Panel: 3D Visualization */}
        <div className="flex-1 relative bg-gradient-to-br from-neutral-900/50 to-neutral-950/50">
          {isLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center">
              <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-4"></div>
              <p className="text-neutral-400 animate-pulse">Initializing Neural Network...</p>
            </div>
          ) : activations ? (
            <NetworkViz activations={activations} onNeuronSelect={handleNeuronSelect} />
          ) : null}

          {/* Bottom Info Badge */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="bg-black/60 backdrop-blur-xl px-6 py-3 rounded-full border border-white/10 shadow-2xl">
              <p className="text-xs text-neutral-400 font-medium">
                <span className="text-blue-400">React Three Fiber</span> •
                <span className="text-purple-400"> TypeScript</span> •
                <span className="text-pink-400"> PyTorch</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Panel: Neuron Details */}
        <div className="w-full lg:w-1/5 p-6 border-l border-neutral-800/50 bg-neutral-900/40 backdrop-blur-sm overflow-y-auto">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-neutral-200">Neuron Inspector</h2>
          </div>

          {selectedNeuron ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-right duration-300">
              {/* Basic Info */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-neutral-800/80 to-neutral-800/40 border border-neutral-700/50 shadow-lg">
                <h3 className="font-bold text-lg mb-3 capitalize bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {selectedNeuron.layer}
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-neutral-500 text-xs mb-1">Channel</p>
                    <p className="text-neutral-200 font-mono font-semibold">{selectedNeuron.channel}</p>
                  </div>
                  <div>
                    <p className="text-neutral-500 text-xs mb-1">Position</p>
                    <p className="text-neutral-200 font-mono font-semibold">({selectedNeuron.y}, {selectedNeuron.x})</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-neutral-500 text-xs mb-1">Activation Value</p>
                    <p className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                      {selectedNeuron.value.toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Weights & Bias */}
              {(selectedNeuron.layer === 'conv1' || selectedNeuron.layer === 'conv2') && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-neutral-800/80 to-neutral-800/40 border border-neutral-700/50 shadow-lg">
                  <h4 className="font-semibold text-neutral-300 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                    </svg>
                    Weights & Bias
                  </h4>

                  {selectedNeuron.layer === 'conv1' && (
                    <>
                      <div className="mb-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <p className="text-xs text-neutral-400 mb-1">Bias Value</p>
                        <p className="text-lg text-blue-400 font-mono font-bold">
                          {cnn.weights.conv1.bias[selectedNeuron.channel].toFixed(4)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-neutral-400 mb-2">3×3 Kernel Weights</p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {cnn.weights.conv1.weight[selectedNeuron.channel][0].map((row: number[], i: number) =>
                            row.map((val: number, j: number) => (
                              <div
                                key={`${i}-${j}`}
                                className={`w-full aspect-square flex items-center justify-center text-[10px] font-mono font-bold border-2 rounded-md transition-all hover:scale-110 ${val > 0
                                    ? 'border-green-500/50 bg-green-500/20 text-green-300 shadow-lg shadow-green-500/20'
                                    : 'border-red-500/50 bg-red-500/20 text-red-300 shadow-lg shadow-red-500/20'
                                  }`}
                              >
                                {val.toFixed(1)}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  {selectedNeuron.layer === 'conv2' && (
                    <div>
                      <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 mb-3">
                        <p className="text-xs text-neutral-400 mb-1">Bias Value</p>
                        <p className="text-lg text-blue-400 font-mono font-bold">
                          {cnn.weights.conv2.bias[selectedNeuron.channel].toFixed(4)}
                        </p>
                      </div>
                      <p className="text-xs text-neutral-500 italic flex items-center gap-2">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Kernel: 4×3×3 (36 weights)
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Layer Description */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 shadow-lg">
                <h4 className="font-semibold text-purple-300 mb-2 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Layer Info
                </h4>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  {selectedNeuron.layer === 'input' && '📥 Raw pixel input (28×28 grayscale image)'}
                  {selectedNeuron.layer === 'conv1' && '🔷 First convolutional layer: 4 filters with 3×3 kernels, extracts low-level features'}
                  {selectedNeuron.layer === 'pool1' && '⬇️ Max pooling: 2×2 kernel, stride 2, reduces spatial dimensions by half'}
                  {selectedNeuron.layer === 'conv2' && '🔶 Second convolutional layer: 8 filters with 3×3 kernels, extracts high-level features'}
                  {selectedNeuron.layer === 'pool2' && '⬇️ Max pooling: 2×2 kernel, stride 2, final spatial reduction before dense layer'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-96 text-center px-4">
              <div className="w-20 h-20 rounded-full bg-neutral-800/50 flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              </div>
              <p className="text-neutral-500 text-sm">
                Click on any neuron in the 3D visualization to inspect its weights, biases, and activation values
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
