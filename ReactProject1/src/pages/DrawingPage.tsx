import { useState, useEffect } from 'react';
import { Stage, Layer } from 'react-konva';
import { useNavigate, useParams } from 'react-router-dom';
import { WindowRenderer } from '../components/WindowRenderer';
import { ActionPanel } from '../components/ActionPanel';
import { DimensionInputModal } from '../components/DimensionInputModal';
import { LeftControlPanel } from '../components/LeftControlPanel';
import { DimensionArrows } from '../components/DimensionArrows';
import { Kasa, ICizimParcasi, Dolgu, Kayit, Kanat, ProfilRengi, ProfilSerisi, ProfilTipi, KanatTipi, PencereAcilimTipi, KapiTipi } from '../types';
import { MeasureService, JobService, CustomerService } from '../services/api';
import { v4 as uuidv4 } from 'uuid';

// Canvas will be dynamically sized based on window dimensions
const MAX_CANVAS_WIDTH = 480;
const MAX_CANVAS_HEIGHT = 384;

/**
 * Helper function to create a Fill (Dolgu) component
 */
function createDolgu(width: number, height: number, dolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS' = 'BOS'): Dolgu {
    return {
        id: uuidv4(),
        tip: 'DOLGU',
        genislik: width,
        yukseklik: height,
        dolguTipi,
    };
}

/**
 * Helper function to create a Window Sash (Pencere Kanadı) component
 */
function createPencereKanati(
    width: number,
    height: number,
    acilimTipi: PencereAcilimTipi,
    icerik: ICizimParcasi
): Kanat {
    return {
        id: uuidv4(),
        tip: 'KANAT',
        genislik: width,
        yukseklik: height,
        kanatTipi: 'PENCERE',
        pencereAcilimTipi: acilimTipi,
        icerik,
    };
}

/**
 * Helper function to create a Door Sash (Kapı Kanadı) component
 */
