export async function comprimir(arquivo: File, lado = 1600, qualidade = 0.82): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: 'from-image' } as ImageBitmapOptions)
  const escala = Math.min(1, lado / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * escala), h = Math.round(bmp.height * escala)
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  c.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  bmp.close()
  return new Promise((ok, erro) => c.toBlob(b => (b ? ok(b) : erro(new Error('falha ao comprimir'))), 'image/jpeg', qualidade))
}
