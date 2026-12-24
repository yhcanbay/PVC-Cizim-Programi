/** Turkish names of the product codes used in price lists and quotes. */
const PRODUCT_NAMES: Record<string, string> = {
    WIN60_BEYAZ: 'Win60 Profili (Beyaz)',
    WIN60_KAHVERENGI: 'Win60 Profili (Kahverengi)',
    WIN60_ANTRASIT: 'Win60 Profili (Antrasit)',
    WIN70_BEYAZ: 'Win70 Profili (Beyaz)',
    WIN70_KAHVERENGI: 'Win70 Profili (Kahverengi)',
    WIN70_ANTRASIT: 'Win70 Profili (Antrasit)',
    SURME_BEYAZ: 'Sürmeli Profil (Beyaz)',
    SURME_KAHVERENGI: 'Sürmeli Profil (Kahverengi)',
    SURME_ANTRASIT: 'Sürmeli Profil (Antrasit)',
    KAPI_PROFILI_BEYAZ: 'Kapı Profili (Beyaz)',
    KAPI_PROFILI_KAHVERENGI: 'Kapı Profili (Kahverengi)',
    KAPI_PROFILI_ANTRASIT: 'Kapı Profili (Antrasit)',
    TEK_ACILIM_ISPANYOLET: 'Tek Açılım İspanyolet',
    CIFT_ACILIM_AKSESUARI: 'Çift Açılım Aksesuarı',
    VASISTAS_AKSESUARI: 'Vasistas Aksesuarı',
    KILITLI_KAPI_KILIDI: 'Kilitli Kapı Kilidi',
    WC_KILIDI: 'WC Kilidi',
    BALKON_KILIDI: 'Balkon Kilidi',
    IC_KAPI_KILIDI: 'İç Kapı Kilidi',
    ISI_CAM: 'Isı Cam',
    SINERJI: 'Sinerji',
    CIFT_CAM: 'Çift Cam',
    TEK_CAM: 'Tek Cam',
    BUZLU_ISI_CAM: 'Buzlu Isı Cam',
    BUZLU_CIFT_CAM: 'Buzlu Çift Cam',
    BUZLU_TEK_CAM: 'Buzlu Tek Cam',
    LAMBIRI: 'Lambiri',
    MONTAJ_MALZEMESI: 'Montaj Malzemesi',
    NAKLIYE: 'Nakliye',
    MERMER: 'Mermer',
    SIVA_TAMIRI: 'Sıva Tamiri',
};

export const productName = (code: string) => PRODUCT_NAMES[code] ?? code;

const UNIT_NAMES: Record<string, string> = { mtul: 'mtül', m2: 'm²', takim: 'takım' };

/** Rows from before units were stored have none. */
export const unitName = (unit?: string | null) => unit ? UNIT_NAMES[unit] ?? unit : 'adet';

/** The capitals printed on quotes; Turkish rules turn "i" into "İ". */
export const printedProductName = (code: string) => productName(code).toLocaleUpperCase('tr-TR');
