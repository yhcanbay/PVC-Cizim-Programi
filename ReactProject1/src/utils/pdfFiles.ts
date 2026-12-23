/** Checks that a downloaded file really is a PDF, so an error page is never opened or saved as one. */
export async function toPdf(data: Blob): Promise<Blob> {
    if (await data.slice(0, 5).text() !== '%PDF-') throw new Error('The downloaded file is not a PDF');
    return data.type === 'application/pdf' ? data : new Blob([data], { type: 'application/pdf' });
}

/** Fills a tab that was opened beforehand; browsers block tabs opened after a download. */
export function showPdf(tab: Window, pdf: Blob, title: string) {
    const { document } = tab;
    document.title = title;
    document.body.style.margin = '0';
    const viewer = document.createElement('iframe');
    viewer.title = title;
    viewer.src = URL.createObjectURL(pdf);
    viewer.style.cssText = 'display: block; width: 100%; height: 100vh; border: 0;';
    document.body.append(viewer);
}

export function savePdf(pdf: Blob, fileName: string) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(pdf);
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
