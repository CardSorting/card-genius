import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const STATE_ZIP_REGISTRY: Record<string, { min: number; max: number; region: string; districtSurcharge?: Record<string, number> }> = {
    AL: { min: 35000, max: 36999, region: "South" },
    AK: { min: 99500, max: 99999, region: "North" },
    AZ: { min: 85000, max: 86999, region: "West" },
    AR: { min: 71600, max: 72999, region: "South" },
    CA: { min: 90000, max: 96199, region: "West", districtSurcharge: { "90210": 0.0125, "94105": 0.015 } },
    CO: { min: 80000, max: 81999, region: "West" },
    CT: { min: 6000, max: 6999, region: "Northeast" },
    DE: { min: 19700, max: 19999, region: "Northeast" },
    FL: { min: 32000, max: 34999, region: "South" },
    GA: { min: 30000, max: 31999, region: "South" },
    HI: { min: 96700, max: 96899, region: "Pacific" },
    ID: { min: 83200, max: 83999, region: "West" },
    IL: { min: 60000, max: 62999, region: "Midwest" },
    IN: { min: 46000, max: 47999, region: "Midwest" },
    IA: { min: 50000, max: 52999, region: "Midwest" },
    KS: { min: 66000, max: 67999, region: "Midwest" },
    KY: { min: 40000, max: 42999, region: "South" },
    LA: { min: 70000, max: 71599, region: "South" },
    ME: { min: 3900, max: 4999, region: "Northeast" },
    MD: { min: 20600, max: 21999, region: "Northeast" },
    MA: { min: 1000, max: 2799, region: "Northeast" },
    MI: { min: 48000, max: 49999, region: "Midwest" },
    MN: { min: 55000, max: 56999, region: "Midwest" },
    MS: { min: 38600, max: 39999, region: "South" },
    MO: { min: 63000, max: 65999, region: "Midwest" },
    MT: { min: 59000, max: 59999, region: "West" },
    NE: { min: 68000, max: 69999, region: "Midwest" },
    NV: { min: 88900, max: 89999, region: "West" },
    NH: { min: 3000, max: 3899, region: "Northeast" },
    NJ: { min: 7000, max: 8999, region: "Northeast" },
    NM: { min: 87000, max: 88499, region: "West" },
    NY: { min: 10000, max: 14999, region: "Northeast", districtSurcharge: { "10001": 0.04875 } },
    NC: { min: 27000, max: 28999, region: "South" },
    ND: { min: 58000, max: 58999, region: "Midwest" },
    OH: { min: 43000, max: 45999, region: "Midwest" },
    OK: { min: 73000, max: 74999, region: "South" },
    OR: { min: 97000, max: 97999, region: "West" },
    PA: { min: 15000, max: 19699, region: "Northeast" },
    RI: { min: 2800, max: 2999, region: "Northeast" },
    SC: { min: 29000, max: 29999, region: "South" },
    SD: { min: 57000, max: 57999, region: "Midwest" },
    TN: { min: 37000, max: 38599, region: "South" },
    TX: { min: 75000, max: 79999, region: "South", districtSurcharge: { "77001": 0.01 } },
    UT: { min: 84000, max: 84799, region: "West" },
    VT: { min: 5000, max: 5999, region: "Northeast" },
    VA: { min: 22000, max: 24699, region: "South" },
    WA: { min: 98000, max: 99499, region: "West" },
    WV: { min: 24700, max: 26999, region: "South" },
    WI: { min: 53000, max: 54999, region: "Midwest" },
    WY: { min: 82000, max: 83199, region: "West" },
};

const BASE_TAX_RATES: Record<string, number> = {
    CA: 0.0725, TX: 0.0625, NY: 0.04, FL: 0.06, WA: 0.065, IL: 0.0625,
    MA: 0.0625, PA: 0.06, OH: 0.0575, MI: 0.06, NJ: 0.06625, VA: 0.053,
    NC: 0.0475, GA: 0.04, TN: 0.07, IN: 0.07, MD: 0.06, WI: 0.05,
    CO: 0.029, MN: 0.06875, AZ: 0.056, NV: 0.0685
};

const SHIPPING_RATES: Record<string, { standard: number; express: number }> = {
    Northeast: { standard: 4.99, express: 12.99 },
    South: { standard: 3.99, express: 10.99 },
    Midwest: { standard: 4.49, express: 11.99 },
    West: { standard: 3.99, express: 9.99 },
    Pacific: { standard: 8.99, express: 19.99 },
    North: { standard: 14.99, express: 29.99 },
    International: { standard: 24.99, express: 49.99 }
};

serve(async (req: Request) => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const { action, payload } = await req.json();

        if (action === "validate-address") {
            const { state, zip } = payload;
            const stateEntry = STATE_ZIP_REGISTRY[state.toUpperCase()];
            const zipInt = parseInt(zip);

            if (!stateEntry) {
                return new Response(JSON.stringify({ isValid: false, error: "Sector (State) unrecognized by primary manifest." }), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                });
            }

            if (zipInt < stateEntry.min || zipInt > stateEntry.max) {
                return new Response(JSON.stringify({ isValid: false, error: `ZIP vector out of range for ${state}.` }), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                });
            }

            return new Response(JSON.stringify({
                isValid: true,
                metadata: {
                    region: stateEntry.region,
                    hops: 3 + Math.floor(Math.random() * 4),
                    jurisdiction: stateEntry.districtSurcharge?.[zip] ? "Metro Zone 1" : "Standard Zone"
                }
            }), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        if (action === "calculate-tax") {
            const { subtotal, state, zip } = payload;
            const stateKey = state.toUpperCase();
            const stateEntry = STATE_ZIP_REGISTRY[stateKey];
            const baseRate = BASE_TAX_RATES[stateKey] ?? 0.05;
            const surcharge = stateEntry?.districtSurcharge?.[zip] ?? 0;
            const finalRate = baseRate + surcharge;

            return new Response(JSON.stringify({
                rate: finalRate,
                amount: subtotal * finalRate,
                isDistrictActive: surcharge > 0
            }), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        if (action === "calculate-shipping") {
            const { state, method, country } = payload;
            const stateKey = state?.toUpperCase();
            const stateEntry = STATE_ZIP_REGISTRY[stateKey];
            const region = country !== "United States" ? "International" : (stateEntry?.region || "West");
            const rates = SHIPPING_RATES[region] || SHIPPING_RATES["West"];

            const cost = method === "express" ? rates.express : rates.standard;

            return new Response(JSON.stringify({
                cost,
                region,
                method,
                estimatedDays: method === "express" ? 2 : 5
            }), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        return new Response(JSON.stringify({ error: "Invalid action" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    } catch (err: any) {
        return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
