import { useState } from 'react';
import { Stage, Layer } from 'react-konva';
import { WindowRenderer } from './components/WindowRenderer';
import { ContextMenu } from './components/ContextMenu';
import { DimensionInputModal } from './components/DimensionInputModal';
import { SplitInputModal } from './components/SplitInputModal';
import { DimensionArrows } from './components/DimensionArrows';
import { Kasa, ICizimParcasi, Dolgu, Kayit, Kanat, ContextMenuState, ProfilRengi } from './types';
import { v4 as uuidv4 } from 'uuid';

// ... (other imports and constants remain same)

// Canvas will be dynamically sized based on window dimensions
const MAX_CANVAS_WIDTH = 1000;
const MAX_CANVAS_HEIGHT = 800;

/**
 * Helper function to create a Fill (Dolgu) component
 */
function createDolgu(width: number, height: number, dolguTipi: 'CAM' | 'LAMBIRI' | 'BOS' = 'CAM'): Dolgu {
    return {
        id: uuidv4(),
        tip: 'DOLGU',
        genislik: width,
        yukseklik: height,
        dolguTipi,
    };
}

/**
 * Helper function to create a Sash (Kanat) component
 */
function createKanat(width: number, height: number, acilimYonu: 'SAG' | 'SOL' | 'CIFT', icerik: ICizimParcasi): Kanat {
    return {
        id: uuidv4(),
        tip: 'KANAT',
        genislik: width,
        yukseklik: height,
        acilimYonu,
        icerik,
    };
}

/**
 * Helper function to create a Split (Kayıt) component
 */
function createKayit(
    width: number,
    height: number,
    yon: 'YATAY' | 'DIKEY',
    oran: number,
    parca1: ICizimParcasi,
    parca2: ICizimParcasi,
    splitOffset?: number
): Kayit {
    return {
        id: uuidv4(),
        tip: 'KAYIT',
        genislik: width,
        yukseklik: height,
        yon,
        oran,
        splitOffset,
        parca1,
        parca2,
    };
}

/**
 * Create sample window data with specified dimensions
 * Belirtilen boyutlarda örnek pencere verisi oluştur
 */
function createSampleWindow(width: number, height: number, color: ProfilRengi = 'BEYAZ'): Kasa {
    // Simple window with just a frame and glass fill
    // Sadece kasa ve cam dolgu içeren basit pencere
    const kasa: Kasa = {
        id: uuidv4(),
        tip: 'KASA',
        genislik: width,
        yukseklik: height,
        profilSerisi: 'PVC 70mm',
        profilRengi: color,
        icerik: createDolgu(width, height, 'CAM'),
    };

    return kasa;
}

/**
 * Get window dimensions from sessionStorage or return null
 * sessionStorage'dan pencere boyutlarını al veya null dön
 */
function getStoredDimensions(): { width: number; height: number } | null {
    const stored = sessionStorage.getItem('windowDimensions');
    if (stored) {
        return JSON.parse(stored);
    }
    return null;
}

/**
 * Save window dimensions to sessionStorage
 * Pencere boyutlarını sessionStorage'a kaydet
 */
function saveDimensions(width: number, height: number): void {

    const dimensions = { width, height };
    // Store in sessionStorage to prevent duplicate prompts
    sessionStorage.setItem('windowDimensions', JSON.stringify(dimensions));
}

/**
 * Calculate canvas dimensions based on window dimensions
 * Maintains aspect ratio and fits within max canvas size
 */
function calculateCanvasDimensions(windowWidth: number, windowHeight: number): { width: number; height: number } {
    const aspectRatio = windowWidth / windowHeight;

    let canvasWidth = MAX_CANVAS_WIDTH;
    let canvasHeight = canvasWidth / aspectRatio;

    // If height exceeds max, scale based on height instead
    if (canvasHeight > MAX_CANVAS_HEIGHT) {
        canvasHeight = MAX_CANVAS_HEIGHT;
        canvasWidth = canvasHeight * aspectRatio;
    }

    return { width: Math.round(canvasWidth), height: Math.round(canvasHeight) };
}

