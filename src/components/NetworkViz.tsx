'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Stars, Text as ThreeText, Line, Html } from '@react-three/drei';
import LayerViz from './LayerViz';
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { cnn } from '@/lib/cnn';

interface NetworkVizProps {
    activations: any;
    onNeuronSelect?: (neuron: { layer: string, channel: number, y: number, x: number, value: number, position: THREE.Vector3 } | null) => void;
}

// Helper to calculate position of a specific neuron in a layer
function getNeuronPosition(
    layerPos: [number, number, number],
    channel: number,
    y: number,
    x: number,
    channels: number,
    height: number,
    width: number,
    size: number,
    spacing: number
) {
    const neuronSize = (size / width) * 0.8;
    const gap = (size / width) * 0.2;
    const step = neuronSize + gap;
    const centerOffset = (width * step) / 2;

    const channelX = (channel - (channels - 1) / 2) * spacing;
    const localX = (x * step) - centerOffset;
    const localY = ((height - 1 - y) * step) - centerOffset;

    return new THREE.Vector3(
        layerPos[0] + channelX,
        layerPos[1] + localY,
        layerPos[2] + localX
    );
}

function Scene({ activations, onNeuronSelect }: NetworkVizProps) {
    const [selected, setSelected] = useState<{ layer: string, channel: number, y: number, x: number, value: number, position: THREE.Vector3 } | null>(null);

    // Layout configuration
    const spacingX = 3;
    const extraGap = 2;

    // Layer Configs
    const layers = {
        input: { position: [-spacingX * 2 - 3, 0, 0] as [number, number, number], size: 3, spacing: 0, shape: [1, 28, 28] },
        conv1: { position: [-spacingX * 1 - 3, 0, 0] as [number, number, number], size: 2.5, spacing: 0.5, shape: [4, 28, 28] },
        pool1: { position: [-3, 0, 0] as [number, number, number], size: 2, spacing: 0.5, shape: [4, 14, 14] },
        conv2: { position: [spacingX * 1 - 3, 0, 0] as [number, number, number], size: 2, spacing: 0.4, shape: [8, 14, 14] },
        pool2: { position: [spacingX * 2 + extraGap - 3, 0, 0] as [number, number, number], size: 1.5, spacing: 0.4, shape: [8, 7, 7] },
    };

    const handleClick = (info: any) => {
        setSelected(info);
        onNeuronSelect?.(info);
    };

    return (
        <>
            <PerspectiveCamera makeDefault position={[-12, 10, 15]} />
            <OrbitControls enablePan={false} enableZoom={false} enableRotate={true} />
            <color attach="background" args={['#101a33']} />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 100]} />

            <LayerViz
                {...layers.input}
                data={activations.input}
                label="Input"
                color="white"
                layerName="input"
                onNeuronClick={handleClick}
                selectedNeuron={selected}
            />

            <LayerViz
                {...layers.conv1}
                data={activations.relu1}
                label="Conv1"
                color="#22c55e"
                layerName="conv1"
                onNeuronClick={handleClick}
                selectedNeuron={selected}
            />

            <LayerViz
                {...layers.pool1}
                data={activations.pool1}
                label="Pool1"
                color="#ef4444"
                layerName="pool1"
                onNeuronClick={handleClick}
                selectedNeuron={selected}
            />

            <LayerViz
                {...layers.conv2}
                data={activations.relu2}
                label="Conv2"
                color="#22c55e"
                layerName="conv2"
                onNeuronClick={handleClick}
                selectedNeuron={selected}
            />

            <LayerViz
                {...layers.pool2}
                data={activations.pool2}
                label="Pool2"
                color="#ef4444"
                layerName="pool2"
                onNeuronClick={handleClick}
                selectedNeuron={selected}
            />

            {/* Dense Output */}
            <group position={[spacingX * 3 + extraGap * 2 - 3, 0, 0]}>
                <OutputViz output={activations.output} />
            </group>

            {/* Dynamic Connections */}
            {selected && <ActiveConnections selected={selected} layers={layers} />}

            {/* Info Panel Overlay */}
            {selected && (
                <Html position={[0, -4, 0]} center>
                    <div className="bg-white/90 backdrop-blur border border-gray-200 p-4 rounded-lg text-gray-900 min-w-[200px] shadow-lg">
                        <h3 className="font-bold text-lg mb-2 capitalize">{selected.layer}</h3>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-600">
                            <span>Channel:</span> <span className="text-gray-900">{selected.channel}</span>
                            <span>Pos (Y, X):</span> <span className="text-gray-900">{selected.y}, {selected.x}</span>
                            <span>Value:</span> <span className="text-green-600 font-mono">{selected.value.toFixed(4)}</span>
                        </div>

                        {/* Weights/Bias Info */}
                        <WeightsInfo selected={selected} />
                    </div>
                </Html>
            )}
        </>
    );
}

