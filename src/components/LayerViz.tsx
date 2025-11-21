'use client';

import { useMemo, useRef, useLayoutEffect, useState } from 'react';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import { useFrame, ThreeEvent } from '@react-three/fiber';

interface LayerVizProps {
    position: [number, number, number];
    data: number[][][]; // [channels][height][width]
    size?: number;
    spacing?: number;
    label?: string;
    color?: string;
    layerName: string;
    onNeuronClick?: (info: { layer: string, channel: number, y: number, x: number, value: number, position: THREE.Vector3 }) => void;
    selectedNeuron?: { layer: string, channel: number, y: number, x: number } | null;
}

export default function LayerViz({
    position,
    data,
    size = 2,
    spacing = 0.5,
    label,
    color = 'white',
    layerName,
    onNeuronClick,
    selectedNeuron
}: LayerVizProps) {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const channels = data.length;
    const height = data[0].length;
    const width = data[0][0].length;

    const count = channels * height * width;
    const neuronSize = (size / width) * 0.8;
    const gap = (size / width) * 0.2;
    const step = neuronSize + gap;

    const tempObject = useMemo(() => new THREE.Object3D(), []);
    const tempColor = useMemo(() => new THREE.Color(), []);

    // Store positions for click handling
    // We can calculate them on the fly, but for `getMatrixAt` it's easier if we know the logic.

    useLayoutEffect(() => {
        if (!meshRef.current) return;

        let i = 0;
        const centerOffset = (width * step) / 2;

        for (let c = 0; c < channels; c++) {
            const channelX = (c - (channels - 1) / 2) * spacing;

            for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                    const localX = (x * step) - centerOffset;
                    const localY = ((height - 1 - y) * step) - centerOffset;

                    tempObject.position.set(channelX, localY, localX);
                    tempObject.scale.set(1, 1, 1);
                    tempObject.updateMatrix();
                    meshRef.current.setMatrixAt(i, tempObject.matrix);

                    // Color
                    const val = data[c][y][x];
                    const intensity = Math.max(0, Math.min(1, val));

                    // Highlight if selected
                    const isSelected = selectedNeuron &&
                        selectedNeuron.layer === layerName &&
                        selectedNeuron.channel === c &&
                        selectedNeuron.y === y &&
                        selectedNeuron.x === x;

                    if (isSelected) {
                        tempColor.set('#ffff00'); // Yellow for selected
                    } else {
                        const baseColor = new THREE.Color(color);
                        tempColor.set('#111111').lerp(baseColor, intensity);
                    }

                    meshRef.current.setColorAt(i, tempColor);

                    i++;
                }
            }
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
        if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    }, [data, channels, height, width, spacing, step, color, selectedNeuron, layerName]);

    const handleClick = (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (!onNeuronClick || e.instanceId === undefined) return;

        const instanceId = e.instanceId;

        // Reverse map instanceId to c, y, x
        // i goes: c -> y -> x
        // i = c * (height * width) + y * width + x
        const area = height * width;
        const c = Math.floor(instanceId / area);
        const remainder = instanceId % area;
        const y = Math.floor(remainder / width);
        const x = remainder % width;

        const val = data[c][y][x];

        // Get world position
        const matrix = new THREE.Matrix4();
        meshRef.current?.getMatrixAt(instanceId, matrix);
        const pos = new THREE.Vector3();
        pos.setFromMatrixPosition(matrix);
        // Apply parent world matrix
        meshRef.current?.updateMatrixWorld();
        pos.applyMatrix4(meshRef.current!.matrixWorld);

        onNeuronClick({
            layer: layerName,
            channel: c,
            y,
            x,
            value: val,
            position: pos
        });
    };

    return (
        <group position={position}>
            {label && (
                <Text
                    position={[0, size / 2 + 0.5, 0]}
                    fontSize={0.5}
                    color="white"
                    anchorX="center"
                    anchorY="bottom"
                >
                    {label}
                </Text>
            )}
            <instancedMesh
                ref={meshRef}
                args={[undefined, undefined, count]}
                onClick={handleClick}
                onPointerOver={() => document.body.style.cursor = 'pointer'}
                onPointerOut={() => document.body.style.cursor = 'auto'}
            >
                <sphereGeometry args={[neuronSize / 2, 16, 16]} />
                <meshStandardMaterial color="white" roughness={0.4} metalness={0.5} />
            </instancedMesh>
        </group>
    );
}
