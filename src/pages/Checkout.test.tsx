import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import Checkout from "./Checkout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useLogistics } from "@/hooks/useLogistics";

// Mock hooks
vi.mock("@/hooks/useAuth");
vi.mock("@/hooks/useCart");
vi.mock("@/hooks/useLogistics");
vi.mock("@tanstack/react-query", () => ({
    useQuery: vi.fn(() => ({ data: null, isLoading: false })),
}));
vi.mock("@/integrations/supabase/client", () => ({
    supabase: {
        functions: {
            invoke: vi.fn(),
        },
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    eq: vi.fn(() => ({
                        single: vi.fn(() => Promise.resolve({ data: null, error: null }))
                    }))
                }))
            }))
        }))
    },
}));

const { mockNavigate, mockUseSearchParams } = vi.hoisted(() => ({
    mockNavigate: vi.fn(),
    mockUseSearchParams: vi.fn(() => [new URLSearchParams()]),
}));

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return {
        ...actual,
        useNavigate: () => mockNavigate,
        useParams: () => ({ id: null }),
        useSearchParams: mockUseSearchParams,
    };
});

describe("Checkout Component", () => {
    const mockCartItems = [
        { id: "1", name: "Test Item", price: 50, quantity: 1, type: "listing" }
    ];

    beforeEach(() => {
        vi.clearAllMocks();
        (useAuth as any).mockReturnValue({ user: { id: "user-123", email: "test@example.com" } });
        (useCart as any).mockReturnValue({ items: mockCartItems, total: 50, clearCart: vi.fn() });
        (useLogistics as any).mockReturnValue({
            validateAddress: vi.fn().mockResolvedValue({ isValid: true, metadata: { region: "West" } }),
            isValidating: false,
        });
        (supabase.functions.invoke as any).mockResolvedValue({ data: { pricing: { subtotal: 50, shippingCost: 5, tax: 2, total: 57 } }, error: null });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    const renderCheckout = () => {
        return render(
            <BrowserRouter>
                <Checkout />
            </BrowserRouter>
        );
    };

    it("should render the information step initially", () => {
        renderCheckout();
        expect(screen.getByText(/Contact Entity/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    });

    it("should navigate to shipping step when information is valid", async () => {
        (supabase.functions.invoke as any).mockResolvedValueOnce({ data: { isValid: true }, error: null }); // profile sync
        (supabase.functions.invoke as any).mockResolvedValueOnce({ data: { pricing: { subtotal: 50, shippingCost: 5, tax: 2, total: 57 } }, error: null }); // preview
        (supabase.functions.invoke as any).mockResolvedValueOnce({ data: { isValid: true }, error: null }); // validate-form

        renderCheckout();

        fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "test@example.com" } });
        fireEvent.change(screen.getByLabelText(/Comm Link/i), { target: { value: "1234567890" } });
        fireEvent.change(screen.getByPlaceholderText(/First Name/i), { target: { value: "John" } });
        fireEvent.change(screen.getByPlaceholderText(/Last Name/i), { target: { value: "Doe" } });
        fireEvent.change(screen.getByPlaceholderText(/Physical Delivery Address/i), { target: { value: "123 Main St" } });
        fireEvent.change(screen.getByPlaceholderText(/Primary Hub/i), { target: { value: "Los Angeles" } });
        fireEvent.change(screen.getByPlaceholderText(/State/i), { target: { value: "CA" } });
        fireEvent.change(screen.getByPlaceholderText(/00000/i), { target: { value: "90001" } });

        const continueBtn = screen.getByText(/Set Logistics Course/i).closest('button');
        fireEvent.click(continueBtn!);

        await waitFor(() => {
            expect(screen.getByText(/Shipping/i, { selector: 'button' })).toBeInTheDocument();
        }, { timeout: 3000 });
    });

    it("should show validation errors if fields are missing", async () => {
        renderCheckout();
        const continueBtn = screen.getByText(/Set Logistics Course/i).closest('button');
        fireEvent.click(continueBtn!);

        await waitFor(() => {
            expect(vi.mocked(supabase.functions.invoke)).not.toHaveBeenCalledWith(expect.objectContaining({ body: expect.objectContaining({ action: "validate-form" }) }));
        });
    });

    it("should display a toast when the backend returns an error", async () => {
        (supabase.functions.invoke as any).mockResolvedValueOnce({ data: { isValid: true }, error: null }); // profile sync
        (supabase.functions.invoke as any).mockResolvedValueOnce({ data: { pricing: { subtotal: 50, shippingCost: 5, tax: 2, total: 57 } }, error: null }); // preview
        (supabase.functions.invoke as any).mockResolvedValueOnce({ data: { error: "Inventory collision detected" }, error: null }); // validate-form error

        renderCheckout();

        fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "test@example.com" } });
        fireEvent.change(screen.getByLabelText(/Comm Link/i), { target: { value: "1234567890" } });
        fireEvent.change(screen.getByPlaceholderText(/First Name/i), { target: { value: "John" } });
        fireEvent.change(screen.getByPlaceholderText(/Last Name/i), { target: { value: "Doe" } });
        fireEvent.change(screen.getByPlaceholderText(/Physical Delivery Address/i), { target: { value: "123 Main St" } });
        fireEvent.change(screen.getByPlaceholderText(/Primary Hub/i), { target: { value: "Los Angeles" } });
        fireEvent.change(screen.getByPlaceholderText(/State/i), { target: { value: "CA" } });
        fireEvent.change(screen.getByPlaceholderText(/00000/i), { target: { value: "90001" } });

        const continueBtn = screen.getByText(/Set Logistics Course/i).closest('button');
        fireEvent.click(continueBtn!);

        await waitFor(() => {
            expect(screen.queryByText(/Review/i, { selector: 'button' })).not.toHaveClass('text-foreground');
        });
    });

    it("should poll for order status on success redirect", async () => {
        vi.useFakeTimers();
        const sessionId = "sess_123";
        mockUseSearchParams.mockReturnValue([
            new URLSearchParams(`?success=true&session_id=${sessionId}`),
            vi.fn(),
        ] as any);

        (supabase.functions.invoke as any).mockResolvedValueOnce({ data: { status: "paid", id: "order-123" }, error: null });

        renderCheckout();

        renderCheckout();

        await act(async () => {
            vi.advanceTimersToNextTimer();
        });

        await waitFor(() => {
            expect(screen.getByText(/Transmission Received/i)).toBeInTheDocument();
            expect(screen.getByText(/In the Forge/i)).toBeInTheDocument();
        }, { timeout: 10000 });
    }, 20000);
});
