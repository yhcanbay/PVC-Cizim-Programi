import React from 'react';
import { Layer, Arrow, Text, Line } from 'react-konva';

interface DimensionArrowsProps {
    windowWidth: number;    // mm cinsinden
    windowHeight: number;   // mm cinsinden
    canvasWidth: number;    // px cinsinden
    canvasHeight: number;   // px cinsinden
    offsetX?: number;       // Canvas'ın başlangıç X pozisyonu
    offsetY?: number;       // Canvas'ın başlangıç Y pozisyonu
}

export const DimensionArrows: React.FC<DimensionArrowsProps> = ({
    windowWidth,
    windowHeight,
    canvasWidth,
    canvasHeight,
    offsetX = 50,
    offsetY = 50,
}) => {
    const dimensionColor = '#D32F2F'; // Kırmızı renk (screenshots'taki gibi)
    const dimensionOffset = 30; // Ölçü çizgilerinin pencereden uzaklığı
    const arrowSize = 8;
    const fontSize = 14;
    const fontFamily = 'Arial';

    // Yatay ölçü çizgisi (genişlik - üstte)
    const horizontalDimY = offsetY - dimensionOffset;
    const horizontalStartX = offsetX;
    const horizontalEndX = offsetX + canvasWidth;

    // Dikey ölçü çizgisi (yükseklik - solda)
    const verticalDimX = offsetX - dimensionOffset;
    const verticalStartY = offsetY;
    const verticalEndY = offsetY + canvasHeight;

    return (
        <Layer>
            {/* YATAY ÖLÇÜ ÇİZGİSİ (Genişlik - Üstte) */}

            {/* Ana yatay çizgi */}
            <Line
                points={[horizontalStartX, horizontalDimY, horizontalEndX, horizontalDimY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />

            {/* Sol dikey uzantı çizgisi */}
            <Line
                points={[horizontalStartX, horizontalDimY - 10, horizontalStartX, offsetY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />

            {/* Sağ dikey uzantı çizgisi */}
            <Line
                points={[horizontalEndX, horizontalDimY - 10, horizontalEndX, offsetY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />

            {/* Sol ok ucu */}
            <Arrow
                points={[horizontalStartX + arrowSize * 2, horizontalDimY, horizontalStartX, horizontalDimY]}
                stroke={dimensionColor}
                fill={dimensionColor}
                strokeWidth={1}
                pointerLength={arrowSize}
                pointerWidth={arrowSize}
            />

            {/* Sağ ok ucu */}
            <Arrow
                points={[horizontalEndX - arrowSize * 2, horizontalDimY, horizontalEndX, horizontalDimY]}
                stroke={dimensionColor}
                fill={dimensionColor}
                strokeWidth={1}
                pointerLength={arrowSize}
                pointerWidth={arrowSize}
            />

            {/* Genişlik değeri metni */}
            <Text
                x={(horizontalStartX + horizontalEndX) / 2 - 20}
                y={horizontalDimY - 20}
                text={windowWidth.toString()}
                fontSize={fontSize}
                fontFamily={fontFamily}
                fill={dimensionColor}
                fontStyle='bold'
            />

            {/* DİKEY ÖLÇÜ ÇİZGİSİ (Yükseklik - Solda) */}

            {/* Ana dikey çizgi */}
            <Line
                points={[verticalDimX, verticalStartY, verticalDimX, verticalEndY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />

            {/* Üst yatay uzantı çizgisi */}
            <Line
                points={[verticalDimX - 10, verticalStartY, offsetX, verticalStartY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />

            {/* Alt yatay uzantı çizgisi */}
            <Line
                points={[verticalDimX - 10, verticalEndY, offsetX, verticalEndY]}
                stroke={dimensionColor}
                strokeWidth={1}
            />

            {/* Üst ok ucu */}
            <Arrow
                points={[verticalDimX, verticalStartY + arrowSize * 2, verticalDimX, verticalStartY]}
                stroke={dimensionColor}
                fill={dimensionColor}
                strokeWidth={1}
                pointerLength={arrowSize}
                pointerWidth={arrowSize}
            />

            {/* Alt ok ucu */}
            <Arrow
                points={[verticalDimX, verticalEndY - arrowSize * 2, verticalDimX, verticalEndY]}
                stroke={dimensionColor}
                fill={dimensionColor}
                strokeWidth={1}
                pointerLength={arrowSize}
                pointerWidth={arrowSize}
            />

            {/* Yükseklik değeri metni (döndürülmüş) */}
            <Text
                x={verticalDimX - 25}
                y={(verticalStartY + verticalEndY) / 2 + 20}
                text={windowHeight.toString()}
                fontSize={fontSize}
                fontFamily={fontFamily}
                fill={dimensionColor}
                fontStyle='bold'
                rotation={-90}
            />
        </Layer>
    );
};
