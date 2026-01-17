import { useState } from 'react';
import { Stage, Layer } from 'react-konva';
import { WindowRenderer } from './components/WindowRenderer';
import { ContextMenu } from './components/ContextMenu';
import { Kasa, ICizimParcasi, Dolgu, Kayit, Kanat, ContextMenuState } from './types';
import { v4 as uuidv4 } from 'uuid';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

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
 * Create sample window data
 * Örnek pencere verisi oluştur
 */
function createSampleWindow(): Kasa {
    // Simple window with just a frame and glass fill
    // Sadece kasa ve cam dolgu içeren basit pencere
    const kasa: Kasa = {
        id: uuidv4(),
        tip: 'KASA',
        genislik: 1500, // Default 1500mm width
        yukseklik: 1200, // Default 1200mm height
        profilSerisi: 'PVC 70mm',
        icerik: createDolgu(1500, 1200, 'CAM'),
    };

    return kasa;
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
    const [windowData, setWindowData] = useState<Kasa>(createSampleWindow());
    const [windowDimensions, setWindowDimensions] = useState({ width: 1500, height: 1200 });
    const [contextMenu, setContextMenu] = useState<ContextMenuState>({
        visible: false,
        x: 0,
        y: 0,
        targetId: null,
    });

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
        if (!contextMenu.targetId) return;

        const target = findComponentById(windowData, contextMenu.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        // Ask user for split distance in mm
        const mesafeStr = window.prompt(
            `Üstten kaç mm mesafede bölmek istersiniz? (Max: ${target.yukseklik}mm)`,
            String(target.yukseklik / 2)
        );

        let splitOffset: number | undefined;
        let oran = 0.5; // Default ratio

        if (mesafeStr && mesafeStr.trim() !== '') {
            const mesafe = parseFloat(mesafeStr);
            if (!isNaN(mesafe) && mesafe > 0 && mesafe < target.yukseklik) {
                splitOffset = mesafe;
                oran = mesafe / target.yukseklik;
            }
        }

        const ustYukseklik = splitOffset ? splitOffset : target.yukseklik / 2;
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

        const newWindowData = replaceComponentById(windowData, contextMenu.targetId, newSplit) as Kasa;
        setWindowData(newWindowData);
    };

    const handleDikeyBol = () => {
        if (!contextMenu.targetId) return;

        const target = findComponentById(windowData, contextMenu.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        // Ask user for split distance in mm
        const mesafeStr = window.prompt(
            `Soldan kaç mm mesafede bölmek istersiniz? (Max: ${target.genislik}mm)`,
            String(target.genislik / 2)
        );

        let splitOffset: number | undefined;
        let oran = 0.5; // Default ratio

        if (mesafeStr && mesafeStr.trim() !== '') {
            const mesafe = parseFloat(mesafeStr);
            if (!isNaN(mesafe) && mesafe > 0 && mesafe < target.genislik) {
                splitOffset = mesafe;
                oran = mesafe / target.genislik;
            }
        }

        const solGenislik = splitOffset ? splitOffset : target.genislik / 2;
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

        const newWindowData = replaceComponentById(windowData, contextMenu.targetId, newSplit) as Kasa;
        setWindowData(newWindowData);
    };

    const handleKanatEkle = () => {
        if (!contextMenu.targetId) return;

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

    // Handle dimension changes
    const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newWidth = parseFloat(e.target.value) || 1500;
        setWindowDimensions({ ...windowDimensions, width: newWidth });
        // Update window data dimensions
        setWindowData({
            ...windowData,
            genislik: newWidth,
        });
    };

    const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newHeight = parseFloat(e.target.value) || 1200;
        setWindowDimensions({ ...windowDimensions, height: newHeight });
        // Update window data dimensions
        setWindowData({
            ...windowData,
            yukseklik: newHeight,
        });
    };

    return (
        <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
            <h1 style={{ marginBottom: '20px', color: '#333' }}>PVC Pencere Çizim Uygulaması</h1>

            {/* Global dimension controls */}
            <div style={{ marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center' }}>
                <div>
                    <label style={{ marginRight: '8px', color: '#555', fontWeight: 'bold' }}>Genişlik (mm):</label>
                    <input
                        type="number"
                        value={windowDimensions.width}
                        onChange={handleWidthChange}
                        style={{
                            padding: '8px 12px',
                            fontSize: '14px',
                            border: '2px solid #ccc',
                            borderRadius: '4px',
                            width: '120px'
                        }}
                        min="100"
                        max="5000"
                    />
                </div>
                <div>
                    <label style={{ marginRight: '8px', color: '#555', fontWeight: 'bold' }}>Yükseklik (mm):</label>
                    <input
                        type="number"
                        value={windowDimensions.height}
                        onChange={handleHeightChange}
                        style={{
                            padding: '8px 12px',
                            fontSize: '14px',
                            border: '2px solid #ccc',
                            borderRadius: '4px',
                            width: '120px'
                        }}
                        min="100"
                        max="5000"
                    />
                </div>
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
                    width={CANVAS_WIDTH}
                    height={CANVAS_HEIGHT}
                    onClick={handleStageClick}
                    onTap={handleStageClick}
                >
                    <Layer>
                        <WindowRenderer
                            parca={windowData}
                            position={{ x: 0, y: 0, width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
                            onFillClick={handleFillClick}
                        />
                        <ContextMenu
                            visible={contextMenu.visible}
                            x={contextMenu.x}
                            y={contextMenu.y}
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
    );
}

export default App;
