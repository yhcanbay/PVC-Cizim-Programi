/** Keep in step with VAT_RATES in the backend's SavedQuoteServiceImpl. */
export const KDV_RATES = [0, 1, 10, 20] as const;

const currency = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatCurrency = (amount: number) => currency.format(amount);

/** Rounds to kuruş, so printed rows add up to the printed total. */
export const roundMoney = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

/**
 * Reads an amount typed by the user, or returns null when it is not a valid amount.
 * Accepts Turkish and plain decimals: "1.250,50", "1250,5", "250.50" and "1,250.50".
 * A single dot followed by exactly three digits is a thousands separator, as in "1.250".
 */
export function parseMoney(text: string): number | null {
    const value = text.replace(/[\s₺]|TL/gi, '');
    if (!/^\d[\d.,]*$/.test(value)) return null;

    const lastComma = value.lastIndexOf(',');
    const lastDot = value.lastIndexOf('.');
    let decimal = '';
    if (lastComma >= 0 && lastDot >= 0) decimal = lastComma > lastDot ? ',' : '.';
    else if (lastComma >= 0) decimal = ',';
    else if (lastDot >= 0 && !/^[1-9]\d{0,2}(\.\d{3})+$/.test(value)) decimal = '.';

    const parts = decimal ? value.split(decimal) : [value];
    if (parts.length > 2) return null;
    const [whole, fraction = ''] = parts;
    if (!/^\d+$/.test(whole) && !/^\d{1,3}([.,]\d{3})+$/.test(whole)) return null;
    if (fraction && !/^\d+$/.test(fraction)) return null;

    return roundMoney(Number(`${whole.replace(/[.,]/g, '')}.${fraction || '0'}`));
}

export interface QuoteTotals {
    subtotal: number;
    kdvAmount: number;
    total: number;
}

export function totalsFromSubtotal(subtotal: number, kdvRate: number): QuoteTotals {
    const net = roundMoney(subtotal);
    const kdvAmount = roundMoney(net * kdvRate / 100);
    return { subtotal: net, kdvAmount, total: roundMoney(net + kdvAmount) };
}

/** Works back from a total the user typed by hand. */
export function totalsFromTotal(total: number, kdvRate: number): QuoteTotals {
    const gross = roundMoney(total);
    const subtotal = roundMoney(gross / (1 + kdvRate / 100));
    return { subtotal, kdvAmount: roundMoney(gross - subtotal), total: gross };
}
