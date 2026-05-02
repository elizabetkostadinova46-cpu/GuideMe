const CLOUD = 'dsh2bszcx';
const PRESET = 'tediapp';

export async function uploadImage(uri: string): Promise<string> {
  const form = new FormData();
  form.append('file', { uri, type: 'image/jpeg', name: `tedi_${Date.now()}.jpg` } as any);
  form.append('upload_preset', PRESET);
  form.append('folder', 'tedi');

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
    method: 'POST',
    body: form,
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  if (!res.ok) throw new Error('Upload failed');
  const data = await res.json();
  return data.secure_url as string;
}

export async function uploadImages(uris: string[]): Promise<string[]> {
  return Promise.all(uris.map(uploadImage));
}

export function thumb(url: string, w = 400, h = 300): string {
  if (!url?.includes('cloudinary.com')) return url;
  return url.replace('/upload/', `/upload/c_fill,w_${w},h_${h},q_auto,f_auto/`);
}
