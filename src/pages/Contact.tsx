import { useState } from "react";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Mail, MessageSquare, Clock, MapPin, Send } from "lucide-react";
import SeoHead from "@/components/SeoHead";

const contactInfo = [
  { icon: Mail, title: "Email Us", detail: "support@cardvault.app", desc: "We respond within 24 hours." },
  { icon: MessageSquare, title: "Live Chat", detail: "Available in-app", desc: "Pro & Team plan members." },
  { icon: Clock, title: "Hours", detail: "Mon–Fri, 9am–6pm EST", desc: "Weekend support for urgent issues." },
  { icon: MapPin, title: "Location", detail: "San Francisco, CA", desc: "Remote-first team, global reach." },
];

const Contact = () => {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      toast({ title: "Message sent!", description: "We'll get back to you within 24 hours." });
      (e.target as HTMLFormElement).reset();
    }, 1000);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SeoHead title="Contact PlayMoreTCG — Support & Inquiries" description="Get in touch with PlayMoreTCG. Reach our support team for questions about card scanning, deck building, or your account." ogUrl="https://playmoretcg.com/contact" />
      <PublicNavbar />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative py-20 text-center md:py-28">
          <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">Get in Touch</Badge>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Get in Touch</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Have questions about PlayMoreTCG? We're here to help you build the perfect collection.
          </p>
        </div>
      </section>

      <section className="border-t py-20">
        <div className="container">
          <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-5">
            {/* Contact Form */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle>Send a Message</CardTitle>
                  <CardDescription>Fill out the form and we'll get back to you soon.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="Your name" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="you@example.com" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Input id="subject" placeholder="How can we help?" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">Message</Label>
                      <Textarea id="message" placeholder="Tell us more…" rows={5} required />
                    </div>
                    <Button type="submit" className="w-full gap-2" disabled={submitting}>
                      <Send className="h-4 w-4" />
                      {submitting ? "Sending…" : "Send Message"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Contact Info Sidebar */}
            <div className="space-y-4 lg:col-span-2">
              {contactInfo.map((c) => (
                <Card key={c.title} className="border-border/50">
                  <CardContent className="flex items-start gap-3 pt-5">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <c.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{c.title}</h3>
                      <p className="text-sm text-foreground">{c.detail}</p>
                      <p className="text-xs text-muted-foreground">{c.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default Contact;
