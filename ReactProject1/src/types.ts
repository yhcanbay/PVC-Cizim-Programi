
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
 * Profile Series
 * Profil Serisi
 */
export type ProfilSerisi = 'WINAS_60' | 'WINAS_70' | 'SURME_SERISI';

/**
 * Profile Type (Frame Profile)
 * Profil Tipi (Kasa Profili)
 */
export type ProfilTipi = 'L_KASA' | 'ORTA_KASA' | 'PERVAZLI_KASA';

/** What the user chooses for the frame besides its size. */
export type FrameOptions = Pick<Kasa, 'profilRengi' | 'profilSerisi' | 'profilTipi'>;

/** The fillings that can be chosen. */
export type DolguTipi = 'TEK_CAM' | 'CIFT_CAM' | 'ISICAM' | 'SINERJI_ISICAM' | 'BUZLU_ISICAM' | 'BUZLU_TEK_CAM' | 'BUZLU_CIFT_CAM' | 'LAMBIRI' | 'BOS';

/** Everything that can be inside a frame. */
export type CizimIcerigi = Kayit | Kanat | Dolgu;

/**
 * Frame - Main window frame
 * Kasa - Ana pencere kasası
 */
export interface Kasa extends ICizimParcasi {
    tip: 'KASA';
    profilSerisi: ProfilSerisi;
    profilTipi: ProfilTipi;
    profilRengi: ProfilRengi;
    icerik: CizimIcerigi;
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
    parca1: CizimIcerigi;
    parca2: CizimIcerigi;
}

/**
 * Sash Type - Window or Door
 * Kanat Tipi - Pencere veya Kapı
 */
export type KanatTipi = 'PENCERE' | 'KAPI';

/**
 * Window Opening Type
 * Pencere Açılım Tipi
 */
export type PencereAcilimTipi = 'SAGA_TEK' | 'SOLA_TEK' | 'SAGA_CIFT' | 'SOLA_CIFT' | 'VASISTAS';

/**
 * Door Type
 * Kapı Tipi
 */
export type KapiTipi = 'BALKON_SAGA' | 'BALKON_SOLA' | 'KILITLI_SAGA' | 'KILITLI_SOLA' | 'IC_SAGA' | 'IC_SOLA' | 'WC_SAGA' | 'WC_SOLA';

// Backend DTOs

export interface DtoCompanyInformation {
    companyInformationId: number;
    companyName: string;
    companyPhoneNumber: string;
    companyAddress: string;
    companyUserId?: number;
}

export interface DtoCustomer {
    customerId: number;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    companyUserId?: number;
}

export interface DtoJob {
    jobId: number;
    jobName: string;
    jobAddress: string;
    stateName?: string;
    customerId?: number;
}

export interface DtoMeasure {
    measureId: number;
    jobId?: number;
    quantity: number;
}

export interface DtoPvcMeasure extends DtoMeasure {
    en: number;
    boy: number;
    drawingData?: string;
}

export interface DtoPriceList {
    value: string;
    price: number;
    unit: string;
    companyUserId?: number;
}

export interface DtoQuoteItem {
    productName: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    totalPrice: number;
}

/** Calculated by the server; every amount is rounded to kuruş. */
export interface QuotePricing {
    items: DtoQuoteItem[];
    subtotal: number;
    kdvRate: number;
    kdvAmount: number;
    total: number;
}

export interface DtoJobQuote {
    jobId: number;
    jobName: string;
    customerName: string;
    quoteDate: string;
    /** The VAT percentages the user can choose from. */
    kdvRates: number[];
    pricing: QuotePricing;
}

export interface DtoSavedQuote {
    savedQuoteId: number;
    jobId: number;
    fileName: string;
    createdAt: string;
    quoteTitle?: string;
    subtotal: number;
    kdvAmount: number;
    total: number;
    includeDrawings: boolean;
    drawingScale: number;
    drawingsOnSeparatePage: boolean;
    note?: string;
}

export type FinanceEntryType = 'INCOME' | 'EXPENSE';

export interface DtoFinanceEntry {
    financeEntryId?: number;
    entryType: FinanceEntryType;
    category: string;
    amount: number;
    entryDate: string;
    description?: string;
    jobId?: number;
    jobName?: string;
    companyUserId?: number;
}

export interface DtoMonthlyFinanceSummary {
    year: number;
    month: number;
    totalIncome: number;
    totalExpense: number;
    netTotal: number;
}

export interface DtoFinanceSummary {
    year: number;
    month?: number;
    totalIncome: number;
    totalExpense: number;
    netTotal: number;
    monthlySummaries: DtoMonthlyFinanceSummary[];
}

/**
 * Sash - Window sash/wing
 * Kanat - Pencere kanadı
 */
export interface Kanat extends ICizimParcasi {
    tip: 'KANAT';
    kanatTipi: KanatTipi;
    pencereAcilimTipi?: PencereAcilimTipi;
    kapiTipi?: KapiTipi;
    icerik: CizimIcerigi;
}

/**
 * Fill - Glass or filling area
 * Dolgu - Cam veya dolgu alanı
 */
export interface Dolgu extends ICizimParcasi {
    tip: 'DOLGU';
    dolguTipi: DolguTipi;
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

