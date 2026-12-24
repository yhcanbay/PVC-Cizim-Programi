import { use } from 'react';
import { Layer, Stage } from 'react-konva';
import type { Kasa } from '../../types';
import { canvasSize } from '../../utils/canvasSize';
import { fittingImagesLoaded } from './fittingImages';
import { WindowRenderer } from './WindowRenderer';

/** The space it fits in, in pixels. */
const WIDTH = 240;
const HEIGHT = 150;

/** A small picture of a drawing. */
export default function DrawingPreview({ drawing }: { drawing: Kasa }) {
    use(fittingImagesLoaded);
    const { width, height } = canvasSize(drawing.genislik, drawing.yukseklik);
    const scale = Math.min(WIDTH / width, HEIGHT / height);

    return (
        <Stage width={width * scale} height={height * scale} scale={{ x: scale, y: scale }} listening={false}>
            <Layer>
                <WindowRenderer parca={drawing} position={{ x: 0, y: 0, width, height }} profileColor={drawing.profilRengi} hideLabels />
            </Layer>
        </Stage>
    );
}