/**
 * Calculate total stage size including dimension arrows
 * Ölçü okları için ekstra alan ekle
 */
function calculateStageDimensions(canvasWidth: number, canvasHeight: number): { width: number; height: number; offsetX: number; offsetY: number } {
    const offsetX = 100; // Sol tarafta ölçü oku için arttırıldı
    const offsetY = 100; // Üstte ölçü oku için arttırıldı
    const paddingRight = 40;
    const paddingBottom = 40;

    return {
        width: canvasWidth + offsetX + paddingRight,
        height: canvasHeight + offsetY + paddingBottom,
        offsetX,
        offsetY
    };
}

/**
 * Recursively find and replace a component by ID
 */
function replaceComponentById(root: ICizimParcasi, targetId: string, newComponent: ICizimParcasi): ICizimParcasi {
    if (root.id === targetId) {
        return newComponent;
    }

    if (root.tip === 'KASA') {
        const kasa = root as Kasa;
        return {
            ...kasa,
            icerik: replaceComponentById(kasa.icerik, targetId, newComponent),
        } as Kasa;
    }

    if (root.tip === 'KAYIT') {
        const kayit = root as Kayit;
        return {
            ...kayit,
            parca1: replaceComponentById(kayit.parca1, targetId, newComponent),
            parca2: replaceComponentById(kayit.parca2, targetId, newComponent),
        } as Kayit;
    }

    if (root.tip === 'KANAT') {
        const kanat = root as Kanat;
        return {
            ...kanat,
            icerik: replaceComponentById(kanat.icerik, targetId, newComponent),
        } as Kanat;
    }

    return root;
}

/**
 * Recursively find a component by ID
 */
function findComponentById(root: ICizimParcasi, targetId: string): ICizimParcasi | null {
    if (root.id === targetId) {
        return root;
    }

    if (root.tip === 'KASA') {
        const kasa = root as Kasa;
        return findComponentById(kasa.icerik, targetId);
    }

    if (root.tip === 'KAYIT') {
        const kayit = root as Kayit;
        const found1 = findComponentById(kayit.parca1, targetId);
        if (found1) return found1;
        return findComponentById(kayit.parca2, targetId);
    }

    if (root.tip === 'KANAT') {
        const kanat = root as Kanat;
        return findComponentById(kanat.icerik, targetId);
    }

    return null;
}

