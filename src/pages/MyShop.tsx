import { useState } from "react";
import { useShop, ShopListing } from "@/hooks/useShop";
import { useCollection, CollectionCard } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Store, Plus, Trash2, ExternalLink, Package, DollarSign, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const CONDITIONS = [
  { value: "mint", label: "Mint" },
  { value: "near_mint", label: "Near Mint" },
  { value: "lightly_played", label: "Lightly Played" },
  { value: "moderately_played", label: "Moderately Played" },
  { value: "heavily_played", label: "Heavily Played" },
  { value: "damaged", label: "Damaged" },
];

const ShopSetup = ({ onCreated }: { onCreated: () => void }) => {
  const { createShop } = useShop();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  const handleSlugify = (val: string) => {
    setSlug(val.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 30));
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-6 rounded-3xl bg-muted/30 p-8 ring-1 ring-border shadow-inner">
        <Store className="h-10 w-10 text-muted-foreground/40" />
      </div>
      <h2 className="text-2xl font-black tracking-tight mb-2">Create Your Shop</h2>
      <p className="text-sm text-muted-foreground mb-8 max-w-sm">
        Set up a storefront to sell cards from your collection. Get a unique URL to share with buyers.
      </p>
      <div className="w-full max-w-sm space-y-4">
        <Input
          placeholder="Shop Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            handleSlugify(e.target.value);
          }}
        />
        <div>
          <div className="flex items-center gap-1 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">URL</span>
          </div>
          <div className="flex items-center gap-0 rounded-md border bg-muted/30">
            <span className="pl-3 text-xs text-muted-foreground whitespace-nowrap">/shop/</span>
            <Input
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              value={slug}
              onChange={(e) => handleSlugify(e.target.value)}
              placeholder="my-shop"
            />
          </div>
        </div>
        <Textarea
          placeholder="Tell buyers about your shop (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
        <Button
          className="w-full font-bold"
          disabled={!name.trim() || slug.length < 3 || createShop.isPending}
          onClick={() =>
            createShop.mutate(
              { name: name.trim(), slug, description: description.trim() || undefined },
              { onSuccess: onCreated }
            )
          }
        >
          {createShop.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Store className="mr-2 h-4 w-4" />}
          Open Shop
        </Button>
      </div>
    </div>
  );
};

