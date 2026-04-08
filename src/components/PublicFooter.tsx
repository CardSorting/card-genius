import { Layers } from "lucide-react";
import { Link } from "react-router-dom";

const footerSections = [
  {
    title: "Domain",
    links: [
      { to: "/features", label: "System Features" },
      { to: "/marketplace", label: "TCG Marketplace" },
      { to: "/auth", label: "Initialize Vault" },
    ],
  },
  {
    title: "Intelligence",
    links: [
      { to: "/dashboard/judge", label: "TCG Judge" },
      { to: "/blog", label: "Strategic Blog" },
      { to: "/faq", label: "Help Center" },
      { to: "/contact", label: "Contact Support" },
    ],
  },
  {
    title: "Nexus",
    links: [
      { to: "/about", label: "About Mission" },
    ],
  },
];

const PublicFooter = () => (
  <footer className="border-t bg-card/40">
    <div className="container py-14">
      <div className="grid gap-10 md:grid-cols-5">
        {/* Brand column — wider */}
        <div className="space-y-4 md:col-span-2">
          <Link to="/" className="flex items-center gap-2.5 text-lg font-bold">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Layers className="h-3.5 w-3.5" />
            </div>
            PlayMoreTCG
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground italic font-medium opacity-70">
            The professional multi-game TCG engine for internal player workflows. Higher precision scanning, strategic builds, and professional marketplaces.
          </p>
        </div>

        {/* Link columns */}
        {footerSections.map((section) => (
          <div key={section.title} className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-foreground/40">{section.title}</h4>
            <nav className="flex flex-col gap-2 text-[11px] font-black uppercase tracking-tight">
              {section.links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/40 pt-6 sm:flex-row">
        <p className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground/40">
          © {new Date().getFullYear()} PlayMoreTCG Engine. All rights reserved. Specialized for competitive TCGs.
        </p>
        <div className="flex gap-6 text-xs text-muted-foreground/60">
          <Link to="/privacy" className="hover:text-muted-foreground transition-colors">Privacy</Link>
          <Link to="/safety-standards" className="hover:text-muted-foreground transition-colors">Safety</Link>
          <span className="cursor-default hover:text-muted-foreground">Terms</span>
        </div>
      </div>
    </div>
  </footer>
);

export default PublicFooter;
