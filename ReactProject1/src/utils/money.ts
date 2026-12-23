const currency = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatCurrency = (amount: number) => currency.format(amount);

const lira = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });

/** With the lira sign, as in "₺1.250,50". */
export const formatLira = (amount: number) => lira.format(amount);

/** Rounds to kuruş. */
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
