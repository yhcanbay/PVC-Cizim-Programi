import { useState } from 'react';
import { CompanyInformationService } from '../../services/api';
import type { DtoCompanyInformation } from '../../types';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Modal, ModalActions } from '../ui/Modal';
import { useToast } from '../ui/Toast';

interface CompanyInfoModalProps {
    /** Null until the firm has saved its details once. */
    companyInfo: DtoCompanyInformation | null;
    onSaved: () => void;
    onClose: () => void;
}

/** The firm's details printed on quotes. */
export function CompanyInfoModal({ companyInfo, onSaved, onClose }: CompanyInfoModalProps) {
    const toast = useToast();
    const [companyName, setCompanyName] = useState(companyInfo?.companyName ?? '');
    const [companyPhoneNumber, setCompanyPhoneNumber] = useState(companyInfo?.companyPhoneNumber ?? '');
    const [companyAddress, setCompanyAddress] = useState(companyInfo?.companyAddress ?? '');

    const save = async () => {
        const details = { companyName, companyPhoneNumber, companyAddress };
        try {
            if (companyInfo) await CompanyInformationService.update(companyInfo.companyInformationId, details);
            else await CompanyInformationService.save(details);
            toast.success('Şirket bilgileri güncellendi!');
            onSaved();
        } catch {
            console.error('Error updating company info');
            toast.error('Şirket bilgileri güncellenirken hata oluştu!');
        }
    };

    return (
        <Modal title="Şirket Bilgileri" onClose={onClose}>
            <FormField label="Şirket Adı">
                <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Şirket Adı" />
            </FormField>
            <FormField label="Telefon">
                <input type="text" value={companyPhoneNumber} onChange={(e) => setCompanyPhoneNumber(e.target.value)} placeholder="Şirket Telefonu" />
            </FormField>
            <FormField label="Adres">
                <textarea rows={4} value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} placeholder="Şirket Adresi" />
            </FormField>
            <ModalActions>
                <Button variant="neutral" onClick={onClose}>İptal</Button>
                <Button onClick={save}>Kaydet</Button>
            </ModalActions>
        </Modal>
    );
}
