import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { getVehicleBySlug, getVehiclesByEvolutionGroup } from "../lib/queries/vehicles"
import Reveal from "../components/ui/Reveal"
import EvolutionSection from "../components/vehicle/EvolutionSection"
import PhotoViewer from "../components/vehicle/PhotoViewer"

export default function VehicleDetail() {
  const { slug } = useParams()
  const [vehicle, setVehicle] = useState(null)
  const [evolutionVehicles, setEvolutionVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [viewerOpen, setViewerOpen] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(false)
    setActiveIndex(0)
    setViewerOpen(false)
    getVehicleBySlug(slug)
      .then(async (v) => {
        setVehicle(v)
        if (v?.evolution_group) {
          const groupVehicles = await getVehiclesByEvolutionGroup(v.evolution_group)
          setEvolutionVehicles(groupVehicles)
        } else {
          setEvolutionVehicles([])
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return <div className="mx-auto max-w-3xl px-5 py-24 text-center text-white/50">Loading…</div>
  }

  if (error || !vehicle) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="text-3xl font-bold">Vehicle Not Found</h1>
        <p className="mt-3 text-white/50">This vehicle may have been removed or the link is incorrect.</p>
        <Link to="/vehicles" className="mt-6 inline-block text-accent hover:underline">← Back to Vehicle Explorer</Link>
      </div>
    )
  }

  const photos = [vehicle.image_url, ...(vehicle.gallery_urls || [])].filter(Boolean)
  const activePhoto = photos[activeIndex] || photos[0] || vehicle.image_url

  const specs = [
    { label: "Price", value: vehicle.price },
    { label: "Year of Manufacture", value: vehicle.manufacture_year },
    { label: "Horsepower", value: vehicle.horsepower },
    { label: "Body Type", value: vehicle.body_type },
    { label: "Engine Capacity", value: vehicle.engine_capacity_cc ? `${Number(vehicle.engine_capacity_cc).toLocaleString()} cc` : null },
    { label: "Odometer", value: vehicle.mileage },
    { label: "Exterior Colour", value: vehicle.exterior_color },
    { label: "Interior Colour", value: vehicle.interior_color },
    { label: "Origin", value: vehicle.vehicle_origin === "local" ? "Local" : vehicle.vehicle_origin === "imported" ? "Imported" : null },
    { label: "Fuel", value: vehicle.fuel },
    { label: "Transmission", value: vehicle.transmission },
    { label: "Condition", value: vehicle.condition },
  ].filter((s) => s.value)

  return (
    <div>
      {/* Title */}
      <section className="mx-auto max-w-5xl px-5 pb-4 pt-8">
        {vehicle.manufacturers?.slug && (
          <Link
            to={`/brands/${vehicle.manufacturers.slug}`}
            className="text-sm font-medium uppercase tracking-wide text-accent hover:underline"
          >
            {vehicle.manufacturers.name}
          </Link>
        )}
        <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">{vehicle.model_name}</h1>
        <p className="mt-1 text-white/50">{[vehicle.generation, vehicle.year_range].filter(Boolean).join(" · ")}</p>
        {vehicle.is_sold && <span className="mt-3 inline-block rounded-full bg-red-500/90 px-3 py-1 text-xs font-bold uppercase text-white">Sold</span>}
      </section>

      {/* Photo frame: the whole photo is always visible, never cropped */}
      {photos.length > 0 && (
        <section className="mx-auto max-w-5xl px-5">
          <div
            className="relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl border border-white/10 bg-black sm:aspect-[16/10]"
            onClick={() => setViewerOpen(true)}
          >
            <img src={activePhoto} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
            <motion.img
              key={activePhoto}
              src={activePhoto}
              alt={`${vehicle.model_name} photo ${activeIndex + 1}`}
              className="relative h-full w-full object-contain"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            />

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={(e) => { e.stopPropagation(); setActiveIndex((activeIndex - 1 + photos.length) % photos.length) }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3.5 py-2 text-2xl text-white backdrop-blur hover:bg-black/80"
                >‹</button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={(e) => { e.stopPropagation(); setActiveIndex((activeIndex + 1) % photos.length) }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3.5 py-2 text-2xl text-white backdrop-blur hover:bg-black/80"
                >›</button>
              </>
            )}

            <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white/80 backdrop-blur">
              {photos.length > 1 ? `${activeIndex + 1} / ${photos.length}` : "1 photo"}
            </span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setViewerOpen(true) }}
              className="absolute bottom-3 right-3 rounded-full bg-black/60 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur hover:bg-black/80"
            >
              ⤢ Full screen
            </button>
          </div>

          {photos.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2 pt-4 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.25)_transparent]" role="list" aria-label="Vehicle photos">
              {photos.map((photo, index) => (
                <button
                  key={photo}
                  type="button"
                  role="listitem"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show photo ${index + 1} of ${photos.length}`}
                  aria-current={index === activeIndex}
                  className={`h-16 w-24 flex-none overflow-hidden rounded-lg border-2 transition-opacity sm:h-20 sm:w-32 ${
                    index === activeIndex ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={photo} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="mx-auto max-w-5xl px-5 py-12">
        {vehicle.tagline && (
          <Reveal>
            <p className="text-lg text-white/70">{vehicle.tagline}</p>
          </Reveal>
        )}

        {specs.length > 0 && (
          <Reveal delay={0.1}>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {specs.map((s) => (
                <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-xs uppercase tracking-wide text-white/40">{s.label}</p>
                  <p className="mt-1 font-semibold gradient-signature-text">{s.value}</p>
                </div>
              ))}
            </div>
          </Reveal>
        )}

        {vehicle.story_text && (
          <Reveal delay={0.15}>
            <div className="mt-10 rounded-xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h2 className="text-xl font-semibold">The Story</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-white/70">{vehicle.story_text}</p>
            </div>
          </Reveal>
        )}

        {vehicle.fact_text && (
          <Reveal delay={0.2}>
            <p className="mt-6 rounded-lg bg-white/5 p-4 text-sm text-white/60">💡 {vehicle.fact_text}</p>
          </Reveal>
        )}

        <Reveal delay={0.25}>
          <div className="mt-10 flex flex-wrap gap-4">
            {vehicle.manufacturers?.slug && (
              <Link
                to={`/brands/${vehicle.manufacturers.slug}`}
                className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold hover:bg-white/10"
              >
                More {vehicle.manufacturers.name} Vehicles
              </Link>
            )}
            <Link
              to="/vehicles"
              className="rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 gradient-signature"
            >
              Browse All Vehicles
            </Link>
          </div>
        </Reveal>
      </div>

      {viewerOpen && (
        <PhotoViewer
          photos={photos}
          index={Math.min(activeIndex, photos.length - 1)}
          onChange={setActiveIndex}
          onClose={() => setViewerOpen(false)}
          title={vehicle.model_name}
        />
      )}

      {evolutionVehicles.length > 0 && !vehicle.is_for_sale && (
        <EvolutionSection vehicles={evolutionVehicles} />
      )}
    </div>
  )
}
