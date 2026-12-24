import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DimensionInputModal } from '../components/drawing/DimensionInputModal';
import { DrawingCanvas } from '../components/drawing/DrawingCanvas';
import { DrawingToolbar } from '../components/drawing/DrawingToolbar';
import { EditPanel, type PanelMode } from '../components/drawing/EditPanel';
import { FillPalette } from '../components/drawing/FillPalette';
import { useToast } from '../components/ui/Toast';
import { UnsavedWarning } from '../components/ui/UnsavedWarning';
import { useForcedLightMode } from '../context/ThemeContext';
import { useDrawingHistory } from '../hooks/useDrawingHistory';
import { useViewportWidth } from '../hooks/useViewportWidth';
import { CustomerService, JobService, MeasureService } from '../services/api';
import type { DolguTipi, DtoPvcMeasure, FrameOptions, Kasa } from '../types';
import { addSash, changeFill, deletePart, findPath, newDrawing, splitFill } from '../utils/drawingTree';
import { resizeWindow } from '../utils/resizeWindow';

const MOBILE_WIDTH = 768;
const DEFAULT_FRAME: FrameOptions = { profilSerisi: 'WINAS_70', profilTipi: 'L_KASA', profilRengi: 'BEYAZ' };

/** The size of a new drawing, kept so a page refresh does not ask for it again. */
const SIZE_KEY = 'windowDimensions';
const saveSize = (width: number, height: number) => sessionStorage.setItem(SIZE_KEY, JSON.stringify({ width, height }));

function drawingFromSavedSize(): Kasa | null {
    const size = sessionStorage.getItem(SIZE_KEY);
    if (!size) return null;
    const { width, height } = JSON.parse(size);
    return newDrawing(width, height, DEFAULT_FRAME);
}

function useJobTitle(jobId: number) {
    const [title, setTitle] = useState({ jobName: '', customerName: '' });
    useEffect(() => {
        const load = async () => {
            try {
                const { data: job } = await JobService.getById(jobId);
                setTitle({ jobName: job.jobName, customerName: '' });
                if (!job.customerId) return;
                const { data: customer } = await CustomerService.getById(job.customerId);
                setTitle({ jobName: job.jobName, customerName: `${customer.firstName} ${customer.lastName}` });
            } catch {
                console.error('Error fetching job details');
            }
        };
        void load();
    }, [jobId]);
    return title;
}

