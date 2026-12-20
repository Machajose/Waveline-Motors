import { useEffect, useState } from "react"
import { getTermsSections } from "../lib/queries/terms"

export default function Terms() {
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    getTermsSections()
      .then(setSections)
      .catch((error) => {
        console.error("Could not load terms:", error)
        setLoadError(true)
      })
      .finally(() => setLoading(false))
  }, [])

  const lastUpdated = sections.reduce((latest, s) => (s.updated_at && s.updated_at > latest ? s.updated_at : latest), "")

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-bold">Terms and Conditions</h1>
      {lastUpdated && (
        <p className="mt-2 text-sm text-white/40">
          Last updated {new Date(lastUpdated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-white/50">Loading…</p>
      ) : loadError ? (
        <p className="mt-8 text-white/50">The terms could not be loaded. Please try again later.</p>
      ) : sections.length === 0 ? (
        <p className="mt-8 text-white/50">Terms and conditions will be published here soon.</p>
      ) : (
        <div className="mt-8 space-y-8">
          {sections.map((s, i) => (
            <section key={s.id}>
              <h2 className="text-lg font-semibold">{i + 1}. {s.title}</h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-white/70">{s.body}</p>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
