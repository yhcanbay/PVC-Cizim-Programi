import React from 'react';
import { Stage, Layer, Rect, Group, Line, Text } from 'react-konva';
import { ITEM_TYPES, ORIENTATION, SASH_TYPES, FILLING_TYPES } from './constants';

const FRAME_THICKNESS = 70; // mm (visual representation)
const MULLION_THICKNESS = 70;
const SASH_THICKNESS = 70;
const GLASS_COLOR = '#aaddff88';
const PANEL_COLOR = '#eeeeee';
const PROFILE_COLOR = '#ffffff';
const PROFILE_STROKE = '#999999';
const SELECTION_COLOR = '#ff0000';

const WindowNode = ({ node, x, y, width, height, onSelect, selectedId }) => {
    const isSelected = selectedId === node.id;

    if (node.type === ITEM_TYPES.FRAME) {
        if (node.children && node.children.length > 0) {
            const isVertical = node.orientation === ORIENTATION.VERTICAL;
            const count = node.children.length;
            const totalMullionWidth = (count - 1) * MULLION_THICKNESS;

            const availableWidth = width - (node.id === 'root' ? FRAME_THICKNESS * 2 : 0);
            const availableHeight = height - (node.id === 'root' ? FRAME_THICKNESS * 2 : 0);

            // Calculate sizes
            const totalSpace = isVertical ? availableWidth : availableHeight;
            const spaceForChildren = totalSpace - totalMullionWidth;

            // Check if any children have fixed size
            let fixedSizeTotal = 0;
            let fixedCount = 0;
            node.children.forEach(child => {
                if (child.size) {
                    fixedSizeTotal += child.size;
                    fixedCount++;
                }
            });

            const remainingSpace = spaceForChildren - fixedSizeTotal;
            const remainingCount = count - fixedCount;
            const defaultSize = remainingCount > 0 ? remainingSpace / remainingCount : 0;

            return (
                <Group x={x} y={y}>
                    {/* Draw Root Frame Border if root */}
                    {node.id === 'root' && (
                        <Rect
                            width={width}
                            height={height}
                            fill={PROFILE_COLOR}
                            stroke={isSelected ? SELECTION_COLOR : PROFILE_STROKE}
                            strokeWidth={isSelected ? 3 : 1}
                            onClick={(e) => { e.cancelBubble = true; onSelect(node.id); }}
                        />
                    )}

                    {node.children.reduce((acc, child, index) => {
                        const childSize = child.size || defaultSize;

                        // Calculate position based on previous children
                        const currentOffset = acc.offset;

                        let cx, cy, cw, ch;

                        if (node.id === 'root') {
                            cx = FRAME_THICKNESS + (isVertical ? currentOffset : 0);
                            cy = FRAME_THICKNESS + (isVertical ? 0 : currentOffset);
                        } else {
                            cx = (isVertical ? currentOffset : 0);
                            cy = (isVertical ? 0 : currentOffset);
                        }

                        cw = isVertical ? childSize : availableWidth;
                        ch = isVertical ? availableHeight : childSize;

                        const mullionX = isVertical ? cx - MULLION_THICKNESS : cx;
                        const mullionY = isVertical ? cy : cy - MULLION_THICKNESS;
                        const mullionW = isVertical ? MULLION_THICKNESS : cw;
                        const mullionH = isVertical ? ch : MULLION_THICKNESS;

                        const element = (
                            <React.Fragment key={child.id}>
                                {index > 0 && (
                                    <Rect
                                        x={mullionX}
                                        y={mullionY}
                                        width={mullionW}
                                        height={mullionH}
                                        fill={PROFILE_COLOR}
                                        stroke={PROFILE_STROKE}
                                    />
                                )}
                                <WindowNode
                                    node={child}
                                    x={cx}
                                    y={cy}
                                    width={cw}
                                    height={ch}
                                    onSelect={onSelect}
                                    selectedId={selectedId}
                                />
                            </React.Fragment>
                        );

                        acc.elements.push(element);
                        acc.offset += childSize + MULLION_THICKNESS;

                        return acc;
                    }, { elements: [], offset: 0 }).elements}
                </Group>
            );
        }
    }

    // If it's a SASH (Leaf)
    if (node.type === ITEM_TYPES.SASH) {
        // Draw Sash Profile
        const isFixed = node.sashType === SASH_TYPES.FIXED;
        const sashSize = isFixed ? 0 : SASH_THICKNESS;

        // Glass/Panel Rect
        const glassX = sashSize;
        const glassY = sashSize;
        const glassW = width - sashSize * 2;
        const glassH = height - sashSize * 2;

        const glassFill = node.filling === FILLING_TYPES.PANEL ? PANEL_COLOR : GLASS_COLOR;

        return (
            <Group x={x} y={y} onClick={(e) => { e.cancelBubble = true; onSelect(node.id); }}>
                {/* Sash Profile */}
                {!isFixed && (
                    <Rect
                        width={width}
                        height={height}
                        fill={PROFILE_COLOR}
                        stroke={isSelected ? SELECTION_COLOR : PROFILE_STROKE}
                        strokeWidth={isSelected ? 3 : 1}
                    />
                )}

                {/* Glass/Panel */}
                <Rect
                    x={glassX}
                    y={glassY}
                    width={glassW}
                    height={glassH}
                    fill={glassFill}
                    stroke={isSelected && isFixed ? SELECTION_COLOR : PROFILE_STROKE} // If fixed, selection is on the glass rect effectively
                    strokeWidth={isSelected && isFixed ? 3 : 1}
                />

                {/* Opening Lines */}
                <OpeningLines node={node} width={width} height={height} />

                {/* Label */}
                <Text
                    x={width / 2 - 20}
                    y={height / 2}
                    text={`${Math.round(width)}x${Math.round(height)}`}
                    fill="black"
                />
            </Group>
        );
    }

    return null;
};

const OpeningLines = ({ node, width, height }) => {
    if (node.sashType === SASH_TYPES.FIXED) return null;

    const points = [];
    if (node.sashType === SASH_TYPES.LEFT_WINDOW || node.sashType === SASH_TYPES.LEFT_DOOR) {
        points.push(0, 0, width, height / 2, 0, height);
    } else if (node.sashType === SASH_TYPES.RIGHT_WINDOW || node.sashType === SASH_TYPES.RIGHT_DOOR) {
        points.push(width, 0, 0, height / 2, width, height);
    } else if (node.sashType === SASH_TYPES.TILT_TURN) {
        points.push(width, 0, 0, height / 2, width, height); // Turn
    } else if (node.sashType === SASH_TYPES.TRANSOM) {
        points.push(0, 0, width / 2, height, width, 0);
    }

    return (
        <Line
            points={points}
            stroke="black"
            strokeWidth={1}
            closed={false}
            dash={[10, 5]}
        />
    );
};

const CanvasRenderer = ({ data, onSelect, selectedId }) => {
    // Scale down to fit
    const scale = 0.3; // TODO: Calculate based on container size

    return (
        <Stage width={800} height={600}>
            <Layer scaleX={scale} scaleY={scale} x={50} y={50}>
                <WindowNode
                    node={data}
                    x={0}
                    y={0}
                    width={data.width}
                    height={data.height}
                    onSelect={onSelect}
                    selectedId={selectedId}
                />
            </Layer>
        </Stage>
    );
};

export default CanvasRenderer;
