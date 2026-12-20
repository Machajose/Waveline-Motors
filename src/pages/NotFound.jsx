import { Link } from "react-router-dom"

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24 text-center">
      <h1 className="text-3xl font-bold">Page Not Found</h1>
      <p className="mt-3 text-white/50">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="mt-6 inline-block text-accent hover:underline">← Back to Home</Link>
    </div>
  )
}
