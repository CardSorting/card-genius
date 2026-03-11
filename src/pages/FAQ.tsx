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
      { q: "What is PlayMoreTCG?", a: "PlayMoreTCG is an advanced platform for managing your trading card game collections and building optimized decks. We support Pokémon TCG, Magic: The Gathering, and Yu-Gi-Oh!" },
      { q: "Is PlayMoreTCG free to use?", a: "Yes! Our Free plan lets you track up to 100 cards and save 1 deck. Upgrade to Pro for unlimited cards, professional scanning, automated deck building, and cloud sync." },
      { q: "Which games do you support?", a: "We currently support Pokémon TCG, Magic: The Gathering, and Yu-Gi-Oh! with deep integration for each game's unique mechanics, card types, and deck building rules." },
      { q: "How do I add cards to my collection?", a: "You can scan cards using your phone camera (Pro plan), search and add cards manually, or use our card search database. All cards are synced to the cloud." },
    ],
  },
  {
    category: "Professional Deck Building",
    items: [
      { q: "How does the deck builder work?", a: "Our system analyzes your entire collection, identifies synergies and archetypes, then constructs tournament-ready decks following competitive heuristics — ratio science for Yu-Gi-Oh!, mana math for MTG, and prize trade theory for Pokémon." },
      { q: "What is Strategy Pro?", a: "Strategy Pro lets our systems analyze your collection and recommend the best possible deck strategies based on your available cards. It identifies hidden synergies and even fuses partial archetypes into creative builds." },
      { q: "Can I customize generated decks?", a: "Yes! You can use Freestyle mode to give the system custom instructions, or choose from preset archetypes. After generation, you can save the deck and manually adjust it." },
      { q: "How accurate is the card scanner?", a: "Our advanced scanner identifies cards with high accuracy across all three supported games. It works best with good lighting and a clear view of the card face. Multiple candidates are shown so you can pick the right one." },
    ],
  },
  {
    category: "Account & Billing",
    items: [
      { q: "Can I change my plan anytime?", a: "Yes, you can upgrade or downgrade your plan at any time. When upgrading, you'll get immediate access to new features. When downgrading, your current billing period remains active." },
      { q: "Is my data secure?", a: "Absolutely. All data is encrypted in transit and at rest. We use industry-standard security practices and your collection data is never shared with third parties." },
      { q: "Can I export my data?", a: "Yes, you can export your decks as formatted text. Collection export is available on Pro and Team plans." },
      { q: "What payment methods do you accept?", a: "We accept all major credit cards, debit cards, and PayPal. Team plans also support invoicing for organizations." },
    ],
  },
  {
    category: "Technical",
    items: [
      { q: "Does PlayMoreTCG work on mobile?", a: "Yes! PlayMoreTCG is fully responsive and works great on phones and tablets. The card scanner uses your device's camera for on-the-go scanning." },
      { q: "Is there an API available?", a: "API access is available on Team plans. Contact us for documentation and integration details." },
      { q: "My card scan isn't working. What should I do?", a: "Make sure you have good lighting, hold the card steady, and ensure the full card face is visible. Try using the file upload option as an alternative. If issues persist, contact support." },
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
      <SeoHead title="FAQ — PlayMoreTCG Help Center" description="Find answers to common questions about PlayMoreTCG card scanning, deck building, collection management, billing, and technical support." ogUrl="https://playmoretcg.com/faq" />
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
            Everything you need to know about PlayMoreTCG. Can't find your answer? Contact us.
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
