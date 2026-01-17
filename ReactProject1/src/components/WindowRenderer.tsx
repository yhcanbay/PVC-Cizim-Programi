import React from 'react';
import { Rect, Group, Line, Text } from 'react-konva';
import { ICizimParcasi, Kasa, Kayit, Kanat, Dolgu, Position } from '../types';

interface WindowRendererProps {
    parca: ICizimParcasi;
    position: Position;
    onFillClick?: (id: string, x: number, y: number) => void;
}

const PROFIL_KALINLIK = 40; // Profile thickness in pixels
const KAYIT_KALINLIK = 20; // Split divider thickness

/**
 * Recursive component to render window parts
 * Pencere parçalarını render etmek için özyinelemeli bileşen
 */
export const WindowRenderer: React.FC<WindowRendererProps> = ({ parca, position, onFillClick }) => {

    // Render based on component type (Composite Pattern)
    switch (parca.tip) {
        case 'KASA':
            return renderKasa(parca as Kasa, position, onFillClick);

        case 'KAYIT':
            return renderKayit(parca as Kayit, position, onFillClick);

        case 'KANAT':
            return renderKanat(parca as Kanat, position, onFillClick);

        case 'DOLGU':
            return renderDolgu(parca as Dolgu, position, onFillClick);

        default:
            return null;
    }
};

/**
 * Render Frame (Kasa) with profile borders
 */
function renderKasa(kasa: Kasa, position: Position, onFillClick?: (id: string, x: number, y: number) => void) {
    const { x, y, width, height } = position;

    return (
        <Group>
            {/* Outer frame profile */}
            <Rect
                x={x}
                y={y}
                width={width}
                height={height}
                fill="#8B4513"
                stroke="#654321"
                strokeWidth={2}
            />

            {/* Inner area */}
            <Rect
                x={x + PROFIL_KALINLIK}
                y={y + PROFIL_KALINLIK}
                width={width - 2 * PROFIL_KALINLIK}
                height={height - 2 * PROFIL_KALINLIK}
                fill="#F5F5DC"
            />

            {/* Profile series label */}
            <Text
                x={x + 5}
                y={y + 5}
                text={kasa.profilSerisi}
                fontSize={12}
                fill="white"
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
            />
        </Group>
    );
}

/**
 * Render Split (Kayıt) - divides area into two parts
 */
function renderKayit(kayit: Kayit, position: Position, onFillClick?: (id: string, x: number, y: number) => void) {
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
                />

                {/* Divider profile */}
                <Rect
                    x={x}
                    y={splitY - KAYIT_KALINLIK / 2}
                    width={width}
                    height={KAYIT_KALINLIK}
                    fill="#8B4513"
                    stroke="#654321"
                    strokeWidth={1}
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
                />

                {/* Divider profile */}
                <Rect
                    x={splitX - KAYIT_KALINLIK / 2}
                    y={y}
                    width={KAYIT_KALINLIK}
                    height={height}
                    fill="#8B4513"
                    stroke="#654321"
                    strokeWidth={1}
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
                />
            </Group>
        );
    }
}

/**
 * Render Sash (Kanat) with opening direction indicator
 */
function renderKanat(kanat: Kanat, position: Position, onFillClick?: (id: string, x: number, y: number) => void) {
    const { x, y, width, height } = position;
    const { acilimYonu } = kanat;

    return (
        <Group>
            {/* Sash frame profile */}
            <Rect
                x={x}
                y={y}
                width={width}
                height={height}
                fill="#A0522D"
                stroke="#654321"
                strokeWidth={2}
            />

            {/* Inner area */}
            <Rect
                x={x + PROFIL_KALINLIK}
                y={y + PROFIL_KALINLIK}
                width={width - 2 * PROFIL_KALINLIK}
                height={height - 2 * PROFIL_KALINLIK}
                fill="#DEB887"
            />

            {/* Opening direction indicator */}
            {renderAcilimGostergesi(acilimYonu, x, y, width, height)}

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
            />
        </Group>
    );
}

/**
 * Render opening direction indicator for sash
 */
function renderAcilimGostergesi(yon: 'SAG' | 'SOL' | 'CIFT', x: number, y: number, width: number, height: number) {

    if (yon === 'SAG') {
        // Right opening - diagonal line from top-left to bottom-right
        return (
            <Line
                points={[x + PROFIL_KALINLIK, y + PROFIL_KALINLIK, x + width - PROFIL_KALINLIK, y + height - PROFIL_KALINLIK]}
                stroke="#654321"
                strokeWidth={2}
                dash={[10, 5]}
            />
        );
    } else if (yon === 'SOL') {
        // Left opening - diagonal line from top-right to bottom-left
        return (
            <Line
                points={[x + width - PROFIL_KALINLIK, y + PROFIL_KALINLIK, x + PROFIL_KALINLIK, y + height - PROFIL_KALINLIK]}
                stroke="#654321"
                strokeWidth={2}
                dash={[10, 5]}
            />
        );
    } else {
        // Double opening - both diagonals
        return (
            <Group>
                <Line
                    points={[x + PROFIL_KALINLIK, y + PROFIL_KALINLIK, x + width - PROFIL_KALINLIK, y + height - PROFIL_KALINLIK]}
                    stroke="#654321"
                    strokeWidth={2}
                    dash={[10, 5]}
                />
                <Line
                    points={[x + width - PROFIL_KALINLIK, y + PROFIL_KALINLIK, x + PROFIL_KALINLIK, y + height - PROFIL_KALINLIK]}
                    stroke="#654321"
                    strokeWidth={2}
                    dash={[10, 5]}
                />
            </Group>
        );
    }
}

/**
 * Render Fill (Dolgu) - glass or filling area
 */
function renderDolgu(dolgu: Dolgu, position: Position, onFillClick?: (id: string, x: number, y: number) => void) {
    const { x, y, width, height } = position;
    const { dolguTipi } = dolgu;

    let fillColor = '#ADD8E6'; // Light blue for glass (CAM)

    if (dolguTipi === 'LAMBIRI') {
        fillColor = '#F0E68C'; // Khaki for louver
    } else if (dolguTipi === 'BOS') {
        fillColor = '#FFFFFF'; // White for empty
    }

    return (
        <Rect
            x={x}
            y={y}
            width={width}
            height={height}
            fill={fillColor}
            stroke="#4682B4"
            strokeWidth={1}
            opacity={0.7}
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
        />
    );
}
