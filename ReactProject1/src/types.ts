

/**
 * Base interface for all drawable components (Composite Pattern)
 * Tüm çizilebilir bileşenler için temel interface (Composite Pattern)
 */
export interface ICizimParcasi {
    id: string;
    genislik: number;
    yukseklik: number;
    tip: 'KASA' | 'KAYIT' | 'KANAT' | 'DOLGU';
}

/**
 * Profile Colors
 * Profil Renkleri
 */
export type ProfilRengi = 'BEYAZ' | 'KAHVERENGI' | 'ANTRASIT';

/**
 * Frame - Main window frame
 * Kasa - Ana pencere kasası
 */
export interface Kasa extends ICizimParcasi {
    tip: 'KASA';
    profilSerisi: string;
    profilRengi: ProfilRengi;
    icerik: ICizimParcasi;
}

/**
 * Split - Divides area horizontally or vertically
 * Kayıt - Alanı yatay veya dikey olarak böler
 */
export interface Kayit extends ICizimParcasi {
    tip: 'KAYIT';
    yon: 'YATAY' | 'DIKEY';
    oran: number; // 0.0 - 1.0, 0.5 means center (fallback if splitOffset not provided)
    splitOffset?: number; // Distance in mm from left (for DIKEY) or top (for YATAY) edge
    parca1: ICizimParcasi;
    parca2: ICizimParcasi;
}

/**
 * Sash - Window sash/wing
 * Kanat - Pencere kanadı
 */
export interface Kanat extends ICizimParcasi {
    tip: 'KANAT';
    acilimYonu: 'SAG' | 'SOL' | 'CIFT';
    icerik: ICizimParcasi;
}

/**
 * Fill - Glass or filling area
 * Dolgu - Cam veya dolgu alanı
 */
export interface Dolgu extends ICizimParcasi {
    tip: 'DOLGU';
    dolguTipi: 'CAM' | 'LAMBIRI' | 'BOS';
}

/**
 * Position for rendering
 * Render için pozisyon
 */
export interface Position {
    x: number;
    y: number;
    width: number;
    height: number;
}

/**
 * Context menu state
 * Bağlam menüsü durumu
 */
export interface ContextMenuState {
    visible: boolean;
    x: number;
    y: number;
    targetId: string | null;
}
