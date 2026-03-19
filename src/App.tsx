import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { GameProvider } from "@/hooks/useGameContext";
import AppLayout from "@/components/AppLayout";
import Index from "@/pages/Index";
import Features from "@/pages/Features";
import About from "@/pages/About";
import Blog from "@/pages/Blog";
import FAQ from "@/pages/FAQ";
import Contact from "@/pages/Contact";
import Auth from "@/pages/Auth";
import Collection from "@/pages/Collection";
import Scanner from "@/pages/Scanner";
import ManualIdentify from "@/pages/ManualIdentify";
import CatalogDetail from "@/pages/CatalogDetail";
import FeatureHub from "@/pages/FeatureHub";
import DashboardMarketplace from "@/pages/DashboardMarketplace";
import DeckBuilder from "@/pages/DeckBuilder";
import ManualDeckBuilder from "@/pages/ManualDeckBuilder";
import SavedDecks from "@/pages/SavedDecks";
import DeckCompare from "@/pages/DeckCompare";
import CommunityDecks from "@/pages/CommunityDecks";
import Judge from "@/pages/Judge";
import MyShop from "@/pages/MyShop";
import Marketplace from "@/pages/Marketplace";
import PublicShop from "@/pages/PublicShop";
import ListingDetail from "@/pages/ListingDetail";
import Inquiry from "@/pages/Inquiry";
import Messages from "@/pages/Messages";
import Privacy from "@/pages/Privacy";
import Safety from "@/pages/Safety";
import CustomPlaymat from "@/pages/CustomPlaymat";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import AdminDashboard from "@/pages/AdminDashboard";
import Order from "@/pages/Order";
import PrimalFormat from "@/pages/PrimalFormat";
import GradingScanner from "@/pages/GradingScanner";
import NotFound from "@/pages/NotFound";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!session) return <Navigate to="/auth" replace />;
  return children;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <GameProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public marketing pages */}
              {/* Public marketing pages (Unified Home) */}
              <Route path="/" element={<Marketplace />} />
              <Route path="/landing" element={<Navigate to="/" replace />} />
              <Route path="/features" element={<Features />} />
              <Route path="/about" element={<About />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/safety-standards" element={<Safety />} />
              <Route path="/custom-playmat" element={<CustomPlaymat />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/checkout/:id" element={<Checkout />} />
              <Route path="/order/:id" element={<Order />} />
              <Route path="/primal" element={<PrimalFormat />} />

              {/* Public marketplace */}
              <Route path="/marketplace" element={<Navigate to="/" replace />} />
              <Route path="/marketplace/:game" element={<Marketplace />} />
              <Route path="/marketplace/card/:id" element={<ListingDetail />} />
              <Route path="/inquiry/:id" element={<Inquiry />} />

              {/* Public shop pages */}
              <Route path="/shop/:slug" element={<PublicShop />} />
              <Route path="/shop/:slug/card/:id" element={<ListingDetail />} />

              {/* Protected dashboard */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<Collection />} />
                <Route path="/dashboard/scanner" element={<Scanner />} />
                <Route path="/manual-identify/:id" element={<ManualIdentify />} />
                <Route path="/catalog/:id" element={<CatalogDetail />} />
                <Route path="/dashboard/grading" element={<GradingScanner />} />
                <Route path="/dashboard/hub" element={<FeatureHub />} />
                <Route path="/dashboard/marketplace" element={<DashboardMarketplace />} />
                <Route path="/dashboard/decks/auto-builder" element={<DeckBuilder />} />
                <Route path="/dashboard/decks/manual-builder" element={<ManualDeckBuilder />} />
                <Route path="/dashboard/decks" element={<SavedDecks />} />
                <Route path="/dashboard/decks/compare" element={<DeckCompare />} />
                <Route path="/dashboard/decks/community" element={<CommunityDecks />} />
                {/* Legacy redirects */}
                <Route path="/dashboard/deck-builder" element={<Navigate to="/dashboard/decks/auto-builder" replace />} />
                <Route path="/dashboard/manual-builder" element={<Navigate to="/dashboard/decks/manual-builder" replace />} />
                <Route path="/dashboard/compare" element={<Navigate to="/dashboard/decks/compare" replace />} />
                <Route path="/dashboard/community" element={<Navigate to="/dashboard/decks/community" replace />} />
                <Route path="/dashboard/judge" element={<Judge />} />
                <Route path="/dashboard/shop" element={<MyShop />} />
                <Route path="/dashboard/messages" element={<Messages />} />
                <Route path="/dashboard/messages/:conversationId" element={<Messages />} />
              </Route>

              {/* Admin */}
              <Route path="/admin" element={<AdminDashboard />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </GameProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
