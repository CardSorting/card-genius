import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Layers, Menu, X, ChevronDown, Sparkles, ScanLine, Archive, BookOpen, HelpCircle, Mail, DollarSign, Users, ArrowRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const productLinks = [
  { to: "/features", label: "Features", icon: Sparkles, desc: "Everything PlayMoreTCG offers" },
  { to: "/features#scanner", label: "Card Scanner", icon: ScanLine, desc: "AI-powered card recognition" },
  { to: "/features#deck-builder", label: "Deck Builder", icon: Archive, desc: "Smart deck suggestions" },
];

const resourceLinks = [
  { to: "/blog", label: "Blog", icon: BookOpen, desc: "Tips, news & strategy guides" },
  { to: "/faq", label: "FAQ", icon: HelpCircle, desc: "Common questions answered" },
  { to: "/contact", label: "Contact", icon: Mail, desc: "Get in touch with our team" },
];

const mobileLinks = [
  { to: "/features", label: "Features" },
  { to: "/pricing", label: "Pricing" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Blog" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
];

const MegaMenuItem = ({ to, label, icon: Icon, desc, onClick }: { to: string; label: string; icon: React.ElementType; desc: string; onClick?: () => void }) => (
  <li>
    <NavigationMenuLink asChild>
      <Link
        to={to}
        onClick={onClick}
        className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-accent"
      >
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-medium leading-none text-foreground">{label}</div>
          <p className="mt-1 text-xs leading-snug text-muted-foreground">{desc}</p>
        </div>
      </Link>
    </NavigationMenuLink>
  </li>
);

const PublicNavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/85 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground transition-opacity hover:opacity-80">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm shadow-primary/20">
            <Layers className="h-4 w-4" />
          </div>
          <span>PlayMoreTCG</span>
        </Link>

        {/* Desktop nav */}
        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList className="gap-0.5">
            {/* Product dropdown */}
            <NavigationMenuItem>
              <NavigationMenuTrigger className="bg-transparent text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[state=open]:text-foreground">
                Product
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[340px] gap-1 p-3">
                  {productLinks.map((link) => (
                    <MegaMenuItem key={link.to} {...link} />
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>

            {/* Pricing (direct link) */}
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link
                  to="/pricing"
                  className={cn(
                    "group inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-foreground focus:outline-none",
                    location.pathname === "/pricing" ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  Pricing
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>

            {/* Resources dropdown */}
            <NavigationMenuItem>
              <NavigationMenuTrigger className="bg-transparent text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[state=open]:text-foreground">
                Resources
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[340px] gap-1 p-3">
                  {resourceLinks.map((link) => (
                    <MegaMenuItem key={link.to} {...link} />
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>

            {/* About (direct link) */}
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link
                  to="/about"
                  className={cn(
                    "group inline-flex h-10 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-foreground focus:outline-none",
                    location.pathname === "/about" ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  About
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link to="/auth">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              Log In
            </Button>
          </Link>
          <div className="flex items-center gap-3 rounded-full border border-green-500/20 bg-green-500/5 px-3 py-1 mr-2 md:flex hidden">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Live Meta-Sync Active</span>
          </div>
          <Link to="/auth">
            <Button size="sm" className="gap-1.5 rounded-full px-5 shadow-lg shadow-red-500/20 bg-red-600 hover:bg-red-700 transition-all hover:scale-[1.05] font-black text-xs uppercase tracking-tighter">
              Secure Position <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="border-t border-border bg-background p-4 md:hidden">
          <nav className="flex flex-col gap-0.5">
            {mobileLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  location.pathname === link.to
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex gap-2 border-t border-border pt-3">
              <Link to="/auth" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full" size="sm">Log In</Button>
              </Link>
              <Link to="/auth" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button className="w-full gap-1 rounded-full shadow-md shadow-primary/20" size="sm">Start Free <ArrowRight className="h-3 w-3" /></Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
