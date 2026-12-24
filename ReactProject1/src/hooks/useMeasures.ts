import { useCallback, useRef, useState } from 'react';
import { useToast } from '../components/ui/Toast';
import { MeasureService } from '../services/api';
import type { DtoPvcMeasure } from '../types';

/** The measures of a job. A quantity is saved as soon as it is changed. */
export function useMeasures(jobId: number) {
    const toast = useToast();
    const [measures, setMeasures] = useState<DtoPvcMeasure[]>([]);
    /** The quantities being saved, by measure. */
    const saves = useRef(new Map<number, { wanted: number; finished: Promise<boolean> }>());

    const load = useCallback(async () => setMeasures((await MeasureService.getByJobId(jobId)).data), [jobId]);

    const show = (measureId: number, quantity: number) =>
        setMeasures(current => current.map(measure => measure.measureId === measureId ? { ...measure, quantity } : measure));

    const changeQuantity = (measure: DtoPvcMeasure, quantity: number) => {
        const { measureId } = measure;
        show(measureId, quantity);

        // Requests of one measure never overlap; a change during a request is sent after it.
        const running = saves.current.get(measureId);
        if (running) {
            running.wanted = quantity;
            return;
        }
        const save = { wanted: quantity, finished: Promise.resolve(true) };
        saves.current.set(measureId, save);
        const send = async () => {
            let saved = measure.quantity;
            try {
                while (saved !== save.wanted) {
                    const next = save.wanted;
                    await MeasureService.update(measureId, { ...measure, quantity: next });
                    saved = next;
                }
                toast.success('Adet kaydedildi.');
                return true;
            } catch {
                console.error('Error saving quantity');
                show(measureId, saved);
                toast.error('Adet kaydedilemedi, eski haline döndü. Tekrar deneyin.');
                return false;
            } finally {
                saves.current.delete(measureId);
            }
        };
        save.finished = send();
    };

    return {
        measures,
        load,
        changeQuantity,
        /** Waits until every change is on the server; false when one could not be saved. */
        quantitiesSaved: async () => (await Promise.all([...saves.current.values()].map(save => save.finished))).every(Boolean),
        remove: async (measureId: number) => {
            await MeasureService.delete(measureId);
            setMeasures(current => current.filter(measure => measure.measureId !== measureId));
        },
    };
}
