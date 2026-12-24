import React from 'react';
import type Konva from 'konva';
import { Rect, Group, Line, Text, Path, Image as KonvaImage } from 'react-konva';
import { CizimIcerigi, Kasa, Kayit, Kanat, Dolgu, Position, ProfilRengi } from '../../types';
import { kapiKoluImage, menteseImage, pencereKoluImage } from './fittingImages';

interface WindowRendererProps {
    parca: Kasa | CizimIcerigi;
    position: Position;
    profileColor: ProfilRengi;
    /** For quotes and previews, which are too small for text. */
    hideLabels?: boolean;
    /** The part shown as selected. */
    selectedId?: string;
    /** Called with the id of the sash, slat or filling that is clicked. */
    onSelect?: (id: string) => void;
}

/** What every part of a drawing needs to be drawn. */
interface View extends Pick<WindowRendererProps, 'hideLabels' | 'selectedId' | 'onSelect'> {
    styles: ReturnType<typeof getStyles>;
}

const PROFIL_KALINLIK = 20; // Thickness of frames, sashes and slats in pixels
/** Pixels next to a slat that select it too, so it can be tapped on a phone. */
const HIT_MARGIN = 5;

// Visual Style Constants Generator
const getStyles = (color: ProfilRengi) => {
    let fill = '#F5F5F5'; // Off-White for "White" profile as per request
    let stroke = '#000000';

    if (color === 'KAHVERENGI') {
        fill = '#8B4513'; // SaddleBrown
        stroke = '#3E2723'; // Darker brown
    } else if (color === 'ANTRASIT') {
        fill = '#2F4F4F'; // Dark Slate Gray
        stroke = '#000000';
    }

    return {
        PROFIL_FILL: fill,
        PROFIL_STROKE: stroke,
        PROFIL_STROKE_WIDTH: 1.5,
        // Glass area should be transparent/empty as per request "iç kısım renkli olmasın"
        GLASS_FILL: 'transparent',
        GLASS_STROKE: '#4682B4', // Steel blue outline for glass area
        SASH_INDICATOR_STROKE: stroke, // Match profile stroke
        LOUVER_COLOR: stroke, // Match profile stroke
        TEXT_FILL: color === 'BEYAZ' ? 'black' : 'white', // Contrast text
    };
};

/**
 * Creates a path data string for a hollow rectangle (frame)
 * Creates a path with an outer rectangle and an inner rectangle (hole)
 */
const createHollowRectPath = (x: number, y: number, width: number, height: number, thickness: number) => {
    // Outer rectangle
    const outer = `M ${x},${y} L ${x + width},${y} L ${x + width},${y + height} L ${x},${y + height} Z`;
    // Inner rectangle (drawn in reverse direction or just relying on fillRule="evenodd")
    const inner = `M ${x + thickness},${y + thickness} L ${x + thickness},${y + height - thickness} L ${x + width - thickness},${y + height - thickness} L ${x + width - thickness},${y + thickness} Z`;

    return `${outer} ${inner}`;
};

/** Draws a window, or a part of it with everything inside. */
export function WindowRenderer({ parca, position, profileColor, ...view }: WindowRendererProps) {
    return renderPart(parca, position, { ...view, styles: getStyles(profileColor) });
}

function renderPart(part: Kasa | CizimIcerigi, position: Position, view: View) {
    switch (part.tip) {
        case 'KASA': return renderKasa(part, position, view);
        case 'KAYIT': return renderKayit(part, position, view);
        case 'KANAT': return renderKanat(part, position, view);
        case 'DOLGU': return renderDolgu(part, position, view);
    }
}

/** Makes a group select its part. The innermost part that is clicked wins. */
function selectable({ id }: CizimIcerigi, { onSelect }: View) {
    if (!onSelect) return { listening: false };
    const select = (event: Konva.KonvaEventObject<Event>) => {
        event.cancelBubble = true;
        onSelect(id);
    };
    return { onClick: select, onTap: select };
}

