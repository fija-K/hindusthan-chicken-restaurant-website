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
  PaymentMethod,
  Product,
  ProductVariant,
} from '@hc/shared-types';
import { ShoppingBag, AlertTriangle, MapPinOff, CheckCircle2 } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { DishCard } from './components/DishCard';
import { DishModal } from './components/DishModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderTracking } from './components/OrderTracking';
import { InvoiceModal } from './components/InvoiceModal';
import { LocationModal } from './components/LocationModal';
import { SearchOverlay } from './components/SearchOverlay';
import { CustomerProfile, WelcomeLogin } from './components/WelcomeLogin';
import {
  RESTAURANT_COORDS,
  UserLocation,
  calculateEstimatedRoadKm,
  reverseGeocodePlace,
} from './utils/location';

const CATEGORY_THUMBS: Record<string, string> = {
  ALL: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80',
  'cat-biryani': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80',
  'cat-tandoori': 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=300&q=80',
  'cat-rolls': 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=300&q=80',
  'cat-curries': 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=300&q=80',
  'cat-breads': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80',
  'cat-drinks': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=300&q=80',
};

export default function App() {
  const [settings] = useState(INITIAL_RESTAURANT_SETTINGS);
  const [deliverySettings] = useState(INITIAL_DELIVERY_SETTINGS);
  const [products] = useState(INITIAL_PRODUCTS);

  const [customer, setCustomer] = useState<CustomerProfile | null>(() => {
    try {
      const saved = localStorage.getItem('hc_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      return !localStorage.getItem('hc_customer') && !sessionStorage.getItem('hc_guest');
    } catch {
      return true;
    }
  });

  const handleLogin = (profile: CustomerProfile) => {
    setCustomer(profile);
    localStorage.setItem('hc_customer', JSON.stringify(profile));
    setShowWelcome(false);
  };

  const handleSkipWelcome = () => {
    sessionStorage.setItem('hc_guest', '1');
    setShowWelcome(false);
  };

  const handleLogout = () => {
    setCustomer(null);
    localStorage.removeItem('hc_customer');
    sessionStorage.removeItem('hc_guest');
    setShowWelcome(true);
  };

  const [activeView, setActiveView] = useState<'menu' | 'track'>('menu');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<'ALL' | 'BESTSELLER' | 'NON_VEG' | 'VEG'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  const popularRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  const handleJumpToSection = (section: 'popular' | 'menu' | 'how') => {
    const target = section === 'popular' ? popularRef : menuRef;
    setTimeout(() => {
      target.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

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

    setToastMessage(`Added ${quantity}× ${product.name} to cart`);
    setTimeout(() => setToastMessage(null), 2400);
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

  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0];

  if (showWelcome) {
    return <WelcomeLogin onLogin={handleLogin} onSkip={handleSkipWelcome} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar
        settings={settings}
        customer={customer}
        userLocation={userLocation}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenLocation={() => setIsLocationOpen(true)}
        onOpenLogin={() => setShowWelcome(true)}
        onLogout={handleLogout}
        activeView={activeView}
        onNavigate={setActiveView}
        onJumpToSection={handleJumpToSection}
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
        <main className="flex-1 bg-white">
          <OrderTracking
            order={activeOrder}
            orders={orders}
            onSelectOrder={setActiveOrderId}
            onOpenReceipt={() => setIsInvoiceOpen(true)}
            onBackToMenu={() => setActiveView('menu')}
          />
        </main>
      ) : (
        <main className="flex-1 pb-24">
          <Hero
            deliverySettings={deliverySettings}
            onOrderNow={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })}
            onOpenFeaturedDish={() => setActiveProduct(products[0])}
            onOpenLocation={() => setIsLocationOpen(true)}
          />

          {/* Zomato-Style Circular Food Category Strip */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
            <h2 className="font-display font-bold text-xl sm:text-2xl uppercase tracking-tight mb-4 drop-shadow-[0_2px_4px_rgba(0,0,0,0.08)]">
              What&apos;s on your mind?
            </h2>
            <div className="flex items-start gap-4 sm:gap-6 overflow-x-auto pb-2 no-scrollbar">
              {[
                { id: 'ALL', name: 'All Dishes' },
                ...CATEGORIES.filter((c) => c.isActive),
              ].map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      menuRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer"
                  >
                    <div
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden p-0.5 transition-all duration-200 shadow-md ${
                        active
                          ? 'ring-3 ring-[#FFC107] scale-105 shadow-[0_8px_20px_rgba(255,193,7,0.35)]'
                          : 'ring-1 ring-gray-200 group-hover:ring-[#111111]'
                      }`}
                    >
                      <img
                        src={CATEGORY_THUMBS[cat.id] || CATEGORY_THUMBS.ALL}
                        alt={cat.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                    <span
                      className={`text-xs font-semibold text-center whitespace-nowrap ${
                        active ? 'text-[#111111] font-bold' : 'text-gray-600 group-hover:text-[#111111]'
                      }`}
                    >
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Popular Dishes */}
          <section ref={popularRef} className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12">
            <div className="flex items-end justify-between mb-5">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.08)]">
                  Popular Dishes
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Most ordered in Jewar
                </p>
              </div>
              <button
                onClick={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="text-xs sm:text-sm font-bold underline text-[#111111] cursor-pointer"
              >
                See full menu
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
            <div className="sticky top-[116px] md:top-16 z-30 bg-white/95 backdrop-blur-sm py-3 border-b border-gray-200 space-y-3">
              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === 'ALL'
                      ? 'bg-[#111111] text-[#FFC107] shadow-md'
                      : 'bg-gray-100 text-[#111111] hover:bg-gray-200'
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
                        ? 'bg-[#111111] text-[#FFC107] shadow-md'
                        : 'bg-gray-100 text-[#111111] hover:bg-gray-200'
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      filterType === chip.id
                        ? 'bg-[#FFC107] border-[#111111] text-[#111111] font-bold shadow-xs'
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
              <h2 className="font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight mb-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.08)]">
                {selectedCategory === 'ALL'
                  ? 'Full Menu'
                  : CATEGORIES.find((c) => c.id === selectedCategory)?.name}
                <span className="text-sm font-sans font-normal text-gray-500 ml-2">
                  ({filteredProducts.length} items)
                </span>
              </h2>

              {filteredProducts.length === 0 ? (
                <div className="bg-gray-50 rounded-2xl border border-gray-200 p-10 text-center shadow-sm">
                  <p className="font-display font-bold text-lg uppercase">No dishes found</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Try clearing your search or switching filters.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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
        </main>
      )}

      {/* Floating Bottom Cart Bar */}
      {activeView === 'menu' && cartCount > 0 && (
        <div className="fixed bottom-4 inset-x-4 z-40 max-w-xl mx-auto">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-[#111111] hover:bg-black text-white rounded-2xl px-4 sm:px-5 py-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.35)] border border-[#FFC107]/40 flex items-center justify-between cursor-pointer"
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
      {activeView === 'menu' && searchQuery.trim().length > 0 && (
        <SearchOverlay
          query={searchQuery}
          products={products}
          categories={CATEGORIES}
          onlineOrderingEnabled={settings.acceptOnlineOrders}
          onSelectProduct={setActiveProduct}
          onClearSearch={() => setSearchQuery('')}
        />
      )}

      {activeProduct && (
        <DishModal
          product={activeProduct}
          onlineOrderingEnabled={settings.acceptOnlineOrders}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        customer={customer}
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

      {/* Subtle Add-to-Cart Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#111111] text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-2xl border border-[#FFC107]/40 flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#FFC107] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
