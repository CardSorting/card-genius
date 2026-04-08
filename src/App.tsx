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
              {/* Core Application Entry */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/" element={<FeatureHub />} />
                <Route path="/vault" element={<Collection />} />
                <Route path="/scanner" element={<Scanner />} />
                <Route path="/judge" element={<Judge />} />
                <Route path="/grading" element={<GradingScanner />} />
                <Route path="/marketplace" element={<DashboardMarketplace />} />
                <Route path="/decks/auto-builder" element={<DeckBuilder />} />
                <Route path="/decks/manual-builder" element={<ManualDeckBuilder />} />
                <Route path="/decks" element={<SavedDecks />} />
                <Route path="/decks/compare" element={<DeckCompare />} />
                <Route path="/decks/community" element={<CommunityDecks />} />
                
                {/* Additional Tools */}
                <Route path="/manual-identify/:id" element={<ManualIdentify />} />
                <Route path="/catalog/:id" element={<CatalogDetail />} />
                <Route path="/shop" element={<MyShop />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/messages/:conversationId" element={<Messages />} />
                
                {/* Legacy redirects & Helper support */}
                <Route path="/hub" element={<Navigate to="/" replace />} />
                <Route path="/dashboard" element={<Navigate to="/vault" replace />} />
                <Route path="/dashboard/*" element={<Navigate to="/" replace />} />
                <Route path="/deck-builder" element={<Navigate to="/decks/auto-builder" replace />} />
                <Route path="/manual-builder" element={<Navigate to="/decks/manual-builder" replace />} />
              </Route>

              {/* Public Auth & System */}
              <Route path="/auth" element={<Auth />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/safety-standards" element={<Safety />} />
              
              {/* External Shop Access (Kept for external links) */}
              <Route path="/s/:slug" element={<PublicShop />} />
              <Route path="/s/:slug/card/:id" element={<ListingDetail />} />
              <Route path="/card/:id" element={<ListingDetail />} />

              {/* Administrative */}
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
