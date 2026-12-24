/** Today where the user is, as the yyyy-mm-dd text that date inputs and the server use. */
export function today() {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, '0')).join('-');
}

/** Shows a yyyy-mm-dd date as dd.mm.yyyy. */
export const formatDate = (date: string) => date.split('-').reverse().join('.');
