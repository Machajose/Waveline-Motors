import { useEffect, useState } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import { supabase } from "../../lib/supabaseClient"
import { getVehicleById, createVehicle, updateVehicle } from "../../lib/queries/adminVehicles"
import ImageUploadField from "./ImageUploadField"
import GalleryUploadField from "./GalleryUploadField"

const emptyForm = {
  slug: "", manufacturer_id: "", model_name: "", generation: "", year_range: "", manufacture_year: "",
  image_url: "", tagline: "", story_text: "", fact_text: "", price: "", horsepower: "",
  body_type: "", fuel: "", transmission: "", condition: "", engine_capacity_cc: "",
  interior_color: "", exterior_color: "", chassis_number: "", vehicle_origin: "",
  is_published: true, is_featured: false, is_car_of_the_day: false,
  is_for_sale: false, is_sold: false, mileage: "", location: "", whatsapp_number: "",
  evolution_group: "", featured_by: "", gallery_urls: [],
}

export default function AdminVehicleForm() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const isEditing = !!id
  const navigate = useNavigate()
  const prefillGroup = searchParams.get("evolution_group")
  const [form, setForm] = useState(prefillGroup ? { ...emptyForm, evolution_group: prefillGroup } : emptyForm)
  const [manufacturers, setManufacturers] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from("manufacturers").select("id, name").order("name").then(({ data }) => setManufacturers(data || []))
    if (isEditing) {
      getVehicleById(id).then((v) => setForm({ ...emptyForm, ...v, gallery_urls: v.gallery_urls || [] }))
    }
  }, [id, isEditing])

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm((f) => {
      const next = { ...f, [name]: type === "checkbox" ? checked : value }
      if (name === "is_for_sale" && !next.is_for_sale) next.is_sold = false
      return next
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        manufacture_year: form.manufacture_year ? Number(form.manufacture_year) : null,
        engine_capacity_cc: form.engine_capacity_cc ? Number(form.engine_capacity_cc) : null,
        gallery_urls: form.gallery_urls || [],
      }
      if (isEditing) {
        await updateVehicle(id, payload)
      } else {
        await createVehicle(payload)
      }
      navigate("/admin")
    } catch (err) {
      alert("Error saving vehicle: " + err.message)
    } finally {
      setSaving(false)
    }
  }

  const inputClass = "w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm outline-none focus:border-accent"
  const labelClass = "mb-1 block text-sm text-white/60"

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">{isEditing ? "Edit Vehicle" : "Add Vehicle"}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Manufacturer</label>
          <select name="manufacturer_id" value={form.manufacturer_id} onChange={handleChange} required className={inputClass}>
            <option value="">Select manufacturer…</option>
            {manufacturers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Model Name</label>
            <input name="model_name" value={form.model_name} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Slug (URL-friendly)</label>
            <input name="slug" value={form.slug} onChange={handleChange} required placeholder="toyota-fortuner-3rd-gen" className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Generation</label>
            <input name="generation" value={form.generation} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Year Range</label>
            <input name="year_range" value={form.year_range} onChange={handleChange} placeholder="2020–present" className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>Year of Manufacture</label>
          <input name="manufacture_year" type="number" min="1900" max="2100" value={form.manufacture_year || ""} onChange={handleChange} placeholder="2022" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Evolution Group (optional)</label>
          <input
            name="evolution_group"
            value={form.evolution_group || ""}
            onChange={handleChange}
            placeholder="land-cruiser"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-white/30">
            Give matching vehicles the same value (e.g. "land-cruiser") to group them into one Evolution timeline.
          </p>
        </div>

        <ImageUploadField
          label="Cover Photo (main image)"
          value={form.image_url}
          onChange={(url) => setForm((f) => ({ ...f, image_url: url }))}
          folder="vehicles"
        />

        <GalleryUploadField
          value={form.gallery_urls}
          onChange={(urls) => setForm((f) => ({ ...f, gallery_urls: urls }))}
          onMakeCover={(url) => setForm((f) => ({
            ...f,
            image_url: url,
            gallery_urls: [...(f.image_url ? [f.image_url] : []), ...f.gallery_urls.filter((u) => u !== url)],
          }))}
          folder="vehicles"
        />

        <div>
          <label className={labelClass}>Tagline</label>
          <input name="tagline" value={form.tagline} onChange={handleChange} className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Story / Discover More Text</label>
          <textarea name="story_text" value={form.story_text} onChange={handleChange} rows={5} className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Interesting Fact (shown on Car of the Day)</label>
          <textarea name="fact_text" value={form.fact_text || ""} onChange={handleChange} rows={2} className={inputClass} />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Price</label>
            <input name="price" value={form.price} onChange={handleChange} placeholder="KSh 5,000,000" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Horsepower</label>
            <input name="horsepower" value={form.horsepower} onChange={handleChange} placeholder="204 hp" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Body Type</label>
            <input name="body_type" value={form.body_type} onChange={handleChange} placeholder="SUV" className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Engine Capacity (cc)</label>
            <input name="engine_capacity_cc" type="number" min="0" value={form.engine_capacity_cc || ""} onChange={handleChange} placeholder="1998" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Vehicle Origin</label>
            <select name="vehicle_origin" value={form.vehicle_origin || ""} onChange={handleChange} className={inputClass}>
              <option value="">Select origin…</option>
              <option value="local">Local</option>
              <option value="imported">Imported</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Interior Colour</label>
            <input name="interior_color" value={form.interior_color || ""} onChange={handleChange} placeholder="Black" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Exterior Colour</label>
            <input name="exterior_color" value={form.exterior_color || ""} onChange={handleChange} placeholder="Pearl white" className={inputClass} />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Chassis Number</label>
            <input name="chassis_number" value={form.chassis_number || ""} onChange={handleChange} className={inputClass} />
            <p className="mt-1 text-xs text-white/30">Stored for admin reference; it won’t be shown on public listings.</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Mileage</label>
            <input name="mileage" value={form.mileage || ""} onChange={handleChange} placeholder="45,000 km" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Location</label>
            <input name="location" value={form.location || ""} onChange={handleChange} placeholder="Nairobi" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>WhatsApp Number</label>
            <input name="whatsapp_number" value={form.whatsapp_number || ""} onChange={handleChange} placeholder="254712345678" className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>Featured By (sponsor/partner company)</label>
          <input
            name="featured_by"
            value={form.featured_by || ""}
            onChange={handleChange}
            placeholder="e.g. CFAO Motors Kenya"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-white/30">Only shown for Vehicles For Sale listings, if filled in.</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Fuel</label>
            <input name="fuel" value={form.fuel} onChange={handleChange} placeholder="Diesel" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Transmission</label>
            <input name="transmission" value={form.transmission} onChange={handleChange} placeholder="Automatic" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Condition</label>
            <input name="condition" value={form.condition} onChange={handleChange} placeholder="New / Used" className={inputClass} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm text-white/60">
            <input type="checkbox" name="is_published" checked={form.is_published} onChange={handleChange} />
            Published (visible on public site)
          </label>
          <label className="flex items-center gap-2 text-sm text-white/60">
            <input type="checkbox" name="is_featured" checked={form.is_featured || false} onChange={handleChange} />
            Show in Featured Vehicles (homepage)
          </label>
          <label className="flex items-center gap-2 text-sm text-white/60">
            <input type="checkbox" name="is_car_of_the_day" checked={form.is_car_of_the_day || false} onChange={handleChange} />
            Set as Car of the Day
          </label>
          <label className="flex items-center gap-2 text-sm text-white/60">
            <input type="checkbox" name="is_for_sale" checked={form.is_for_sale || false} onChange={handleChange} />
            List in Vehicles For Sale
          </label>
          <label className="flex items-center gap-2 text-sm text-white/60">
            <input type="checkbox" name="is_sold" checked={form.is_sold || false} onChange={handleChange} />
            Mark as Sold (shown under Sold listings)
          </label>
        </div>

        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={saving} className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-navy disabled:opacity-50">
            {saving ? "Saving…" : isEditing ? "Save Changes" : "Add Vehicle"}
          </button>
          <button type="button" onClick={() => navigate("/admin")} className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold hover:bg-white/10">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
