import WatercolorWorker from './watercolor-worker.js?worker&inline'

// Keep native <img> layers always visible as a reliable fallback across all mobile WebViews.
// Only attach a high-resolution 2D canvas overlay above the <img> when genuinely magnified,
// and verify non-transparent pixels before showing it so a broken GPU/OffscreenCanvas path
// can never blank out the map background.
export function watercolor(sea) {
  const olleImg = sea.querySelector('img.art-olle') || sea.querySelector('img')
  const hallaImg = sea.querySelector('img.art-halla')
  const edge = sea.querySelector('.art-edge')
  let job, canvas, kind, timer
  const supported =
    typeof Worker !== 'undefined' &&
    typeof OffscreenCanvas !== 'undefined' &&
    typeof createImageBitmap === 'function'

  function discard() {
    job?.terminate()
    job = null
    canvas?.remove()
    canvas = null
    kind = null
    sea.classList.remove('refined')
  }

  function hasVisiblePixels(ctx, w, h) {
    try {
      const pts = [
        [Math.floor(w * 0.5), Math.floor(h * 0.5)],
        [Math.floor(w * 0.35), Math.floor(h * 0.45)],
        [Math.floor(w * 0.65), Math.floor(h * 0.55)],
      ]
      return pts.some(([px, py]) => ctx.getImageData(px, py, 1, 1).data[3] > 200)
    } catch {
      return false
    }
  }

  async function render(mountain) {
    try {
      const worker = (job = new WatercolorWorker())
      worker.onerror = discard
      let img = mountain ? hallaImg : olleImg
      if (!img) {
        img = new Image()
        img.src = mountain
          ? document.documentElement.dataset.mountainArt || '/hallasan.webp'
          : '/jeju.webp'
      }
      if (!img.complete) {
        await new Promise((resolve, reject) => {
          img.addEventListener('load', resolve, { once: true })
          img.addEventListener('error', reject, { once: true })
        })
      }
      if (typeof img.decode === 'function') await img.decode().catch(() => {})
      if (job !== worker || !img.naturalWidth) return
      const bitmap = await createImageBitmap(img)
      if (job !== worker) {
        bitmap.close()
        return
      }
      worker.onmessage = ({ data }) => {
        if (job !== worker) {
          data?.close?.()
          return
        }
        worker.terminate()
        job = null
        try {
          const next = document.createElement('canvas')
          next.setAttribute('aria-hidden', 'true')
          next.width = data.width
          next.height = data.height
          const ctx = next.getContext('2d')
          if (!ctx) {
            data.close()
            return
          }
          ctx.drawImage(data, 0, 0)
          data.close()
          if (!hasVisiblePixels(ctx, next.width, next.height)) return
          canvas = next
          if (edge) edge.before(canvas)
          else (hallaImg || olleImg).after(canvas)
          sea.classList.add('refined')
        } catch {
          data?.close?.()
          discard()
        }
      }
      const isCompact = Math.min(innerWidth, innerHeight) <= 740
      const maxScale = Math.floor(4096 / Math.max(bitmap.width, bitmap.height))
      const desired = isCompact || navigator.deviceMemory <= 4 || bitmap.width * 3 > 5000 ? 2 : 3
      const scale = Math.max(2, Math.min(desired, Math.max(2, maxScale)))
      worker.postMessage({ bitmap, scale }, [bitmap])
    } catch {
      if (kind === mountain) discard()
    }
  }

  return (mountain, width, height, zoomLevel = 1) => {
    if (!supported) return
    if (kind !== mountain) {
      clearTimeout(timer)
      timer = null
      discard()
      kind = mountain
    }
    const isCompact = Math.min(innerWidth, innerHeight) <= 740
    // On mobile phones at default 1x view, native 1536x1024 / 1774x887 <img> is already oversampled
    // and hardware-accelerated; skip heavy offscreen upscaling until the user zooms in.
    const ratio =
      (mountain ? Math.max(width / 1774, height / 887) : Math.max(width / 1536, height / 1024)) *
      Math.min(devicePixelRatio || 1, 2.5)
    const needFine = isCompact ? zoomLevel > 1.25 && ratio > 1.04 : ratio > 1.04
    sea.classList.toggle('fine', needFine)
    if (job || canvas || timer) return
    if (needFine)
      timer = setTimeout(() => {
        timer = null
        render(mountain)
      }, 100)
  }
}
