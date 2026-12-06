async function gera(bmp: ImageBitmap, lado: number, qualidade: number): Promise<Blob> {
  const escala = Math.min(1, lado / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * escala), h = Math.round(bmp.height * escala)
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  c.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  return new Promise((ok, erro) => c.toBlob(b => (b ? ok(b) : erro(new Error('falha ao comprimir'))), 'image/jpeg', qualidade))
}

export async function comprimir(arquivo: File): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: 'from-image' } as ImageBitmapOptions)
  try {
    for (const [lado, q] of [[1600, 0.82], [1280, 0.75], [1000, 0.7]] as const) {
      const b = await gera(bmp, lado, q)
      if (b.size < 1_500_000) return b
    }
    return await gera(bmp, 800, 0.65)
  } finally { bmp.close() }
}