/** Marks a part as selected. */
function renderSelection({ id }: CizimIcerigi, { x, y, width, height }: Position, { selectedId }: View) {
    if (id !== selectedId) return null;
    return (
        <Rect
            x={x + 1.5}
            y={y + 1.5}
            width={width - 3}
            height={height - 3}
            fill="rgba(37, 99, 235, 0.18)"
            stroke="#2563eb"
            strokeWidth={3}
            listening={false}
        />
    );
}

/** The area inside the profile around a frame or sash. */
const inside = ({ x, y, width, height }: Position): Position => ({
    x: x + PROFIL_KALINLIK,
    y: y + PROFIL_KALINLIK,
    width: width - 2 * PROFIL_KALINLIK,
    height: height - 2 * PROFIL_KALINLIK,
});

/**
 * Render Frame (Kasa) with profile borders
 */
function renderKasa(kasa: Kasa, position: Position, view: View) {
    const { x, y, width, height } = position;
    const { styles, hideLabels } = view;

    return (
        <Group>
            {/* Hollow frame profile using Path for true transparency in the center */}
            <Path
                data={createHollowRectPath(x, y, width, height, PROFIL_KALINLIK)}
                fill={styles.PROFIL_FILL}
                stroke={styles.PROFIL_STROKE}
                strokeWidth={styles.PROFIL_STROKE_WIDTH}
                fillRule="evenodd"
            />

            {/* Profile series and type label - tek satırda */}
            {!hideLabels && (
                <Text
                    x={x + 5}
                    y={y + 5}
                    text={(() => {
                        let seriesText = '';
                        switch (kasa.profilSerisi) {
                            case 'WINAS_60':
                                seriesText = 'Winas 60mm';
                                break;
                            case 'WINAS_70':
                                seriesText = 'Winas 70mm';
                                break;
                            case 'SURME_SERISI':
                                seriesText = 'Sürme Serisi';
                                break;
                            default:
                                seriesText = 'Winas 70mm';
                        }

                        let typeText = '';
                        switch (kasa.profilTipi) {
                            case 'L_KASA':
                                typeText = 'L Kasa';
                                break;
                            case 'ORTA_KASA':
                                typeText = 'Orta Kasa';
                                break;
                            case 'PERVAZLI_KASA':
                                typeText = 'Pervazlı Kasa';
                                break;
                            default:
                                typeText = 'L Kasa';
                        }

                        return `${seriesText} / ${typeText}`;
                    })()}
                    fontSize={12}
                    fill={styles.TEXT_FILL}
                />
            )}

            {renderPart(kasa.icerik, inside(position), view)}
        </Group>
    );
}

/**
 * Render Split (Kayıt) - divides area into two parts
 */
function renderKayit(kayit: Kayit, { x, y, width, height }: Position, view: View) {
    const { styles } = view;
    const { yon, oran, splitOffset } = kayit;
    const horizontal = yon === 'YATAY';

    // The offset is in mm from the top or left; drawings without one only have the ratio.
    const ratio = splitOffset === undefined ? oran : splitOffset / (horizontal ? kayit.yukseklik : kayit.genislik);
    const half = PROFIL_KALINLIK / 2;
    const splitX = x + width * ratio;
    const splitY = y + height * ratio;

    const slat: Position = horizontal
        ? { x, y: splitY - half, width, height: PROFIL_KALINLIK }
        : { x: splitX - half, y, width: PROFIL_KALINLIK, height };
    const first: Position = horizontal
        ? { x, y, width, height: height * ratio - half }
        : { x, y, width: width * ratio - half, height };
    const second: Position = horizontal
        ? { x, y: splitY + half, width, height: height * (1 - ratio) - half }
        : { x: splitX + half, y, width: width * (1 - ratio) - half, height };
    const clickable: Position = horizontal
        ? { ...slat, y: slat.y - HIT_MARGIN, height: slat.height + 2 * HIT_MARGIN }
        : { ...slat, x: slat.x - HIT_MARGIN, width: slat.width + 2 * HIT_MARGIN };

    return (
        <Group {...selectable(kayit, view)}>
            {/* Drawn first so hinges of the parts appear on top */}
            <Rect
                {...slat}
                fill={styles.PROFIL_FILL}
                stroke={styles.PROFIL_STROKE}
                strokeWidth={styles.PROFIL_STROKE_WIDTH}
            />
            {renderPart(kayit.parca1, first, view)}
            {renderPart(kayit.parca2, second, view)}
            <Rect {...clickable} fill="transparent" />
            {renderSelection(kayit, slat, view)}
        </Group>
    );
}

