import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronRight,
  Loader2,
  Lock,
  ShoppingBag,
  ArrowLeft,
  Shield,
  Truck,
  CheckCircle2,
} from "lucide-react";
import SeoHead from "@/components/SeoHead";

const CONDITION_LABELS: Record<string, string> = {
  near_mint: "Near Mint",
  lightly_played: "Lightly Played",
  moderately_played: "Moderately Played",
  heavily_played: "Heavily Played",
  damaged: "Damaged",
};

type CheckoutStep = "information" | "shipping" | "payment";

const STEPS: { key: CheckoutStep; label: string }[] = [
  { key: "information", label: "Information" },
  { key: "shipping", label: "Shipping" },
  { key: "payment", label: "Payment" },
];

const Checkout = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<CheckoutStep>("information");
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [email, setEmail] = useState(user?.email || "");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("United States");
  const [shippingMethod, setShippingMethod] = useState("standard");

  const { data: listing, isLoading } = useQuery({
    queryKey: ["checkout-listing", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_listings")
        .select("*, shops(slug, name)")
        .eq("id", id!)
        .eq("status", "active")
        .single();
      if (error) throw error;
      return data as any;
    },
    enabled: !!id,
  });

  const shippingCost = shippingMethod === "express" ? 9.99 : 3.99;
  const subtotal = listing?.price || 0;
  const total = subtotal + shippingCost;

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  const validateInformation = () => {
    if (!email || !firstName || !lastName || !address || !city || !state || !zip) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    if (step === "information") {
      if (!validateInformation()) return;
      setStep("shipping");
    } else if (step === "shipping") {
      setStep("payment");
    }
  };

  const handleBack = () => {
    if (step === "shipping") setStep("information");
    else if (step === "payment") setStep("shipping");
    else navigate(-1);
  };

  const handlePayNow = async () => {
    if (!user) {
      toast({ title: "Please sign in to complete your purchase", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          listing_id: id,
          shipping_address: { firstName, lastName, address, apartment, city, state, zip, country },
          shipping_method: shippingMethod,
        },
      });
      if (error) throw error;
      if (data?.url) window.location.href = data.url;
    } catch (e: any) {
      toast({ title: "Checkout failed", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <ShoppingBag className="h-12 w-12 text-muted-foreground/30" />
        <h1 className="text-xl font-black">Item not available</h1>
        <p className="text-sm text-muted-foreground">This listing may have been sold or removed.</p>
        <Link to="/">
          <Button variant="outline">Back to Marketplace</Button>
        </Link>
      </div>
    );
  }

  const conditionLabel = CONDITION_LABELS[listing.condition] || listing.condition.replace("_", " ");

  return (
    <div className="min-h-screen bg-background">
      <SeoHead title="Checkout | PlayMoreTCG" description="Complete your purchase on PlayMoreTCG." />

      {/* Top Bar */}
      <header className="border-b border-border/60 bg-background sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-lg font-black tracking-tight text-foreground">
            PlayMoreTCG
          </Link>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Lock className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">Secure Checkout</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-3.5rem)]">
          {/* Left: Form */}
          <div className="lg:col-span-7 py-8 lg:pr-12 lg:border-r border-border/40">
            {/* Breadcrumb Steps */}
            <nav className="flex items-center gap-1.5 text-xs mb-8">
              <Link to={`/marketplace/card/${id}`} className="text-primary hover:underline font-medium">
                Cart
              </Link>
              {STEPS.map((s, i) => (
                <span key={s.key} className="flex items-center gap-1.5">
                  <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
                  <button
                    onClick={() => i < stepIndex && setStep(s.key)}
                    disabled={i > stepIndex}
                    className={`font-medium transition-colors ${
                      i === stepIndex
                        ? "text-foreground"
                        : i < stepIndex
                        ? "text-primary hover:underline cursor-pointer"
                        : "text-muted-foreground/40 cursor-default"
                    }`}
                  >
                    {s.label}
                  </button>
                </span>
              ))}
            </nav>

            {/* STEP: Information */}
            {step === "information" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-black tracking-tight mb-1">Contact information</h2>
                  {!user && (
                    <p className="text-xs text-muted-foreground">
                      Already have an account?{" "}
                      <Link to="/auth" className="text-primary font-bold hover:underline">
                        Log in
                      </Link>
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email" className="text-xs font-bold text-muted-foreground">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 h-11"
                  />
                </div>

                <Separator />

                <h2 className="text-lg font-black tracking-tight">Shipping address</h2>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="country" className="text-xs font-bold text-muted-foreground">
                      Country/Region
                    </Label>
                    <Input
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="mt-1.5 h-11"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="firstName" className="text-xs font-bold text-muted-foreground">
                        First name
                      </Label>
                      <Input
                        id="firstName"
                        placeholder="First name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="mt-1.5 h-11"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="text-xs font-bold text-muted-foreground">
                        Last name
                      </Label>
                      <Input
                        id="lastName"
                        placeholder="Last name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="mt-1.5 h-11"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="address" className="text-xs font-bold text-muted-foreground">
                      Address
                    </Label>
                    <Input
                      id="address"
                      placeholder="Address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="mt-1.5 h-11"
                    />
                  </div>

                  <div>
                    <Label htmlFor="apartment" className="text-xs font-bold text-muted-foreground">
                      Apartment, suite, etc. (optional)
                    </Label>
                    <Input
                      id="apartment"
                      placeholder="Apartment, suite, etc."
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      className="mt-1.5 h-11"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label htmlFor="city" className="text-xs font-bold text-muted-foreground">
                        City
                      </Label>
                      <Input
                        id="city"
                        placeholder="City"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1.5 h-11"
                      />
                    </div>
                    <div>
                      <Label htmlFor="state" className="text-xs font-bold text-muted-foreground">
                        State
                      </Label>
                      <Input
                        id="state"
                        placeholder="State"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="mt-1.5 h-11"
                      />
                    </div>
                    <div>
                      <Label htmlFor="zip" className="text-xs font-bold text-muted-foreground">
                        ZIP code
                      </Label>
                      <Input
                        id="zip"
                        placeholder="ZIP code"
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        className="mt-1.5 h-11"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    onClick={handleBack}
                    className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
                  >
                    <ArrowLeft className="h-3 w-3" /> Return to cart
                  </button>
                  <Button onClick={handleContinue} className="h-12 px-8 text-sm font-bold">
                    Continue to shipping
                  </Button>
                </div>
              </div>
            )}

            {/* STEP: Shipping */}
            {step === "shipping" && (
              <div className="space-y-6">
                {/* Summary box */}
                <div className="rounded-lg border border-border/60 divide-y divide-border/40">
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-14">Contact</span>
                      <span className="text-xs text-foreground">{email}</span>
                    </div>
                    <button onClick={() => setStep("information")} className="text-xs text-primary font-bold hover:underline">
                      Change
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-14">Ship to</span>
                      <span className="text-xs text-foreground truncate">
                        {address}, {city}, {state} {zip}
                      </span>
                    </div>
                    <button onClick={() => setStep("information")} className="text-xs text-primary font-bold hover:underline">
                      Change
                    </button>
                  </div>
                </div>

                <h2 className="text-lg font-black tracking-tight">Shipping method</h2>

                <div className="rounded-lg border border-border/60 divide-y divide-border/40">
                  <label className={`flex items-center justify-between px-4 py-4 cursor-pointer transition-colors ${shippingMethod === "standard" ? "bg-primary/5" : "hover:bg-muted/30"}`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingMethod === "standard"}
                        onChange={() => setShippingMethod("standard")}
                        className="accent-primary h-4 w-4"
                      />
                      <div>
                        <p className="text-sm font-bold">Standard Shipping</p>
                        <p className="text-[10px] text-muted-foreground">5-7 business days</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold">$3.99</span>
                  </label>
                  <label className={`flex items-center justify-between px-4 py-4 cursor-pointer transition-colors ${shippingMethod === "express" ? "bg-primary/5" : "hover:bg-muted/30"}`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingMethod === "express"}
                        onChange={() => setShippingMethod("express")}
                        className="accent-primary h-4 w-4"
                      />
                      <div>
                        <p className="text-sm font-bold">Express Shipping</p>
                        <p className="text-[10px] text-muted-foreground">2-3 business days</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold">$9.99</span>
                  </label>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    onClick={handleBack}
                    className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
                  >
                    <ArrowLeft className="h-3 w-3" /> Return to information
                  </button>
                  <Button onClick={handleContinue} className="h-12 px-8 text-sm font-bold">
                    Continue to payment
                  </Button>
                </div>
              </div>
            )}

            {/* STEP: Payment */}
            {step === "payment" && (
              <div className="space-y-6">
                {/* Summary box */}
                <div className="rounded-lg border border-border/60 divide-y divide-border/40">
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-14">Contact</span>
                      <span className="text-xs text-foreground">{email}</span>
                    </div>
                    <button onClick={() => setStep("information")} className="text-xs text-primary font-bold hover:underline">
                      Change
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-14">Ship to</span>
                      <span className="text-xs text-foreground truncate">
                        {address}, {city}, {state} {zip}
                      </span>
                    </div>
                    <button onClick={() => setStep("information")} className="text-xs text-primary font-bold hover:underline">
                      Change
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-14">Method</span>
                      <span className="text-xs text-foreground">
                        {shippingMethod === "express" ? "Express" : "Standard"} Shipping · ${shippingCost.toFixed(2)}
                      </span>
                    </div>
                    <button onClick={() => setStep("shipping")} className="text-xs text-primary font-bold hover:underline">
                      Change
                    </button>
                  </div>
                </div>

                <h2 className="text-lg font-black tracking-tight">Payment</h2>
                <p className="text-xs text-muted-foreground -mt-4">
                  All transactions are secure and encrypted. You'll be redirected to our payment processor to complete your purchase.
                </p>

                {/* Payment trust badges */}
                <div className="flex items-center gap-4 p-4 rounded-lg border border-border/60 bg-muted/20">
                  <Shield className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-xs font-bold">Secure Payment</p>
                    <p className="text-[10px] text-muted-foreground">Your payment information is processed securely. We do not store credit card details.</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    onClick={handleBack}
                    className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
                  >
                    <ArrowLeft className="h-3 w-3" /> Return to shipping
                  </button>
                  <Button
                    onClick={handlePayNow}
                    disabled={submitting}
                    className="h-12 px-8 text-sm font-bold"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 mr-2" />
                    )}
                    Pay ${total.toFixed(2)}
                  </Button>
                </div>
              </div>
            )}

            {/* Footer trust */}
            <div className="flex items-center gap-6 pt-10 mt-10 border-t border-border/30">
              {[
                { icon: Shield, label: "Buyer Protection" },
                { icon: Truck, label: "Tracked Shipping" },
                { icon: CheckCircle2, label: "Verified Sellers" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5 py-8 lg:pl-12 bg-muted/10 lg:bg-muted/5 border-t lg:border-t-0 border-border/40">
            {/* Product */}
            <div className="flex items-start gap-4">
              <div className="relative shrink-0 h-16 w-12 rounded-lg overflow-hidden border border-border/50 bg-muted/20">
                <img
                  src={listing.card_image_url || "/placeholder.svg"}
                  alt={listing.card_name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-muted-foreground text-background text-[9px] font-bold flex items-center justify-center">
                  1
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{listing.card_name}</p>
                <p className="text-[10px] text-muted-foreground">
                  {listing.card_set && `${listing.card_set} · `}{conditionLabel}
                </p>
              </div>
              <span className="text-sm font-bold shrink-0">${subtotal.toFixed(2)}</span>
            </div>

            <Separator className="my-5" />

            {/* Totals */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Subtotal</span>
                <span className="text-xs font-bold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Truck className="h-3 w-3" />
                  Shipping
                </span>
                <span className="text-xs font-bold">${shippingCost.toFixed(2)}</span>
              </div>
            </div>

            <Separator className="my-5" />

            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Total</span>
              <div className="text-right">
                <span className="text-[10px] text-muted-foreground mr-1.5">USD</span>
                <span className="text-xl font-black tracking-tight">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Seller info */}
            {listing.shops && (
              <div className="mt-6 p-3 rounded-lg border border-border/40 bg-background/50">
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Sold by</p>
                <p className="text-xs font-bold">{listing.shops.name}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
