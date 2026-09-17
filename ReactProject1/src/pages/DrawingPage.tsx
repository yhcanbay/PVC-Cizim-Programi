import { useState, useEffect } from 'react';
import { Stage, Layer } from 'react-konva';
import { useTheme } from '../context/ThemeContext';
import { useNavigate, useParams } from 'react-router-dom';
import { WindowRenderer } from '../components/WindowRenderer';
import { LeftSidebar } from '../components/LeftSidebar';
import { RightSidePanel } from '../components/RightSidePanel';
import { DimensionInputModal } from '../components/DimensionInputModal';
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
 * Helper function to create a Window Sash (Pencere KanadÄ±) component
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
 * Helper function to create a Door Sash (KapÄ± KanadÄ±) component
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
 * Helper function to create a Split (KayÄ±t) component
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
    const [viewportWidth, setViewportWidth] = useState(window.innerWidth);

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

    // Force Light Mode for Drawing Page
    const { forceLightMode, restoreTheme } = useTheme();

    useEffect(() => {
        forceLightMode();
        return () => {
            restoreTheme();
        };
    }, []);

    useEffect(() => {
        const handleResize = () => setViewportWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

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
                    alert("Ã‡izim yÃ¼klenirken hata oluÅŸtu.");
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
                quantity: 1 // Default quantity
            };

            if (measureId) {
                await MeasureService.update(Number(measureId), payload);
                alert("Ã‡izim baÅŸarÄ±yla gÃ¼ncellendi!");
            } else {
                await MeasureService.save(payload);
                alert("Ã‡izim baÅŸarÄ±yla kaydedildi!");
            }

            sessionStorage.removeItem('windowDimensions');
            navigate(`/job/${jobId}`);
        } catch (error) {
            console.error("Error saving/updating drawing:", error);
            alert("Ä°ÅŸlem sÄ±rasÄ±nda bir hata oluÅŸtu.");
        }
    };

    // Zoom state
    const [zoomLevel, setZoomLevel] = useState(1);

    const canvasDimensions = calculateCanvasDimensions(windowDimensions.width, windowDimensions.height);
    const stageDimensions = calculateStageDimensions(canvasDimensions.width, canvasDimensions.height);
    const isMobileLayout = viewportWidth <= 768;
    const fitScale = isMobileLayout ? Math.min(1, Math.max(0.45, (viewportWidth - 32) / stageDimensions.width)) : 1;
    const stageScale = zoomLevel * fitScale;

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

    // Paint mode - hÄ±zlÄ± dolgu deÄŸiÅŸtirme iÃ§in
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

    const handleFillClick = (id: string, _x: number, _y: number) => {
        const target = findComponentById(windowData!, id);
        if (!target || target.tip !== 'DOLGU') return;

        // Paint mode aktifse, direkt dolguyu deÄŸiÅŸtir
        if (paintMode) {
            const newDolgu = createDolgu(target.genislik, target.yukseklik, paintMode);
            const newWindowData = replaceComponentById(windowData!, id, newDolgu) as Kasa;
            setWindowData(newWindowData);
            saveToHistory(newWindowData);
            return;
        }

        // EÄŸer dolgu modal'Ä± zaten aÃ§Ä±ksa, direkt modal'Ä± gÃ¼ncelle
        if (dolguModal.visible) {
            const dolgu = target as Dolgu;
            setDolguModal({
                visible: true,
                targetId: id,
                currentDolguTipi: dolgu.dolguTipi,
            });
        } else {
            // Modal aÃ§Ä±k deÄŸilse, normal ÅŸekilde seÃ§ili alan olarak ayarla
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

        // Modal zaten aÃ§Ä±ksa, sadece iÃ§eriÄŸi gÃ¼ncelle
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
        // Modal'Ä± kapatma - kullanÄ±cÄ± devam etmek isteyebilir
        // setDolguModal({ visible: false, targetId: null, currentDolguTipi: 'CAM' });

        // SeÃ§ili alanÄ± temizle, bÃ¶ylece baÅŸka bir dolguya tÄ±klayabilir
        setSelectedArea(null);
    };

    const handleDelete = () => {
        if (!selectedArea?.id || !windowData) return;
        const target = findComponentById(windowData, selectedArea?.id);
        if (!target) return;

        if (target.tip === 'KANAT') {
            const newDolgu = createDolgu(target.genislik, target.yukseklik, 'BOS');
            const newWindowData = replaceComponentById(windowData, selectedArea.id, newDolgu) as Kasa;
            setWindowData(newWindowData);
            saveToHistory(newWindowData);
            setSelectedArea(null);
        } else if (target.tip === 'KAYIT') {
            alert('KayÄ±t silme iÅŸlemi henÃ¼z aktif deÄŸil. LÃ¼tfen "Geri Al" butonunu kullanÄ±n.');
        }
    };

    const handleActionSelect = (action: 'YATAY_BOL' | 'DIKEY_BOL' | 'PENCERE_KANAT' | 'KAPI_KANAT' | 'DOLGU_DEGISTIR' | 'SIL') => {
        switch (action) {
            case 'YATAY_BOL': handleYatayBol(); break;
            case 'DIKEY_BOL': handleDikeyBol(); break;
            case 'PENCERE_KANAT': handlePencereKanatiEkle(); break;
            case 'KAPI_KANAT': handleKapiKanatiEkle(); break;
            case 'DOLGU_DEGISTIR': handleDolguDegistir(); break;
            case 'SIL': handleDelete(); break;
        }
    };

    const handleStageClick = (e: any) => {
        if (e.target === e.target.getStage()) {
            setSelectedArea(null);
            // Close all modals when deselecting
            setSplitModal(prev => ({ ...prev, visible: false }));
            setKanatModal(prev => ({ ...prev, visible: false }));
            setDolguModal(prev => ({ ...prev, visible: false }));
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

    const getSelectedComponentType = (): 'KASA' | 'KAYIT' | 'KANAT' | 'DOLGU' | null => {
        if (!selectedArea?.id || !windowData) return null;
        const target = findComponentById(windowData, selectedArea.id);
        return target ? target.tip as any : null;
    };

    return (
        <div className={isMobileLayout ? 'drawing-page drawing-page-mobile' : 'drawing-page'} style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
            {/* Left Sidebar - Quick Fill */}
            {!isMobileLayout && <LeftSidebar paintMode={paintMode} setPaintMode={setPaintMode} />}

            {/* Main Content Area */}
            <div className="drawing-main-area" style={{ flex: 1, backgroundColor: '#f0f0f0', display: 'flex', flexDirection: 'column', position: 'relative', minWidth: 0 }}>

                {/* Header Actions */}
                <div className="drawing-header" style={{
                    padding: '10px 20px',
                    backgroundColor: 'white',
                    borderBottom: '1px solid #ddd',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    zIndex: 10
                }}>
                    <h1 style={{ color: '#333', fontSize: '18px', margin: 0, fontWeight: 600 }}>
                        {jobName} {customerName && <span style={{ fontWeight: 'normal', color: '#666' }}>- {customerName}</span>}
                    </h1>
                    <div className="drawing-header-actions" style={{ display: 'flex', gap: '10px' }}>
                        <button
                            onClick={handleSave}
                            style={{
                                padding: '8px 16px',
                                backgroundColor: '#28a745',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 'bold'
                            }}
                        >
                            Kaydet
                        </button>
                        <button
                            onClick={handleExit}
                            style={{
                                padding: '8px 16px',
                                backgroundColor: '#dc3545',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 'bold'
                            }}
                        >
                            Geri Dön
                        </button>
                    </div>
                </div>

                {/* Info Bar */}
                <div className="drawing-info-bar" style={{ padding: '8px 20px', backgroundColor: '#e9ecef', borderBottom: '1px solid #dee2e6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div className="drawing-info-dimensions">
                        <span style={{ marginRight: '20px', color: '#555', fontSize: '14px' }}>
                            <strong>Genişlik:</strong> {windowDimensions.width} mm
                        </span>
                        <span style={{ marginRight: '20px', color: '#555', fontSize: '14px' }}>
                            <strong>Yükseklik:</strong> {windowDimensions.height} mm
                        </span>
                        <button
                            onClick={() => setShowResizeModal(true)}
                            style={{
                                padding: '4px 8px',
                                fontSize: '12px',
                                color: '#fff',
                                backgroundColor: '#6c757d',
                                border: 'none',
                                borderRadius: '3px',
                                cursor: 'pointer',
                            }}
                        >
                            Değiştir
                        </button>
                    </div>
                    <div className="drawing-history-actions">
                        <button
                            onClick={handleUndo}
                            disabled={historyIndex <= 0}
                            style={{
                                padding: '4px 8px',
                                fontSize: '12px',
                                color: '#333',
                                backgroundColor: historyIndex <= 0 ? '#e0e0e0' : 'white',
                                border: '1px solid #ccc',
                                borderRadius: '3px',
                                cursor: historyIndex <= 0 ? 'not-allowed' : 'pointer',
                                marginRight: '5px'
                            }}
                        >
                            ← Geri Al
                        </button>
                        <button
                            onClick={handleRedo}
                            disabled={historyIndex >= windowHistory.length - 1}
                            style={{
                                padding: '4px 8px',
                                fontSize: '12px',
                                color: '#333',
                                backgroundColor: historyIndex >= windowHistory.length - 1 ? '#e0e0e0' : 'white',
                                border: '1px solid #ccc',
                                borderRadius: '3px',
                                cursor: historyIndex >= windowHistory.length - 1 ? 'not-allowed' : 'pointer',
                            }}
                        >
                            İleri Al →
                        </button>
                    </div>
                </div>

                {isMobileLayout && (
                    <LeftSidebar paintMode={paintMode} setPaintMode={setPaintMode} compact />
                )}

                {/* Canvas Container */}
                <div className="drawing-canvas-area" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'auto', padding: isMobileLayout ? '12px' : '20px', position: 'relative' }}>
                    <div style={{
                        backgroundColor: 'white',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                        borderRadius: '4px',
                        padding: '10px', // Padding around stage
                        transform: 'scale(1)', // Just to create a stacking context
                        transformOrigin: 'center'
                    }}>
                        <Stage
                            width={stageDimensions.width * stageScale}
                            height={stageDimensions.height * stageScale}
                            scale={{ x: stageScale, y: stageScale }}
                            onClick={handleStageClick}
                            onTap={handleStageClick}
                            onTouchStart={handleStageClick}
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
                                {selectedArea && (
                                    // Highlight rect logic could be improved here but simple visual feedback from selecting is often enough if panel changes
                                    // Or implement a simple overlay rect
                                    <WindowRenderer
                                        parca={{ ...windowData, tip: 'DOLGU', dolguTipi: 'BOS', id: 'highlight' } as any}
                                        position={{
                                            x: stageDimensions.offsetX, // Need logic to map selectedArea to Stage coords
                                            // Since we use recursive renderer, getting absolute Screen Pos is hard without context.
                                            // For now, let's skip the Highlight Overlay or keep existing logic if any
                                            y: stageDimensions.offsetY,
                                            width: 0,
                                            height: 0
                                        }}
                                        // Actually the renderer handles rendering recursively.
                                        // To highlight, we might need a separate mechanism or just rely on the Panel showing "Selected Area" info.
                                        onFillClick={() => { }}
                                        profileColor={windowData.profilRengi}
                                    />
                                )}
                            </Layer>
                        </Stage>
                    </div>
                </div>

                {/* Zoom Controls (Fixed Position) */}
                <div style={{
                    position: 'absolute',
                    bottom: '20px',
                    right: '20px',
                    display: 'flex',
                    gap: '5px',
                    backgroundColor: 'white',
                    padding: '8px',
                    borderRadius: '8px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                    zIndex: 100,
                    alignItems: 'center'
                }}>
                    <button
                        onClick={() => setZoomLevel(Math.max(0.1, zoomLevel - 0.1))}
                        style={{ width: '30px', height: '30px', cursor: 'pointer', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#f8f9fa', fontSize: '16px' }}
                    >-</button>
                    <span style={{ minWidth: '50px', textAlign: 'center', fontWeight: 'bold', color: '#333' }}>{Math.round(stageScale * 100)}%</span>
                    <button
                        onClick={() => setZoomLevel(zoomLevel + 0.1)}
                        style={{ width: '30px', height: '30px', cursor: 'pointer', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#f8f9fa', fontSize: '16px' }}
                    >+</button>
                    <button
                        onClick={() => setZoomLevel(1)}
                        style={{ marginLeft: '5px', padding: '0 10px', height: '30px', cursor: 'pointer', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#e9ecef', fontSize: '12px' }}
                    >Reset</button>
                </div>
            </div>

            {/* Right Control Panel */}
            <RightSidePanel
                selectedArea={selectedArea}
                selectedComponentType={getSelectedComponentType()}
                splitState={splitModal}
                kanatState={kanatModal}
                dolguState={dolguModal}
                onActionSelect={handleActionSelect}
                onSplitSubmit={splitModal.direction === 'YATAY' ? handleYatayBolSubmit : handleDikeyBolSubmit}
                onKanatSubmit={handleKanatSubmit}
                onDolguSubmit={handleDolguSubmit}
                onCancel={() => {
                    setSplitModal({ ...splitModal, visible: false });
                    setKanatModal({ ...kanatModal, visible: false, targetId: null, kanatTipi: 'PENCERE' });
                    setDolguModal({ ...dolguModal, visible: false, targetId: null });
                }}
            />
        </div >
    );
}
