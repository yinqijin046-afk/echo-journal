export async function generateShareImage(element: HTMLElement): Promise<string> {
  const { default: html2canvas } = await import('html2canvas');
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
  });
  return canvas.toDataURL('image/png');
}

export function downloadImage(dataUrl: string, filename = 'echo-share.png'): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export async function shareImage(dataUrl: string): Promise<void> {
  if (navigator.share) {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], 'echo-share.png', { type: 'image/png' });
    await navigator.share({ files: [file] });
  } else {
    downloadImage(dataUrl);
  }
}