const ListCardDialog = ({ children }: { children: React.ReactNode }) => {
  const { data: cards } = useCollection();
  const { game } = useGameContext();
  const { createListing } = useShop();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<CollectionCard | null>(null);
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("near_mint");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");

  const filteredCards = (cards ?? []).filter((c) =>
    c.card_name.toLowerCase().includes(search.toLowerCase())
  );

  const handleList = () => {
    if (!selected || !price) return;
    createListing.mutate(
      {
        collection_id: selected.id,
        price: parseFloat(price),
        condition,
        notes: notes.trim() || undefined,
        game,
        card_name: selected.card_name,
        card_image_url: selected.card_image_url,
        card_set: selected.card_set,
        card_number: selected.card_number,
        rarity: selected.rarity,
      },
      {
        onSuccess: () => {
          setOpen(false);
          setSelected(null);
          setPrice("");
          setNotes("");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-black">List a Card for Sale</DialogTitle>
        </DialogHeader>

        {!selected ? (
          <div className="space-y-3">
            <Input placeholder="Search your collection…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto">
              {filteredCards.slice(0, 30).map((card) => (
                <button
                  key={card.id}
                  onClick={() => {
                    setSelected(card);
                    if (card.user_price) setPrice(card.user_price.toString());
                  }}
                  className="group relative rounded-lg overflow-hidden ring-1 ring-border hover:ring-primary transition-all"
                >
                  <img
                    src={card.card_image_url || "/placeholder.svg"}
                    alt={card.card_name}
                    className="w-full aspect-[2.5/3.5] object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5">
                    <p className="text-[9px] font-bold text-white truncate">{card.card_name}</p>
                  </div>
                </button>
              ))}
            </div>
            {filteredCards.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-4">No cards found in your collection.</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-3">
              <img
                src={selected.card_image_url || "/placeholder.svg"}
                alt={selected.card_name}
                className="w-20 rounded-lg ring-1 ring-border"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm truncate">{selected.card_name}</h3>
                <p className="text-xs text-muted-foreground">{selected.card_set} · {selected.rarity}</p>
                <Button variant="ghost" size="sm" className="mt-1 h-6 px-2 text-[10px]" onClick={() => setSelected(null)}>
                  Change card
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Price (USD)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="pl-9"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Condition</label>
              <Select value={condition} onValueChange={setCondition}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Notes (optional)</label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Edition, language, etc." rows={2} />
            </div>

            <Button className="w-full font-bold" disabled={!price || parseFloat(price) <= 0 || createListing.isPending} onClick={handleList}>
              {createListing.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              List for ${price || "0.00"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

const MyShop = () => {
  const { shop, shopLoading, listings, listingsLoading, deleteListing, updateListing, orders } = useShop();
  const { user } = useAuth();

  if (shopLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!shop) {
    return <ShopSetup onCreated={() => {}} />;
  }

  const activeListings = listings.filter((l) => l.status === "active");
  const soldListings = listings.filter((l) => l.status === "sold");
  const totalRevenue = orders
    .filter((o) => o.seller_id === user?.id && (o.status === "paid" || o.status === "completed"))
    .reduce((sum, o) => sum + o.amount, 0);

  return (
    <div className="space-y-6 pb-20 sm:pb-8">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{shop.name}</h1>
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">
            /shop/{shop.slug} · {activeListings.length} active listings
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-9 text-[12px] font-bold" asChild>
            <a href={`/shop/${shop.slug}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-3.5 w-3.5" /> View Shop
            </a>
          </Button>
          <ListCardDialog>
            <Button size="sm" className="h-9 text-[12px] font-bold">
              <Plus className="mr-2 h-3.5 w-3.5" /> List Card
            </Button>
          </ListCardDialog>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Active</p>
            <p className="text-2xl font-black">{activeListings.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Sold</p>
            <p className="text-2xl font-black">{soldListings.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Revenue</p>
            <p className="text-2xl font-black">${totalRevenue.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Listings */}
      <div>
        <h2 className="text-lg font-black tracking-tight mb-3">Your Listings</h2>
        {listingsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : listings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="h-10 w-10 text-muted-foreground/40 mb-4" />
              <h3 className="font-black text-lg mb-1">No listings yet</h3>
              <p className="text-sm text-muted-foreground mb-4">List cards from your collection to start selling.</p>
              <ListCardDialog>
                <Button className="font-bold">
                  <Plus className="mr-2 h-4 w-4" /> List Your First Card
                </Button>
              </ListCardDialog>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {listings.map((listing) => (
              <Card key={listing.id} className={cn(listing.status !== "active" && "opacity-60")}>
                <div className="relative">
                  <img
                    src={listing.card_image_url || "/placeholder.svg"}
                    alt={listing.card_name}
                    className="w-full aspect-[2.5/3.5] object-cover rounded-t-xl"
                    loading="lazy"
                  />
                  <Badge
                    className="absolute top-2 right-2 text-[9px] font-black uppercase"
                    variant={listing.status === "active" ? "default" : listing.status === "sold" ? "secondary" : "outline"}
                  >
                    {listing.status}
                  </Badge>
                </div>
                <CardContent className="p-3 space-y-1.5">
                  <h4 className="text-xs font-bold truncate">{listing.card_name}</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-primary">${listing.price.toFixed(2)}</span>
                    <span className="text-[9px] text-muted-foreground capitalize">{listing.condition.replace("_", " ")}</span>
                  </div>
                  <div className="flex gap-1">
                    {listing.status === "active" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 flex-1 text-[10px]"
                        onClick={() => updateListing.mutate({ id: listing.id, status: "unlisted" })}
                      >
                        Unlist
                      </Button>
                    )}
                    {listing.status === "unlisted" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 flex-1 text-[10px]"
                        onClick={() => updateListing.mutate({ id: listing.id, status: "active" })}
                      >
                        Relist
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => {
                        if (confirm("Remove this listing?")) deleteListing.mutate(listing.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Orders */}
      {orders.length > 0 && (
        <div>
          <h2 className="text-lg font-black tracking-tight mb-3">Recent Orders</h2>
          <div className="space-y-2">
            {orders.slice(0, 10).map((order) => (
              <Card key={order.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-sm font-bold">Order #{order.id.slice(0, 8)}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.seller_id === user?.id ? "Sale" : "Purchase"} · {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black">${order.amount.toFixed(2)}</p>
                    <Badge variant="outline" className="text-[9px] capitalize">{order.status}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyShop;
