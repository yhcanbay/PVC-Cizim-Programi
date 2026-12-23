import { useState } from 'react';
import { CustomerService } from '../../services/api';
import { Button } from '../ui/Button';
import { FormField } from '../ui/FormField';
import { Modal, ModalActions } from '../ui/Modal';
import { useToast } from '../ui/Toast';

export function NewCustomerModal({ onCreated, onClose }: { onCreated: () => void; onClose: () => void }) {
    const toast = useToast();
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');

    const create = async () => {
        try {
            await CustomerService.save({ firstName, lastName, phoneNumber });
            toast.success('Müşteri başarıyla oluşturuldu!');
            onCreated();
        } catch {
            console.error('Error creating customer');
            toast.error('Müşteri oluşturulurken hata oluştu!');
        }
    };

    return (
        <Modal title="Yeni Müşteri Ekle" onClose={onClose}>
            <FormField label="Ad">
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Müşteri adı" />
            </FormField>
            <FormField label="Soyad">
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Müşteri soyadı" />
            </FormField>
            <FormField label="Telefon">
                <input type="text" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="05XX XXX XX XX" />
            </FormField>
            <ModalActions>
                <Button variant="neutral" onClick={onClose}>İptal</Button>
                <Button onClick={create}>Kaydet</Button>
            </ModalActions>
        </Modal>
    );
}
