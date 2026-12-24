import type Konva from 'konva';
import { Layer, Stage } from 'react-konva';
import type { Kasa } from '../../types';
import { canvasSize } from '../../utils/canvasSize';
import { DimensionArrows } from './DimensionArrows';
import { WindowRenderer } from './WindowRenderer';

/** Room for the dimension arrows on the left and top. */
const ARROW_SPACE = 100;
const PADDING = 40;

interface DrawingCanvasProps {
    drawing: Kasa;
    /** Width the drawing must fit in at 100 % zoom, or null when there is always enough room. */
    availableWidth: number | null;
    zoom: number;
    onZoomChange: (zoom: number) => void;
    selectedId?: string;
    onSelect: (id: string) => void;
    onBackgroundClick: () => void;
}

export function DrawingCanvas({ drawing, availableWidth, zoom, onZoomChange, selectedId, onSelect, onBackgroundClick }: DrawingCanvasProps) {
    const { width, height } = canvasSize(drawing.genislik, drawing.yukseklik);
    const stageWidth = width + ARROW_SPACE + PADDING;
    const stageHeight = height + ARROW_SPACE + PADDING;
    const fit = availableWidth === null ? 1 : Math.min(1, Math.max(0.45, availableWidth / stageWidth));
    const scale = zoom * fit;

    const handleStageClick = ({ target }: Konva.KonvaEventObject<Event>) => {
        if (target === target.getStage()) onBackgroundClick();
    };

    return (
        <>
            <div className="drawing-canvas-area">
                <div className="drawing-paper">
                    <Stage
                        width={stageWidth * scale}
                        height={stageHeight * scale}
                        scale={{ x: scale, y: scale }}
                        onClick={handleStageClick}
                        onTap={handleStageClick}
                    >
                        <DimensionArrows
                            key={JSON.stringify(drawing)}
                            windowWidth={drawing.genislik}
                            windowHeight={drawing.yukseklik}
                            canvasWidth={width}
                            canvasHeight={height}
                            offsetX={ARROW_SPACE}
                            offsetY={ARROW_SPACE}
                            windowData={drawing}
                        />
                        <Layer>
                            <WindowRenderer
                                parca={drawing}
                                position={{ x: ARROW_SPACE, y: ARROW_SPACE, width, height }}
                                profileColor={drawing.profilRengi}
                                selectedId={selectedId}
                                onSelect={onSelect}
                            />
                        </Layer>
                    </Stage>
                </div>
            </div>
            <div className="drawing-zoom">
                <button type="button" onClick={() => onZoomChange(Math.max(0.1, zoom - 0.1))}>-</button>
                <span>{Math.round(scale * 100)}%</span>
                <button type="button" onClick={() => onZoomChange(zoom + 0.1)}>+</button>
                <button type="button" className="reset" onClick={() => onZoomChange(1)}>Sıfırla</button>
            </div>
        </>
    );
}
