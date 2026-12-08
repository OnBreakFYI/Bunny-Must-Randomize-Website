const button = document.getElementById('download-release');
const statusLine = document.querySelector('.download-note');
const checksum = '2c15c58a02d21c0f6d29d03a3ab089c0df84116f36bc78c8bf84c4b0bbf9d970';

button.addEventListener('click', async () => {
  button.disabled = true;
  statusLine.textContent = 'Preparing your v1.0 download…';
  try {
    const pieces = await Promise.all([1, 2].map(async number => {
      const response = await fetch('./downloads/bmd-' + checksum.slice(0, 12) + '.' + number);
      if (!response.ok) throw new Error('Download unavailable');
      return response.arrayBuffer();
    }));
    const zip = new Blob(pieces, {type: 'application/zip'});
    const digest = await crypto.subtle.digest('SHA-256', await zip.arrayBuffer());
    const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    if (hex !== checksum) throw new Error('Incomplete download');
    const url = URL.createObjectURL(zip);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Bunny_Must_Randomize_v1.0.zip';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    statusLine.textContent = 'Version 1.0 · ZIP download';
  } catch {
    statusLine.textContent = 'Download failed. Please try again.';
  } finally {
    button.disabled = false;
  }
});
