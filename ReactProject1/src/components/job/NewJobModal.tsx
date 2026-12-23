import { useState } from 'react';
import { JobService } from '../../services/api';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Modal, ModalActions } from '../ui/Modal';
import { useToast } from '../ui/Toast';

export function NewJobModal({ customerId, onCreated, onClose }: { customerId: number; onCreated: () => void; onClose: () => void }) {
    const toast = useToast();
    const [jobName, setJobName] = useState('');
    const [jobAddress, setJobAddress] = useState('');

    const create = async () => {
        try {
            await JobService.save({ jobName, jobAddress, stateName: 'TEKLIF_VERILDI', customerId });
            onCreated();
        } catch {
            console.error('Error creating job');
            toast.error('İş oluşturulurken hata oluştu!');
        }
    };

    return (
        <Modal title="Yeni İş Oluştur" onClose={onClose}>
            <FormField label="İş Adı">
                <input type="text" value={jobName} onChange={(e) => setJobName(e.target.value)} placeholder="Örn: Mutfak Penceresi" />
            </FormField>
            <FormField label="Adres">
                <textarea value={jobAddress} onChange={(e) => setJobAddress(e.target.value)} placeholder="İş adresi..." />
            </FormField>
            <ModalActions>
                <Button variant="neutral" onClick={onClose}>İptal</Button>
                <Button onClick={create}>Oluştur</Button>
            </ModalActions>
        </Modal>
    );
}
