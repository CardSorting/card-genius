import { Layers } from "lucide-react";
import { Link } from "react-router-dom";

const footerSections = [
  {
    title: "Product",
    links: [
      { to: "/features", label: "Features" },
      { to: "/primal", label: "Primal Format" },
      { to: "/pricing", label: "Pricing" },
      { to: "/auth", label: "Get Started" },
    ],
  },
  {
    title: "Resources",
    links: [
      { to: "/blog", label: "Blog" },
      { to: "/faq", label: "FAQ" },
      { to: "/docs/sports-card-pricing", label: "Pricing API" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About" },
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
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            The AI-powered TCG companion for players who want to build better decks and manage their collections smarter.
          </p>
        </div>

        {/* Link columns */}
        {footerSections.map((section) => (
          <div key={section.title} className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground/60">{section.title}</h4>
            <nav className="flex flex-col gap-2 text-sm">
              {section.links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/40 pt-6 sm:flex-row">
        <p className="text-xs text-muted-foreground/60">
          © {new Date().getFullYear()} PlayMoreTCG. All rights reserved.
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
