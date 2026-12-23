import React from 'react';
import { Layer, Arrow, Text, Line } from 'react-konva';
import { ICizimParcasi, Kayit } from '../../types';

interface DimensionArrowsProps {
    windowWidth: number;    // mm cinsinden
    windowHeight: number;   // mm cinsinden
    canvasWidth: number;    // px cinsinden
    canvasHeight: number;   // px cinsinden
    offsetX?: number;       // Canvas'ın başlangıç X pozisyonu
    offsetY?: number;       // Canvas'ın başlangıç Y pozisyonu
    windowData?: ICizimParcasi; // Tüm pencere verisini al (iç ölçüler için)
}

export const DimensionArrows: React.FC<DimensionArrowsProps> = ({
    windowWidth,
    windowHeight,
    canvasWidth,
    canvasHeight,
    offsetX = 50,
    offsetY = 50,
    windowData,
}) => {
    const dimensionColor = '#D32F2F'; // Kırmızı renk
    const arrowSize = 8;
    const fontSize = 14;
    const fontFamily = 'Arial';

    // Offsets for dimension lines
    // overall: En dıştaki toplam ölçü
    // chain: İçteki parçalı ölçü
    const CHAIN_OFFSET = 30;
    const OVERALL_OFFSET = 60;

    // Ana yatay ve dikey ölçü çizgileri (Overall)
    const horizontalDimY = offsetY - OVERALL_OFFSET;
    const startX = offsetX;
    const endX = offsetX + canvasWidth;

    const verticalDimX = offsetX - OVERALL_OFFSET;
    const startY = offsetY;
    const endY = offsetY + canvasHeight;

    // Function to collect split points
    const collectSplitPoints = (
        parca: ICizimParcasi,
        currentX: number,
        currentY: number,
        currentWidth: number,
        currentHeight: number,
        verticalPoints: Set<number>,   // Collects Y coordinates for vertical rendering (Horizontal splits)
        horizontalPoints: Set<number>  // Collects X coordinates for horizontal rendering (Vertical splits)
    ) => {
        if (parca.tip === 'KASA') {
            const kasa = parca as any;
            if (kasa.icerik) {
                collectSplitPoints(
                    kasa.icerik,
                    currentX, // Profil kalınlığını yoksay
                    currentY, // Profil kalınlığını yoksay
                    currentWidth, // Profil kalınlığını yoksay
                    currentHeight, // Profil kalınlığını yoksay
                    verticalPoints,
                    horizontalPoints
                );
            }
        } else if (parca.tip === 'KAYIT') {
            const kayit = parca as Kayit;

            if (kayit.yon === 'YATAY') {
                const splitRatio = kayit.splitOffset !== undefined
                    ? kayit.splitOffset / kayit.yukseklik
                    : kayit.oran;

                const splitY = currentY + currentHeight * splitRatio;
                // Add relative Y position (mm calculation will be done later based on ratio)
                // We store absolute pixel coordinates here
                verticalPoints.add(splitY);

                if (kayit.parca1) {
                    collectSplitPoints(
                        kayit.parca1,
                        currentX,
                        currentY,
                        currentWidth,
                        currentHeight * splitRatio, // Approximate excluding thickness for simplicity in recursive traversal
                        verticalPoints,
                        horizontalPoints
                    );
                }
                if (kayit.parca2) {
                    collectSplitPoints(
                        kayit.parca2,
                        currentX,
                        splitY,
                        currentWidth,
                        currentHeight * (1 - splitRatio),
                        verticalPoints,
                        horizontalPoints
                    );
                }
            } else if (kayit.yon === 'DIKEY') {
                const splitRatio = kayit.splitOffset !== undefined
                    ? kayit.splitOffset / kayit.genislik
                    : kayit.oran;

                const splitX = currentX + currentWidth * splitRatio;
                horizontalPoints.add(splitX);

                if (kayit.parca1) {
                    collectSplitPoints(
                        kayit.parca1,
                        currentX,
                        currentY,
                        currentWidth * splitRatio,
                        currentHeight,
                        verticalPoints,
                        horizontalPoints
                    );
                }
                if (kayit.parca2) {
                    collectSplitPoints(
                        kayit.parca2,
                        splitX,
                        currentY,
                        currentWidth * (1 - splitRatio),
                        currentHeight,
                        verticalPoints,
                        horizontalPoints
                    );
                }
            }
        } else if (parca.tip === 'KANAT') {
            // Kanat içeriğine de bakmalı
            const kanat = parca as any; // Using any to avoid type check issues if Kanat type definition varies
            if (kanat.icerik) {
                collectSplitPoints(
                    kanat.icerik,
                    currentX, // Profil kalınlığını yoksay
                    currentY, // Profil kalınlığını yoksay
                    currentWidth, // Profil kalınlığını yoksay
                    currentHeight, // Profil kalınlığını yoksay
                    verticalPoints,
                    horizontalPoints
                );
            }
        }
    };

    const verticalSplitPoints = new Set<number>(); // Y coordinates
    const horizontalSplitPoints = new Set<number>(); // X coordinates

    if (windowData) {
        collectSplitPoints(windowData, offsetX, offsetY, canvasWidth, canvasHeight, verticalSplitPoints, horizontalSplitPoints);
    }

    // Convert Sets to sorted Arrays and add start/end points
    const yPoints = Array.from(verticalSplitPoints).sort((a, b) => a - b);
    const xPoints = Array.from(horizontalSplitPoints).sort((a, b) => a - b);

    // If we have splits, we include start and end points to form segments
    const hasHorizontalSplits = yPoints.length > 0;
    const hasVerticalSplits = xPoints.length > 0;

    const allYPoints = [startY, ...yPoints, endY];
    const allXPoints = [startX, ...xPoints, endX];

    // Helper to render a dimension line with arrows and text
    const renderDimensionLine = (
        p1: { x: number, y: number },
        p2: { x: number, y: number },
        textValue: number,
        isVertical: boolean,
        key: string
    ) => {
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;

        return (
            <React.Fragment key={key}>
                <Arrow
                    points={[p1.x, p1.y, p2.x, p2.y]}
                    stroke={dimensionColor}
                    fill={dimensionColor}
                    strokeWidth={1}
                    pointerLength={arrowSize}
                    pointerWidth={arrowSize}
                    pointerAtBeginning={true}
                />
                <Text
                    x={isVertical ? p1.x - 25 : midX - 20}
                    y={isVertical ? midY + 10 : p1.y - 20}
                    text={Math.round(textValue).toString()}
                    fontSize={fontSize}
                    fontFamily={fontFamily}
                    fill={dimensionColor}
                    fontStyle='bold'
                    rotation={isVertical ? -90 : 0}
                />
                {/* Boundary lines */}
                <Line
                    points={isVertical
                        ? [p1.x, p1.y, p1.x + 10, p1.y]
                        : [p1.x, p1.y, p1.x, p1.y + 10]
                    }
                    stroke={dimensionColor}
                    strokeWidth={1}
                />
                <Line
                    points={isVertical
                        ? [p2.x, p2.y, p2.x + 10, p2.y]
                        : [p2.x, p2.y, p2.x, p2.y + 10]
                    }
                    stroke={dimensionColor}
                    strokeWidth={1}
                />
            </React.Fragment>
        );
    };

    return (
        <Layer>
            {/* OVERALL WIDTH (TOP) */}
            <Line
                points={[startX, horizontalDimY, endX, horizontalDimY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />
            {/* Boundary Lines for Overall Width */}
            <Line
                points={[startX, horizontalDimY, startX, offsetY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />
            <Line
                points={[endX, horizontalDimY, endX, offsetY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />
            <Arrow
                points={[startX + arrowSize * 2, horizontalDimY, startX, horizontalDimY]}
                stroke={dimensionColor}
                fill={dimensionColor}
                strokeWidth={1}
                pointerLength={arrowSize}
                pointerWidth={arrowSize}
            />
            <Arrow
                points={[endX - arrowSize * 2, horizontalDimY, endX, horizontalDimY]}
                stroke={dimensionColor}
                fill={dimensionColor}
                strokeWidth={1}
                pointerLength={arrowSize}
                pointerWidth={arrowSize}
            />
            <Text
                x={(startX + endX) / 2 - 20}
                y={horizontalDimY - 20}
                text={windowWidth.toString()}
                fontSize={fontSize}
                fontFamily={fontFamily}
                fill={dimensionColor}
                fontStyle='bold'
            />

            {/* OVERALL HEIGHT (LEFT) */}
            <Line
                points={[verticalDimX, startY, verticalDimX, endY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />
            {/* Boundary Lines for Overall Height */}
            <Line
                points={[verticalDimX, startY, offsetX, startY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />
            <Line
                points={[verticalDimX, endY, offsetX, endY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />
            <Arrow
                points={[verticalDimX, startY + arrowSize * 2, verticalDimX, startY]}
                stroke={dimensionColor}
                fill={dimensionColor}
                strokeWidth={1}
                pointerLength={arrowSize}
                pointerWidth={arrowSize}
            />
            <Arrow
                points={[verticalDimX, endY - arrowSize * 2, verticalDimX, endY]}
                stroke={dimensionColor}
                fill={dimensionColor}
                strokeWidth={1}
                pointerLength={arrowSize}
                pointerWidth={arrowSize}
            />
            <Text
                x={verticalDimX - 25}
                y={(startY + endY) / 2 + 20}
                text={windowHeight.toString()}
                fontSize={fontSize}
                fontFamily={fontFamily}
                fill={dimensionColor}
                fontStyle='bold'
                rotation={-90}
            />

            {/* CHAIN DIMENSIONS (WIDTH) - If Vertical Splits exist */}
            {hasVerticalSplits && (
                <>
                    {/* Horizontal Chain Line */}
                    <Line
                        points={[startX, offsetY - CHAIN_OFFSET, endX, offsetY - CHAIN_OFFSET]}
                        stroke={dimensionColor}
                        strokeWidth={1}
                    />
                    {allXPoints.map((px, i) => {
                        if (i === allXPoints.length - 1) return null;
                        const nextPx = allXPoints[i + 1];
                        const segmentWidthPx = nextPx - px;
                        const segmentWidthMm = (segmentWidthPx / canvasWidth) * windowWidth;

                        return renderDimensionLine(
                            { x: px, y: offsetY - CHAIN_OFFSET },
                            { x: nextPx, y: offsetY - CHAIN_OFFSET },
                            segmentWidthMm,
                            false,
                            `chain-w-${i}`
                        );
                    })}
                    {/* Projection Lines for Splits */}
                    {xPoints.map((px, i) => (
                        <Line
                            key={`proj-w-${i}`}
                            points={[px, offsetY - CHAIN_OFFSET, px, offsetY]}
                            stroke={dimensionColor}
                            strokeWidth={1}
                            dash={[4, 4]}
                            opacity={0.5}
                        />
                    ))}
                </>
            )}

            {/* CHAIN DIMENSIONS (HEIGHT) - If Horizontal Splits exist */}
            {hasHorizontalSplits && (
                <>
                    {/* Vertical Chain Line */}
                    <Line
                        points={[offsetX - CHAIN_OFFSET, startY, offsetX - CHAIN_OFFSET, endY]}
                        stroke={dimensionColor}
                        strokeWidth={1}
                    />
                    {allYPoints.map((py, i) => {
                        if (i === allYPoints.length - 1) return null;
                        const nextPy = allYPoints[i + 1];
                        const segmentHeightPx = nextPy - py;
                        const segmentHeightMm = (segmentHeightPx / canvasHeight) * windowHeight;

                        return renderDimensionLine(
                            { x: offsetX - CHAIN_OFFSET, y: py },
                            { x: offsetX - CHAIN_OFFSET, y: nextPy },
                            segmentHeightMm,
                            true,
                            `chain-h-${i}`
                        );
                    })}
                    {/* Projection Lines for Splits */}
                    {yPoints.map((py, i) => (
                        <Line
                            key={`proj-h-${i}`}
                            points={[offsetX - CHAIN_OFFSET, py, offsetX, py]}
                            stroke={dimensionColor}
                            strokeWidth={1}
                            dash={[4, 4]}
                            opacity={0.5}
                        />
                    ))}
                </>
            )}

        </Layer>
    );
};
