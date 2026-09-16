import { useEffect, useRef, useState } from 'react';
import { Stage, Layer } from 'react-konva';
import { WindowRenderer } from './WindowRenderer';
import { Kasa } from '../types';

interface DrawingThumbnailProps {
    drawingObj: Kasa;
    width: number;           // Display size (QuoteDocument'tan gelen, e.g., 200px)
    height: number;          // Display size
    measureNumber: number;
    measureWidth: number;    // mm cinsinden gerçek boyut
    measureHeight: number;   // mm cinsinden gerçek boyut
    quantity?: number;       // Adet bilgisi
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
    quantity
}: DrawingThumbnailProps) {
    const stageRef = useRef<any>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        // Convert canvas to image after render
        const timer = setTimeout(() => {
            if (stageRef.current) {
                const dataUrl = stageRef.current.toDataURL({ pixelRatio: 2 });
                setImageUrl(dataUrl);
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [drawingObj]);

    // DrawingPage mantığını BİREBİR kullan
    const canvasDimensions = calculateCanvasDimensions(measureWidth, measureHeight);
    const cardWidth = Math.max(width + 30, 130);

    return (
        <div className="drawing-card" style={{
            border: '1px solid #ddd',
            padding: '15px',
            borderRadius: '8px',
            backgroundColor: '#f9f9f9',
            width: `${cardWidth}px`,
            boxSizing: 'border-box',
            breakInside: 'avoid',
            pageBreakInside: 'avoid'
        }}>
            <div style={{
                marginBottom: '10px',
                fontSize: '14px',
                fontWeight: 'bold'
            }}>
                Ölçü #{measureNumber}
            </div>

            {/* Canvas for rendering - hidden during print */}
            <div className="drawing-canvas" style={{ display: imageUrl ? 'none' : 'block' }}>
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
                            width: `${width}px`,      // QuoteDocument'tan gelen boyut (200px)
                            height: `${height}px`,
                            display: 'block',
                            objectFit: 'contain',
                            margin: '0 auto'
                        }}
                    />
                </div>
            )}

            <div style={{
                marginTop: '10px',
                fontSize: '12px',
                color: '#666'
            }}>
                {measureWidth} x {measureHeight} mm
            </div>
            {quantity !== undefined && (
                <div style={{
                    marginTop: '4px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#333'
                }}>
                    {quantity} Adet
                </div>
            )}
        </div>
    );
}
