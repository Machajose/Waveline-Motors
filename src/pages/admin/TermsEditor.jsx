import { useEffect, useState } from "react"
import {
  getTermsSections,
  createTermsSection,
  updateTermsSection,
  deleteTermsSection,
} from "../../lib/queries/terms"

const inputClass = "w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm outline-none focus:border-accent"

export default function TermsEditor() {
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [message, setMessage] = useState("")

  async function load() {
    try {
      setSections(await getTermsSections())
    } catch (error) {
      console.error(error)
      setMessage("Could not load terms.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function change(id, field, value) {
    setSections((list) => list.map((s) => (s.id === id ? { ...s, [field]: value, _dirty: true } : s)))
  }

  async function save(section) {
    setBusyId(section.id)
    setMessage("")
    try {
      await updateTermsSection(section.id, { title: section.title, body: section.body })
      setSections((list) => list.map((s) => (s.id === section.id ? { ...s, _dirty: false } : s)))
      setMessage("Saved.")
    } catch (error) {
      console.error(error)
      setMessage("Could not save. Try logging out and back in.")
    } finally {
      setBusyId(null)
    }
  }

  async function remove(section) {
    if (!confirm(`Delete the section "${section.title}"?`)) return
    setBusyId(section.id)
    try {
      await deleteTermsSection(section.id)
      await load()
    } catch (error) {
      console.error(error)
      setMessage("Could not delete.")
    } finally {
      setBusyId(null)
    }
  }

  async function add() {
    setMessage("")
    try {
      const nextOrder = sections.length ? Math.max(...sections.map((s) => s.sort_order)) + 1 : 1
      await createTermsSection({ title: "New section", body: "", sort_order: nextOrder })
      await load()
    } catch (error) {
      console.error(error)
      setMessage("Could not add a section.")
    }
  }

  async function move(index, direction) {
    const other = sections[index + direction]
    const current = sections[index]
    if (!other) return
    setBusyId(current.id)
    try {
      await Promise.all([
        updateTermsSection(current.id, { sort_order: other.sort_order }),
        updateTermsSection(other.id, { sort_order: current.sort_order }),
      ])
      await load()
    } catch (error) {
      console.error(error)
      setMessage("Could not reorder.")
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <p className="text-white/50">Loading…</p>

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Terms and Conditions</h1>
        <button onClick={add} className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-navy">
          + Add Section
        </button>
      </div>
      <p className="mb-6 text-sm text-white/50">
        Each section appears on the public Terms and Conditions page in this order. Remember to press Save on every section you change.
      </p>
      {message && <p className="mb-4 text-sm text-accent">{message}</p>}

      <div className="space-y-5">
        {sections.map((s, i) => (
          <div key={s.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-3 flex items-center justify-between text-xs text-white/40">
              <span>Section {i + 1}{s._dirty ? " · unsaved changes" : ""}</span>
              <span className="flex gap-3">
                <button disabled={i === 0 || busyId === s.id} onClick={() => move(i, -1)} className="hover:text-white disabled:opacity-30">↑ Up</button>
                <button disabled={i === sections.length - 1 || busyId === s.id} onClick={() => move(i, 1)} className="hover:text-white disabled:opacity-30">↓ Down</button>
              </span>
            </div>
            <input value={s.title} onChange={(e) => change(s.id, "title", e.target.value)} className={inputClass} placeholder="Section title" />
            <textarea value={s.body} onChange={(e) => change(s.id, "body", e.target.value)} rows={6} className={`${inputClass} mt-3`} placeholder="Section text. Blank lines are kept as paragraph breaks." />
            <div className="mt-3 flex items-center justify-between">
              <button disabled={busyId === s.id || !s._dirty} onClick={() => save(s)} className="rounded-full bg-accent px-5 py-1.5 text-sm font-semibold text-navy disabled:opacity-40">
                {busyId === s.id ? "Saving…" : "Save"}
              </button>
              <button disabled={busyId === s.id} onClick={() => remove(s)} className="text-sm text-white/40 hover:text-red-400">Delete</button>
            </div>
          </div>
        ))}
        {sections.length === 0 && <p className="text-white/50">No sections yet. Click “Add Section” to start.</p>}
      </div>
    </div>
  )
}
