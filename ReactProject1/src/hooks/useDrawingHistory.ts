import { useCallback, useState } from 'react';
import type { Kasa } from '../types';

/** Every version of a drawing; the one at `index` is on screen. */
export function useDrawingHistory(initial: Kasa | null) {
    const [{ versions, index }, setHistory] = useState({ versions: initial ? [initial] : [], index: 0 });

    const move = (step: number) => setHistory(history => ({
        ...history,
        index: Math.min(history.versions.length - 1, Math.max(0, history.index + step)),
    }));

    return {
        drawing: versions[index] ?? null,
        canUndo: index > 0,
        canRedo: index < versions.length - 1,
        undo: () => move(-1),
        redo: () => move(1),
        /** Shows a new version and makes it undoable. */
        commit: (drawing: Kasa) => setHistory(history => ({
            versions: [...history.versions.slice(0, history.index + 1), drawing],
            index: history.index + 1,
        })),
        /** Starts over with another drawing. */
        reset: useCallback((drawing: Kasa) => setHistory({ versions: [drawing], index: 0 }), []),
    };
}
