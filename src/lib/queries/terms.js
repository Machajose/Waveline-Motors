import { supabase } from "../supabaseClient"

export async function getTermsSections() {
  const { data, error } = await supabase
    .from("terms_sections")
    .select("*")
    .order("sort_order")
    
  if (error) throw error
  return data
}

export async function createTermsSection(section) {
  const { data, error } = await supabase.from("terms_sections").insert(section).select().single()
  if (error) throw error
  return data
}

export async function updateTermsSection(id, updates) {
  const { data, error } = await supabase
    .from("terms_sections")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteTermsSection(id) {
  const { error } = await supabase.from("terms_sections").delete().eq("id", id)
  if (error) throw error
}
