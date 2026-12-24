import { useState, type FormEvent } from 'react';
import { JobService } from '../../services/api';
import type { DtoJob } from '../../types';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Modal, ModalActions } from '../ui/Modal';
import { useToast } from '../ui/Toast';

interface JobModalProps {
    /** The job being changed, or the customer who gets a new one. */
    job: DtoJob | { customerId: number };
    onSaved: () => void;
    onClose: () => void;
}

export function JobModal({ job, onSaved, onClose }: JobModalProps) {
    const toast = useToast();
    const existing = 'jobId' in job ? job : null;
    const [jobName, setJobName] = useState(existing?.jobName ?? '');
    const [jobAddress, setJobAddress] = useState(existing?.jobAddress ?? '');
    const [saving, setSaving] = useState(false);

    const save = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        try {
            if (existing) await JobService.update(existing.jobId, { ...existing, jobName, jobAddress });
            else await JobService.save({ jobName, jobAddress, stateName: 'TEKLIF_VERILDI', customerId: job.customerId });
            toast.success(existing ? 'İş bilgileri güncellendi!' : 'İş başarıyla oluşturuldu!');
            onSaved();
        } catch {
            console.error('Error saving job');
            toast.error(existing ? 'İş güncellenirken hata oluştu!' : 'İş oluşturulurken hata oluştu!');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal title={existing ? 'İşi Düzenle' : 'Yeni İş Oluştur'} onClose={onClose}>
            <form onSubmit={save}>
                <FormField label="İş Adı">
                    <input type="text" required maxLength={200} autoFocus value={jobName} onChange={(e) => setJobName(e.target.value)} placeholder="Örn: Mutfak Penceresi" />
                </FormField>
                <FormField label="Adres">
                    <textarea maxLength={1000} value={jobAddress} onChange={(e) => setJobAddress(e.target.value)} placeholder="İş adresi..." />
                </FormField>
                <ModalActions>
                    <Button variant="neutral" onClick={onClose}>İptal</Button>
                    <Button type="submit" disabled={saving}>{existing ? 'Kaydet' : 'Oluştur'}</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}
