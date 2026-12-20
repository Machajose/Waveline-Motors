import { supabase } from "../supabaseClient"

// Keep chassis_number out of anonymous/public reads. Admin queries use their own select("*").
const PUBLIC_VEHICLE_SELECT = "id,slug,manufacturer_id,model_name,generation,year_range,manufacture_year,image_url,tagline,story_text,fact_text,price,horsepower,body_type,fuel,transmission,condition,is_published,is_featured,is_car_of_the_day,is_for_sale,is_sold,is_evolution_only,mileage,location,whatsapp_number,evolution_group,featured_by,created_at,engine_capacity_cc,interior_color,exterior_color,vehicle_origin,gallery_urls,manufacturers(name,slug)"

export async function getVehiclesByManufacturerSlug(manufacturerSlug) {
  const { data, error } = await supabase
    .from("vehicles")
    .select("id,slug,manufacturer_id,model_name,generation,year_range,manufacture_year,image_url,tagline,story_text,fact_text,price,horsepower,body_type,fuel,transmission,condition,is_published,is_featured,is_car_of_the_day,is_for_sale,is_sold,is_evolution_only,mileage,location,whatsapp_number,evolution_group,featured_by,created_at,engine_capacity_cc,interior_color,exterior_color,vehicle_origin,manufacturers!inner(slug)")
    .eq("manufacturers.slug", manufacturerSlug)
    .eq("is_published", true)
    .order("created_at")

  if (error) throw error
  return data
}

export async function getAllVehicles() {
  const { data, error } = await supabase
    .from("vehicles")
    .select(PUBLIC_VEHICLE_SELECT)
    .eq("is_published", true)
    .eq("is_for_sale", false)
    .eq("is_evolution_only", false)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data
}

export async function getVehicleBySlug(slug) {
  const { data, error } = await supabase
    .from("vehicles")
    .select(PUBLIC_VEHICLE_SELECT)
    .eq("slug", slug)
    .eq("is_published", true)
    .single()

  if (error) throw error
  return data
}

export async function getFeaturedVehicles() {
  const { data, error } = await supabase
    .from("vehicles")
    .select(PUBLIC_VEHICLE_SELECT)
    .eq("is_published", true)
    .eq("is_featured", true)
    .eq("is_evolution_only", false)
    .order("created_at", { ascending: false })
    .limit(4)

  if (error) throw error
  return data
}

export async function getCarOfTheDay() {
  const { data, error } = await supabase
    .from("vehicles")
    .select(PUBLIC_VEHICLE_SELECT)
    .eq("is_published", true)
    .eq("is_car_of_the_day", true)
    .eq("is_evolution_only", false)
    .limit(1)
    .maybeSingle()

  if (error) throw error
  return data
}
export async function getVehiclesForSale() {
  const { data, error } = await supabase
    .from("vehicles")
    .select(PUBLIC_VEHICLE_SELECT)
    .eq("is_published", true)
    .eq("is_for_sale", true)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data
}
export async function getEvolutionGroups() {
  const { data, error } = await supabase
    .from("vehicles")
    .select("evolution_group, is_published, manufacturers(name, slug)")
    .eq("is_published", true)
    .not("evolution_group", "is", null)

  if (error) throw error

  const seen = new Map()
  data.forEach((v) => {
    if (!seen.has(v.evolution_group)) {
      seen.set(v.evolution_group, { group: v.evolution_group, brand: v.manufacturers?.name, brandSlug: v.manufacturers?.slug })
    }
  })
  return Array.from(seen.values())
}

export async function getVehiclesByEvolutionGroup(group) {
  const { data, error } = await supabase
    .from("vehicles")
    .select(PUBLIC_VEHICLE_SELECT)
    .eq("is_published", true)
    .eq("evolution_group", group)
    .order("year_range")

  if (error) throw error
  return data
}
