import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";

const Privacy = () => {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <SeoHead title="Privacy Policy — PlayMoreTCG" description="Read the PlayMoreTCG privacy policy. Learn how we collect, use, and protect your data." ogUrl="https://playmoretcg.com/privacy" />
            <PublicNavbar />

            <main className="container flex-1 py-12 md:py-24">
                <div className="mx-auto max-w-3xl space-y-8">
                    <div className="space-y-4">
                        <h1 className="text-4xl font-black tracking-tighter sm:text-5xl uppercase italic">
                            Privacy <span className="text-primary text-red-600">Policy</span>
                        </h1>
                        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs">
                            Last Updated: March 4, 2026
                        </p>
                    </div>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">1. Introduction</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            Welcome to PlayMoreTCG ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, and share information when you use our mobile application and related services.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">2. Information We Collect</h2>
                        <div className="space-y-4">
                            <h3 className="font-bold text-foreground uppercase text-sm">A. Camera Access</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Our app uses your device's camera to scan trading cards and add them to your collection. Camera data is processed locally on your device or via our secure recognition systems to identify cards. Images are not stored on our servers unless you explicitly upload them as part of a listing or profile.
                            </p>

                            <h3 className="font-bold text-foreground uppercase text-sm">B. Account Information</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                When you sign up, we collect your email address and authentication credentials through our integration with Supabase. This information is used to manage your account and secure your data.
                            </p>

                            <h3 className="font-bold text-foreground uppercase text-sm">C. Push Notifications & Haptics</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                We collect device tokens to send you push notifications regarding marketplace updates and alerts. We also use haptic feedback to enhance your user experience. These features can be disabled in your device settings.
                            </p>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">3. Children's Privacy (Under 13)</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            PlayMoreTCG is designed for general audiences. If your target audience includes children under 13, we comply with the Children's Online Privacy Protection Act (COPPA). We do not knowingly collect personal information from children under 13 without verifiable parental consent. If we learn we have collected personal information from a child under 13, we will delete that information as quickly as possible.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">4. Data Security</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            We implement industry-standard security measures to protect your data. Your collection data is encrypted and stored securely using our cloud infrastructure.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-black uppercase tracking-tight italic border-b border-border pb-2">5. Contact Us</h2>
                        <p className="text-muted-foreground leading-relaxed">
                            If you have any questions about this Privacy Policy, please contact us at support@playmoretcg.app.
                        </p>
                    </section>
                </div>
            </main>

            <PublicFooter />
        </div>
    );
};

export default Privacy;
