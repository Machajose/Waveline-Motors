import { useRef, useState } from "react"
import { compressAndUploadImage, deleteImageByUrl } from "../../lib/imageUpload"

const MAX_PHOTOS = 20
const PARALLEL_UPLOADS = 2

export default function GalleryUploadField({ value = [], onChange, onMakeCover, folder = "vehicles", label = "More Photos" }) {
  const [progress, setProgress] = useState(null) // { done, total }
  const [error, setError] = useState("")
  const fileInputRef = useRef(null)
  const urls = Array.isArray(value) ? value : []

  async function handleFiles(event) {
    const files = Array.from(event.target.files || [])
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (files.length === 0) return

    const room = MAX_PHOTOS - urls.length
    if (room <= 0) {
      setError(`You can add up to ${MAX_PHOTOS} extra photos per vehicle.`)
      return
    }
    const selected = files.slice(0, room)
    const skipped = files.length - selected.length

    setError("")
    setProgress({ done: 0, total: selected.length })

    const uploaded = new Array(selected.length).fill(null)
    const failed = []
    let next = 0
    let done = 0

    async function worker() {
      while (next < selected.length) {
        const index = next++
        try {
          uploaded[index] = await compressAndUploadImage(selected[index], folder)
        } catch (err) {
          failed.push(`${selected[index].name} (${err?.message || "unknown error"})`)
        }
        done += 1
        setProgress({ done, total: selected.length })
      }
    }

    await Promise.all(Array.from({ length: Math.min(PARALLEL_UPLOADS, selected.length) }, worker))

    const added = uploaded.filter(Boolean)
    if (added.length > 0) onChange([...urls, ...added])

    const messages = []
    if (failed.length) messages.push(`${failed.length} photo(s) failed: ${failed.join("; ")}`)
    if (skipped) messages.push(`${skipped} photo(s) skipped: the limit is ${MAX_PHOTOS}.`)
    setError(messages.join(" "))
    setProgress(null)
  }

  async function handleRemove(url) {
    onChange(urls.filter((u) => u !== url))
    await deleteImageByUrl(url)
  }

  const uploading = progress !== null

  return (
    <div>
      <label className="mb-2 block text-sm text-white/60">{label}</label>

      {urls.length > 0 && (
        <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {urls.map((url) => (
            <div key={url} className="group relative overflow-hidden rounded-lg border border-white/10">
              <img src={url} alt="" className="h-24 w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-black/70 px-2 py-1 text-[11px]">
                <button type="button" onClick={() => onMakeCover(url)} className="text-white/80 hover:text-accent">
                  Make cover
                </button>
                <button type="button" onClick={() => handleRemove(url)} className="text-white/60 hover:text-red-400">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <label className="inline-block cursor-pointer rounded-full border border-white/20 px-4 py-2 text-sm font-medium hover:bg-white/10">
        {uploading ? `Uploading ${progress.done} of ${progress.total}…` : "Add several photos"}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFiles}
          disabled={uploading}
          className="hidden"
        />
      </label>
      <p className="mt-1 text-xs text-white/30">
        Select many photos at once. Up to {MAX_PHOTOS} extra photos, each resized and compressed automatically.
      </p>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  )
}