function createKapiKanati(
    width: number,
    height: number,
    kapiTipi: KapiTipi,
    icerik: ICizimParcasi
): Kanat {
    return {
        id: uuidv4(),
        tip: 'KANAT',
        genislik: width,
        yukseklik: height,
        kanatTipi: 'KAPI',
        kapiTipi: kapiTipi,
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
 */
function createSampleWindow(
    width: number,
    height: number,
    color: ProfilRengi = 'BEYAZ',
    profilSerisi: ProfilSerisi = 'WINAS_70',
    profilTipi: ProfilTipi = 'L_KASA'
): Kasa {
    const kasa: Kasa = {
        id: uuidv4(),
        tip: 'KASA',
        genislik: width,
        yukseklik: height,
        profilSerisi: profilSerisi,
        profilTipi: profilTipi,
        profilRengi: color,
        icerik: createDolgu(width, height),
    };

    return kasa;
}

/**
 * Get window dimensions from sessionStorage or return null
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
 */
function saveDimensions(width: number, height: number): void {
    const dimensions = { width, height };
    sessionStorage.setItem('windowDimensions', JSON.stringify(dimensions));
}

/**
 * Calculate canvas dimensions based on window dimensions
 */
function calculateCanvasDimensions(windowWidth: number, windowHeight: number): { width: number; height: number } {
    const aspectRatio = windowWidth / windowHeight;

    let canvasWidth = MAX_CANVAS_WIDTH;
    let canvasHeight = canvasWidth / aspectRatio;

    if (canvasHeight > MAX_CANVAS_HEIGHT) {
        canvasHeight = MAX_CANVAS_HEIGHT;
        canvasWidth = canvasHeight * aspectRatio;
    }

    return { width: Math.round(canvasWidth), height: Math.round(canvasHeight) };
}

/**
 * Calculate total stage size including dimension arrows
 */
function calculateStageDimensions(canvasWidth: number, canvasHeight: number): { width: number; height: number; offsetX: number; offsetY: number } {
    const offsetX = 100;
    const offsetY = 100;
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

export function DrawingPage() {
    const navigate = useNavigate();
    const { jobId, measureId } = useParams();

    const [jobName, setJobName] = useState<string>('');
    const [customerName, setCustomerName] = useState<string>('');

    // Fetch Job and Customer Details
    useEffect(() => {
        if (jobId) {
            const fetchJobDetails = async () => {
                try {
                    const jobResponse = await JobService.getById(Number(jobId));
                    const job = jobResponse.data;
                    setJobName(job.jobName);

                    if (job.customerId) {
                        const customerResponse = await CustomerService.getById(job.customerId);
                        const customer = customerResponse.data;
                        setCustomerName(`${customer.firstName} ${customer.lastName}`);
                    }
                } catch (error) {
                    console.error("Error fetching job details:", error);
                }
            };
            fetchJobDetails();
        }
    }, [jobId]);

    // Check if dimensions are stored
    const storedDimensions = getStoredDimensions();
    const [showModal, setShowModal] = useState(!storedDimensions && !measureId);
    const [windowDimensions, setWindowDimensions] = useState<{ width: number; height: number }>(storedDimensions || { width: 1500, height: 1200 });
    const [windowData, setWindowData] = useState<Kasa | null>(
        storedDimensions ? createSampleWindow(storedDimensions.width, storedDimensions.height, 'BEYAZ') : null
    );

    // Load existing measure if measureId is present
    useEffect(() => {
        if (measureId) {
            const loadMeasure = async () => {
                try {
                    // Since we don't have a direct getById for measure yet (only byJobId), we might need to find it from the list or add a new endpoint.
                    // However, we can use the getAll or getByJobId and filter for now as a quick solution if getById isn't available.
                    // But looking at api.ts, I see getByJobId. I'll stick to that or assume we might need a getById specific endpoint later.
                    // Actually, let's just fetch all measures for the job and find the one with this ID.
                    if (!jobId) return;
                    const response = await MeasureService.getByJobId(Number(jobId));
                    const measure = response.data.find((m: any) => m.measureId === Number(measureId));

                    if (measure && measure.drawingData) {
                        const parsedData = JSON.parse(measure.drawingData);
                        // Backward compatibility: ensure profilTipi exists
                        if (parsedData.tip === 'KASA' && !parsedData.profilTipi) {
                            parsedData.profilTipi = 'L_KASA'; // Default value for old drawings
                        }
                        setWindowData(parsedData);
                        setWindowDimensions({ width: measure.en, height: measure.boy });
                        saveDimensions(measure.en, measure.boy);
                        setShowModal(false);
                    }
                } catch (error) {
                    console.error("Error loading measure:", error);
                    alert("Çizim yüklenirken hata oluştu.");
                }
            };
            loadMeasure();
        }
    }, [measureId, jobId]);

    const handleSave = async () => {
        if (!jobId || !windowData) return;

        try {
            const payload = {
                measureId: measureId ? Number(measureId) : null,
                jobId: Number(jobId),
                en: windowDimensions.width,
                boy: windowDimensions.height,
                drawingData: JSON.stringify(windowData),
                miktar: 1 // Default quantity
            };

            if (measureId) {
                await MeasureService.update(Number(measureId), payload);
                alert("Çizim başarıyla güncellendi!");
            } else {
                await MeasureService.save(payload);
                alert("Çizim başarıyla kaydedildi!");
            }

            sessionStorage.removeItem('windowDimensions');
            navigate(`/job/${jobId}`);
        } catch (error) {
            console.error("Error saving/updating drawing:", error);
            alert("İşlem sırasında bir hata oluştu.");
        }
    };

    const canvasDimensions = calculateCanvasDimensions(windowDimensions.width, windowDimensions.height);
    const stageDimensions = calculateStageDimensions(canvasDimensions.width, canvasDimensions.height);

    const [selectedArea, setSelectedArea] = useState<{
        id: string;
        width: number;
        height: number;
    } | null>(null);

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

    const [kanatModal, setKanatModal] = useState<{
        visible: boolean;
        targetId: string | null;
        kanatTipi: KanatTipi;
    }>({
        visible: false,
        targetId: null,
        kanatTipi: 'PENCERE',
    });

    const [dolguModal, setDolguModal] = useState<{
        visible: boolean;
        targetId: string | null;
        currentDolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS';
    }>({
        visible: false,
        targetId: null,
        currentDolguTipi: 'BOS',
    });

    const [windowHistory, setWindowHistory] = useState<Kasa[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [showResizeModal, setShowResizeModal] = useState(false);

    // Paint mode - hızlı dolgu değiştirme için
    const [paintMode, setPaintMode] = useState<'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS' | null>(null);

    const handleDimensionsSubmit = (width: number, height: number, color: ProfilRengi, profilSerisi: ProfilSerisi, profilTipi: ProfilTipi) => {
        const dims = { width, height };
        saveDimensions(width, height);
        setWindowDimensions(dims);
        const newWindow = createSampleWindow(width, height, color, profilSerisi, profilTipi);
        setWindowData(newWindow);
        setWindowHistory([newWindow]);
        setHistoryIndex(0);
        setShowModal(false);
        setShowResizeModal(false);
    };

    const saveToHistory = (newData: Kasa) => {
        const newHistory = windowHistory.slice(0, historyIndex + 1);
        setWindowHistory([...newHistory, newData]);
        setHistoryIndex(newHistory.length);
    };

    const handleUndo = () => {
        if (historyIndex > 0) {
            setHistoryIndex(historyIndex - 1);
            setWindowData(windowHistory[historyIndex - 1]);
        }
    };

    const handleRedo = () => {
        if (historyIndex < windowHistory.length - 1) {
            setHistoryIndex(historyIndex + 1);
            setWindowData(windowHistory[historyIndex + 1]);
        }
    };

    const handleFillClick = (id: string, x: number, y: number) => {
        const target = findComponentById(windowData!, id);
        if (!target || target.tip !== 'DOLGU') return;

        // Paint mode aktifse, direkt dolguyu değiştir
        if (paintMode) {
            const newDolgu = createDolgu(target.genislik, target.yukseklik, paintMode);
            const newWindowData = replaceComponentById(windowData!, id, newDolgu) as Kasa;
            setWindowData(newWindowData);
            saveToHistory(newWindowData);
            return;
        }

        // Eğer dolgu modal'ı zaten açıksa, direkt modal'ı güncelle
        if (dolguModal.visible) {
            const dolgu = target as Dolgu;
            setDolguModal({
                visible: true,
                targetId: id,
                currentDolguTipi: dolgu.dolguTipi,
            });
        } else {
            // Modal açık değilse, normal şekilde seçili alan olarak ayarla
            setSelectedArea({
                id: id,
                width: target.genislik,
                height: target.yukseklik,
            });
        }
    };

    const handleYatayBol = () => {
        if (!selectedArea?.id || !windowData) return;
        const target = findComponentById(windowData, selectedArea?.id);
        if (!target || target.tip !== 'DOLGU') return;

        setKanatModal({ visible: false, targetId: null, kanatTipi: 'PENCERE' });
        setDolguModal({ visible: false, targetId: null, currentDolguTipi: 'CIFT_CAM' });
        setSplitModal({
            visible: true,
            direction: 'YATAY',
            targetId: selectedArea?.id,
            maxDistance: target.yukseklik,
        });
        setSelectedArea(null);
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
            createDolgu(target.genislik, ustYukseklik),
            createDolgu(target.genislik, altYukseklik),
            splitOffset
        );

        const updated = replaceComponentById(windowData, splitModal.targetId, newSplit);
        setWindowData(updated as Kasa);
        saveToHistory(updated as Kasa);
        setSplitModal({ ...splitModal, visible: false });
    };

    const handleDikeyBol = () => {
        if (!selectedArea?.id || !windowData) return;
        const target = findComponentById(windowData, selectedArea?.id);
        if (!target || target.tip !== 'DOLGU') return;

        setKanatModal({ visible: false, targetId: null, kanatTipi: 'PENCERE' });
        setDolguModal({ visible: false, targetId: null, currentDolguTipi: 'CIFT_CAM' });
        setSplitModal({
            visible: true,
            direction: 'DIKEY',
            targetId: selectedArea?.id,
            maxDistance: target.genislik,
        });
        setSelectedArea(null);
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
            createDolgu(solGenislik, target.yukseklik),
            createDolgu(sagGenislik, target.yukseklik),
            splitOffset
        );

        const updated = replaceComponentById(windowData, splitModal.targetId, newSplit);
        setWindowData(updated as Kasa);
        saveToHistory(updated as Kasa);
        setSplitModal({ ...splitModal, visible: false });
    };

    const handlePencereKanatiEkle = () => {
        if (!selectedArea?.id) return;
        setSplitModal({ ...splitModal, visible: false });
        setDolguModal({ visible: false, targetId: null, currentDolguTipi: 'CIFT_CAM' });
        setKanatModal({
            visible: true,
            targetId: selectedArea?.id,
            kanatTipi: 'PENCERE',
        });
        setSelectedArea(null);
    };

    const handleKapiKanatiEkle = () => {
        if (!selectedArea?.id) return;
        setSplitModal({ ...splitModal, visible: false });
        setDolguModal({ visible: false, targetId: null, currentDolguTipi: 'CIFT_CAM' });
        setKanatModal({
            visible: true,
            targetId: selectedArea?.id,
            kanatTipi: 'KAPI',
        });
        setSelectedArea(null);
    };

    const handleKanatSubmit = (kanatTipi: KanatTipi, pencereAcilimTipi?: PencereAcilimTipi, kapiTipi?: KapiTipi) => {
        if (!kanatModal.targetId || !windowData) return;
        const target = findComponentById(windowData, kanatModal.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        let newKanat: Kanat;
        if (kanatTipi === 'PENCERE' && pencereAcilimTipi) {
            newKanat = createPencereKanati(
                target.genislik,
                target.yukseklik,
                pencereAcilimTipi,
                createDolgu(target.genislik, target.yukseklik)
            );
        } else if (kanatTipi === 'KAPI' && kapiTipi) {
            newKanat = createKapiKanati(
                target.genislik,
                target.yukseklik,
                kapiTipi,
                createDolgu(target.genislik, target.yukseklik)
            );
        } else {
            return;
        }

        const newWindowData = replaceComponentById(windowData, kanatModal.targetId, newKanat) as Kasa;
        setWindowData(newWindowData);
        saveToHistory(newWindowData);
        setKanatModal({ visible: false, targetId: null, kanatTipi: 'PENCERE' });
    };

    const handleDolguDegistir = () => {
        if (!selectedArea?.id || !windowData) return;
        const target = findComponentById(windowData, selectedArea?.id);
        if (!target || target.tip !== 'DOLGU') return;

        setSplitModal({ ...splitModal, visible: false });
        setKanatModal({ visible: false, targetId: null, kanatTipi: 'PENCERE' });
        const dolgu = target as Dolgu;

        // Modal zaten açıksa, sadece içeriği güncelle
        setDolguModal({
            visible: true,
            targetId: selectedArea?.id,
            currentDolguTipi: dolgu.dolguTipi,
        });
        setSelectedArea(null);
    };

    const handleDolguSubmit = (dolguTipi: 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS') => {
        if (!dolguModal.targetId || !windowData) return;
        const target = findComponentById(windowData, dolguModal.targetId);
        if (!target || target.tip !== 'DOLGU') return;

        const newDolgu = createDolgu(target.genislik, target.yukseklik, dolguTipi);
        const newWindowData = replaceComponentById(windowData, dolguModal.targetId, newDolgu) as Kasa;
        setWindowData(newWindowData);
        saveToHistory(newWindowData);
        // Modal'ı kapatma - kullanıcı devam etmek isteyebilir
        // setDolguModal({ visible: false, targetId: null, currentDolguTipi: 'CAM' });

        // Seçili alanı temizle, böylece başka bir dolguya tıklayabilir
        setSelectedArea(null);
    };

    const handleStageClick = (e: any) => {
        if (e.target === e.target.getStage()) {
            setSelectedArea(null);
        }
    };

    // Exit Handler
    const handleExit = () => {
        sessionStorage.removeItem('windowDimensions');
        if (jobId) {
            navigate(`/job/${jobId}`);
        } else {
            navigate(-1);
        }
    };

    if (showModal) {
        return <DimensionInputModal onSubmit={handleDimensionsSubmit} />;
    }

    if (showResizeModal && windowData) {
        return (
            <DimensionInputModal
                onSubmit={handleDimensionsSubmit}
                initialWidth={windowDimensions.width}
                initialHeight={windowDimensions.height}
                initialColor={windowData.profilRengi}
                initialProfilSerisi={windowData.profilSerisi}
                initialProfilTipi={windowData.profilTipi}
            />
        );
    }

    if (!windowData) {
        return null;
    }

    return (
        <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Left Control Panel */}
            <LeftControlPanel
                splitState={splitModal}
                kanatState={kanatModal}
                dolguState={dolguModal}
                onSplitSubmit={splitModal.direction === 'YATAY' ? handleYatayBolSubmit : handleDikeyBolSubmit}
                onKanatSubmit={handleKanatSubmit}
                onDolguSubmit={handleDolguSubmit}
                onCancel={() => {
                    setSplitModal({ ...splitModal, visible: false });
                    setKanatModal({ ...kanatModal, visible: false, targetId: null, kanatTipi: 'PENCERE' });
                    setDolguModal({ ...dolguModal, visible: false, targetId: null });
                }}
            />

            <div style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', marginBottom: '20px' }}>
                <h1 style={{ color: '#333', fontSize: '20px', margin: 0 }}>
                    {jobName} {customerName && <span style={{ fontWeight: 'normal', color: '#666' }}>- {customerName}</span>}
                </h1>
                <div style={{ position: 'absolute', right: '50px', display: 'flex', gap: '10px' }}>
                    <button
                        onClick={handleSave}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '16px',
                            fontWeight: 'bold'
                        }}
                    >
                        Kaydet
                    </button>
                    <button
                        onClick={handleExit}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '16px',
                            fontWeight: 'bold'
                        }}
                    >
                        Çıkış
                    </button>
                </div>
            </div>

            <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px', display: 'inline-block' }}>
                <span style={{ marginRight: '20px', color: '#555' }}>
                    <strong>Genişlik:</strong> {windowDimensions.width} mm
                </span>
                <span style={{ marginRight: '20px', color: '#555' }}>
                    <strong>Yükseklik:</strong> {windowDimensions.height} mm
                </span>
                <button
                    onClick={() => setShowResizeModal(true)}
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
                >
                    Boyutları Değiştir
                </button>
                <button
                    onClick={handleUndo}
                    disabled={historyIndex <= 0}
                    style={{
                        padding: '6px 12px',
                        fontSize: '14px',
                        color: '#fff',
                        backgroundColor: historyIndex <= 0 ? '#ccc' : '#4CAF50',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: historyIndex <= 0 ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold',
                        marginLeft: '10px',
                    }}
                >
                    ← Geri Al
                </button>
                <button
                    onClick={handleRedo}
                    disabled={historyIndex >= windowHistory.length - 1}
                    style={{
                        padding: '6px 12px',
                        fontSize: '14px',
                        color: '#fff',
                        backgroundColor: historyIndex >= windowHistory.length - 1 ? '#ccc' : '#4CAF50',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: historyIndex >= windowHistory.length - 1 ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold',
                        marginLeft: '10px',
                    }}
                >
                    İleri Al →
                </button>
            </div>

            {/* Paint Mode Selector */}
            <div style={{ marginBottom: '20px', padding: '12px', backgroundColor: '#fff', borderRadius: '4px', display: 'inline-block', marginLeft: '20px', border: '2px solid #2196F3' }}>
                <span style={{ marginRight: '15px', color: '#333', fontWeight: 'bold' }}>
                    🎨 Hızlı Dolgu:
                </span>
                <button
                    onClick={() => setPaintMode(paintMode === 'TEK_CAM' ? null : 'TEK_CAM')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'TEK_CAM' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'TEK_CAM' ? '#4FC3F7' : '#f0f0f0',
                        border: paintMode === 'TEK_CAM' ? '2px solid #29B6F6' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'TEK_CAM' ? 'bold' : 'normal',
                        marginRight: '8px',
                    }}
                >
                    TEK CAM
                </button>
                <button
                    onClick={() => setPaintMode(paintMode === 'CIFT_CAM' ? null : 'CIFT_CAM')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'CIFT_CAM' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'CIFT_CAM' ? '#2196F3' : '#f0f0f0',
                        border: paintMode === 'CIFT_CAM' ? '2px solid #1976D2' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'CIFT_CAM' ? 'bold' : 'normal',
                        marginRight: '8px',
                    }}
                >
                    ÇİFT CAM
                </button>
                <button
                    onClick={() => setPaintMode(paintMode === 'ISICAM' ? null : 'ISICAM')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'ISICAM' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'ISICAM' ? '#0277BD' : '#f0f0f0',
                        border: paintMode === 'ISICAM' ? '2px solid #01579B' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'ISICAM' ? 'bold' : 'normal',
                        marginRight: '8px',
                    }}
                >
                    ISICAM
                </button>
                <button
                    onClick={() => setPaintMode(paintMode === 'SINERJI_ISICAM' ? null : 'SINERJI_ISICAM')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'SINERJI_ISICAM' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'SINERJI_ISICAM' ? '#00897B' : '#f0f0f0',
                        border: paintMode === 'SINERJI_ISICAM' ? '2px solid #004D40' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'SINERJI_ISICAM' ? 'bold' : 'normal',
                        marginRight: '8px',
                    }}
                >
                    SİNERJİ
                </button>
                <button
                    onClick={() => setPaintMode(paintMode === 'BUZLU_ISICAM' ? null : 'BUZLU_ISICAM')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'BUZLU_ISICAM' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'BUZLU_ISICAM' ? '#0288D1' : '#f0f0f0',
                        border: paintMode === 'BUZLU_ISICAM' ? '2px solid #01579B' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'BUZLU_ISICAM' ? 'bold' : 'normal',
                        marginRight: '8px',
                    }}
                >
                    BUZLU ISICAM
                </button>
                <button
                    onClick={() => setPaintMode(paintMode === 'BUZLU_TEK_CAM' ? null : 'BUZLU_TEK_CAM')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'BUZLU_TEK_CAM' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'BUZLU_TEK_CAM' ? '#81D4FA' : '#f0f0f0',
                        border: paintMode === 'BUZLU_TEK_CAM' ? '2px solid #4FC3F7' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'BUZLU_TEK_CAM' ? 'bold' : 'normal',
                        marginRight: '8px',
                    }}
                >
                    BUZLU TEK
                </button>
                <button
                    onClick={() => setPaintMode(paintMode === 'BUZLU_CIFT_CAM' ? null : 'BUZLU_CIFT_CAM')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'BUZLU_CIFT_CAM' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'BUZLU_CIFT_CAM' ? '#039BE5' : '#f0f0f0',
                        border: paintMode === 'BUZLU_CIFT_CAM' ? '2px solid #0288D1' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'BUZLU_CIFT_CAM' ? 'bold' : 'normal',
                        marginRight: '8px',
                    }}
                >
                    BUZLU ÇİFT
                </button>
                <button
                    onClick={() => setPaintMode(paintMode === 'LAMBIRI' ? null : 'LAMBIRI')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'LAMBIRI' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'LAMBIRI' ? '#FF9800' : '#f0f0f0',
                        border: paintMode === 'LAMBIRI' ? '2px solid #F57C00' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'LAMBIRI' ? 'bold' : 'normal',
                        marginRight: '8px',
                    }}
                >
                    LAMBİRİ
                </button>
                <button
                    onClick={() => setPaintMode(paintMode === 'BOS' ? null : 'BOS')}
                    style={{
                        padding: '8px 16px',
                        fontSize: '14px',
                        color: paintMode === 'BOS' ? '#fff' : '#333',
                        backgroundColor: paintMode === 'BOS' ? '#9E9E9E' : '#f0f0f0',
                        border: paintMode === 'BOS' ? '2px solid #616161' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: paintMode === 'BOS' ? 'bold' : 'normal',
                    }}
                >
                    BOŞ
                </button>
                {paintMode && (
                    <span style={{ marginLeft: '15px', color: '#666', fontSize: '13px', fontStyle: 'italic' }}>
                        Aktif - Dolguya tıklayın
                    </span>
                )}
            </div>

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
                    </Layer>
                </Stage>
            </div>

            {/* Action panel - paint mode aktifken gizle */}
            {!paintMode && (
                <ActionPanel
                    selectedArea={selectedArea}
                    onYatayBol={handleYatayBol}
                    onDikeyBol={handleDikeyBol}
                    onPencereKanatiEkle={handlePencereKanatiEkle}
                    onKapiKanatiEkle={handleKapiKanatiEkle}
                    onDolguDegistir={handleDolguDegistir}
                />
            )}
        </div>
    );
}
