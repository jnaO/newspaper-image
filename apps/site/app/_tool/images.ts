export const MAX_EDGE = 4096

export const isImageFile = (file: { type: string }) =>
  file.type.startsWith('image/')

// The size scaled to fit `max` on the long edge, or null when it
// already fits.
export function fitWithin(
  width: number,
  height: number,
  max: number
): { width: number; height: number } | null {
  const long = Math.max(width, height)
  if (long <= max) return null
  const scale = max / long
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale))
  }
}

// A blob: URL for an image file; a file over MAX_EDGE on its long
// edge is redrawn smaller as a JPEG. Rejects when the file cannot be
// decoded.
export async function localImageUrl(
  file: File
): Promise<string> {
  if (!isImageFile(file)) throw new Error('not an image')
  const bitmap = await createImageBitmap(file)
  try {
    const size = fitWithin(
      bitmap.width,
      bitmap.height,
      MAX_EDGE
    )
    if (!size) return URL.createObjectURL(file)
    const canvas = document.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    canvas
      .getContext('2d')
      ?.drawImage(bitmap, 0, 0, size.width, size.height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.92)
    )
    if (!blob) throw new Error('could not shrink the image')
    return URL.createObjectURL(blob)
  } finally {
    bitmap.close()
  }
}