export default function DrawingPage() {
    const navigate = useNavigate();
    const toast = useToast();
    const { jobId, measureId } = useParams();
    const jobPath = `/job/${jobId}`;
    const title = useJobTitle(Number(jobId));
    const viewportWidth = useViewportWidth();
    const mobile = viewportWidth <= MOBILE_WIDTH;
    useForcedLightMode();

    // A saved drawing always comes from the server.
    const [initial] = useState(() => measureId ? null : drawingFromSavedSize());
    const { drawing, commit, reset, undo, redo, ...history } = useDrawingHistory(initial);
    const [quantity, setQuantity] = useState(1);
    const [selection, setSelection] = useState<{ id: string; mode: PanelMode } | null>(null);
    const [paint, setPaint] = useState<DolguTipi | null>(null);
    const [resizing, setResizing] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [saving, setSaving] = useState(false);
    const saved = useRef(false);
    const isUnsaved = useCallback(() => !saved.current && history.canUndo, [history.canUndo]);

    useEffect(() => {
        if (!measureId) return;
        const load = async () => {
            try {
                const { data } = await MeasureService.getByJobId(Number(jobId));
                const measure = (data as DtoPvcMeasure[]).find(m => m.measureId === Number(measureId));
                if (!measure?.drawingData) throw new Error('Measure has no drawing');
                const saved = JSON.parse(measure.drawingData) as Kasa;
                // Early drawings have no frame type.
                reset({ ...saved, profilTipi: saved.profilTipi ?? 'L_KASA' });
                setQuantity(measure.quantity || 1);
            } catch {
                console.error('Error loading measure');
                toast.error('Çizim yüklenirken hata oluştu.');
                navigate(`/job/${jobId}`);
            }
        };
        void load();
    }, [measureId, jobId, navigate, reset, toast]);

    if (!drawing) {
        if (measureId) return null;
        return (
            <DimensionInputModal
                submitLabel="Başlat"
                onSubmit={(width, height, options) => {
                    saveSize(width, height);
                    reset(newDrawing(width, height, options));
                }}
                onCancel={() => navigate(jobPath)}
            />
        );
    }

    const resize = (width: number, height: number, options: FrameOptions) => {
        const resized = resizeWindow(drawing, width, height, options);
        if (!resized) {
            toast.error('Bu ölçü çizimdeki bölmeler için çok küçük. Daha büyük bir ölçü girin.');
            return;
        }
        if (JSON.stringify(resized) !== JSON.stringify(drawing)) {
            if (!measureId) saveSize(width, height);
            commit(resized);
            setSelection(null);
        }
        setResizing(false);
    };

    const save = async () => {
        const measure = {
            jobId: Number(jobId),
            en: drawing.genislik,
            boy: drawing.yukseklik,
            drawingData: JSON.stringify(drawing),
            quantity,
        };
        setSaving(true);
        try {
            if (measureId) await MeasureService.update(Number(measureId), measure);
            else await MeasureService.save(measure);
        } catch {
            console.error('Error saving drawing');
            toast.error('Çizim kaydedilemedi. Tekrar deneyin.');
            setSaving(false);
            return;
        }
        toast.success(measureId ? 'Çizim başarıyla güncellendi!' : 'Çizim başarıyla kaydedildi!');
        saved.current = true;
        sessionStorage.removeItem(SIZE_KEY);
        navigate(jobPath);
    };

    const [selected, parent] = selection ? findPath(drawing.icerik, selection.id) : [];

    const select = (id: string) => {
        const isFill = findPath(drawing.icerik, id)[0]?.tip === 'DOLGU';
        if (paint && isFill) commit(changeFill(drawing, id, paint));
        // An open form stays open and applies to the area that was clicked last.
        else setSelection({ id, mode: isFill && selection ? selection.mode : 'ACTIONS' });
    };

    /** Applies the open form and closes it. */
    const finish = (changed: Kasa) => {
        commit(changed);
        setSelection(null);
    };

    const palette = <FillPalette paint={paint} onPaintChange={setPaint} compact={mobile} />;

    return (
        <div className={mobile ? 'drawing-page mobile' : 'drawing-page'}>
            {!mobile && palette}
            <div className="drawing-main">
                <DrawingToolbar
                    {...title}
                    drawing={drawing}
                    history={history}
                    saving={saving}
                    onUndo={() => { undo(); setSelection(null); }}
                    onRedo={() => { redo(); setSelection(null); }}
                    onResize={() => setResizing(true)}
                    onSave={save}
                    onExit={() => navigate(jobPath)}
                />
                {mobile && palette}
                <DrawingCanvas
                    drawing={drawing}
                    availableWidth={mobile ? viewportWidth - 32 : null}
                    zoom={zoom}
                    onZoomChange={setZoom}
                    selectedId={selection?.id}
                    onSelect={select}
                    onBackgroundClick={() => setSelection(null)}
                />
            </div>
            <EditPanel
                part={selected}
                parent={parent}
                mode={selection?.mode ?? 'ACTIONS'}
                onModeChange={(mode) => selection && setSelection({ ...selection, mode })}
                onSplit={(yon, offset) => selection && finish(splitFill(drawing, selection.id, yon, offset))}
                onAddSash={(options) => selection && finish(addSash(drawing, selection.id, options))}
                onChangeFill={(dolguTipi) => selection && commit(changeFill(drawing, selection.id, dolguTipi))}
                onDelete={() => selection && finish(deletePart(drawing, selection.id))}
                onSelect={select}
                onCancel={() => setSelection(null)}
            />
            {resizing && (
                <DimensionInputModal
                    submitLabel="Uygula"
                    note="Çizimdeki kayıt, kanat ve camlar korunur; bölmeler yeni ölçüye oranlanır."
                    initial={drawing}
                    onSubmit={resize}
                    onCancel={() => setResizing(false)}
                />
            )}
            <UnsavedWarning isUnsaved={isUnsaved}>
                Çizimde yaptığınız değişiklikler kaydedilmedi. Şimdi çıkarsanız kaybolur.
            </UnsavedWarning>
        </div>
    );
}