/**
 * Render Sash (Kanat) with opening direction indicator
 */
function renderKanat(kanat: Kanat, position: Position, view: View) {
    const { x, y, width, height } = position;
    const { styles } = view;
    const { kanatTipi, pencereAcilimTipi, kapiTipi } = kanat;

    // Determine opening direction for indicator
    let acilimYonu: 'SAG' | 'SOL' | 'SAGA_CIFT' | 'SOLA_CIFT' | 'VASISTAS' = 'SAG';
    if (kanatTipi === 'PENCERE' && pencereAcilimTipi) {
        if (pencereAcilimTipi === 'VASISTAS') {
            acilimYonu = 'VASISTAS';
        } else if (pencereAcilimTipi === 'SAGA_CIFT') {
            acilimYonu = 'SAGA_CIFT';
        } else if (pencereAcilimTipi === 'SOLA_CIFT') {
            acilimYonu = 'SOLA_CIFT';
        } else if (pencereAcilimTipi === 'SAGA_TEK') {
            acilimYonu = 'SAG';
        } else {
            acilimYonu = 'SOL';
        }
    } else if (kanatTipi === 'KAPI' && kapiTipi) {
        if (kapiTipi.includes('SAGA')) {
            acilimYonu = 'SAG';
        } else {
            acilimYonu = 'SOL';
        }
    }

    return (
        <Group {...selectable(kanat, view)}>
            {/* Sash frame profile - Hollow */}
            <Path
                data={createHollowRectPath(x, y, width, height, PROFIL_KALINLIK)}
                fill={styles.PROFIL_FILL}
                stroke={styles.SASH_INDICATOR_STROKE}
                strokeWidth={styles.PROFIL_STROKE_WIDTH}
                fillRule="evenodd"
            />

            {/* Inset effect for sash to look like it sits inside */}
            <Rect
                x={x + 5}
                y={y + 5}
                width={width - 10}
                height={height - 10}
                stroke={styles.PROFIL_STROKE}
                strokeWidth={0.5}
                fill="transparent"
                opacity={0.3}
            />

            {renderPart(kanat.icerik, inside(position), view)}

            {/* Opening direction indicator - drawn last to be on top */}
            <Group listening={false}>{renderAcilimGostergesi(acilimYonu, x, y, width, height)}</Group>

            {/* Hinges and handle */}
            {(() => {
                // Vasistas için özel konum: menteşeler altta, kol üstte
                if (acilimYonu === 'VASISTAS') {
                    return (
                        <React.Fragment>
                            {renderMenteseVasistas(2, x, y, width, height)}
                            {renderKolVasistas(x, y, width, height, 'PENCERE')}
                        </React.Fragment>
                    );
                }

                // Menteşe yönünü belirle: SAGA_CIFT için SAG, SOLA_CIFT için SOL, diğerleri normal
                let menteseYonu: 'SAG' | 'SOL' = 'SAG';
                if (acilimYonu === 'SOLA_CIFT' || acilimYonu === 'SOL') {
                    menteseYonu = 'SOL';
                } else {
                    menteseYonu = 'SAG';
                }

                return kanatTipi === 'PENCERE' ? (
                    <React.Fragment>
                        {renderMenteseler(2, x, y, width, height, menteseYonu)}
                        {renderKol(x, y, width, height, menteseYonu, 'PENCERE')}
                    </React.Fragment>
                ) : (
                    <React.Fragment>
                        {renderMenteseler(3, x, y, width, height, menteseYonu)}
                        {renderKol(x, y, width, height, menteseYonu, 'KAPI')}
                    </React.Fragment>
                );
            })()}
            {renderSelection(kanat, position, view)}
        </Group>
    );
}

