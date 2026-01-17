import React from 'react';
import { Rect, Group, Line, Text, Path } from 'react-konva';
import { ICizimParcasi, Kasa, Kayit, Kanat, Dolgu, Position, ProfilRengi } from '../types';

interface WindowRendererProps {
    parca: ICizimParcasi;
    position: Position;
    onFillClick?: (id: string, x: number, y: number) => void;
    // Color passed down from root or parent
    profileColor?: ProfilRengi;
}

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

            {/* Profile series label */}
            <Text
                x={x + 5}
                y={y + 5}
                text={kasa.profilSerisi === 'WINAS_60' ? 'Winas 60mm' : 'Winas 70mm'}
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

                {/* Divider profile */}
                <Rect
                    x={splitX - KAYIT_KALINLIK / 2}
                    y={y}
                    width={KAYIT_KALINLIK}
                    height={height}
                    fill={styles.PROFIL_FILL}
                    stroke={styles.PROFIL_STROKE}
                    strokeWidth={styles.PROFIL_STROKE_WIDTH}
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
    let acilimYonu: 'SAG' | 'SOL' | 'CIFT' = 'SAG';
    if (kanatTipi === 'PENCERE' && pencereAcilimTipi) {
        if (pencereAcilimTipi === 'SAGA_TEK' || pencereAcilimTipi === 'SAGA_CIFT') {
            acilimYonu = 'SAG';
        } else {
            acilimYonu = 'SOL';
        }
        if (pencereAcilimTipi === 'SAGA_CIFT' || pencereAcilimTipi === 'SOLA_CIFT') {
            acilimYonu = 'CIFT';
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

            {/* Opening direction indicator */}
            {renderAcilimGostergesi(acilimYonu, x, y, width, height, styles)}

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
        </Group>
    );
}

/**
 * Render opening direction indicator for sash
 */
function renderAcilimGostergesi(yon: 'SAG' | 'SOL' | 'CIFT', x: number, y: number, width: number, height: number, styles: any) {
    const dashStyle = [5, 5]; // Thinner, frequent dashes

    if (yon === 'SAG') {
        return (
            <Line
                points={[x + PROFIL_KALINLIK, y + PROFIL_KALINLIK, x + width - PROFIL_KALINLIK, y + height - PROFIL_KALINLIK]}
                stroke={styles.SASH_INDICATOR_STROKE}
                strokeWidth={1}
                dash={dashStyle}
            />
        );
    } else if (yon === 'SOL') {
        return (
            <Line
                points={[x + width - PROFIL_KALINLIK, y + PROFIL_KALINLIK, x + PROFIL_KALINLIK, y + height - PROFIL_KALINLIK]}
                stroke={styles.SASH_INDICATOR_STROKE}
                strokeWidth={1}
                dash={dashStyle}
            />
        );
    } else {
        return (
            <Group>
                <Line
                    points={[x + PROFIL_KALINLIK, y + PROFIL_KALINLIK, x + width - PROFIL_KALINLIK, y + height - PROFIL_KALINLIK]}
                    stroke={styles.SASH_INDICATOR_STROKE}
                    strokeWidth={1}
                    dash={dashStyle}
                />
                <Line
                    points={[x + width - PROFIL_KALINLIK, y + PROFIL_KALINLIK, x + PROFIL_KALINLIK, y + height - PROFIL_KALINLIK]}
                    stroke={styles.SASH_INDICATOR_STROKE}
                    strokeWidth={1}
                    dash={dashStyle}
                />
            </Group>
        );
    }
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
            return (
                <Rect
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    fill="#FFFFFF"
                    stroke={styles.PROFIL_STROKE}
                    strokeWidth={0.5}
                />
            );
        } else {
            // Default CAM (Glass)
            // As per request, this should now be mostly empty/transparent
            // But we keep GLASS_STROKE to show the boundary of the glass pane
            return (
                <Rect
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    fill={styles.GLASS_FILL}
                    stroke={styles.GLASS_STROKE}
                    strokeWidth={0.5}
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
