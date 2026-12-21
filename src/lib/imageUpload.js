import imageCompression from "browser-image-compression"
import { supabase } from "./supabaseClient"

function describeError(error) {
  if (!error) return "unknown error"
  if (typeof error === "string") return error
  if (error.message) return error.message
  if (error.type) return `${error.type} event`
  return "unknown error"
}

// The web worker loads a helper script from a CDN and can fail on phones or weak connections,
// so fall back to compressing on the main thread. Errors are always turned into a real message.
async function compressImage(file) {
  const options = {
    maxWidthOrHeight: 1600,
    initialQuality: 0.8,
    maxSizeMB: 0.6,
    fileType: "image/jpeg",
  }
  try {
    return await imageCompression(file, { ...options, useWebWorker: true })
  } catch (workerError) {
    console.warn("Worker compression failed, retrying without it:", workerError)
    try {
      return await imageCompression(file, { ...options, useWebWorker: false })
    } catch (error) {
      throw new Error(`Could not process this photo (${describeError(error)}). Try a smaller image.`)
    }
  }
}

/**
 * Compresses an image file client-side, then uploads it to Supabase Storage.
 * Returns the public URL to store in the database.
 */
export async function compressAndUploadImage(file, folder = "vehicles") {
  const compressed = await compressImage(file)

  const fileExt = "jpg"
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`

  const { error: uploadError } = await supabase.storage
    .from("vehicle-images")
    .upload(fileName, compressed, {
      contentType: "image/jpeg",
      cacheControl: "3600",
    })

  if (uploadError) throw new Error(describeError(uploadError))

  const { data } = supabase.storage.from("vehicle-images").getPublicUrl(fileName)
  return data.publicUrl
}
export async function deleteImageByUrl(url) {
  if (!url || !url.includes("/vehicle-images/")) return

  try {
    const path = url.split("/vehicle-images/")[1]
    if (!path) return
    await supabase.storage.from("vehicle-images").remove([path])
  } catch (err) {
    console.warn("Could not delete old image:", err.message)
  }
}