/**
 * Render opening direction indicator for sash
 */
function renderAcilimGostergesi(yon: 'SAG' | 'SOL' | 'SAGA_CIFT' | 'SOLA_CIFT' | 'VASISTAS', x: number, y: number, width: number, height: number) {
    const strokeWidth = 2;
    const arrowColor = '#000000';

    if (yon === 'SAG') {
        // SAG (right opening) shows LEFT arrow (<)
        return (
            <Line
                points={[
                    x + width - PROFIL_KALINLIK - 10, y + PROFIL_KALINLIK + 10,  // Top-right
                    x + PROFIL_KALINLIK + 10, y + height / 2,                     // Middle-left
                    x + width - PROFIL_KALINLIK - 10, y + height - PROFIL_KALINLIK - 10  // Bottom-right
                ]}
                stroke={arrowColor}
                strokeWidth={strokeWidth}
                lineCap="round"
                lineJoin="round"
            />
        );
    } else if (yon === 'SOL') {
        // SOL (left opening) shows RIGHT arrow (>)
        return (
            <Line
                points={[
                    x + PROFIL_KALINLIK + 10, y + PROFIL_KALINLIK + 10,  // Top-left
                    x + width - PROFIL_KALINLIK - 10, y + height / 2,     // Middle-right
                    x + PROFIL_KALINLIK + 10, y + height - PROFIL_KALINLIK - 10  // Bottom-left
                ]}
                stroke={arrowColor}
                strokeWidth={strokeWidth}
                lineCap="round"
                lineJoin="round"
            />
        );
    } else if (yon === 'VASISTAS') {
        // VASISTAS: Sadece yukarı ok (^)
        return (
            <Line
                points={[
                    x + PROFIL_KALINLIK + 10, y + height - PROFIL_KALINLIK - 10,  // Bottom-left
                    x + width / 2, y + PROFIL_KALINLIK + 10,                       // Top-middle
                    x + width - PROFIL_KALINLIK - 10, y + height - PROFIL_KALINLIK - 10  // Bottom-right
                ]}
                stroke={arrowColor}
                strokeWidth={strokeWidth}
                lineCap="round"
                lineJoin="round"
            />
        );
    } else if (yon === 'SAGA_CIFT') {
        // SAGA_CIFT: Sağa çift açılım - LEFT arrow (<) + UP arrow (^) for vasistas
        return (
            <Group>
                {/* Left arrow (<) for right opening */}
                <Line
                    points={[
                        x + width - PROFIL_KALINLIK - 10, y + PROFIL_KALINLIK + 10,  // Top-right
                        x + PROFIL_KALINLIK + 10, y + height / 2,                     // Middle-left
                        x + width - PROFIL_KALINLIK - 10, y + height - PROFIL_KALINLIK - 10  // Bottom-right
                    ]}
                    stroke={arrowColor}
                    strokeWidth={strokeWidth}
                    lineCap="round"
                    lineJoin="round"
                />
                {/* Up arrow (^) for vasistas */}
                <Line
                    points={[
                        x + PROFIL_KALINLIK + 10, y + height - PROFIL_KALINLIK - 10,  // Bottom-left
                        x + width / 2, y + PROFIL_KALINLIK + 10,                       // Top-middle
                        x + width - PROFIL_KALINLIK - 10, y + height - PROFIL_KALINLIK - 10  // Bottom-right
                    ]}
                    stroke={arrowColor}
                    strokeWidth={strokeWidth}
                    lineCap="round"
                    lineJoin="round"
                />
            </Group>
        );
    } else {
        // SOLA_CIFT: Sola çift açılım - RIGHT arrow (>) + UP arrow (^) for vasistas
        return (
            <Group>
                {/* Right arrow (>) for left opening */}
                <Line
                    points={[
                        x + PROFIL_KALINLIK + 10, y + PROFIL_KALINLIK + 10,  // Top-left
                        x + width - PROFIL_KALINLIK - 10, y + height / 2,     // Middle-right
                        x + PROFIL_KALINLIK + 10, y + height - PROFIL_KALINLIK - 10  // Bottom-left
                    ]}
                    stroke={arrowColor}
                    strokeWidth={strokeWidth}
                    lineCap="round"
                    lineJoin="round"
                />
                {/* Up arrow (^) for vasistas */}
                <Line
                    points={[
                        x + PROFIL_KALINLIK + 10, y + height - PROFIL_KALINLIK - 10,  // Bottom-left
                        x + width / 2, y + PROFIL_KALINLIK + 10,                       // Top-middle
                        x + width - PROFIL_KALINLIK - 10, y + height - PROFIL_KALINLIK - 10  // Bottom-right
                    ]}
                    stroke={arrowColor}
                    strokeWidth={strokeWidth}
                    lineCap="round"
                    lineJoin="round"
                />
            </Group>
        );
    }
}


