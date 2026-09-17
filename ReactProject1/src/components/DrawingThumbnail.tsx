import { useEffect, useRef, useState } from 'react';
import { Stage, Layer } from 'react-konva';
import { WindowRenderer } from './WindowRenderer';
import { Kasa } from '../types';

interface DrawingThumbnailProps {
    drawingObj: Kasa;
    width: number;           // Display size in mm for the quote document
    height: number;          // Display size in mm for the quote document
    measureNumber: number;
    measureWidth: number;    // mm cinsinden gerçek boyut
    measureHeight: number;   // mm cinsinden gerçek boyut
    quantity?: number;       // Adet bilgisi
    onImageReady?: (measureNumber: number) => void;
}

// DrawingPage'deki sabitler - BİREBİR KOPYALA
const MAX_CANVAS_WIDTH = 480;
const MAX_CANVAS_HEIGHT = 384;

/**
 * DrawingPage'deki calculateCanvasDimensions fonksiyonu - BİREBİR KOPYALA
 */
function calculateCanvasDimensions(windowWidth: number, windowHeight: number): { width: number; height: number } {
    const aspectRatio = windowWidth / windowHeight;

    let canvasWidth = MAX_CANVAS_WIDTH;
    let canvasHeight = canvasWidth / aspectRatio;

    if (canvasHeight > MAX_CANVAS_HEIGHT) {
        canvasHeight = MAX_CANVAS_HEIGHT;
        canvasWidth = canvasHeight * aspectRatio;
    }

    return { width: Math.round(canvasWidth), height: Math.round(canvasHeight) };
}

export function DrawingThumbnail({
    drawingObj,
    width,
    height,
    measureNumber,
    measureWidth,
    measureHeight,
    quantity,
    onImageReady
}: DrawingThumbnailProps) {
    const stageRef = useRef<any>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        // Convert canvas to image after render
        const timer = setTimeout(() => {
            if (stageRef.current) {
                const dataUrl = stageRef.current.toDataURL({ pixelRatio: 2 });
                setImageUrl(dataUrl);
                onImageReady?.(measureNumber);
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [drawingObj, measureNumber, onImageReady]);

    // DrawingPage mantığını BİREBİR kullan
    const canvasDimensions = calculateCanvasDimensions(measureWidth, measureHeight);
    const cardWidth = Math.max(width + 8, 34);

    return (
        <div className="drawing-card" style={{
            width: `${cardWidth}mm`
        }}>
            <div className="drawing-card-title">
                Ölçü #{measureNumber}
            </div>

            {/* Canvas is only a source for the printable image; it must not affect document layout. */}
            <div className="drawing-canvas">
                <Stage
                    ref={stageRef}
                    width={canvasDimensions.width}
                    height={canvasDimensions.height}
                >
                    <Layer>
                        <WindowRenderer
                            parca={drawingObj}
                            position={{
                                x: 0,
                                y: 0,
                                width: canvasDimensions.width,
                                height: canvasDimensions.height
                            }}
                            profileColor={drawingObj.profilRengi}
                            hideLabels={true}
                        // profileThickness/mullionThickness/sashThickness BELİRTME!
                        // DrawingPage'de de belirtilmiyor, default kullanılıyor
                        />
                    </Layer>
                </Stage>
            </div>

            {/* Image for printing - CSS ile resize */}
            {imageUrl && (
                <div className="drawing-image">
                    <img
                        src={imageUrl}
                        alt={`Ölçü ${measureNumber}`}
                        style={{
                            width: `${width}mm`,
                            height: `${height}mm`
                        }}
                    />
                </div>
            )}

            <div className="drawing-card-size">
                {measureWidth} x {measureHeight} mm
            </div>
            {quantity !== undefined && (
                <div className="drawing-card-quantity">
                    {quantity} Adet
                </div>
            )}
        </div>
    );
}
