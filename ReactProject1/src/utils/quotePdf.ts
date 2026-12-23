/** Waits until the drawings on the page have been loaded and painted. */
async function waitForImages(root: HTMLElement) {
    await Promise.all(Array.from(root.querySelectorAll('img'), image => {
        if (image.complete && image.naturalWidth > 0) return;
        return new Promise<void>(resolve => {
            image.addEventListener('load', () => resolve(), { once: true });
            image.addEventListener('error', () => resolve(), { once: true });
        });
    }));
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

/** Turns the A4 sheet on screen into a PDF. The PDF library is large, so it loads on first use. */
export async function createQuotePdf(sheet: HTMLElement, fileName: string): Promise<Blob> {
    const [{ default: html2pdf }] = await Promise.all([import('html2pdf.js'), waitForImages(sheet)]);
    // A variable, because the library's types do not know "pagebreak".
    const options = {
        margin: 0,
        filename: fileName,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2, backgroundColor: '#ffffff', useCORS: true, windowWidth: sheet.scrollWidth },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['.drawing-card'] },
    };
    return html2pdf().set(options).from(sheet).output('blob');
}
