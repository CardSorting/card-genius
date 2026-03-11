import React from "react";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";
import { PrimalHero } from "@/components/primal-format/PrimalHero";
import { PrimalIntro } from "@/components/primal-format/PrimalIntro";
import { PrimalComparison } from "@/components/primal-format/PrimalComparison";
import { PrimalBenefits } from "@/components/primal-format/PrimalBenefits";
import { PrimalLaws } from "@/components/primal-format/PrimalLaws";
import { PrimalBanlist } from "@/components/primal-format/PrimalBanlist";

const PrimalFormat = () => {
    return (
        <div className="flex min-h-screen flex-col bg-background selection:bg-primary/30">
            <SeoHead title="Primal Format — A New Way to Play Pokémon TCG" description="Discover Primal Format, a community-driven Pokémon TCG format with unique rules, banned cards, and competitive play. Built by PlayMoreTCG." ogUrl="https://playmoretcg.com/primal" />
            <PublicNavbar />

            <PrimalHero />
            <PrimalIntro />
            <PrimalComparison />
            <PrimalBenefits />
            <PrimalLaws />
            <PrimalBanlist />

            <PublicFooter />
        </div>
    );
};

export default PrimalFormat;
