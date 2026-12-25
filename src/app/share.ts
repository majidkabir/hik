// Sending a picture. On a phone phone.ts does it, with the share sheet of the system; this is what a browser can do. Nothing here talks to a server.
export const pngOf = (c: HTMLCanvasElement): string => c.toDataURL('image/png').slice('data:image/png;base64,'.length);

/** What became of it. saved: there is no share sheet here that takes pictures, so it is among the downloads; copied: and the words are ready to be pasted beside it. */
export type Sent = 'sent' | 'closed' | 'saved' | 'copied';
/** The browser's own share sheet, if it takes pictures; otherwise the picture is saved, and the words are copied. */
export async function sendFromBrowser(png: string, text: string, name = 'lost'): Promise<Sent> {
  const file = new File([Uint8Array.from(atob(png), c => c.charCodeAt(0))], `${name}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return 'sent'; } catch (e) { if (e instanceof DOMException && e.name === 'AbortError') return 'closed'; } // closed again: that is an answer
  }
  const copied = navigator.clipboard?.writeText(text).then(() => true, () => false); // first, while the touch still counts
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click(); setTimeout(() => { URL.revokeObjectURL(url); }, 10_000);
  return await copied ? 'copied' : 'saved';
}
