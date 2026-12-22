import { useEffect, useRef } from "react"

// Full-screen photo viewer: whole photo visible (never cropped), arrows, keyboard and swipe support.
export default function PhotoViewer({ photos, index, onChange, onClose, title = "" }) {
  const touchStartX = useRef(null)
  const count = photos.length

  function go(step) {
    onChange((index + step + count) % count)
  }

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowRight") onChange((index + 1) % count)
      else if (e.key === "ArrowLeft") onChange((index - 1 + count) % count)
    }
    window.addEventListener("keydown", onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [index, count, onChange, onClose])

  function onTouchEnd(e) {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) > 50 && count > 1) go(delta < 0 ? 1 : -1)
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photos`}
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-4 py-3 text-sm text-white/70" onClick={(e) => e.stopPropagation()}>
        <span>{title}{count > 1 ? ` · ${index + 1} of ${count}` : ""}</span>
        <button type="button" onClick={onClose} aria-label="Close photo viewer" className="rounded-full bg-white/10 px-4 py-1.5 font-semibold text-white hover:bg-white/20">
          Close ✕
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-14"
        onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX }}
        onTouchEnd={onTouchEnd}
      >
        <img
          src={photos[index]}
          alt={`${title} photo ${index + 1}`}
          className="max-h-full max-w-full object-contain"
          onClick={(e) => e.stopPropagation()}
        />
        {count > 1 && (
          <>
            <button type="button" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3.5 py-2 text-2xl text-white hover:bg-white/25">‹</button>
            <button type="button" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3.5 py-2 text-2xl text-white hover:bg-white/25">›</button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto px-4 py-3" onClick={(e) => e.stopPropagation()}>
          {photos.map((photo, i) => (
            <button
              key={photo}
              type="button"
              onClick={() => onChange(i)}
              aria-label={`Show photo ${i + 1}`}
              className={`h-14 w-20 flex-none overflow-hidden rounded-md border-2 ${i === index ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"}`}
            >
              <img src={photo} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
