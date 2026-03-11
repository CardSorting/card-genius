import { CheckCircle2 } from "lucide-react";

const integrations = [
  { name: "Shopify", logo: "/src/assets/logos/icons8-shopify.svg" },
  { name: "eBay", logo: "/src/assets/logos/EBay_logo.svg" },
  { name: "TCGplayer", logo: "/src/assets/logos/TCGplayer_Logo.svg" },
  { name: "WooCommerce", logo: "/src/assets/logos/icons8-woocommerce.svg" },
  { name: "Cardmarket", logo: "/src/assets/logos/cardmarket.svg" },
];

const IntegrationsGrid = () => {
  return (
    <section className="py-20 bg-zinc-950/20 border-y border-white/5 overflow-hidden">
      <div className="container px-4">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Text Content */}
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-widest text-primary">Native Market Integrations</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-foreground mb-6 leading-[1.1]">
              One Scan. <br />
              <span className="text-primary italic">Universal Distribution.</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl">
              Stop manually listing cards one by one. Our engine prepares your inventory for every major marketplace instantly. <span className="text-foreground font-bold italic">Zero friction, maximum liquidity.</span>
            </p>
          </div>

          {/* Icon Grid */}
          <div className="flex-1 w-full max-w-2xl">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {integrations.map((platform) => (
                <div 
                  key={platform.name}
                  className="group relative flex flex-col items-center justify-center p-8 rounded-3xl bg-zinc-900/50 border border-white/5 transition-all hover:bg-zinc-900 hover:border-primary/30"
                >
                  <div className="h-12 w-24 mb-4 flex items-center justify-center">
                    <img 
                      src={platform.logo} 
                      alt={platform.name} 
                      className="max-h-full max-w-full opacity-50 grayscale group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-300"
                    />
                  </div>
                  <span className="text-[10px] font-black tracking-[0.2em] uppercase text-zinc-500 group-hover:text-white transition-colors">
                    {platform.name}
                  </span>
                  
                  {/* Status Indicator */}
                  <div className="absolute top-4 right-4 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-20"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </div>
                </div>
              ))}
              
              {/* Coming Soon / API Card */}
              <div className="flex flex-col items-center justify-center p-8 rounded-3xl bg-primary/5 border border-primary/10 border-dashed transition-all hover:bg-primary/10">
                <div className="w-10 h-10 mb-4 flex items-center justify-center rounded-xl bg-primary/10">
                    <span className="text-primary font-black">+</span>
                </div>
                <span className="text-xs font-black tracking-widest uppercase text-primary/60">
                  Custom API
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IntegrationsGrid;