function WeightsInfo({ selected }: { selected: any }) {
    if (selected.layer === 'conv1') {
        const w = cnn.weights.conv1.weight[selected.channel][0]; // [3][3]
        const b = cnn.weights.conv1.bias[selected.channel];
        return (
            <div className="mt-3 border-t border-gray-200 pt-2">
                <p className="text-xs text-gray-500 mb-1">Bias: {b.toFixed(4)}</p>
                <p className="text-xs text-gray-500 mb-1">Kernel (3x3):</p>
                <div className="grid grid-cols-3 gap-1 w-fit">
                    {w.map((row: number[], i: number) =>
                        row.map((val: number, j: number) => (
                            <div key={`${i}-${j}`} className={`w-6 h-6 flex items-center justify-center text-[8px] border ${val > 0 ? 'border-green-500/50 bg-green-500/10 text-green-700' : 'border-red-500/50 bg-red-500/10 text-red-700'}`}>
                                {val.toFixed(1)}
                            </div>
                        ))
                    )}
                </div>
            </div>
        );
    }
    if (selected.layer === 'conv2') {
        const b = cnn.weights.conv2.bias[selected.channel];
        return (
            <div className="mt-3 border-t border-gray-200 pt-2">
                <p className="text-xs text-gray-500 mb-1">Bias: {b.toFixed(4)}</p>
                <p className="text-xs text-gray-500 italic">Kernel 4x3x3 (hidden)</p>
            </div>
        );
    }
    return null;
}

function ActiveConnections({ selected, layers }: { selected: any, layers: any }) {
    const lines: THREE.Vector3[][] = [];

    // Logic to find source neurons
    if (selected.layer === 'conv1') {
        const startY = selected.y - 1;
        const startX = selected.x - 1;

        for (let ky = 0; ky < 3; ky++) {
            for (let kx = 0; kx < 3; kx++) {
                const iy = startY + ky;
                const ix = startX + kx;
                if (iy >= 0 && iy < 28 && ix >= 0 && ix < 28) {
                    const startPos = getNeuronPosition(
                        layers.input.position, 0, iy, ix,
                        1, 28, 28, layers.input.size, layers.input.spacing
                    );
                    lines.push([startPos, selected.position]);
                }
            }
        }
    } else if (selected.layer === 'pool1') {
        const startY = selected.y * 2;
        const startX = selected.x * 2;
        for (let ky = 0; ky < 2; ky++) {
            for (let kx = 0; kx < 2; kx++) {
                const iy = startY + ky;
                const ix = startX + kx;
                const startPos = getNeuronPosition(
                    layers.conv1.position, selected.channel, iy, ix,
                    4, 28, 28, layers.conv1.size, layers.conv1.spacing
                );
                lines.push([startPos, selected.position]);
            }
        }
    } else if (selected.layer === 'conv2') {
        const startY = selected.y - 1;
        const startX = selected.x - 1;

        for (let c = 0; c < 4; c++) {
            for (let ky = 0; ky < 3; ky++) {
                for (let kx = 0; kx < 3; kx++) {
                    const iy = startY + ky;
                    const ix = startX + kx;
                    if (iy >= 0 && iy < 14 && ix >= 0 && ix < 14) {
                        const startPos = getNeuronPosition(
                            layers.pool1.position, c, iy, ix,
                            4, 14, 14, layers.pool1.size, layers.pool1.spacing
                        );
                        lines.push([startPos, selected.position]);
                    }
                }
            }
        }
    } else if (selected.layer === 'pool2') {
        const startY = selected.y * 2;
        const startX = selected.x * 2;
        for (let ky = 0; ky < 2; ky++) {
            for (let kx = 0; kx < 2; kx++) {
                const iy = startY + ky;
                const ix = startX + kx;
                const startPos = getNeuronPosition(
                    layers.conv2.position, selected.channel, iy, ix,
                    8, 14, 14, layers.conv2.size, layers.conv2.spacing
                );
                lines.push([startPos, selected.position]);
            }
        }
    }

    return (
        <group>
            {lines.map((pts, i) => (
                <Line key={i} points={pts} color="#fbbf24" transparent opacity={0.6} lineWidth={1} />
            ))}
        </group>
    );
}

function OutputViz({ output }: { output: number[] }) {
    return (
        <group>
            <ThreeText position={[0, 3.5, 0]} fontSize={0.5} color="white" anchorX="center" anchorY="middle">
                Prediction
            </ThreeText>
            {output.map((val, i) => (
                <group key={i} position={[i * 0.6 - (10 * 0.6) / 2, 0, 0]}>
                    {/* Bar */}
                    <mesh position={[0, val * 2.5, 0]}>
                        <boxGeometry args={[0.4, val * 5, 0.4]} />
                        <meshStandardMaterial color={val > 0.5 ? "#4ade80" : "#ef4444"} />
                    </mesh>
                    {/* Label */}
                    <ThreeText position={[0, -0.5, 0]} fontSize={0.3} color="white" anchorX="center" anchorY="middle">
                        {i}
                    </ThreeText>
                    {/* Value */}
                    <ThreeText position={[0, -1, 0]} fontSize={0.2} color="white" anchorX="center" anchorY="middle">
                        {val.toFixed(2)}
                    </ThreeText>
                </group>
            ))}
        </group>
    );
}

export default function NetworkViz({ activations, onNeuronSelect }: NetworkVizProps) {
    return (
        <div className="w-full h-full bg-blue-50 rounded-xl overflow-hidden border border-blue-100 relative">
            <Canvas>
                <Scene activations={activations} onNeuronSelect={onNeuronSelect} />
            </Canvas>

            {/* Hint */}
            <div className="absolute top-4 right-4 text-xs text-gray-500 pointer-events-none">
                Click neurons to inspect
            </div>
        </div>
    );
}