/**
 * Render hinges (menteşe) on the hinge side using icon
 */
function renderMenteseler(count: number, x: number, y: number, width: number, height: number, yon: 'SAG' | 'SOL') {
    const menteseWidth = 20;
    const menteseHeight = 20;

    // Position hinges: SAG (right opening) = hinges on RIGHT, SOL (left opening) = hinges on LEFT
    const menteseX = yon === 'SAG' ? x + width - menteseWidth / 2 : x - menteseWidth / 2;

    // Distribute hinges evenly
    const spacing = height / (count + 1);
    const menteseler = [];

    for (let i = 1; i <= count; i++) {
        const menteseY = y + spacing * i - menteseHeight / 2;
        menteseler.push(
            <KonvaImage
                key={`mentese-${i}`}
                image={menteseImage}
                x={menteseX}
                y={menteseY}
                width={menteseWidth}
                height={menteseHeight}
            />
        );
    }

    return <Group>{menteseler}</Group>;
}

/**
 * Render handle (kol) on the handle side using icon
 */
function renderKol(x: number, y: number, width: number, height: number, yon: 'SAG' | 'SOL', kanatTipi: 'PENCERE' | 'KAPI') {
    const kolWidth = 25;
    const kolHeight = 25;

    // Position handle: SAG (right opening) = handle on LEFT, SOL (left opening) = handle on RIGHT
    const kolX = yon === 'SAG' ? x + 5 : x + width - kolWidth - 7;
    const kolY = y + height / 2 - kolHeight / 2;

    // Use different icon for window vs door
    const kolImage = kanatTipi === 'PENCERE' ? pencereKoluImage : kapiKoluImage;

    // Flip handle icon based on opening direction (both window and door)
    const scaleX = yon === 'SAG' ? 1 : -1;
    const offsetX = scaleX === -1 ? kolWidth : 0;

    return (
        <KonvaImage
            image={kolImage}
            x={kolX + offsetX}
            y={kolY}
            width={kolWidth}
            height={kolHeight}
            scaleX={scaleX}
        />
    );
}

/**
 * Render Fill (Dolgu) - glass or filling area
 */
