import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../../services/api';
import { useToast } from '../ui/Toast';

export function SettingsMenu({ onCompanyInfo }: { onCompanyInfo: () => void }) {
    const navigate = useNavigate();
    const toast = useToast();
    const [open, setOpen] = useState(false);

    const logout = async () => {
        try {
            await AuthService.logout();
        } catch {
            toast.error('Sunucuda çıkış doğrulanamadı. Bağlantınızı kontrol edip tekrar deneyin.');
        }
    };

    const item = (icon: string, label: string, onClick: () => void, className?: string) => (
        <button type="button" className={className} onClick={() => { setOpen(false); onClick(); }}>
            <span>{icon}</span> {label}
        </button>
    );

    return (
        <div className="settings-menu">
            <button type="button" className="settings-menu-button" title="Ayarlar" aria-expanded={open} onClick={() => setOpen(!open)}>⚙️</button>
            {open && (
                <>
                    <div className="settings-menu-backdrop" onClick={() => setOpen(false)} />
                    <div className="settings-menu-list">
                        {item('🏢', 'Şirket Bilgileri', onCompanyInfo)}
                        {item('💰', 'Fiyat Listesi', () => navigate('/price-list'))}
                        {item('₺', 'Gelir Gider Yönetimi', () => navigate('/finance'))}
                        <hr />
                        {item('🚪', 'Çıkış', logout, 'logout')}
                    </div>
                </>
            )}
        </div>
    );
}
