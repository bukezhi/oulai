/* Render the watercolor at a higher sampling density off the UI thread.
   Cubic reconstruction in two passes, with local limits to avoid ringing
   at bright coastlines. No labels or route geometry enter the bitmap. */
function table(n, scale) {
  const weights = new Float32Array(n * scale * 4)
  const indices = new Int32Array(weights.length)
  for (let i = 0; i < n * scale; ++i) {
    const x = (i + 0.5) / scale - 0.5
    const j = Math.floor(x),
      t = x - j,
      u = 1 - t
    const a = -0.72 * t * u * u,
      b = -0.72 * t * t * u
    weights.set([a, u * u * (1 + 2 * t) - b, t * t * (1 + 2 * u) - a, b], i * 4)
    for (let k = 0; k < 4; k++) indices[i * 4 + k] = Math.max(0, Math.min(n - 1, j + k - 1))
  }
  return { weights, indices }
}
function sample(dst, p, src, offset, stride, axis, q) {
  const { weights: w, indices: j } = axis
  const a = src[offset + stride * j[q]],
    b = src[offset + stride * j[q + 1]]
  const c = src[offset + stride * j[q + 2]],
    d = src[offset + stride * j[q + 3]]
  const value = a * w[q] + b * w[q + 1] + c * w[q + 2] + d * w[q + 3]
  dst[p] = Math.min(Math.max(b, c) + 3, Math.max(Math.min(b, c) - 3, value))
}
self.onmessage = ({ data: { bitmap, scale } }) => {
  const { width: w, height: h } = bitmap
  const source = new OffscreenCanvas(w, h)
  const ctx = source.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  const rgba = ctx.getImageData(0, 0, w, h).data
  const W = w * scale,
    H = h * scale
  const pixels = new ImageData(W, H)
  const xAxis = table(w, scale),
    yAxis = table(h, scale)
  // Sharpen only luminance, preserving the paint hues and avoiding hard halos.
  const row = new Uint8ClampedArray(w * 3)
  const tmp = new Uint8ClampedArray(W * h * 3)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      let delta = 0
      if (x && y && x < w - 1 && y < h - 1) {
        for (let c = 0; c < 3; c++) {
          const p = i + c
          delta +=
            (c === 1 ? 0.6 : c === 0 ? 0.3 : 0.1) *
            (rgba[p] - (rgba[p - 4] + rgba[p + 4] + rgba[p - w * 4] + rgba[p + w * 4]) * 0.25)
        }
        delta = 18 * Math.tanh(delta / 21)
      }
      for (let c = 0; c < 3; c++) row[x * 3 + c] = rgba[i + c] + delta
    }
    for (let x = 0; x < W; x++) {
      for (let c = 0; c < 3; c++) sample(tmp, (y * W + x) * 3 + c, row, c, 3, xAxis, x * 4)
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      for (let c = 0; c < 3; c++) sample(pixels.data, i + c, tmp, x * 3 + c, W * 3, yAxis, y * 4)
      pixels.data[i + 3] = 255
    }
  }
  const canvas = new OffscreenCanvas(W, H)
  canvas.getContext('2d').putImageData(pixels, 0, 0)
  const output = canvas.transferToImageBitmap()
  self.postMessage(output, [output])
}
