import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useLogistics } from "@/hooks/useLogistics";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import {
  ChevronRight,
  Loader2,
  Lock,
  ShoppingBag,
  ArrowLeft,
  Shield,
  Truck,
  CheckCircle2,
  Package,
  Clock,
} from "lucide-react";
import SeoHead from "@/components/SeoHead";
import { cn } from "@/lib/utils";

const CONDITION_LABELS: Record<string, string> = {
  near_mint: "Near Mint",
  lightly_played: "Lightly Played",
  moderately_played: "Moderately Played",
  heavily_played: "Heavily Played",
  damaged: "Damaged",
};

type CheckoutStep = "information" | "shipping" | "review" | "payment";

const STEPS: { key: CheckoutStep; label: string }[] = [
  { key: "information", label: "Information" },
  { key: "shipping", label: "Shipping" },
  { key: "review", label: "Review" },
  { key: "payment", label: "Payment" },
];

const Checkout = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { items: cartItems, total: cartTotal, clearCart } = useCart();
  const { validateAddress, calculateTax, isValidating } = useLogistics();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<CheckoutStep>("information");
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form state
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [country, setCountry] = useState("United States");
  const [phone, setPhone] = useState("");
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [validationStatus, setValidationStatus] = useState("");
  const [currency, setCurrency] = useState<"USD" | "EUR">("USD");
  const [orderId, setOrderId] = useState("");
  const [sameAsShipping, setSameAsShipping] = useState(true);

  // Billing Form State
  const [billingAddress, setBillingAddress] = useState("");
  const [billingCity, setBillingCity] = useState("");
  const [billingState, setBillingState] = useState("");
  const [billingZip, setBillingZip] = useState("");

  // Payment Form state
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  // Persistence Layer: Hydrate from DB/localStorage
  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from("shipping_profiles" as any)
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

          if (data && !error) {
            const profile = data as any;
            setFirstName(profile.first_name || "");
            setLastName(profile.last_name || "");
            setEmail(profile.email || user.email || "");
            setAddress(profile.address || "");
            setApartment(profile.apartment || "");
            setCity(profile.city || "");
            setState(profile.state || "");
            setZip(profile.zip || "");
            setCountry(profile.country || "United States");
            return;
          }
        } catch (e) {
          console.error("Failed to fetch shipping profile from DB", e);
        }
      }

      // Guest or Error Fallback: Hydrate from localStorage
      const savedProfile = localStorage.getItem("nexus_shipping_profile");
      if (savedProfile) {
        try {
          const profile = JSON.parse(savedProfile);
          setEmail(profile.email || user?.email || "");
          setFirstName(profile.firstName || "");
          setLastName(profile.lastName || "");
          setAddress(profile.address || "");
          setApartment(profile.apartment || "");
          setCity(profile.city || "");
          setState(profile.state || "");
          setZip(profile.zip || "");
          setCountry(profile.country || "United States");
        } catch (e) {
          console.error("Failed to re-integrate local shipping profile", e);
        }
      } else if (user?.email) {
        setEmail(user.email);
      }
    };

    fetchProfile();
  }, [user]);

  // Persistence Layer: Save to DB & localStorage on change
  useEffect(() => {
    const profile = { email, firstName, lastName, address, apartment, city, state, zip, country };
    localStorage.setItem("nexus_shipping_profile", JSON.stringify(profile));

    const syncToDb = async () => {
      if (user && (firstName || lastName || address)) {
        await supabase
          .from("shipping_profiles" as any)
          .upsert({
            user_id: user.id,
            first_name: firstName,
            last_name: lastName,
            email,
            address,
            apartment,
            city,
            state,
            zip,
            country,
            updated_at: new Date().toISOString()
          });
      }
    };

    const timer = setTimeout(syncToDb, 2000); // Debounce DB sync
    return () => clearTimeout(timer);
  }, [email, firstName, lastName, address, apartment, city, state, zip, country, user]);

  // Input Masking Helpers
  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length === 0) return "";
    if (numbers.length <= 3) return `(${numbers}`;
    if (numbers.length <= 6) return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`;
    return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
  };

  const getCardBrand = (number: string) => {
    const cleanNumber = number.replace(/\D/g, "");
    if (cleanNumber.startsWith("4")) return "Visa";
    if (/^5[1-5]/.test(cleanNumber) || /^2[2-7]/.test(cleanNumber)) return "Mastercard";
    if (/^3[47]/.test(cleanNumber)) return "Amex";
    if (/^6(?:011|5)/.test(cleanNumber)) return "Discover";
    return null;
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, "");
    return digits.match(/.{1,4}/g)?.join(" ").slice(0, 19) || "";
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)} / ${digits.slice(2, 4)}`;
  };

  // Advanced Validation Protocol
  const isEmailValid = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const isZipValid = (z: string) => z.length >= 5 && /^\d+$/.test(z);

  const isExpiryValid = (exp: string) => {
    const [month, year] = exp.split(" / ").map(Number);
    if (!month || !year || month < 1 || month > 12) return false;
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    return year > currentYear || (year === currentYear && month >= currentMonth);
  };

  const validateCard = (number: string) => {
    const digits = number.replace(/\D/g, "");
    if (digits.length < 13 || digits.length > 19) return false;
    let sum = 0;
    let shouldDouble = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits.charAt(i));
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  };

  const { data: listing, isLoading: isListingLoading } = useQuery({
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
  const subtotal = id ? (listing?.price || 0) : cartTotal;
  const [tax, setTax] = useState(0);

  useEffect(() => {
    const updateTax = async () => {
      if (state && zip && subtotal > 0) {
        const taxData = await calculateTax(subtotal, state, zip);
        setTax(taxData.amount);
      }
    };
    updateTax();
  }, [subtotal, state, zip, calculateTax]);

  const total = (subtotal + shippingCost + tax) * (currency === "EUR" ? 0.92 : 1);
  const isCartCheckout = !id;

  const [searchParams] = useSearchParams();
  const [orderStatus, setOrderStatus] = useState<string>("pending");
  const [pollingActive, setPollingActive] = useState(false);

  // Check for success redirect from Stripe
  useEffect(() => {
    const success = searchParams.get("success");
    const sessionId = searchParams.get("session_id");

    if (success === "true" && sessionId) {
      setIsSuccess(true);
      setOrderId(sessionId.substring(0, 12).toUpperCase()); // Temporary display ID until order record is found
      setPollingActive(true);
      clearCart();
    }
  }, [searchParams, clearCart]);

  // Poll for order status updates
  useEffect(() => {
    let interval: any;
    if (pollingActive && isSuccess) {
      const sessionId = searchParams.get("session_id");

      const checkStatus = async () => {
        const { data, error } = await supabase
          .from("orders")
          .select("status, id")
          .eq("stripe_session_id", sessionId)
          .maybeSingle();

        if (data && !error) {
          setOrderStatus(data.status);
          setOrderId(data.id.substring(0, 8).toUpperCase());

          // Stop polling if order is finalized or shipped
          if (["paid", "shipped", "completed", "cancelled"].includes(data.status)) {
            setPollingActive(false);
          }
        }
      };

      checkStatus();
      interval = setInterval(checkStatus, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [pollingActive, isSuccess, searchParams]);

  const progressPercentage = useMemo(() => {
    switch (orderStatus) {
      case "pending": return 20;
      case "paid": return 40;
      case "shipped": return 70;
      case "completed": return 100;
      default: return 10;
    }
  }, [orderStatus]);

  const progressSteps = useMemo(() => [
    { label: 'Received', active: ["pending", "paid", "shipped", "completed"].includes(orderStatus) },
    { label: 'Forging', active: ["paid", "shipped", "completed"].includes(orderStatus) },
    { label: 'Inspection', active: ["shipped", "completed"].includes(orderStatus) },
    { label: 'Dispatched', active: ["completed"].includes(orderStatus) }
  ], [orderStatus]);

  const statusLabel = useMemo(() => {
    switch (orderStatus) {
      case "pending": return "Authenticating Payment...";
      case "paid": return "In the Forge";
      case "shipped": return "Dispatched";
      case "completed": return "Delivered";
      case "cancelled": return "Protocol Terminated";
      default: return "Processing...";
    }
  }, [orderStatus]);

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  const validateInformation = () => {
    if (!email || !firstName || !lastName || !address || !city || !state || !zip || !phone) {
      toast({ title: "Incomplete Logistical Data", description: "All required vector coordinates must be specified.", variant: "destructive" });
      return false;
    }
    if (!isEmailValid(email)) {
      toast({ title: "Invalid Transmission Address", description: "Email protocol format is unrecognized.", variant: "destructive" });
      return false;
    }
    if (!isZipValid(zip)) {
      toast({ title: "Invalid ZIP Manifest", description: "Logistics code must be at least 5 digits.", variant: "destructive" });
      return false;
    }
    if (phone.length < 14) {
      toast({ title: "Invalid Comm Link", description: "Telephone vector is incomplete.", variant: "destructive" });
      return false;
    }
    return true;
  };

  const handleContinue = async () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (step === "information") {
      if (!validateInformation()) return;

      setSubmitting(true);
      setValidationStatus("Authenticating Sector...");
      const logistics = await validateAddress({ address, city, state, zip, country });
      setValidationStatus("");
      setSubmitting(false);

      if (!logistics.isValid) {
        toast({
          title: "Vector Alignment Error",
          description: logistics.error || "Logistical coordinates are mathematically inconsistent.",
          variant: "destructive"
        });
        return;
      }

      if (logistics.metadata?.cached) {
        console.log("Logistics vector retrieved from cache.");
      } else {
        toast({
          title: "Logistics Authenticated",
          description: `Vector alignment successful for ${logistics.metadata?.region || 'primary'} hub.`,
        });
      }

      setStep("shipping");
    } else if (step === "shipping") {
      setStep("review");
    } else if (step === "review") {
      setStep("payment");
    }
  };

  const handleBack = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (step === "shipping") setStep("information");
    else if (step === "review") setStep("shipping");
    else if (step === "payment") setStep("review");
    else navigate(isCartCheckout ? "/cart" : `/marketplace/card/${id}`);
  };

  const handlePayNow = async () => {
    if (!user) {
      toast({ title: "Please sign in to complete your purchase", variant: "destructive" });
      return;
    }

    if (!validateCard(cardNumber)) {
      toast({ title: "Card Authorization Failed", description: "Designation sequence is mathematically invalid.", variant: "destructive" });
      return;
    }

    if (!isExpiryValid(expiry)) {
      toast({ title: "Expired Cycle Detected", description: "Payment artifact has bypassed its valid temporal range.", variant: "destructive" });
      return;
    }

    if (!cvc || cvc.length < 3) {
      toast({ title: "Incomplete Security Core", description: "Authorization key is missing or truncated.", variant: "destructive" });
      return;
    }

    if (!sameAsShipping) {
      if (!billingAddress || !billingCity || !billingState || !billingZip) {
        toast({ title: "Incomplete Billing Origin", description: "Financial coordinates are required when decoupled from logistics.", variant: "destructive" });
        return;
      }
      if (!isZipValid(billingZip)) {
        toast({ title: "Invalid Billing ZIP", description: "Logistics code must be at least 5 digits.", variant: "destructive" });
        return;
      }
    }

    setSubmitting(true);

    try {
      const payload = {
        listing_id: id || null,
        cart_items: isCartCheckout ? cartItems : null,
        shipping_address: { firstName, lastName, address, apartment, city, state, zip, country, phone },
        shipping_method: shippingMethod,
        billing_address: sameAsShipping ? null : { address: billingAddress, city: billingCity, state: billingState, zip: billingZip },
        pricing: { subtotal, shippingCost, tax, total }
      };

      console.log("Initiating Production Checkout Protocol:", payload);

      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: payload
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
        return;
      }

      // Fallback/Legacy success path if no Stripe URL returned (should not happen in prod)
      setOrderId(`Forge-${Math.random().toString(36).substring(2, 7).toUpperCase()}`);
      setIsSuccess(true);
      clearCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) {
      toast({ title: "Checkout failed", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (isListingLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (id && !listing) {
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

  if (isCartCheckout && cartItems.length === 0 && !isSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <ShoppingBag className="h-12 w-12 text-muted-foreground/30" />
        <h1 className="text-xl font-black text-center uppercase tracking-tighter italic">Your Manifest is Empty</h1>
        <p className="text-sm text-muted-foreground">Head back to the forge to create something special.</p>
        <Link to="/custom-playmat">
          <Button variant="outline" className="rounded-xl font-black uppercase tracking-widest text-[10px]">Return to Customizer</Button>
        </Link>
      </div>
    );
  }

  if (isSuccess) {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 5);
    const dateString = deliveryDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 animate-in fade-in duration-700">
        <div className="w-full max-w-2xl bg-white/[0.02] border border-white/10 rounded-[3rem] p-12 relative overflow-hidden flex flex-col items-center">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <CheckCircle2 className="h-48 w-48 text-primary" />
          </div>

          <div className="relative mb-8">
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
            <div className="relative h-24 w-24 bg-primary text-primary-foreground rounded-[2.5rem] flex items-center justify-center shadow-2xl border border-white/20 animate-bounce-subtle">
              <CheckCircle2 className="h-12 w-12" />
            </div>
          </div>

          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-2">Protocol Successful</p>
          <h1 className="text-5xl font-black tracking-tighter uppercase italic mb-8">Transmission Received</h1>

          <div className="bg-black/40 border border-white/5 rounded-2xl px-6 py-3 mb-12 flex items-center gap-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Manifest ID:</span>
            <span className="text-sm font-mono font-bold text-white tracking-widest">{orderId || "Forge-PROT-X"}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md mb-8">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Status</p>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <p className="text-xs font-black uppercase tracking-tight italic">{statusLabel}</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left space-y-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Estimated Arrival</p>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-primary" />
                <p className="text-xs font-black uppercase tracking-tight italic">{dateString}</p>
              </div>
            </div>
          </div>

          {/* Forge Status Protocol Tracker */}
          <div className="w-full max-w-md mb-12 space-y-6">
            <div className="flex items-center justify-between px-2">
              <p className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Forge Progress Protocol</p>
              <p className="text-[10px] font-black italic text-primary animate-pulse">{progressPercentage}% COMPLETE</p>
            </div>
            <div className="relative">
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary shadow-[0_0_15px_rgba(var(--primary),0.5)] rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <div
                className="absolute top-1/2 -translate-y-1/2 h-4 w-4 bg-primary rounded-full border-4 border-background shadow-2xl transition-all duration-1000 ease-out"
                style={{ left: `${progressPercentage}%`, marginLeft: "-8px" }}
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {progressSteps.map((s, i) => (
                <div key={s.label} className="text-center space-y-2">
                  <div className={cn("h-1 rounded-full mx-auto w-Full", s.active ? "bg-primary" : "bg-white/5")} />
                  <p className={cn("text-[8px] font-black uppercase tracking-widest italic", s.active ? "text-primary" : "text-muted-foreground/30")}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
            <Link to="/" className="flex-1">
              <Button className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs bg-primary hover:bg-primary/90 transition-all">
                Return to Hub
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="flex-1 h-14 rounded-2xl border-white/10 hover:bg-white/5 font-black uppercase tracking-widest text-xs"
            >
              Print Manifest
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background selection:bg-primary/30">
      <SeoHead title="Checkout | PlayMoreTCG" description="Complete your purchase on PlayMoreTCG." />

      {/* Top Bar */}
      <header className="border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-black tracking-tighter text-foreground italic uppercase">
            PLAYMORE<span className="text-primary">TCG</span>
          </Link>
          <div className="flex items-center gap-3 text-muted-foreground">
            <Shield className="h-4 w-4 text-primary opacity-60" />
            <span className="text-[10px] font-black uppercase tracking-widest">Protocol Secured</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-4rem)]">
          {/* Left: Form */}
          <div className="lg:col-span-7 py-12 lg:pr-12 lg:border-r border-white/5">
            {/* Breadcrumb Steps */}
            <nav className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest mb-12">
              <Link to="/cart" className="text-primary hover:text-primary/80 transition-colors">
                Cart
              </Link>
              {STEPS.map((s, i) => (
                <span key={s.key} className="flex items-center gap-3">
                  <ChevronRight className="h-3 w-3 text-muted-foreground/30" />
                  <button
                    onClick={() => i < stepIndex && setStep(s.key)}
                    disabled={i > stepIndex}
                    className={cn(
                      "transition-colors italic",
                      i === stepIndex ? "text-foreground" : i < stepIndex ? "text-primary hover:text-primary/80" : "text-muted-foreground/30 cursor-default"
                    )}
                  >
                    {s.label}
                  </button>
                </span>
              ))}
            </nav>

            {/* STEP: Information */}
            {step === "information" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="space-y-1">
                  <h2 className="text-3xl font-black tracking-tight uppercase italic scale-y-95">Contact Entity</h2>
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-60">Verification Required</p>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-white/5 overflow-hidden group hover:bg-white/[0.08] transition-all duration-500">
                  <div className="p-8 space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="e.g. pilot@forge.nexus"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={cn(
                          "h-14 bg-black/40 border-white/10 rounded-xl focus:ring-primary/20 transition-all font-medium",
                          !email && "border-red-500/30"
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                        Comm Link (Phone)
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="(000) 000-0000"
                        value={phone}
                        onChange={(e) => setPhone(formatPhone(e.target.value))}
                        className="h-14 bg-black/40 border-white/10 rounded-xl focus:ring-primary/20 transition-all font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1 pt-4">
                  <h2 className="text-3xl font-black tracking-tight uppercase italic scale-y-95">Logistics Hub</h2>
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-60">Fulfillment destination</p>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-white/5 overflow-hidden group hover:bg-white/[0.08] transition-all duration-500">
                  <div className="p-8 space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="country" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                        Sector / Region
                      </Label>
                      <Input
                        id="country"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="h-14 bg-black/40 border-white/10 rounded-xl font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                          Designation
                        </Label>
                        <Input
                          id="firstName"
                          placeholder="First Name"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className={cn(
                            "h-14 bg-black/40 border-white/10 rounded-xl font-medium",
                            !firstName && "border-red-500/30"
                          )}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground invisible">
                          Family Name
                        </Label>
                        <Input
                          id="lastName"
                          placeholder="Last Name"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className={cn(
                            "h-14 bg-black/40 border-white/10 rounded-xl font-medium",
                            !lastName && "border-red-500/30"
                          )}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                        Street Vector
                      </Label>
                      <Input
                        id="address"
                        placeholder="Physical Delivery Address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className={cn(
                          "h-14 bg-black/40 border-white/10 rounded-xl font-medium",
                          !address && "border-red-500/30"
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-6 gap-4">
                      <div className="col-span-3 space-y-2">
                        <Label htmlFor="city" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                          City / Station
                        </Label>
                        <Input
                          id="city"
                          placeholder="Primary Hub"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className={cn(
                            "h-14 bg-black/40 border-white/10 rounded-xl font-medium",
                            !city && "border-red-500/30"
                          )}
                        />
                      </div>
                      <div className="col-span-2 space-y-2">
                        <Label htmlFor="state" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                          State / Province
                        </Label>
                        <Input
                          id="state"
                          placeholder="State"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className={cn(
                            "h-14 bg-black/40 border-white/10 rounded-xl font-medium",
                            !state && "border-red-500/30"
                          )}
                        />
                      </div>
                      <div className="col-span-1 space-y-2">
                        <Label htmlFor="zip" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
                          ZIP
                        </Label>
                        <Input
                          id="zip"
                          placeholder="00000"
                          value={zip}
                          onChange={(e) => setZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                          className={cn(
                            "h-14 bg-black/40 border-white/10 rounded-xl font-medium",
                            zip && !isZipValid(zip) && "border-red-500/30"
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-8">
                  <button
                    onClick={handleBack}
                    className="group text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Manifest
                  </button>
                  <Button
                    onClick={handleContinue}
                    disabled={submitting}
                    className="h-14 px-10 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 italic"
                  >
                    {submitting ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>{validationStatus || "Setting Course..."}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        Set Logistics Course <ChevronRight className="h-4 w-4" />
                      </div>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* STEP: Shipping */}
            {step === "shipping" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="rounded-[2rem] border border-white/10 bg-white/5 divide-y divide-white/5 overflow-hidden">
                  <div className="flex items-center justify-between p-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Contact Entity</span>
                      <span className="text-sm font-bold text-foreground italic">{email}</span>
                    </div>
                    <button onClick={() => setStep("information")} className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline italic">
                      Edit
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Logistics Hub</span>
                      <span className="text-sm font-bold text-foreground italic">
                        {address}, {city}, {zip}
                      </span>
                    </div>
                    <button onClick={() => setStep("information")} className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline italic">
                      Edit
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="text-3xl font-black tracking-tight uppercase italic scale-y-95">Logistics Tier</h2>
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-60">Speed Protocol Selection</p>
                </div>

                <div className="space-y-3">
                  {[
                    { id: 'standard', label: 'Standard Fulfillment', desc: '5-7 cycles · Planetary Courier', price: '$3.99' },
                    { id: 'express', label: 'Express Protocol', desc: '2-3 cycles · Hyper-Drive specialized', price: '$9.99' }
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={cn(
                        "group h-24 flex items-center justify-between px-8 rounded-3xl border transition-all cursor-pointer relative overflow-hidden",
                        shippingMethod === method.id ? "bg-primary border-primary shadow-2xl shadow-primary/20" : "bg-white/5 border-white/10 hover:border-white/20"
                      )}
                    >
                      <div className="flex items-center gap-6 relative z-10">
                        <input
                          type="radio"
                          name="shipping"
                          checked={shippingMethod === method.id}
                          onChange={() => setShippingMethod(method.id)}
                          className="accent-white h-5 w-5"
                        />
                        <div>
                          <p className={cn("text-lg font-black uppercase tracking-tight italic", shippingMethod === method.id ? "text-white" : "text-white/90")}>{method.label}</p>
                          <p className={cn("text-[10px] font-black uppercase tracking-[0.2em] opacity-60 italic", shippingMethod === method.id ? "text-white" : "text-muted-foreground")}>{method.desc}</p>
                        </div>
                      </div>
                      <span className={cn("text-xl font-black italic relative z-10 tracking-tighter", shippingMethod === method.id ? "text-white" : "text-foreground")}>{method.price}</span>
                    </label>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-8">
                  <button
                    onClick={handleBack}
                    className="group text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Info
                  </button>
                  <Button
                    onClick={handleContinue}
                    className="h-14 px-10 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 italic"
                  >
                    Authorize Payment <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* STEP: Review */}
            {step === "review" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="space-y-1">
                  <h2 className="text-3xl font-black tracking-tight uppercase italic scale-y-95">Pre-Commit Review</h2>
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-60">Final Vector Authentication</p>
                </div>

                <Card className="bg-white/5 border-white/10 rounded-[2.5rem] overflow-hidden divide-y divide-white/5">
                  <div className="p-8 space-y-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Shipping Destination</p>
                        <p className="text-sm font-bold italic leading-relaxed text-foreground/90">
                          {firstName} {lastName}<br />
                          {address}<br />
                          {city}, {state} {zip}
                        </p>
                      </div>
                      <button onClick={() => setStep('information')} className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 italic">Change</button>
                    </div>

                    <div className="flex items-start justify-between border-t border-white/5 pt-6">
                      <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Fulfillment Method</p>
                        <p className="text-sm font-bold italic text-foreground/90">
                          {shippingMethod === "express" ? "Express Protocol (2-3 Cycles)" : "Standard Fulfillment (5-7 Cycles)"}
                        </p>
                      </div>
                      <button onClick={() => setStep('shipping')} className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 italic">Change</button>
                    </div>

                    {!sameAsShipping && (
                      <div className="flex items-start justify-between border-t border-white/5 pt-6">
                        <div className="space-y-2">
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Billing Origin</p>
                          <p className="text-sm font-bold italic text-foreground/90 leading-relaxed">
                            {billingAddress}<br />
                            {billingCity}, {billingState} {billingZip}
                          </p>
                        </div>
                        <button onClick={() => setStep('payment')} className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 italic">Change</button>
                      </div>
                    )}
                  </div>
                </Card>

                <div className="flex items-center justify-between pt-8">
                  <button
                    onClick={handleBack}
                    className="group text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Shipping
                  </button>
                  <Button
                    onClick={handleContinue}
                    className="h-14 px-10 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 italic"
                  >
                    Continue to Payment <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* STEP: Payment */}
            {step === "payment" && (
              <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="rounded-[2.5rem] border border-white/10 bg-white/5 divide-y divide-white/5 overflow-hidden">
                  {[
                    { label: 'Contact', value: email, onEdit: () => setStep('information') },
                    { label: 'Deliver', value: `${address}, ${city}`, onEdit: () => setStep('information') },
                    { label: 'Method', value: shippingMethod === "express" ? "Express Protocol" : "Standard Fulfillment", onEdit: () => setStep('shipping') }
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between p-6">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">{row.label}</span>
                        <span className="text-sm font-bold text-foreground italic truncate max-w-[240px]">{row.value}</span>
                      </div>
                      <button onClick={row.onEdit} className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline italic">Edit</button>
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <h2 className="text-3xl font-black tracking-tight uppercase italic scale-y-95">Payment Protocol</h2>
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-60">Secure authorization link</p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="billing-same"
                      checked={sameAsShipping}
                      onCheckedChange={setSameAsShipping}
                      className="data-[state=checked]:bg-primary"
                    />
                    <Label htmlFor="billing-same" className="text-xs font-black uppercase tracking-widest text-muted-foreground cursor-pointer">
                      Billing origin aligns with Logistics Hub
                    </Label>
                  </div>

                  {!sameAsShipping && (
                    <div className="p-8 rounded-[2rem] border border-white/10 bg-white/5 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
                      <div className="space-y-1 mb-4">
                        <h3 className="text-lg font-black uppercase tracking-tight italic">Billing Origin</h3>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="billingAddress" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Street Vector</Label>
                        <Input
                          id="billingAddress"
                          placeholder="Billing Address"
                          value={billingAddress}
                          onChange={(e) => setBillingAddress(e.target.value)}
                          className={cn("h-14 bg-black/40 border-white/10 rounded-xl", !billingAddress && "border-red-500/30")}
                        />
                      </div>
                      <div className="grid grid-cols-6 gap-4">
                        <div className="col-span-3 space-y-2">
                          <Label htmlFor="billingCity" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">City</Label>
                          <Input
                            id="billingCity"
                            placeholder="City"
                            value={billingCity}
                            onChange={(e) => setBillingCity(e.target.value)}
                            className={cn("h-14 bg-black/40 border-white/10 rounded-xl", !billingCity && "border-red-500/30")}
                          />
                        </div>
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="billingState" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">State</Label>
                          <Input
                            id="billingState"
                            placeholder="State"
                            value={billingState}
                            onChange={(e) => setBillingState(e.target.value)}
                            className={cn("h-14 bg-black/40 border-white/10 rounded-xl", !billingState && "border-red-500/30")}
                          />
                        </div>
                        <div className="col-span-1 space-y-2">
                          <Label htmlFor="billingZip" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">ZIP</Label>
                          <Input
                            id="billingZip"
                            placeholder="ZIP"
                            value={billingZip}
                            onChange={(e) => setBillingZip(e.target.value.replace(/\D/g, "").slice(0, 5))}
                            className={cn("h-14 bg-black/40 border-white/10 rounded-xl", billingZip && !isZipValid(billingZip) && "border-red-500/30")}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-8 rounded-[2.5rem] bg-black/40 border border-white/10 space-y-8 animate-in fade-in duration-700">
                  <div className="flex gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20 ring-1 ring-white/20">
                      <Lock className="h-6 w-6 text-white" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-black uppercase tracking-tight italic leading-tight">Quantum Forge-Lock</h3>
                      <p className="text-[10px] font-medium text-muted-foreground leading-relaxed italic uppercase tracking-[0.1em]">
                        Your payment artifacts are protected by end-to-end neural encryption and never touch local storage.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2 relative">
                      <div className="flex justify-between items-end">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Card Designation</Label>
                        {getCardBrand(cardNumber) && (
                          <Badge variant="outline" className="h-5 px-2 text-[8px] font-black uppercase tracking-widest border-primary/30 text-primary bg-primary/5 italic">
                            {getCardBrand(cardNumber)}
                          </Badge>
                        )}
                      </div>
                      <Input
                        placeholder="0000 0000 0000 0000"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        className={cn(
                          "h-14 bg-black border-white/10 rounded-xl font-mono text-lg tracking-widest",
                          cardNumber && !validateCard(cardNumber) && "border-red-500/50"
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Expiry Cycle</Label>
                        <Input
                          placeholder="MM / YY"
                          value={expiry}
                          onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                          className={cn(
                            "h-14 bg-black border-white/10 rounded-xl text-center",
                            expiry && !isExpiryValid(expiry) && "border-red-500/50"
                          )}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Security Core</Label>
                        <Input
                          placeholder="CVC"
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          className="h-14 bg-black border-white/10 rounded-xl text-center"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-8">
                  <button
                    onClick={handleBack}
                    className="group text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Logistics
                  </button>
                  <Button
                    onClick={handlePayNow}
                    disabled={submitting}
                    className="h-16 px-12 rounded-[1.5rem] font-black uppercase tracking-widest text-sm shadow-2xl shadow-primary/40 bg-primary hover:bg-primary/90 transition-all hover:scale-[1.05] active:scale-95 group italic"
                  >
                    {submitting ? (
                      <div className="flex items-center gap-3">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Authenticating...</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 group-hover:rotate-[360deg] transition-transform duration-700" />
                        <span>Commit {currency === "EUR" ? "€" : "$"}{total.toFixed(2)}</span>
                      </div>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5 py-12 lg:pl-12 bg-white/[0.02] border-t lg:border-t-0 border-white/5 relative">
            <div className="lg:sticky lg:top-24 space-y-10">
              <h2 className="text-sm font-black uppercase tracking-[0.3em] text-muted-foreground/30 italic">Package Specification</h2>

              <div className="space-y-8">
                {(isCartCheckout ? cartItems : [listing]).map((item: any) => (
                  <div key={item.id} className="flex gap-6 group">
                    <div className="relative shrink-0 h-24 w-16 rounded-xl overflow-hidden border border-white/10 bg-black/40 shadow-xl group-hover:scale-105 transition-transform duration-500">
                      <img
                        src={(isCartCheckout ? item.image : item.card_image_url) || "/placeholder.svg"}
                        alt={isCartCheckout ? item.name : item.card_name}
                        className="h-full w-full object-cover opacity-80"
                      />
                      <div className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-lg bg-primary text-primary-foreground text-[10px] font-black flex items-center justify-center ring-2 ring-background">
                        {isCartCheckout ? item.quantity : 1}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-sm font-black uppercase tracking-tight italic truncate leading-tight">{isCartCheckout ? item.name : item.card_name}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {isCartCheckout ? (
                          <>
                            <Badge className="bg-white/5 text-muted-foreground/60 border-white/5 text-[7px] font-black uppercase">
                              {item.type}
                            </Badge>
                            {item.options?.premiumRubber && (
                              <Badge className="bg-primary/10 text-primary border-primary/20 text-[7px] font-black uppercase tracking-widest italic">Forge-Pro</Badge>
                            )}
                          </>
                        ) : (
                          <Badge className="bg-white/5 text-muted-foreground/60 border-white/5 text-[7px] font-black uppercase">
                            {CONDITION_LABELS[item.condition] || item.condition}
                          </Badge>
                        )}
                      </div>
                      <p className="text-lg font-black tracking-tighter italic scale-y-95 pt-2">{currency === "EUR" ? "€" : "$"}{((isCartCheckout ? item.price : item.price) * (currency === "EUR" ? 0.92 : 1)).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 space-y-6 bg-white/5 p-8 rounded-[2rem] border border-white/10">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">
                    <span>Transmission Cost</span>
                    <span className="text-foreground italic">{currency === "EUR" ? "€" : "$"}{(subtotal * (currency === "EUR" ? 0.92 : 1)).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">
                    <span className="flex items-center gap-2 italic">
                      <Truck className="h-3 w-3" />
                      Logistics Protocol
                    </span>
                    <span className="text-foreground italic">{currency === "EUR" ? "€" : "$"}{(shippingCost * (currency === "EUR" ? 0.92 : 1)).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">
                    <span className="flex items-center gap-2">
                      Quantum VAT ({subtotal > 0 ? ((tax / subtotal) * 100).toFixed(2) : "0.00"}%)
                      {tax > 0 && (
                        <Badge className="h-3 px-1 text-[6px] bg-primary/20 text-primary border-primary/20 animate-pulse">Surcharge Active</Badge>
                      )}
                    </span>
                    <span className="text-foreground italic">{currency === "EUR" ? "€" : "$"}{(tax * (currency === "EUR" ? 0.92 : 1)).toFixed(2)}</span>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="flex items-end justify-between">
                  <span className="text-xs font-black uppercase tracking-[0.2em] italic text-primary">Manifest Total</span>
                  <div className="text-right">
                    <div className="flex gap-2 mb-2 justify-end">
                      {["USD", "EUR"].map((curr) => (
                        <button
                          key={curr}
                          onClick={() => setCurrency(curr as any)}
                          className={cn(
                            "text-[8px] font-black px-2 py-0.5 rounded border transition-all",
                            currency === curr ? "bg-primary border-primary text-white" : "border-white/10 text-muted-foreground hover:border-white/20"
                          )}
                        >
                          {curr}
                        </button>
                      ))}
                    </div>
                    <p className="text-4xl font-black tracking-tighter italic scale-y-95 leading-none">{currency === "EUR" ? "€" : "$"}{total.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {id && listing?.shops && (
                <div className="mt-6 p-4 rounded-2xl border border-white/10 bg-black/20 flex gap-4 items-center">
                  <Package className="h-5 w-5 text-primary opacity-50" />
                  <div>
                    <p className="text-[8px] text-muted-foreground uppercase tracking-widest font-black mb-0.5 opacity-40 italic">Merchant of Record</p>
                    <p className="text-[10px] font-black uppercase italic">{listing.shops.name}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
