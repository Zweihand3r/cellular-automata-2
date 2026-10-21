export function downloadBlob(blob: Blob, filename: string) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;

  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    // Keep the URL alive long enough for the browser to begin the download.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
