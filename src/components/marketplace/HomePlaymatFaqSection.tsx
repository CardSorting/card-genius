import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

const playmatFaqs = [
    {
        q: "What materials do you use for the custom playmats?",
        a: "We only use premium tournament-grade materials. Our playmats consist of a dense, natural rubber base to prevent slipping, topped with an ultra-smooth, high-thickness cloth surface optimized for card glides and dice rolling."
    },
    {
        q: "What printing technology is used?",
        a: "We utilize industrial-grade 8-color thermal dye-sublimation. This process bonds the ink directly into the fabric fibers, ensuring vibrant colors that will never peel, crack, or fade with heavy use."
    },
    {
        q: "What dimensions are the playmats?",
        a: "Our standard custom playmats are 24.5\" x 14.5\" (including the bleed area). This provides ample space for any TCG, including standard MTG or Yu-Gi-Oh! layouts."
    },
    {
        q: "What file format and resolution should I upload?",
        a: "For the best results, we recommend uploading a high-resolution JPG or PNG file in RGB color mode. The ideal resolution is 3675 x 2175 pixels at 300 DPI. We provide a downloadable PSD template on the customization page to ensure your artwork perfectly fits the safe zones and bleed areas."
    }
];

const HomePlaymatFaqSection = () => {
    const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

    const toggle = (key: string) => {
        setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <section className="border-t py-24 bg-card/10">
            <div className="container max-w-4xl">
                <div className="mb-16 text-center">
                    <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-primary">Custom Playmats</p>
                    <h2 className="text-3xl font-black tracking-tight md:text-5xl">Playmat FAQs</h2>
                    <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                        Everything you need to know about our premium dye-sublimated custom playmats.
                    </p>
                </div>

                <div className="space-y-3">
                    {playmatFaqs.map((item, index) => {
                        const key = `playmat-faq-${index}`;
                        const isOpen = openItems[key];
                        return (
                            <div
                                key={key}
                                className="rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm transition-all hover:border-primary/30 hover:shadow-md"
                            >
                                <button
                                    className="flex w-full items-center justify-between p-5 sm:p-6 text-left"
                                    onClick={() => toggle(key)}
                                    aria-expanded={isOpen}
                                >
                                    <span className="pr-4 text-base sm:text-lg font-bold tracking-tight">{item.q}</span>
                                    <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary/20">
                                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                    </div>
                                </button>
                                <div
                                    className={cn(
                                        "overflow-hidden transition-all duration-300 ease-in-out",
                                        isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                                    )}
                                >
                                    <p className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-sm sm:text-base text-muted-foreground leading-relaxed font-medium">
                                        {item.a}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default HomePlaymatFaqSection;
