import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";

const Safety = () => {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <SeoHead title="Safety Standards — PlayMoreTCG" description="PlayMoreTCG safety standards for marketplace transactions and user protection. Trade with confidence." ogUrl="https://playmoretcg.com/safety-standards" />
            <PublicNavbar />

            <main className="container flex-1 py-12 md:py-24">
                <div className="mx-auto max-w-3xl space-y-8">
                    <div className="space-y-4">
                        <h1 className="text-4xl font-black tracking-tighter sm:text-5xl uppercase italic">
                            Safety <span className="text-primary text-red-600">Standards</span>
                        </h1>
                        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">
                            Last Updated: March 5, 2026
                        </p>
                    </div>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">1. Commitment to Child Safety</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            At PlayMoreTCG, we have a zero-tolerance policy regarding Child Sexual Abuse and Exploitation (CSAE). We are committed to providing a safe environment for all our users, particularly children. This document outlines our standards and practices to prevent, detect, and report child sexual abuse material (CSAM).
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">2. Prevention and Moderation</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            We employ proactive measures to prevent the sharing of CSAM on our platform, including:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                            <li>Automated content scanning for prohibited material.</li>
                            <li>Human review of reported content and community interactions.</li>
                            <li>Strict enforcement of community guidelines that prohibit any form of exploitation.</li>
                        </ul>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">3. Reporting and Response</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            PlayMoreTCG allows users to report child safety concerns directly in-app. All reports are treated with the highest priority and investigated thoroughly.
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                            Our app complies with all relevant child safety laws. When CSAM is identified, we take immediate action, which includes:
                        </p>
                        <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                            <li>Removing the prohibited material.</li>
                            <li>Terminating the offending user's account.</li>
                            <li>Reporting the incident to regional and national authorities, including NCMEC in the United States and other relevant global organizations.</li>
                        </ul>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">4. Point of Contact</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            We have a designated point of contact ready to speak about our CSAM prevention practices and compliance.
                        </p>
                        <div className="rounded-xl border border-border bg-card/50 p-6">
                            <p className="text-sm font-bold uppercase tracking-widest text-foreground">Safety Contact Email:</p>
                            <a href="mailto:willcruzdesigner@gmail.com" className="text-red-600 font-bold hover:underline">
                                willcruzdesigner@gmail.com
                            </a>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">5. Compliance Statement</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            PlayMoreTCG complies with all local, national, and international laws regarding child safety and digital protection. We continuously update our practices to meet evolving standards and ensure the highest level of security for our community.
                        </p>
                    </section>
                </div>
            </main>

            <PublicFooter />
        </div>
    );
};

export default Safety;
