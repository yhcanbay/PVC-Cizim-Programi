const MAX_WIDTH = 480;
const MAX_HEIGHT = 384;

/** Pixels a window is drawn at, both on the drawing page and in quotes. */
export function canvasSize(windowWidth: number, windowHeight: number) {
    const scale = Math.min(MAX_WIDTH / windowWidth, MAX_HEIGHT / windowHeight);
    return { width: Math.round(windowWidth * scale), height: Math.round(windowHeight * scale) };
}
