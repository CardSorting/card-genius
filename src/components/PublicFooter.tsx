import { Layers } from "lucide-react";
import { Link } from "react-router-dom";

const PublicFooter = () => (
  <footer className="border-t bg-card/50">
    <div className="container py-12">
      <div className="grid gap-8 md:grid-cols-4">
        <div className="space-y-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold">
            <Layers className="h-5 w-5 text-primary" />
            CardVault
          </Link>
          <p className="text-sm text-muted-foreground">
            The ultimate TCG companion for collectors and deck builders.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold">Product</h4>
          <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/features" className="hover:text-foreground">Features</Link>
            <Link to="/pricing" className="hover:text-foreground">Pricing</Link>
            <Link to="/blog" className="hover:text-foreground">Blog</Link>
          </nav>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold">Company</h4>
          <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
            <Link to="/about" className="hover:text-foreground">About</Link>
            <Link to="/contact" className="hover:text-foreground">Contact</Link>
            <Link to="/faq" className="hover:text-foreground">FAQ</Link>
          </nav>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold">Legal</h4>
          <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
            <span className="cursor-default">Privacy Policy</span>
            <span className="cursor-default">Terms of Service</span>
          </nav>
        </div>
      </div>

      <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} CardVault. All rights reserved.
      </div>
    </div>
  </footer>
);

export default PublicFooter;
