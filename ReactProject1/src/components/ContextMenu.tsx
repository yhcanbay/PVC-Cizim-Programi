import React from 'react';
import { Group, Rect, Text } from 'react-konva';

interface ContextMenuProps {
    visible: boolean;
    x: number;
    y: number;
    onYatayBol: () => void;
    onDikeyBol: () => void;
    onPencereKanatiEkle: () => void;
    onKapiKanatiEkle: () => void;
    onDolguDegistir: () => void;
    onClose: () => void;
}

const MENU_WIDTH = 180;
const MENU_ITEM_HEIGHT = 40;
const MENU_ITEMS = 5;

/**
 * Context menu for Fill (Dolgu) areas
 * Dolgu alanları için bağlam menüsü
 */
export const ContextMenu: React.FC<ContextMenuProps> = ({
    visible,
    x,
    y,
    onYatayBol,
    onDikeyBol,
    onPencereKanatiEkle,
    onKapiKanatiEkle,
    onDolguDegistir,
    onClose,
}) => {
    if (!visible) return null;

    const menuItems = [
        { label: 'Yatay Böl', onClick: onYatayBol },
        { label: 'Dikey Böl', onClick: onDikeyBol },
        { label: 'Pencere Kanadı Ekle', onClick: onPencereKanatiEkle },
        { label: 'Kapı Kanadı Ekle', onClick: onKapiKanatiEkle },
        { label: 'Dolgu Tipini Değiştir', onClick: onDolguDegistir },
    ];

    return (
        <Group x={x} y={y}>
            {/* Menu background */}
            <Rect
                x={0}
                y={0}
                width={MENU_WIDTH}
                height={MENU_ITEM_HEIGHT * MENU_ITEMS}
                fill="white"
                stroke="#333"
                strokeWidth={2}
                shadowColor="black"
                shadowBlur={10}
                shadowOpacity={0.3}
                shadowOffsetX={2}
                shadowOffsetY={2}
            />

            {/* Menu items */}
            {menuItems.map((item, index) => (
                <Group key={index}>
                    {/* Item background */}
                    <Rect
                        x={0}
                        y={index * MENU_ITEM_HEIGHT}
                        width={MENU_WIDTH}
                        height={MENU_ITEM_HEIGHT}
                        fill="white"
                        onMouseEnter={(e) => {
                            const target = e.target as any;
                            target.fill('#E3F2FD');
                        }}
                        onMouseLeave={(e) => {
                            const target = e.target as any;
                            target.fill('white');
                        }}
                        onClick={() => {
                            item.onClick();
                            onClose();
                        }}
                        onTap={() => {
                            // For touch devices
                            item.onClick();
                            onClose();
                        }}
                    />

                    {/* Separator line */}
                    {index < menuItems.length - 1 && (
                        <Rect
                            x={0}
                            y={(index + 1) * MENU_ITEM_HEIGHT}
                            width={MENU_WIDTH}
                            height={1}
                            fill="#DDD"
                        />
                    )}

                    {/* Item text */}
                    <Text
                        x={10}
                        y={index * MENU_ITEM_HEIGHT + 12}
                        text={item.label}
                        fontSize={14}
                        fill="#333"
                        listening={false}
                    />
                </Group>
            ))}
        </Group>
    );
};
