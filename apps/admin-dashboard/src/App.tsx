import { useState } from 'react';
import {
  CATEGORIES,
  DeliverySettings,
  INITIAL_DELIVERY_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RESTAURANT_SETTINGS,
  INITIAL_STAFF,
  Order,
  OrderStatus,
  Product,
  RestaurantSettings,
  StaffMember,
} from '@hc/shared-types';
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Bike,
  BarChart3,
  Users,
  Shield,
  Settings,
  ChefHat,
  Check,
  X,
  Power,
  Archive,
} from 'lucide-react';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'menu'
  | 'delivery'
  | 'analytics'
  | 'customers'
  | 'staff'
  | 'settings'
  | 'kitchen'
  | 'driver';

const STATUS_BADGE_COLORS: Record<OrderStatus, string> = {
  PENDING: 'bg-[#FFC107]/20 text-[#111111] border-[#FFC107]',
  CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
  PREPARING: 'bg-amber-50 text-amber-800 border-amber-200',
  READY_FOR_PICKUP: 'bg-purple-50 text-purple-700 border-purple-200',
  OUT_FOR_DELIVERY: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-[#E53935] border-red-200',
  CANCELLED: 'bg-gray-100 text-gray-600 border-gray-200',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [settings, setSettings] = useState<RestaurantSettings>(INITIAL_RESTAURANT_SETTINGS);
  const [deliverySettings, setDeliverySettings] = useState<DeliverySettings>(
    INITIAL_DELIVERY_SETTINGS
  );
  const [staff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [orderFilter, setOrderFilter] = useState<'ALL' | OrderStatus>('ALL');

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          status: newStatus,
          statusHistory: [
            ...o.statusHistory,
            { status: newStatus, timestamp: new Date().toISOString() },
          ],
        };
      })
    );
  };

  const assignDriver = (orderId: string, driverName: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, assignedDeliveryStaff: driverName } : o))
    );
  };

  const markCodCollected = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: 'PAID' } : o))
    );
  };

  const toggleProductAvailability = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isAvailable: !p.isAvailable } : p))
    );
  };

  const toggleProductActive = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, isActive: !p.isActive } : p))
    );
  };

  const pendingOrders = orders.filter((o) => o.status === 'PENDING');
  const paidRevenue = orders
    .filter((o) => o.paymentStatus === 'PAID' && o.status !== 'REJECTED' && o.status !== 'CANCELLED')
    .reduce((s, o) => s + o.grandTotal, 0);
  const pendingCodAmount = orders
    .filter((o) => o.paymentMethod === 'COD' && o.paymentStatus === 'PENDING')
    .reduce((s, o) => s + o.grandTotal, 0);

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'orders',
      label: 'Orders',
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: pendingOrders.length || undefined,
    },
    { id: 'menu', label: 'Menu', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: 'delivery', label: 'Delivery', icon: <Bike className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'staff', label: 'Staff & Access', icon: <Shield className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const drivers = staff.filter((s) => s.role === 'DELIVERY_STAFF' && s.isActive);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8F7F4]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#111111] text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FFC107] text-[#111111] font-display font-bold text-lg flex items-center justify-center">
            HC
          </div>
          <div>
            <div className="font-display font-bold text-base tracking-wide text-[#FFC107] uppercase">
              Hindustan Chicken
            </div>
            <div className="text-[11px] text-white/60">Admin &amp; Operations</div>
          </div>
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-x-auto md:overflow-visible flex md:block gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeTab === item.id
                  ? 'bg-[#FFC107] text-[#111111] font-bold'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge && (
                <span className="bg-[#E53935] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          ))}

          <div className="pt-4 mt-4 border-t border-white/10 hidden md:block">
            <p className="px-3.5 text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">
              Staff Role Views
            </p>
            <button
              onClick={() => setActiveTab('kitchen')}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activeTab === 'kitchen'
                  ? 'bg-[#FFC107] text-[#111111] font-bold'
                  : 'text-white/75 hover:bg-white/10'
              }`}
            >
              <ChefHat className="w-4 h-4" />
              Kitchen Display
            </button>
            <button
              onClick={() => setActiveTab('driver')}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer mt-1 ${
                activeTab === 'driver'
                  ? 'bg-[#FFC107] text-[#111111] font-bold'
                  : 'text-white/75 hover:bg-white/10'
              }`}
            >
              <Bike className="w-4 h-4" />
              Delivery Staff View
            </button>
          </div>
        </nav>

        {/* Quick Online Ordering Switch */}
        <div className="p-4 border-t border-white/10 hidden md:block">
          <button
            onClick={() =>
              setSettings((s) => ({ ...s, acceptOnlineOrders: !s.acceptOnlineOrders }))
            }
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              settings.acceptOnlineOrders
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-[#E53935]/20 text-red-300 border border-red-500/30'
            }`}
          >
            <span className="flex items-center gap-2">
              <Power className="w-3.5 h-3.5" />
              Online Orders: {settings.acceptOnlineOrders ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display font-bold text-3xl uppercase">Dashboard Overview</h1>
              <p className="text-sm text-gray-500">
                Real-time snapshot for {settings.name}, Jewar (Asia/Kolkata)
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-500 font-medium">Collected Revenue</p>
                <p className="font-display font-bold text-3xl mt-1">₹{paidRevenue}</p>
                <p className="text-[11px] text-emerald-600 mt-1">Excludes pending COD</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-500 font-medium">Pending COD Cash</p>
                <p className="font-display font-bold text-3xl mt-1">₹{pendingCodAmount}</p>
                <p className="text-[11px] text-amber-600 mt-1">With delivery / in prep</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-500 font-medium">New Pending Orders</p>
                <p className="font-display font-bold text-3xl text-[#E53935] mt-1">
                  {pendingOrders.length}
                </p>
                <p className="text-[11px] text-gray-400 mt-1">Requires accept/reject</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-500 font-medium">Active Menu Items</p>
                <p className="font-display font-bold text-3xl mt-1">
                  {products.filter((p) => p.isActive && p.isAvailable).length}/{products.length}
                </p>
                <p className="text-[11px] text-gray-400 mt-1">Available for ordering</p>
              </div>
            </div>

            {/* Pending Orders Quick Action */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h2 className="font-display font-bold text-xl uppercase mb-4">
                Action Required: New Orders
              </h2>
              {pendingOrders.length === 0 ? (
                <p className="text-sm text-gray-500">All incoming orders have been reviewed.</p>
              ) : (
                <div className="space-y-3">
                  {pendingOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#FFF9EB] border border-amber-200"
                    >
                      <div>
                        <div className="font-bold text-sm">
                          #{order.id} • {order.customerName} ({order.distanceKm} km)
                        </div>
                        <div className="text-xs text-gray-600">
                          {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')} —{' '}
                          <span className="font-bold">₹{order.grandTotal}</span> ({order.paymentMethod})
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateOrderStatus(order.id, 'CONFIRMED')}
                          className="bg-[#111111] text-[#FFC107] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept
                        </button>
                        <button
                          onClick={() => updateOrderStatus(order.id, 'REJECTED')}
                          className="bg-white border border-red-200 text-[#E53935] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-display font-bold text-3xl uppercase">Orders Management</h1>
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => setOrderFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        orderFilter === st
                          ? 'bg-[#111111] text-[#FFC107]'
                          : 'bg-white border border-gray-200 text-gray-600'
                      }`}
                    >
                      {st.replace(/_/g, ' ')}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-3">
              {orders
                .filter((o) => orderFilter === 'ALL' || o.status === orderFilter)
                .map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-bold text-lg">#{order.id}</span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            STATUS_BADGE_COLORS[order.status]
                          }`}
                        >
                          {order.status.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs font-semibold bg-gray-100 px-2 py-0.5 rounded">
                          {order.paymentMethod} • {order.paymentStatus}
                        </span>
                      </div>
                      <p className="text-sm font-medium">
                        {order.customerName} ({order.customerPhone}) — {order.deliveryAddress}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.items
                          .map((i) => `${i.productName} (${i.variantName}) ×${i.quantity}`)
                          .join(' • ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="text-right mr-2">
                        <div className="font-bold text-base">₹{order.grandTotal}</div>
                        <div className="text-[11px] text-gray-400">{order.distanceKm} km</div>
                      </div>

                      {/* Driver Assignment */}
                      <select
                        value={order.assignedDeliveryStaff || ''}
                        onChange={(e) => assignDriver(order.id, e.target.value)}
                        className="border border-gray-200 rounded-xl px-3 py-2 text-xs bg-white"
                      >
                        <option value="">Assign Driver...</option>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.name}>
                            {d.name}
                          </option>
                        ))}
                      </select>

                      {order.status === 'PENDING' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'CONFIRMED')}
                          className="bg-[#FFC107] text-[#111111] font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                        >
                          Accept Order
                        </button>
                      )}
                      {order.status === 'CONFIRMED' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                          className="bg-[#111111] text-[#FFC107] font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                        >
                          Send to Kitchen
                        </button>
                      )}
                      {order.status === 'PREPARING' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'OUT_FOR_DELIVERY')}
                          className="bg-[#111111] text-[#FFC107] font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                        >
                          Dispatch
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display font-bold text-3xl uppercase">Menu Management</h1>
              <p className="text-sm text-gray-500">
                Toggle <strong>isAvailable</strong> (Sold Out) or <strong>isActive</strong> (Archived) without code changes.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="p-4">Dish</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Variants</th>
                    <th className="p-4">Availability (Sold Out)</th>
                    <th className="p-4">Catalogue Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => (
                    <tr key={product.id} className={!product.isActive ? 'opacity-50 bg-gray-50' : ''}>
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-11 h-11 rounded-xl object-cover"
                        />
                        <div>
                          <div className="font-bold">{product.name}</div>
                          <div className="text-xs text-gray-500">
                            {product.isBestseller ? '★ Bestseller' : 'Standard'}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-xs text-gray-600">
                        {CATEGORIES.find((c) => c.id === product.categoryId)?.name}
                      </td>
                      <td className="p-4 text-xs">
                        {product.variants.map((v) => `${v.name}: ₹${v.price}`).join(' | ')}
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => toggleProductAvailability(product.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            product.isAvailable
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-red-50 text-[#E53935] border border-red-200'
                          }`}
                        >
                          {product.isAvailable ? 'Available' : 'Sold Out'}
                        </button>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => toggleProductActive(product.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-[#111111] cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          {product.isActive ? 'Active (Archive)' : 'Archived (Restore)'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'delivery' && (
          <div className="space-y-6 max-w-3xl">
            <h1 className="font-display font-bold text-3xl uppercase">
              Delivery Pricing &amp; Service Area
            </h1>
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Free Delivery Min Order (₹)
                  </label>
                  <input
                    type="number"
                    value={deliverySettings.freeDeliveryMinOrder}
                    onChange={(e) =>
                      setDeliverySettings((d) => ({
                        ...d,
                        freeDeliveryMinOrder: Number(e.target.value),
                      }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Free Delivery Radius (km)
                  </label>
                  <input
                    type="number"
                    value={deliverySettings.freeDeliveryRadiusKm}
                    onChange={(e) =>
                      setDeliverySettings((d) => ({
                        ...d,
                        freeDeliveryRadiusKm: Number(e.target.value),
                      }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Per-km Charge (₹)
                  </label>
                  <input
                    type="number"
                    value={deliverySettings.perKmCharge}
                    onChange={(e) =>
                      setDeliverySettings((d) => ({
                        ...d,
                        perKmCharge: Number(e.target.value),
                      }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Max Delivery Radius (km)
                  </label>
                  <input
                    type="number"
                    value={deliverySettings.maxDeliveryRadiusKm}
                    onChange={(e) =>
                      setDeliverySettings((d) => ({
                        ...d,
                        maxDeliveryRadiusKm: Number(e.target.value),
                      }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  ₹{deliverySettings.perKmCharge}/km Calculation Rule
                </label>
                <select
                  value={deliverySettings.chargeRule}
                  onChange={(e) =>
                    setDeliverySettings((d) => ({
                      ...d,
                      chargeRule: e.target.value as DeliverySettings['chargeRule'],
                    }))
                  }
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="BEYOND_FREE_RADIUS">
                    Only beyond {deliverySettings.freeDeliveryRadiusKm} km (e.g. 5 km = ₹40)
                  </option>
                  <option value="ALL_KM">
                    All kilometres when not free (e.g. 5 km = ₹100)
                  </option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-5">
            <h1 className="font-display font-bold text-3xl uppercase">Analytics &amp; Revenue</h1>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-500">Razorpay Online (Paid)</p>
                <p className="font-display font-bold text-2xl mt-1">
                  ₹
                  {orders
                    .filter((o) => o.paymentMethod === 'RAZORPAY' && o.paymentStatus === 'PAID')
                    .reduce((s, o) => s + o.grandTotal, 0)}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-500">COD Collected</p>
                <p className="font-display font-bold text-2xl mt-1">
                  ₹
                  {orders
                    .filter((o) => o.paymentMethod === 'COD' && o.paymentStatus === 'PAID')
                    .reduce((s, o) => s + o.grandTotal, 0)}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200">
                <p className="text-xs text-gray-500">COD Pending Collection</p>
                <p className="font-display font-bold text-2xl text-amber-600 mt-1">
                  ₹{pendingCodAmount}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="space-y-5">
            <h1 className="font-display font-bold text-3xl uppercase">Customers</h1>
            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
              {orders.map((o) => (
                <div key={o.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">{o.customerName}</div>
                    <div className="text-xs text-gray-500">
                      {o.customerPhone} • {o.deliveryAddress}
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="font-bold">Last Order #{o.id}</div>
                    <div className="text-gray-500">₹{o.grandTotal}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'staff' && (
          <div className="space-y-5 max-w-3xl">
            <h1 className="font-display font-bold text-3xl uppercase">Staff &amp; Role Access</h1>
            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
              {staff.map((member) => (
                <div key={member.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">{member.name}</div>
                    <div className="text-xs text-gray-500">{member.phone}</div>
                  </div>
                  <span className="bg-[#111111] text-[#FFC107] text-xs font-bold px-3 py-1 rounded-full">
                    {member.role.replace(/_/g, ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-5 max-w-2xl">
            <h1 className="font-display font-bold text-3xl uppercase">Restaurant Switches</h1>
            <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
              {(
                [
                  { key: 'acceptOnlineOrders', label: 'Accept Online Orders' },
                  { key: 'deliveryEnabled', label: 'Delivery Service' },
                  { key: 'codEnabled', label: 'Cash on Delivery (COD)' },
                  { key: 'razorpayEnabled', label: 'Razorpay Online Payment' },
                ] as const
              ).map((sw) => (
                <div key={sw.key} className="p-4 flex items-center justify-between">
                  <span className="font-semibold text-sm">{sw.label}</span>
                  <button
                    onClick={() =>
                      setSettings((s) => ({ ...s, [sw.key]: !s[sw.key] }))
                    }
                    className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      settings[sw.key]
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {settings[sw.key] ? 'ON' : 'OFF'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'kitchen' && (
          <div className="space-y-5">
            <h1 className="font-display font-bold text-3xl uppercase">Kitchen Display View</h1>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {orders
                .filter((o) => o.status === 'CONFIRMED' || o.status === 'PREPARING')
                .map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border-2 border-[#111111] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-2xl">#{order.id}</span>
                      <span className="bg-[#FFC107] text-[#111111] text-xs font-bold px-2.5 py-1 rounded">
                        {order.status}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-sm border-y border-gray-100 py-3">
                      {order.items.map((item) => (
                        <li key={item.id} className="font-medium">
                          {item.quantity}× {item.productName} ({item.variantName})
                        </li>
                      ))}
                    </ul>
                    {order.status === 'CONFIRMED' ? (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                        className="w-full bg-[#111111] text-[#FFC107] font-bold py-2.5 rounded-xl text-sm cursor-pointer"
                      >
                        Start Preparing
                      </button>
                    ) : (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'READY_FOR_PICKUP')}
                        className="w-full bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-sm cursor-pointer"
                      >
                        Mark Ready for Pickup
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === 'driver' && (
          <div className="space-y-5 max-w-xl">
            <h1 className="font-display font-bold text-3xl uppercase">Delivery Staff View</h1>
            <div className="space-y-4">
              {orders
                .filter(
                  (o) =>
                    o.status === 'READY_FOR_PICKUP' || o.status === 'OUT_FOR_DELIVERY'
                )
                .map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-display font-bold text-xl">#{order.id}</span>
                      <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-sm font-semibold">{order.customerName}</p>
                    <p className="text-xs text-gray-600">{order.deliveryAddress}</p>
                    <div className="bg-[#FFF9EB] p-3 rounded-xl text-xs font-bold flex justify-between">
                      <span>{order.paymentMethod}</span>
                      <span>
                        {order.paymentStatus === 'PAID'
                          ? 'ALREADY PAID'
                          : `COLLECT ₹${order.grandTotal}`}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {order.status === 'READY_FOR_PICKUP' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'OUT_FOR_DELIVERY')}
                          className="flex-1 bg-[#111111] text-[#FFC107] font-bold py-2.5 rounded-xl text-xs cursor-pointer"
                        >
                          Mark Picked Up
                        </button>
                      )}
                      {order.status === 'OUT_FOR_DELIVERY' && (
                        <button
                          onClick={() => {
                            if (order.paymentMethod === 'COD') markCodCollected(order.id);
                            updateOrderStatus(order.id, 'DELIVERED');
                          }}
                          className="flex-1 bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer"
                        >
                          {order.paymentMethod === 'COD'
                            ? 'Collect Cash & Mark Delivered'
                            : 'Mark Delivered'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