function renderDolgu(dolgu: Dolgu, position: Position, view: View) {
    const { x, y, width, height } = position;
    const { styles } = view;
    const { dolguTipi } = dolgu;

    const renderContent = () => {
        const renderLabel = (text: string) => (
            <Text
                x={x}
                y={y + height / 2 - 7} // Centering roughly
                width={width}
                text={text}
                align="center"
                fontSize={12}
                fill="#333"
                opacity={0.7}
            />
        );

        if (dolguTipi === 'LAMBIRI') {
            // Louver pattern (Vertical lines)
            const spacing = 15;
            const lines = [];
            for (let i = x + spacing; i < x + width; i += spacing) {
                lines.push(
                    <Line
                        key={`louver-${i}`}
                        points={[i, y, i, y + height]}
                        stroke={styles.LOUVER_COLOR}
                        strokeWidth={0.5}
                        opacity={0.5}
                    />
                );
            }
            return (
                <Group>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#FFFFFF"
                        stroke={styles.PROFIL_STROKE}
                        strokeWidth={0.5}
                    />
                    {lines}
                    {renderLabel('Lambiri')}
                </Group>
            );
        } else if (dolguTipi === 'BOS') {
            return (
                <Group>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#FFFFFF"
                        stroke="#CCCCCC"
                        strokeWidth={1}
                    />
                    {renderLabel('Boş')}
                </Group>
            );
        } else if (dolguTipi === 'TEK_CAM') {
            // Single Glass - Light Blue, Single Border
            return (
                <Group>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#E0F7FA" // Very light cyan
                        stroke="#4FC3F7" // Light blue border
                        strokeWidth={1}
                    />
                    {renderLabel('Tek Cam')}
                </Group>
            );
        } else if (dolguTipi === 'CIFT_CAM') {
            // Double Glass - Standard Blue, Double Border
            return (
                <Group>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#B3E5FC" // Light blue
                        stroke="#039BE5" // Stronger blue border
                        strokeWidth={2}
                    />
                    {/* Inner border effect */}
                    <Rect
                        x={x + 4}
                        y={y + 4}
                        width={width - 8}
                        height={height - 8}
                        stroke="#039BE5"
                        strokeWidth={1}
                        opacity={0.5}
                    />
                    {renderLabel('Çift Cam')}
                </Group>
            );
        } else if (dolguTipi === 'BUZLU_TEK_CAM') {
            // Frosted Single - Hashed pattern
            const spacing = 20;
            const lines = [];
            // Simple diagonal hatching
            for (let i = -height; i < width; i += spacing) {
                // Determine start and end points for lines within the rect box
                // This is a naive implementation; drawing a larger group and clipping would be cleaner but complex in Konva without ClipGroup
                // Instead, simply draw lines and let them be clipped by the containing group if needed, or just draw inside.
                // For simplicity in this renderer: just draw lines that might overflow slightly visually if not careful, 
                // but since we are just visualizing, we can draw lines across.

                // Let's use a simpler pattern: dots or small randomized lines for "Frosted" look, or just a texture image.
                // Or simplified diagonal lines:
                lines.push(
                    <Line
                        key={`frosted-${i}`}
                        points={[x + i, y, x + i + height, y + height]}
                        stroke="#81D4FA"
                        strokeWidth={1}
                        opacity={0.6}
                    />
                );
            }

            return (
                <Group clipX={x} clipY={y} clipWidth={width} clipHeight={height}>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#E0F7FA"
                        stroke="#4FC3F7"
                        strokeWidth={1}
                    />
                    {lines}
                    {renderLabel('Buzlu Tek')}
                </Group>
            );
        } else if (dolguTipi === 'BUZLU_CIFT_CAM') {
            // Frosted Double - Hashed pattern + Double Border
            const spacing = 20;
            const lines = [];
            for (let i = -height; i < width; i += spacing) {
                lines.push(
                    <Line
                        key={`frosted-dbl-${i}`}
                        points={[x + i, y, x + i + height, y + height]}
                        stroke="#039BE5"
                        strokeWidth={1}
                        opacity={0.3}
                    />
                );
            }

            return (
                <Group clipX={x} clipY={y} clipWidth={width} clipHeight={height}>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#B3E5FC"
                        stroke="#039BE5"
                        strokeWidth={2}
                    />
                    {lines}
                    {/* Inner border moved to front or inside group? Inner border needs to be visible over fill */}
                    <Rect
                        x={x + 4}
                        y={y + 4}
                        width={width - 8}
                        height={height - 8}
                        stroke="#039BE5"
                        strokeWidth={1}
                        opacity={0.6}
                    />
                    {renderLabel('Buzlu Çift')}
                </Group>
            );
        } else if (dolguTipi === 'ISICAM') {
            // Isıcam (Klasik) - Standard Double Glass styling
            return (
                <Group>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#B3E5FC" // Light blue (Same as CIFT_CAM)
                        stroke="#0277BD" // Slightly darker border
                        strokeWidth={2}
                    />
                    {/* Double border */}
                    <Rect
                        x={x + 4}
                        y={y + 4}
                        width={width - 8}
                        height={height - 8}
                        stroke="#0277BD"
                        strokeWidth={1}
                        opacity={0.5}
                    />
                    {renderLabel('Isıcam')}
                </Group>
            );
        } else if (dolguTipi === 'SINERJI_ISICAM') {
            // Sinerji Isıcam - Teal/Green tint
            return (
                <Group>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#E0F2F1" // Light Teal
                        stroke="#00695C" // Teal border
                        strokeWidth={2}
                    />
                    <Rect
                        x={x + 4}
                        y={y + 4}
                        width={width - 8}
                        height={height - 8}
                        stroke="#00695C"
                        strokeWidth={1}
                        opacity={0.5}
                    />
                    {renderLabel('Sinerji Isıcam')}
                </Group>
            );
        } else if (dolguTipi === 'BUZLU_ISICAM') {
            // Buzlu Isıcam - Double Glass with Frost
            const spacing = 20;
            const lines = [];
            for (let i = -height; i < width; i += spacing) {
                lines.push(
                    <Line
                        key={`frosted-isicam-${i}`}
                        points={[x + i, y, x + i + height, y + height]}
                        stroke="#0277BD"
                        strokeWidth={1}
                        opacity={0.3}
                    />
                );
            }
            return (
                <Group clipX={x} clipY={y} clipWidth={width} clipHeight={height}>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#B3E5FC"
                        stroke="#0277BD"
                        strokeWidth={2}
                    />
                    {lines}
                    <Rect
                        x={x + 4}
                        y={y + 4}
                        width={width - 8}
                        height={height - 8}
                        stroke="#0277BD"
                        strokeWidth={1}
                        opacity={0.6}
                    />
                    {renderLabel('Buzlu Isıcam')}
                </Group>
            );
        } else {
            // Fallback
            return (
                <Group>
                    <Rect
                        x={x}
                        y={y}
                        width={width}
                        height={height}
                        fill="#87CEEB"
                        stroke="#4682B4"
                        strokeWidth={1}
                    />
                    {renderLabel('Cam')}
                </Group>
            );
        }
    };

    return (
        <Group {...selectable(dolgu, view)}>
            {renderContent()}
            {renderSelection(dolgu, position, view)}
        </Group>
    );
}

