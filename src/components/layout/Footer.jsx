import { Link } from "react-router-dom"
import logo from "../../assets/wavelinelogo.jpeg"

const socialLinks = [
  { label: "TikTok", href: "https://vm.tiktok.com/ZS9BMNFmkGRne-I9wS4/" },
  { label: "Instagram", href: "https://www.instagram.com/vwaweru23?igsi=MTNjY2pycWU3dXR6bQ==&utm_source=ig_contact_invite" },
  { label: "YouTube", href: "https://youtube.com/@wavelinemotors?si=b6cJqSI_IRxF6GyH" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61593875457465" },
  { label: "WhatsApp", href: "https://wa.me/254115265702" },
]

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black">
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <img src={logo} alt="Waveline Motors" className="mb-3 h-9 w-auto" />
            <p className="text-sm text-white/50">
              Automotive Media. Vehicle Discovery. Automotive Marketing. Starting in Kenya.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white/80">Explore</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link to="/vehicles">Vehicles</Link></li>
              <li><Link to="/evolution">Evolution</Link></li>
              <li><Link to="/brands">Brands</Link></li>
              <li><Link to="/for-sale">For Sale</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white/80">Company</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link to="/terms">Terms and Conditions</Link></li>
              <li><Link to="/creative">Waveline Creative</Link></li>
              <li><Link to="/partner-with-us">Partner With Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white/80">Follow</h4>
            <ul className="space-y-2 text-sm text-white/50">
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-white/40">
          © {new Date().getFullYear()} Waveline Motors. All rights reserved.
        </div>
      </div>
    </footer>
  )
}