function App() {
    // Check if dimensions are stored
    const storedDimensions = getStoredDimensions();
    const [showModal, setShowModal] = useState(!storedDimensions);
    const [windowDimensions, setWindowDimensions] = useState<{ width: number; height: number }>(storedDimensions || { width: 1500, height: 1200 });
    // Note: We might want to store color in session too if we want persistence across reloads fully correct, but user can re-enter.
    // For now, default to BEYAZ if loaded from session without color info (simplified) or we could store color.
    // Given the prompt didn't ask for color persistence in session, I'll stick to 'BEYAZ' default or if valid, read it.
    // But createSampleWindow needs a color.
    const [windowData, setWindowData] = useState<Kasa | null>(
        storedDimensions ? createSampleWindow(storedDimensions.width, storedDimensions.height, 'BEYAZ') : null
    );

    // Calculate canvas dimensions based on window dimensions
    const canvasDimensions = calculateCanvasDimensions(windowDimensions.width, windowDimensions.height);
    const stageDimensions = calculateStageDimensions(canvasDimensions.width, canvasDimensions.height);

    const [contextMenu, setContextMenu] = useState<ContextMenuState>({
        visible: false,
        x: 0,
        y: 0,
        targetId: null,
    });

    // Split modal state
    const [splitModal, setSplitModal] = useState<{
        visible: boolean;
        direction: 'YATAY' | 'DIKEY';
        targetId: string | null;
        maxDistance: number;
    }>({
        visible: false,
        direction: 'YATAY',
        targetId: null,
        maxDistance: 1000,
    });

    const handleDimensionsSubmit = (width: number, height: number, color: ProfilRengi) => {
        const dims = { width, height };
        saveDimensions(width, height);
        setWindowDimensions(dims);
        setWindowData(createSampleWindow(width, height, color));
        setShowModal(false);
    };

    // ...

    const handleFillClick = (id: string, x: number, y: number) => {
        setContextMenu({
            visible: true,
            x,
            y,
            targetId: id,
        });
    };

    const handleCloseMenu = () => {
        setContextMenu({
            visible: false,
            x: 0,
            y: 0,
            targetId: null,
        });
    };

    const handleYatayBol = () => {
        if (!contextMenu.targetId || !windowData) return;

        const target = findComponentById(windowData, contextMenu.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        // Show split modal instead of window.prompt
        setSplitModal({
            visible: true,
            direction: 'YATAY',
            targetId: contextMenu.targetId,
            maxDistance: target.yukseklik,
        });
        handleCloseMenu();
    };

    const handleYatayBolSubmit = (mesafe: number) => {
        if (!splitModal.targetId || !windowData) return;

        const target = findComponentById(windowData, splitModal.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        const splitOffset = mesafe;
        const oran = mesafe / target.yukseklik;

        const ustYukseklik = splitOffset;
        const altYukseklik = target.yukseklik - ustYukseklik;

        const newSplit = createKayit(
            target.genislik,
            target.yukseklik,
            'YATAY',
            oran,
            createDolgu(target.genislik, ustYukseklik, 'CAM'),
            createDolgu(target.genislik, altYukseklik, 'CAM'),
            splitOffset
        );

        const updated = replaceComponentById(windowData, splitModal.targetId, newSplit);
        setWindowData(updated as Kasa);
        setSplitModal({ ...splitModal, visible: false });
    };

    const handleDikeyBol = () => {
        if (!contextMenu.targetId || !windowData) return;

        const target = findComponentById(windowData, contextMenu.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        // Show split modal instead of window.prompt
        setSplitModal({
            visible: true,
            direction: 'DIKEY',
            targetId: contextMenu.targetId,
            maxDistance: target.genislik,
        });
        handleCloseMenu();
    };

    const handleDikeyBolSubmit = (mesafe: number) => {
        if (!splitModal.targetId || !windowData) return;

        const target = findComponentById(windowData, splitModal.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        const splitOffset = mesafe;
        const oran = mesafe / target.genislik;

        const solGenislik = splitOffset;
        const sagGenislik = target.genislik - solGenislik;

        const newSplit = createKayit(
            target.genislik,
            target.yukseklik,
            'DIKEY',
            oran,
            createDolgu(solGenislik, target.yukseklik, 'CAM'),
            createDolgu(sagGenislik, target.yukseklik, 'CAM'),
            splitOffset
        );

        const updated = replaceComponentById(windowData, splitModal.targetId, newSplit);
        setWindowData(updated as Kasa);
        setSplitModal({ ...splitModal, visible: false });
    };

    const handleKanatEkle = () => {
        if (!contextMenu.targetId || !windowData) return;

        const target = findComponentById(windowData, contextMenu.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        const newKanat = createKanat(
            target.genislik,
            target.yukseklik,
            'SAG',
            createDolgu(target.genislik, target.yukseklik, 'CAM')
        );

        const newWindowData = replaceComponentById(windowData, contextMenu.targetId, newKanat) as Kasa;
        setWindowData(newWindowData);
    };

    const handleStageClick = (e: any) => {
        // Close menu if clicking on stage background
        if (e.target === e.target.getStage()) {
            handleCloseMenu();
        }
    };

    // Show dimension modal if dimensions not set
    if (showModal) {
        return <DimensionInputModal onSubmit={handleDimensionsSubmit} />;
    }

    // Don't render until we have window data
    if (!windowData) {
        return null;
    }

    return (
        <>
            {/* Split Input Modal */}
            {splitModal.visible && (
                <SplitInputModal
                    direction={splitModal.direction}
                    maxDistance={splitModal.maxDistance}
                    onSubmit={splitModal.direction === 'YATAY' ? handleYatayBolSubmit : handleDikeyBolSubmit}
                    onCancel={() => setSplitModal({ ...splitModal, visible: false })}
                />
            )}

            <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
                <h1 style={{ marginBottom: '20px', color: '#333' }}>PVC Pencere Çizim Uygulaması</h1>

                {/* Display fixed dimensions */}
                <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', display: 'inline-block' }}>
                    <span style={{ marginRight: '20px', color: '#555' }}>
                        <strong>Genişlik:</strong> {windowDimensions.width} mm
                    </span>
                    <span style={{ marginRight: '20px', color: '#555' }}>
                        <strong>Yükseklik:</strong> {windowDimensions.height} mm
                    </span>
                    <button
                        onClick={() => {
                            sessionStorage.clear();
                            window.location.reload();
                        }}
                        style={{
                            padding: '6px 12px',
                            fontSize: '14px',
                            color: '#fff',
                            backgroundColor: '#2196F3',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1976D2'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#2196F3'}
                    >
                        Boyutları Değiştir
                    </button>
                </div>

                <p style={{ marginBottom: '20px', color: '#666' }}>
                    Cam (mavi) alanlara tıklayarak yatay/dikey bölme veya kanat ekleyebilirsiniz.
                </p>

                <div style={{
                    backgroundColor: 'white',
                    display: 'inline-block',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    borderRadius: '4px'
                }}>
                    <Stage
                        width={stageDimensions.width}
                        height={stageDimensions.height}
                        onClick={handleStageClick}
                        onTap={handleStageClick}
                    >
                        {/* Ölçü okları */}
                        <DimensionArrows
                            key={windowData ? JSON.stringify(windowData) : 'no-data'}
                            windowWidth={windowDimensions.width}
                            windowHeight={windowDimensions.height}
                            canvasWidth={canvasDimensions.width}
                            canvasHeight={canvasDimensions.height}
                            offsetX={stageDimensions.offsetX}
                            offsetY={stageDimensions.offsetY}
                            windowData={windowData}
                        />

                        <Layer>
                            <WindowRenderer
                                parca={windowData}
                                position={{
                                    x: stageDimensions.offsetX,
                                    y: stageDimensions.offsetY,
                                    width: canvasDimensions.width,
                                    height: canvasDimensions.height
                                }}
                                onFillClick={handleFillClick}
                                profileColor={windowData.profilRengi}
                            />
                            <ContextMenu
                                visible={contextMenu.visible}
                                x={contextMenu.x + stageDimensions.offsetX}
                                y={contextMenu.y + stageDimensions.offsetY}
                                onYatayBol={handleYatayBol}
                                onDikeyBol={handleDikeyBol}
                                onKanatEkle={handleKanatEkle}
                                onClose={handleCloseMenu}
                            />
                        </Layer>
                    </Stage>
                </div>

                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: 'white', borderRadius: '4px', maxWidth: '800px' }}>
                    <h3 style={{ marginTop: 0 }}>Kullanım:</h3>
                    <ul style={{ color: '#666' }}>
                        <li>Açık mavi renkli cam alanlara tıklayın</li>
                        <li>"Yatay Böl" - Alanı yatay olarak ikiye böler</li>
                        <li>"Dikey Böl" - Alanı dikey olarak ikiye böler</li>
                        <li>"Kanat Ekle" - Alana açılabilir kanat ekler</li>
                    </ul>
                    <p style={{ color: '#999', fontSize: '14px', marginBottom: 0 }}>
                        <strong>Not:</strong> Kahverengi alanlar profil çerçevelerini, kesikli çizgiler kanat açılım yönünü gösterir.
                    </p>
                </div>
            </div>
        </>
    );
}

export default App;
