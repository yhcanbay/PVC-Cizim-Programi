import React from 'react';
import { Rect, Group, Line, Text, Path, Image as KonvaImage } from 'react-konva';
import { ICizimParcasi, Kasa, Kayit, Kanat, Dolgu, Position, ProfilRengi } from '../types';
import menteseIcon from '../assets/mentese.png';
import kapiKoluIcon from '../assets/kapi_kolu.png';
import pencereKoluIcon from '../assets/pencere_kolu.png';

interface WindowRendererProps {
    parca: ICizimParcasi;
    position: Position;
    onFillClick?: (id: string, x: number, y: number) => void;
    // Color passed down from root or parent
    profileColor?: ProfilRengi;
}


// Load images once at module level
const menteseImage = new window.Image();
menteseImage.src = menteseIcon;

const kapiKoluImage = new window.Image();
kapiKoluImage.src = kapiKoluIcon;

const pencereKoluImage = new window.Image();
pencereKoluImage.src = pencereKoluIcon;

const PROFIL_KALINLIK = 20; // Profile thickness in pixels
const KAYIT_KALINLIK = 20; // Split divider thickness

// Visual Style Constants Generator
const getStyles = (color: ProfilRengi = 'BEYAZ') => {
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

/**
 * Recursive component to render window parts
 * Pencere parçalarını render etmek için özyinelemeli bileşen
 */
export const WindowRenderer: React.FC<WindowRendererProps> = ({ parca, position, onFillClick, profileColor }) => {

    // Determine effective color
    // If this is the root KASA, it likely has the color. Use it.
    // Otherwise use prop passed down.
    // Default to BEYAZ if nothing found.
    let effectiveColor = profileColor || 'BEYAZ';

    if (parca.tip === 'KASA') {
        const kasa = parca as Kasa;
        if (kasa.profilRengi) {
            effectiveColor = kasa.profilRengi;
        }
    }

    const styles = getStyles(effectiveColor);

    // Render based on component type (Composite Pattern)
    switch (parca.tip) {
        case 'KASA':
            return renderKasa(parca as Kasa, position, styles, effectiveColor, onFillClick);

        case 'KAYIT':
            return renderKayit(parca as Kayit, position, styles, effectiveColor, onFillClick);

        case 'KANAT':
            return renderKanat(parca as Kanat, position, styles, effectiveColor, onFillClick);

        case 'DOLGU':
            return renderDolgu(parca as Dolgu, position, styles, onFillClick);

        default:
            return null;
    }
};

/**
 * Render Frame (Kasa) with profile borders
 */
function renderKasa(kasa: Kasa, position: Position, styles: any, color: ProfilRengi, onFillClick?: (id: string, x: number, y: number) => void) {
    const { x, y, width, height } = position;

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

            {/* Render inner content */}
            <WindowRenderer
                parca={kasa.icerik}
                position={{
                    x: x + PROFIL_KALINLIK,
                    y: y + PROFIL_KALINLIK,
                    width: width - 2 * PROFIL_KALINLIK,
                    height: height - 2 * PROFIL_KALINLIK,
                }}
                onFillClick={onFillClick}
                profileColor={color}
            />
        </Group>
    );
}

/**
 * Render Split (Kayıt) - divides area into two parts
 */
