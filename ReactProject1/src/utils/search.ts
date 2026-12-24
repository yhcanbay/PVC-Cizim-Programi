/** Small letters without accents, so that "ayse isik" finds "Ayşe Işık". */
const simplify = (text: string) =>
    text.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');

/** The digits of a phone number without the country code or leading zero. */
const phoneDigits = (text: string) => text.replace(/\D/g, '').replace(/^(90|0)(?=\d)/, '');

/** Whether every word is somewhere in the texts, in any order. */
export function matchesText(search: string, texts: (string | null | undefined)[]) {
    const content = simplify(texts.join(' '));
    return simplify(search).split(/\s+/).every(word => content.includes(word));
}

/** Whether the search is a part of the phone number, whatever spaces were typed. */
export function matchesPhone(search: string, phoneNumber: string | null | undefined) {
    return /^[\d\s()+-]*\d[\d\s()+-]*$/.test(search) && phoneDigits(phoneNumber ?? '').includes(phoneDigits(search));
}
