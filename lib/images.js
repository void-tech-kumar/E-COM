import 'server-only';
import sharp from 'sharp';
export async function safeImage(field, required = false) {
  if (!(field instanceof File) || !field.size) {
    if (!required) return null;
    throw new Error('A photo is required.');
  }
  if (field.size > 1500000) throw new Error('Each photo must be under 1.5 MB.');
  try {
    const raster = sharp(Buffer.from(await field.arrayBuffer()), { limitInputPixels: 24000000, failOn: 'warning' });
    const { format, pages } = await raster.metadata();
    if (!['jpeg','png','webp'].includes(format) || (pages ?? 1)!==1) throw new Error();
    const bytes = await raster.rotate().resize({ width:1500,height:1500,fit:'inside',withoutEnlargement:true }).jpeg({quality:78}).toBuffer();
    if (bytes.length > 786432) throw new Error();
    return bytes;
  } catch { throw new Error('Upload a valid JPEG, PNG or WebP photo.'); }
}