/**
 * Render hinges for VASISTAS (at bottom)
 */
function renderMenteseVasistas(count: number, x: number, y: number, width: number, height: number) {
    const menteseWidth = 20;
    const menteseHeight = 20;

    // Menteşeler altta, yatay olarak dağıtılmış
    const spacing = width / (count + 1);
    const menteseler = [];

    for (let i = 1; i <= count; i++) {
        const menteseX = x + spacing * i - menteseWidth / 2;
        const menteseY = y + height;
        menteseler.push(
            <KonvaImage
                key={`mentese-vasistas-${i}`}
                image={menteseImage}
                x={menteseX}
                y={menteseY}
                width={menteseWidth}
                height={menteseHeight}
                rotation={90}
                offsetX={menteseWidth / 2}
                offsetY={menteseHeight / 2}
            />
        );
    }

    return <Group>{menteseler}</Group>;
}

/**
 * Render handle for VASISTAS (at top center)
 */
function renderKolVasistas(x: number, y: number, width: number, _height: number, kanatTipi: 'PENCERE' | 'KAPI') {
    const kolWidth = 25;
    const kolHeight = 25;

    // Kol üstte ortada
    const kolX = x + width / 2 - 5;
    const kolY = y + kolHeight * 3 / 4;

    const kolImage = kanatTipi === 'PENCERE' ? pencereKoluImage : kapiKoluImage;

    return (
        <KonvaImage
            image={kolImage}
            x={kolX}
            y={kolY}
            width={kolWidth}
            height={kolHeight}
            rotation={90}
            offsetX={kolWidth / 2}
            offsetY={kolHeight / 2}
        />
    );
}
