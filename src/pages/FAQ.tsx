import { useState } from "react";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import SeoHead from "@/components/SeoHead";

const faqCategories = [
  {
    category: "Getting Started",
    items: [
      { q: "What is DuelVault?", a: "DuelVault is a specialized platform for competitive Yu-Gi-Oh! TCG players. We provide professional utilities for cataloging collections, scanning cards with AI precision, and building optimized, tournament-ready decks." },
      { q: "Is DuelVault free to use?", a: "Yes! Our baseline features allow you to track your collection and save decks. Professional features like advanced scanning and automated strategy generation are available for serious duelists looking for an edge." },
      { q: "Do you support other games?", a: "No. Unlike generic tools, DuelVault is built 100% for the Yu-Gi-Oh! TCG. Every feature, from our card scanner to our AI Judge, is tuned specifically for the complex rules and mechanics of Dueling." },
      { q: "How do I add cards to my collection?", a: "You can use our high-precision camera scanner (trained on the YGOPRODeck database), search cards manually, or import deck lists. All data is synced to your duelist profile." },
    ],
  },
  {
    category: "Strategic Deck Architecture",
    items: [
      { q: "How does the AI deck builder work?", a: "Our proprietary engine analyzes your card pool against the current competitive meta. It understands archetypes, ratios, and hand-trap viability, constructing decks that maximize synergy and consistency." },
      { q: "What is Strategy Fusion?", a: "Strategy Fusion identifies core engine pieces in your collection and recommends the most efficient supplementary cards. It can even fuse rogue archetypes with meta staples to create unique, unexpected builds." },
      { q: "Can I customize generated decks?", a: "Absolutely. You can provide custom cues (e.g., 'Focus on 1-card combos' or 'Maximize negate-potential') and choose from dozens of preset archetypes. Every choice is yours to refine." },
      { q: "How accurate is the card scanner?", a: "The DuelVault Scanner is trained specifically on Yu-Gi-Oh! card frames and artwork. It identifies set codes, rarities, and card states with extreme accuracy even in varying light conditions." },
    ],
  },
  {
    category: "Account & Billing",
    items: [
      { q: "Can I change my plan anytime?", a: "Yes, you can upgrade or adjust your duelist status at any time. Changes take effect immediately so you never miss a tournament window." },
      { q: "Is my data secure?", a: "DuelVault uses enterprise-grade encryption. Your collection value and deck lists are private and secure, ensuring your secret tech stays secret until you're ready to duel." },
      { q: "Can I export my data?", a: "Yes. You can export decks in various formats including tournament-ready PDFs (KDE style), CSVs for major marketplaces, and simple text lists." },
      { q: "What payment methods do you accept?", a: "We accept all major credit cards and digital wallets. Professional team accounts for shops and groups are also available." },
    ],
  },
  {
    category: "Technical & Compliance",
    items: [
      { q: "Does DuelVault follow tournament guidelines?", a: "Our AI Judge and Deck Validator are updated in real-time with the latest Konami Forbidden & Limited lists. We help ensure your build is always legal for competitive play." },
      { q: "Is there an API available?", a: "Professional API access is available for TCG vendors and enterprise partners. Integration with major inventory systems is supported." },
      { q: "My card scan isn't working. What should I do?", a: "Ensure you are using a flat surface with neutral lighting. The scanner needs a clear view of the card name and artwork. If issues persist, our support team of veteran duelists is here to help." },
    ],
  },
];

const FAQ = () => {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const toggle = (key: string) => {
    setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SeoHead title="DuelVault — Competitive Yu-Gi-Oh! Help Center" description="Find answers to common questions about DuelVault card scanning, deck building, collection management, and tournament compliance for the Yu-Gi-Oh! TCG." ogUrl="https://duel-vault.com/faq" />
      {/* FAQ structured data for rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqCategories.flatMap((cat) =>
              cat.items.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              }))
            ),
          }),
        }}
      />
      <PublicNavbar />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative py-20 text-center md:py-28">
          <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">Help Center</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            Frequently Asked <span className="text-primary">Questions</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Master the Vault. Everything you need to know about the professional DuelVault duelist suite.
          </p>
        </div>
      </section>

      <section className="border-t py-20">
        <div className="container mx-auto max-w-3xl space-y-10">
          {faqCategories.map((cat) => (
            <div key={cat.category}>
              <h2 className="mb-4 text-xl font-bold tracking-tight">{cat.category}</h2>
              <div className="space-y-2">
                {cat.items.map((item) => {
                  const key = `${cat.category}-${item.q}`;
                  const isOpen = openItems[key];
                  return (
                    <div key={key} className="rounded-lg border bg-card transition-shadow hover:shadow-sm">
                      <button
                        className="flex w-full items-center justify-between p-4 text-left"
                        onClick={() => toggle(key)}
                      >
                        <span className="pr-4 text-sm font-medium">{item.q}</span>
                        {isOpen ? <ChevronUp className="h-4 w-4 flex-shrink-0 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground" />}
                      </button>
                      <div
                        className={cn(
                          "overflow-hidden transition-all duration-200",
                          isOpen ? "max-h-96 pb-4" : "max-h-0"
                        )}
                      >
                        <p className="px-4 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default FAQ;
