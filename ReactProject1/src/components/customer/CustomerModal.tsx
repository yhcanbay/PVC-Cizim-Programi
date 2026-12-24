import { useState, type FormEvent } from 'react';
import { CustomerService } from '../../services/api';
import type { DtoCustomer } from '../../types';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Modal, ModalActions } from '../ui/Modal';
import { useToast } from '../ui/Toast';

interface CustomerModalProps {
    /** The customer being changed; left out for a new one. */
    customer?: DtoCustomer;
    onSaved: () => void;
    onClose: () => void;
}

export function CustomerModal({ customer, onSaved, onClose }: CustomerModalProps) {
    const toast = useToast();
    const [firstName, setFirstName] = useState(customer?.firstName ?? '');
    const [lastName, setLastName] = useState(customer?.lastName ?? '');
    const [phoneNumber, setPhoneNumber] = useState(customer?.phoneNumber ?? '');
    const [saving, setSaving] = useState(false);

    const save = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        try {
            const details = { firstName, lastName, phoneNumber };
            if (customer) await CustomerService.update(customer.customerId, details);
            else await CustomerService.save(details);
            toast.success(customer ? 'Müşteri bilgileri güncellendi!' : 'Müşteri başarıyla oluşturuldu!');
            onSaved();
        } catch {
            console.error('Error saving customer');
            toast.error(customer ? 'Müşteri güncellenirken hata oluştu!' : 'Müşteri oluşturulurken hata oluştu!');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal title={customer ? 'Müşteriyi Düzenle' : 'Yeni Müşteri Ekle'} onClose={onClose}>
            <form onSubmit={save}>
                <FormField label="Ad">
                    <input type="text" required maxLength={100} autoFocus value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Müşteri adı" />
                </FormField>
                <FormField label="Soyad">
                    <input type="text" required maxLength={100} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Müşteri soyadı" />
                </FormField>
                <FormField label="Telefon">
                    <input type="tel" maxLength={32} value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="05XX XXX XX XX" />
                </FormField>
                <ModalActions>
                    <Button variant="neutral" onClick={onClose}>İptal</Button>
                    <Button type="submit" disabled={saving}>Kaydet</Button>
                </ModalActions>
            </form>
        </Modal>
    );
}
