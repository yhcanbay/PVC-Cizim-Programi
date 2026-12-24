import type { CizimIcerigi, DolguTipi, KapiTipi, PencereAcilimTipi } from '../types';

export const FILL_OPTIONS: { id: DolguTipi; label: string; color: string; borderColor: string }[] = [
    { id: 'TEK_CAM', label: 'Tek Cam', color: '#4FC3F7', borderColor: '#29B6F6' },
    { id: 'CIFT_CAM', label: 'Çift Cam', color: '#2196F3', borderColor: '#1976D2' },
    { id: 'ISICAM', label: 'Isıcam', color: '#0277BD', borderColor: '#01579B' },
    { id: 'SINERJI_ISICAM', label: 'Sinerji', color: '#00897B', borderColor: '#004D40' },
    { id: 'BUZLU_ISICAM', label: 'Buzlu Isıcam', color: '#0288D1', borderColor: '#01579B' },
    { id: 'BUZLU_TEK_CAM', label: 'Buzlu Tek', color: '#81D4FA', borderColor: '#4FC3F7' },
    { id: 'BUZLU_CIFT_CAM', label: 'Buzlu Çift', color: '#039BE5', borderColor: '#0288D1' },
    { id: 'LAMBIRI', label: 'Lambiri', color: '#FF9800', borderColor: '#F57C00' },
    { id: 'BOS', label: 'Boş', color: '#9E9E9E', borderColor: '#616161' },
];

export const WINDOW_OPENINGS: { id: PencereAcilimTipi; label: string }[] = [
    { id: 'SAGA_TEK', label: 'Sağa Tek' },
    { id: 'SOLA_TEK', label: 'Sola Tek' },
    { id: 'SAGA_CIFT', label: 'Sağa Çift' },
    { id: 'SOLA_CIFT', label: 'Sola Çift' },
    { id: 'VASISTAS', label: 'Vasistas' },
];

export const DOOR_TYPES: { id: KapiTipi; label: string }[] = [
    { id: 'BALKON_SAGA', label: 'Balkon Sağa' },
    { id: 'BALKON_SOLA', label: 'Balkon Sola' },
    { id: 'KILITLI_SAGA', label: 'Kilitli Sağa' },
    { id: 'KILITLI_SOLA', label: 'Kilitli Sola' },
    { id: 'IC_SAGA', label: 'İç Sağa' },
    { id: 'IC_SOLA', label: 'İç Sola' },
    { id: 'WC_SAGA', label: 'WC Sağa' },
    { id: 'WC_SOLA', label: 'WC Sola' },
];

const labelOf = (options: { id: string; label: string }[], id?: string) => options.find(option => option.id === id)?.label ?? '';

/** What a part is called on screen, with its opening direction, filling or position. */
export function describePart(part: CizimIcerigi): { name: string; detail: string } {
    switch (part.tip) {
        case 'DOLGU': return { name: 'Seçili Alan', detail: labelOf(FILL_OPTIONS, part.dolguTipi) };
        case 'KAYIT': return part.yon === 'YATAY'
            ? { name: 'Yatay Kayıt', detail: `Üstten ${part.parca1.yukseklik} mm, boyu ${part.genislik} mm` }
            : { name: 'Dikey Kayıt', detail: `Soldan ${part.parca1.genislik} mm, boyu ${part.yukseklik} mm` };
        case 'KANAT': return part.kanatTipi === 'KAPI'
            ? { name: 'Kapı Kanadı', detail: labelOf(DOOR_TYPES, part.kapiTipi) }
            : { name: 'Pencere Kanadı', detail: labelOf(WINDOW_OPENINGS, part.pencereAcilimTipi) };
    }
}
