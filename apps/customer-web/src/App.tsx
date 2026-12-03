import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Addon,
  CATEGORIES,
  CartItem,
  INITIAL_DELIVERY_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RESTAURANT_SETTINGS,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductVariant,
} from '@hc/shared-types';
import { ShoppingBag, Smartphone, Sparkles, AlertTriangle, MapPinOff } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { DishCard } from './components/DishCard';
import { DishModal } from './components/DishModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderTracking } from './components/OrderTracking';
import { InvoiceModal } from './components/InvoiceModal';
import { LocationModal } from './components/LocationModal';
import {
  RESTAURANT_COORDS,
  UserLocation,
  calculateEstimatedRoadKm,
  reverseGeocodePlace,
} from './utils/location';

const NEXT_STATUS_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'OUT_FOR_DELIVERY',
  READY_FOR_PICKUP: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

export default function App() {
  const [settings] = useState(INITIAL_RESTAURANT_SETTINGS);
  const [deliverySettings] = useState(INITIAL_DELIVERY_SETTINGS);
  const [products] = useState(INITIAL_PRODUCTS);

  const [activeView, setActiveView] = useState<'menu' | 'track'>('menu');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<'ALL' | 'BESTSELLER' | 'NON_VEG' | 'VEG'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [userLocation, setUserLocation] = useState<UserLocation>({
    label: 'Detecting location...',
    lat: RESTAURANT_COORDS.lat,
    lng: RESTAURANT_COORDS.lng,
    distanceKm: 1.5,
    isServiceable: true,
    source: 'DEFAULT',
  });
  const [isLocationOpen, setIsLocationOpen] = useState(false);

  // Automatically ask user for GPS location permission on first load
  useEffect(() => {
    if (!navigator.geolocation) {
      setUserLocation((prev) => ({ ...prev, label: 'Jewar, Uttar Pradesh' }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const distanceKm = calculateEstimatedRoadKm(
          RESTAURANT_COORDS.lat,
          RESTAURANT_COORDS.lng,
          latitude,
          longitude
        );
        const label = await reverseGeocodePlace(latitude, longitude);
        setUserLocation({
          label,
          lat: latitude,
          lng: longitude,
          distanceKm,
          isServiceable: distanceKm <= deliverySettings.maxDeliveryRadiusKm,
          source: 'GPS',
        });
      },
      () => {
        // Permission denied or dismissed: fallback to default and let user pick manually
        setUserLocation((prev) => ({
          ...prev,
          label: 'Jewar, Uttar Pradesh',
        }));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [deliverySettings.maxDeliveryRadiusKm]);

  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [activeOrderId, setActiveOrderId] = useState<string>(INITIAL_ORDERS[0].id);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  const popularDishes = useMemo(
    () => activeProducts.filter((p) => p.isBestseller).slice(0, 3),
    [activeProducts]
  );

  const filteredProducts = useMemo(() => {
    return activeProducts.filter((p) => {
      if (selectedCategory !== 'ALL' && p.categoryId !== selectedCategory) return false;
      if (filterType === 'BESTSELLER' && !p.isBestseller) return false;
      if (filterType === 'NON_VEG' && p.isVeg) return false;
      if (filterType === 'VEG' && !p.isVeg) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeProducts, selectedCategory, filterType, searchQuery]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => {
    const addons = item.selectedAddons.reduce((s, a) => s + a.price, 0);
    return sum + (item.variant.price + addons) * item.quantity;
  }, 0);

  const getProductCartQty = (productId: string) =>
    cart
      .filter((c) => c.product.id === productId)
      .reduce((sum, c) => sum + c.quantity, 0);

  const handleAddToCart = (
    product: Product,
    variant: ProductVariant,
    selectedAddons: Addon[],
    quantity: number,
    notes: string
  ) => {
    const addonKey = selectedAddons
      .map((a) => a.id)
      .sort()
      .join(',');
    const cartItemId = `${product.id}__${variant.id}__${addonKey}__${notes.trim()}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.cartItemId === cartItemId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { cartItemId, product, variant, selectedAddons, quantity, notes }];
    });
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handlePlaceOrder = (payload: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    distanceKm: number;
    paymentMethod: PaymentMethod;
    subtotal: number;
    deliveryFee: number;
    grandTotal: number;
  }) => {
    const num = 1044 + orders.length;
    const newId = `HC-${num}`;
    const newOrder: Order = {
      id: newId,
      invoiceNo: `INV-${num}`,
      createdAt: new Date().toISOString(),
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      deliveryAddress: payload.deliveryAddress,
      distanceKm: payload.distanceKm,
      items: cart.map((c, idx) => {
        const unitPrice =
          c.variant.price + c.selectedAddons.reduce((s, a) => s + a.price, 0);
        return {
          id: `oi-new-${idx}`,
          productName: c.product.name,
          variantName: c.variant.name,
          addonNames: c.selectedAddons.map((a) => a.name),
          unitPrice,
          quantity: c.quantity,
          lineTotal: unitPrice * c.quantity,
        };
      }),
      subtotal: payload.subtotal,
      deliveryFee: payload.deliveryFee,
      discount: 0,
      grandTotal: payload.grandTotal,
      status: 'PENDING',
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentMethod === 'RAZORPAY' ? 'PAID' : 'PENDING',
      statusHistory: [
        {
          status: 'PENDING',
          timestamp: new Date().toISOString(),
          note: 'Order placed via customer web',
        },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newId);
    setCart([]);
    setIsCartOpen(false);
    setActiveView('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSimulateNextStep = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextStatus = NEXT_STATUS_MAP[o.status];
        if (!nextStatus) return o;
        return {
          ...o,
          status: nextStatus,
          paymentStatus:
            nextStatus === 'DELIVERED' && o.paymentMethod === 'COD'
              ? 'PAID'
              : o.paymentStatus,
          statusHistory: [
            ...o.statusHistory,
            { status: nextStatus, timestamp: new Date().toISOString() },
          ],
        };
      })
    );
  };

  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9EB]">
      <Navbar
        settings={settings}
        userLocation={userLocation}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenLocation={() => setIsLocationOpen(true)}
        activeView={activeView}
        onNavigate={setActiveView}
      />

      {!userLocation.isServiceable && (
        <div className="bg-[#E53935] text-white text-xs sm:text-sm py-3 px-4 flex flex-wrap items-center justify-center gap-2 font-medium shadow">
          <MapPinOff className="w-4 h-4 shrink-0" />
          <span>
            <strong>Service not available in {userLocation.label}</strong> (~{userLocation.distanceKm} km away). Delivery is currently available only in <strong>Jewar, UP</strong> (within {deliverySettings.maxDeliveryRadiusKm} km).
          </span>
          <button
            onClick={() => setIsLocationOpen(true)}
            className="underline font-bold ml-1 cursor-pointer"
          >
            Change Location
          </button>
        </div>
      )}

      {!settings.acceptOnlineOrders && (
        <div className="bg-[#E53935] text-white text-xs sm:text-sm py-2.5 px-4 text-center font-medium flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Online ordering is currently paused. You can browse the menu, and ordering will resume shortly.
          </span>
        </div>
      )}

      {activeView === 'track' ? (
        <main className="flex-1">
          <OrderTracking
            order={activeOrder}
            onSimulateNextStep={handleSimulateNextStep}
            onOpenReceipt={() => setIsInvoiceOpen(true)}
            onBackToMenu={() => setActiveView('menu')}
          />
        </main>
      ) : (
        <main className="flex-1 pb-20">
          <Hero
            deliverySettings={deliverySettings}
            onOrderNow={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })}
          />

          {/* Popular Dishes */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
            <div className="flex items-end justify-between mb-5">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight">
                  Popular Dishes
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Most ordered in Jewar right now
                </p>
              </div>
              <button
                onClick={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="text-xs sm:text-sm font-bold underline text-[#111111] cursor-pointer"
              >
                See full menu
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {popularDishes.map((product) => (
                <DishCard
                  key={product.id}
                  product={product}
                  cartQuantity={getProductCartQty(product.id)}
                  onlineOrderingEnabled={settings.acceptOnlineOrders}
                  onSelect={setActiveProduct}
                />
              ))}
            </div>
          </section>

          {/* Zomato-Style Sticky Category & Filter Bar + Full Menu */}
          <section ref={menuRef} className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
            <div className="sticky top-16 z-30 bg-[#FFF9EB]/95 backdrop-blur-sm py-3 border-b border-amber-200/70 space-y-3">
              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === 'ALL'
                      ? 'bg-[#111111] text-[#FFC107] shadow-sm'
                      : 'bg-white text-[#111111] border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  All Dishes
                </button>
                {CATEGORIES.filter((c) => c.isActive).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#111111] text-[#FFC107] shadow-sm'
                        : 'bg-white text-[#111111] border border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Filter Chips */}
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'BESTSELLER', label: '★ Bestsellers' },
                  { id: 'NON_VEG', label: 'Non-Veg' },
                  { id: 'VEG', label: 'Veg / Sides' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    onClick={() => setFilterType(chip.id as typeof filterType)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      filterType === chip.id
                        ? 'bg-[#FFC107] border-[#111111] text-[#111111] font-bold'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Grid */}
            <div className="pt-6">
              <h2 className="font-display font-bold text-2xl uppercase tracking-tight mb-4">
                {selectedCategory === 'ALL'
                  ? 'Full Menu'
                  : CATEGORIES.find((c) => c.id === selectedCategory)?.name}
                <span className="text-sm font-sans font-normal text-gray-500 ml-2">
                  ({filteredProducts.length} items)
                </span>
              </h2>

              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
                  <p className="font-display font-bold text-lg uppercase">No dishes found</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Try clearing your search or switching filters.
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredProducts.map((product) => (
                    <DishCard
                      key={product.id}
                      product={product}
                      cartQuantity={getProductCartQty(product.id)}
                      onlineOrderingEnabled={settings.acceptOnlineOrders}
                      onSelect={setActiveProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* How Ordering Works (PDF Page 1) */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
            <h2 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight mb-6">
              How Ordering Works
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  num: '01',
                  title: 'Pick your dishes',
                  desc: 'Browse the menu and choose Half/Full portions & add-ons.',
                },
                {
                  num: '02',
                  title: 'Enter your details',
                  desc: 'Name, phone and delivery address in Jewar.',
                },
                {
                  num: '03',
                  title: 'Restaurant confirms',
                  desc: 'We accept your order and confirm the final bill.',
                },
                {
                  num: '04',
                  title: 'Track and pay',
                  desc: 'Follow your order live. Pay via Razorpay or Cash on Delivery.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="bg-white rounded-2xl border border-[#111111]/10 p-5 shadow-xs"
                >
                  <div className="font-display font-bold text-4xl text-[#E53935] leading-none mb-3">
                    {step.num}
                  </div>
                  <h3 className="font-bold text-base text-[#111111]">{step.title}</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Mobile App Promo Banner (Section 2 of Brief) */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
            <div className="bg-[#111111] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-[#FFC107] text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Coming Soon on Android &amp; iOS
                </div>
                <h3 className="font-display font-bold text-2xl sm:text-3xl uppercase">
                  Get Faster Reorders With The Hindustan Chicken App
                </h3>
                <p className="text-sm text-white/70 max-w-xl">
                  Save addresses, get instant push notifications when your biryani leaves the tandoor, and reorder in one tap.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="inline-flex items-center gap-2 bg-[#FFC107] text-[#111111] font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm">
                  <Smartphone className="w-4 h-4" />
                  Mobile App Launching Soon
                </span>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Floating Zomato-style Bottom Cart Bar */}
      {activeView === 'menu' && cartCount > 0 && (
        <div className="fixed bottom-4 inset-x-4 z-40 max-w-xl mx-auto">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-[#111111] hover:bg-black text-white rounded-2xl px-5 py-3.5 shadow-2xl border border-[#FFC107]/40 flex items-center justify-between cursor-pointer"
          >
            <div className="text-left">
              <div className="text-xs text-[#FFC107] font-bold uppercase tracking-wider">
                {cartCount} {cartCount === 1 ? 'Item' : 'Items'} Added
              </div>
              <div className="text-base font-bold">₹{cartSubtotal} plus delivery</div>
            </div>
            <div className="flex items-center gap-2 bg-[#FFC107] text-[#111111] font-bold px-4 py-2 rounded-xl text-sm">
              <span>View Cart</span>
              <ShoppingBag className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#111111] text-white py-8 px-4 sm:px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-display font-bold text-lg text-[#FFC107] uppercase">
              {settings.name}
            </div>
            <p className="text-xs text-white/65 mt-1">{settings.address}</p>
            <p className="text-xs text-white/65 mt-0.5">
              {settings.phone} • {settings.openingHours}
            </p>
          </div>
          <div className="text-xs text-white/50">
            © {new Date().getFullYear()} Hindustan Chicken. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Modals / Drawers */}
      {activeProduct && (
        <DishModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        userLocation={userLocation}
        restaurantSettings={settings}
        deliverySettings={deliverySettings}
        onClose={() => setIsCartOpen(false)}
        onOpenLocation={() => setIsLocationOpen(true)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {isLocationOpen && (
        <LocationModal
          currentLocation={userLocation}
          maxRadiusKm={deliverySettings.maxDeliveryRadiusKm}
          onSelectLocation={setUserLocation}
          onClose={() => setIsLocationOpen(false)}
        />
      )}

      {isInvoiceOpen && activeOrder && (
        <InvoiceModal
          order={activeOrder}
          settings={settings}
          onClose={() => setIsInvoiceOpen(false)}
        />
      )}
    </div>
  );
}
