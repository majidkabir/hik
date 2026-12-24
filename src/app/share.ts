// Sending a picture. On a phone phone.ts does it, with the share sheet of the system; this is what a browser can do. Nothing here talks to a server.
export const pngOf = (c: HTMLCanvasElement): string => c.toDataURL('image/png').slice('data:image/png;base64,'.length);

/** The browser's own share sheet, if it takes pictures; otherwise the picture is saved. */
export async function sendFromBrowser(png: string, text: string): Promise<void> {
  const file = new File([Uint8Array.from(atob(png), c => c.charCodeAt(0))], 'lost.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return; } catch (e) { if (e instanceof DOMException && e.name === 'AbortError') return; } // closed again: that is an answer
  }
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click(); setTimeout(() => { URL.revokeObjectURL(url); }, 10_000);
}
