'use client';

import { useRef, useEffect, useState } from 'react';
import { Eraser, RefreshCw } from 'lucide-react';

interface InputPadProps {
    onDraw: (data: number[][]) => void;
}

export default function InputPad({ onDraw }: InputPadProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Black background
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 15;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
    }, []);

    const getPixelData = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Create a temporary canvas to resize to 28x28
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = 28;
        tempCanvas.height = 28;
        const tempCtx = tempCanvas.getContext('2d');
        if (!tempCtx) return;

        // Draw main canvas onto temp canvas
        tempCtx.drawImage(canvas, 0, 0, 28, 28);

        // Get image data
        const imageData = tempCtx.getImageData(0, 0, 28, 28);
        const data = imageData.data;

        // Convert to 2D array [28][28] normalized 0-1
        // Only need Red channel (since it's grayscale/white on black)
        const pixels: number[][] = [];
        for (let y = 0; y < 28; y++) {
            const row: number[] = [];
            for (let x = 0; x < 28; x++) {
                const i = (y * 28 + x) * 4;
                // Normalize 0-255 -> 0-1 (approx)
                // Also standard MNIST is white on black, but often normalized with mean/std.
                // Our training used: transforms.Normalize((0.1307,), (0.3081,))
                // So we should normalize similarly: (pixel - 0.1307) / 0.3081
                let val = data[i] / 255.0;
                val = (val - 0.1307) / 0.3081;
                row.push(val);
            }
            pixels.push(row);
        }

        onDraw(pixels);
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDrawing(true);
        draw(e);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx?.beginPath();
        }
        getPixelData();
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        let x, y;

        if ('touches' in e) {
            x = e.touches[0].clientX - rect.left;
            y = e.touches[0].clientY - rect.top;
        } else {
            x = (e as React.MouseEvent).clientX - rect.left;
            y = (e as React.MouseEvent).clientY - rect.top;
        }

        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        getPixelData();
    };

    return (
        <div className="flex flex-col gap-4 items-center">
            <div className="relative border-4 border-gray-700 rounded-lg overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                <canvas
                    ref={canvasRef}
                    width={280}
                    height={280}
                    className="cursor-crosshair touch-none"
                    onMouseDown={startDrawing}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onMouseMove={draw}
                    onTouchStart={startDrawing}
                    onTouchEnd={stopDrawing}
                    onTouchMove={draw}
                />
            </div>
            <button
                onClick={clearCanvas}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold transition-all active:scale-95"
            >
                <Eraser size={18} /> Clear
            </button>
        </div>
    );
}
