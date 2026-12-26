import { writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { lookupHeroPhoto, fetchHeroThumbnail } from '../server/hero-photo.mjs';

const selection = await lookupHeroPhoto();
if (!selection.photo) throw new Error('No image with “wedding” in its filename was found in the shared Drive folder');
const image = await fetchHeroThumbnail(selection.photo);
if (!image) throw new Error('The selected wedding image could not be downloaded from Drive');
const extension = ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/avif': 'avif' })[image.headers.get('content-type')?.split(';')[0]];
if (!extension) throw new Error('Unsupported wedding image format');
const path = `/photos/wedding-hero.${extension}`;
const bytes = Buffer.from(await image.arrayBuffer());
const version = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
await writeFile(new URL(`../public${path}`, import.meta.url), bytes);
await writeFile(new URL('../public/hero-photo.json', import.meta.url), JSON.stringify({ photo: `${path}?v=${version}`, fallback: selection.fallback }) + '\n');
