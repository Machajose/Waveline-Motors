import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getAllManufacturers } from "../lib/queries/manufacturers"

export default function Brands() {
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    getAllManufacturers()
      .then(setBrands)
      .catch((error) => {
        console.error("Could not load brands:", error)
        setLoadError(true)
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="text-3xl font-bold">Automotive Brands</h1>
      <p className="mt-2 text-white/50">Manufacturer directory — history, milestones, and vehicle timelines.</p>

      {loading ? (
        <p className="mt-8 text-white/50">Loading…</p>
      ) : loadError ? (
        <p className="mt-8 text-white/50">Brands could not be loaded. Please try again later.</p>
      ) : brands.length === 0 ? (
        <p className="mt-8 text-white/50">No brands have been added yet.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {brands.map((b) => (
            <Link key={b.id} to={`/brands/${b.slug}`} className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center hover:border-white/25">
              {b.logo_url && <img src={b.logo_url} alt={b.name} className="mx-auto h-10 w-auto opacity-80 invert" />}
              <p className="mt-3 font-semibold">{b.name}</p>
              <p className="text-xs text-white/40">{[b.country, b.founded_year].filter(Boolean).join(" · ")}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