function renderKayit(kayit: Kayit, position: Position, styles: any, color: ProfilRengi, onFillClick?: (id: string, x: number, y: number) => void) {
    const { x, y, width, height } = position;
    const { yon, oran, parca1, parca2, splitOffset } = kayit;

    // Calculate ratio from splitOffset if available, otherwise use oran
    let effectiveRatio = oran;
    if (splitOffset !== undefined) {
        if (yon === 'YATAY') {
            // Horizontal split: splitOffset is distance from top in mm
            effectiveRatio = splitOffset / kayit.yukseklik;
        } else {
            // Vertical split: splitOffset is distance from left in mm
            effectiveRatio = splitOffset / kayit.genislik;
        }
    }

    if (yon === 'YATAY') {
        // Horizontal split
        const splitY = y + height * effectiveRatio;

        return (
            <Group>
                {/* Top part */}
                <WindowRenderer
                    parca={parca1}
                    position={{
                        x,
                        y,
                        width,
                        height: height * effectiveRatio - KAYIT_KALINLIK / 2,
                    }}
                    onFillClick={onFillClick}
                    profileColor={color}
                />

                {/* Divider profile - Solid Rect is fine here as it's a bar */}
                <Rect
                    x={x}
                    y={splitY - KAYIT_KALINLIK / 2}
                    width={width}
                    height={KAYIT_KALINLIK}
                    fill={styles.PROFIL_FILL}
                    stroke={styles.PROFIL_STROKE}
                    strokeWidth={styles.PROFIL_STROKE_WIDTH}
                />

                {/* Bottom part */}
                <WindowRenderer
                    parca={parca2}
                    position={{
                        x,
                        y: splitY + KAYIT_KALINLIK / 2,
                        width,
                        height: height * (1 - effectiveRatio) - KAYIT_KALINLIK / 2,
                    }}
                    onFillClick={onFillClick}
                    profileColor={color}
                />
            </Group>
        );
    } else {
        // Vertical split
        const splitX = x + width * effectiveRatio;

        return (
            <Group>
                {/* Divider profile - drawn first so sashes appear on top */}
                <Rect
                    x={splitX - KAYIT_KALINLIK / 2}
                    y={y}
                    width={KAYIT_KALINLIK}
                    height={height}
                    fill={styles.PROFIL_FILL}
                    stroke={styles.PROFIL_STROKE}
                    strokeWidth={styles.PROFIL_STROKE_WIDTH}
                />

                {/* Left part */}
                <WindowRenderer
                    parca={parca1}
                    position={{
                        x,
                        y,
                        width: width * effectiveRatio - KAYIT_KALINLIK / 2,
                        height,
                    }}
                    onFillClick={onFillClick}
                    profileColor={color}
                />

                {/* Right part */}
                <WindowRenderer
                    parca={parca2}
                    position={{
                        x: splitX + KAYIT_KALINLIK / 2,
                        y,
                        width: width * (1 - effectiveRatio) - KAYIT_KALINLIK / 2,
                        height,
                    }}
                    onFillClick={onFillClick}
                    profileColor={color}
                />
            </Group>
        );
    }
}

/**
 * Render Sash (Kanat) with opening direction indicator
 */
function renderKanat(kanat: Kanat, position: Position, styles: any, color: ProfilRengi, onFillClick?: (id: string, x: number, y: number) => void) {
    const { x, y, width, height } = position;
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
        <Group>
            {/* Sash frame profile - Hollow */}
            <Path
                data={createHollowRectPath(x, y, width, height, PROFIL_KALINLIK)}
                fill={styles.PROFIL_FILL}
                stroke={styles.PROFIL_STROKE}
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

            {/* Render inner content */}
            <WindowRenderer
                parca={kanat.icerik}
                position={{
                    x: x + PROFIL_KALINLIK,
                    y: y + PROFIL_KALINLIK,
                    width: width - 2 * PROFIL_KALINLIK,
                    height: height - 2 * PROFIL_KALINLIK,
                }}
                onFillClick={onFillClick}
                profileColor={color}
            />

            {/* Opening direction indicator - drawn last to be on top */}
            {renderAcilimGostergesi(acilimYonu, x, y, width, height, styles)}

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
        </Group>
    );
}

/**
 * Render opening direction indicator for sash
 */
function renderAcilimGostergesi(yon: 'SAG' | 'SOL' | 'SAGA_CIFT' | 'SOLA_CIFT' | 'VASISTAS', x: number, y: number, width: number, height: number, styles: any) {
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
function renderDolgu(dolgu: Dolgu, position: Position, styles: any, onFillClick?: (id: string, x: number, y: number) => void) {
    const { x, y, width, height } = position;
    const { dolguTipi } = dolgu;

    const renderContent = () => {
        if (dolguTipi === 'LAMBIRI') {
            // Louver pattern (Vertical lines)
            // Taramalar arası mesafe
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
                </Group>
            );
        } else if (dolguTipi === 'BOS') {
            // Empty area - pure white
            return (
                <Rect
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    fill="#FFFFFF"
                    stroke="#CCCCCC"
                    strokeWidth={1}
                />
            );
        } else {
            // Default CAM (Glass) - medium blue color
            return (
                <Rect
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    fill="#87CEEB"
                    stroke="#4682B4"
                    strokeWidth={1}
                />
            );
        }
    };

    return (
        <Group
            onClick={(e) => {
                if (onFillClick) {
                    const stage = e.target.getStage();
                    if (stage) {
                        const pointerPos = stage.getPointerPosition();
                        if (pointerPos) {
                            onFillClick(dolgu.id, pointerPos.x, pointerPos.y);
                        }
                    }
                }
            }}
            onTap={(e) => {
                // For touch devices
                if (onFillClick) {
                    const stage = e.target.getStage();
                    if (stage) {
                        const pointerPos = stage.getPointerPosition();
                        if (pointerPos) {
                            onFillClick(dolgu.id, pointerPos.x, pointerPos.y);
                        }
                    }
                }
            }}
        >
            {renderContent()}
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
function renderKolVasistas(x: number, y: number, width: number, height: number, kanatTipi: 'PENCERE' | 'KAPI') {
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
