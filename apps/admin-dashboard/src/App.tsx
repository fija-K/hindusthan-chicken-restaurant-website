import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CATEGORIES,
  DeliverySettings,
  Order,
  OrderStatus,
  Product,
  RestaurantSettings,
  StaffMember,
  UserRole,
  WhatsAppConfig,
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
  RefreshCw,
  Loader2,
  LogIn,
  LogOut,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { api, mapBackendOrderToFrontend } from '@hc/api-client';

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

// Admin roles that can access the dashboard
const ADMIN_ROLES: UserRole[] = ['RESTAURANT_ADMIN', 'SUPER_ADMIN'];

interface AdminUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: UserRole;
}

// Add Staff Form Component
function AddStaffForm({ onStaffAdded }: { onStaffAdded: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('DELIVERY_STAFF');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await api.createStaff({ name, phone, role });
      if (response.data?.staff) {
        setName('');
        setPhone('');
        setPassword('');
        onStaffAdded();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add staff');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
            placeholder="John Doe"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Phone</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
            placeholder="+91 98765 43210"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
          >
            <option value="DELIVERY_STAFF">Delivery Staff</option>
            <option value="KITCHEN_STAFF">Kitchen Staff</option>
            <option value="RESTAURANT_ADMIN">Restaurant Admin</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Initial Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
            placeholder="min 6 characters"
            minLength={6}
            required
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto px-4 py-2 bg-[#111111] text-[#FFC107] font-bold rounded-xl text-xs cursor-pointer disabled:opacity-50"
      >
        {loading ? 'Adding...' : 'Add Staff Member'}
      </button>
    </form>
  );
}

// Staff Card Component
function StaffCard({ member, onUpdate }: { member: StaffMember; onUpdate: () => void }) {
  const [editing, setEditing] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      // Update staff - password would need backend support
      // For now, just update phone/name if needed
      await api.updateStaff(member.id, { name: member.name, phone: member.phone });
      setEditing(false);
      setNewPassword('');
      onUpdate();
    } catch (err: any) {
      setError(err.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Deactivate ${member.name}?`)) return;
    try {
      await api.deleteStaff(member.id);
      onUpdate();
    } catch (err: any) {
      alert(err.message || 'Failed to deactivate');
    }
  };

  const roleColors: Record<UserRole, string> = {
    SUPER_ADMIN: 'bg-purple-100 text-purple-700 border-purple-200',
    RESTAURANT_ADMIN: 'bg-blue-100 text-blue-700 border-blue-200',
    KITCHEN_STAFF: 'bg-amber-100 text-amber-700 border-amber-200',
    DELIVERY_STAFF: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    CUSTOMER: 'bg-gray-100 text-gray-700 border-gray-200',
  };

  return (
    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FFC107]/20 text-[#FFC107] font-bold text-sm flex items-center justify-center">
            {member.name.charAt(0)}
          </div>
          <div>
            <div className="font-semibold text-sm">{member.name}</div>
            <div className="text-xs text-gray-500">{member.phone}</div>
          </div>
        </div>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${roleColors[member.role]}`}>
          {member.role.replace(/_/g, ' ')}
        </span>
      </div>

      {editing ? (
        <div className="space-y-2">
          {error && <div className="text-red-600 text-xs">{error}</div>}
          <div>
            <label className="block text-[10px] font-bold uppercase text-gray-600 mb-1">New Password (min 6 chars)</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
              placeholder="Enter new password"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 px-3 py-1.5 bg-[#111111] text-[#FFC107] font-bold rounded-xl text-xs cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Password'}
            </button>
            <button
              onClick={() => { setEditing(false); setNewPassword(''); }}
              className="flex-1 px-3 py-1.5 bg-gray-200 text-gray-700 font-bold rounded-xl text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-xs text-gray-500">
            {member.role === 'DELIVERY_STAFF' && 'Can receive delivery assignments & WhatsApp notifications'}
            {member.role === 'KITCHEN_STAFF' && 'Can view kitchen display & receive order confirmations via WhatsApp'}
            {member.role === 'RESTAURANT_ADMIN' && 'Full admin access to dashboard'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditing(true)}
              className="px-3 py-1.5 bg-[#111111] text-[#FFC107] font-bold rounded-xl text-xs cursor-pointer"
            >
              Change Password
            </button>
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 bg-red-50 text-red-600 font-bold rounded-xl text-xs cursor-pointer"
            >
              Deactivate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

type AdminTab = 'overview' | 'orders' | 'menu' | 'delivery' | 'analytics' | 'customers' | 'staff' | 'settings' | 'kitchen' | 'driver';

export default function App() {
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('view') as AdminTab) || 'overview';
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [deliverySettings, setDeliverySettings] = useState<DeliverySettings | null>(null);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [whatsappConfig, setWhatsAppConfig] = useState<WhatsAppConfig | null>(null);
  const [orderFilter, setOrderFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [orderDaysFilter, setOrderDaysFilter] = useState<number>(30); // Default 30 days
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginPhone, setLoginPhone] = useState('+919876543210');
  const [loginPassword, setLoginPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);

  // Fetch data from backend
  const fetchOrders = useCallback(async () => {
    try {
      const response = await api.getOrders({ limit: 100, days: orderDaysFilter });
      if (response.data) {
        const mappedOrders = response.data.map(mapBackendOrderToFrontend);
        setOrders(mappedOrders);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  }, [orderDaysFilter]);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await api.getProducts();
      if (response.data?.products) {
        setProducts(response.data.products);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const [restaurantRes, deliveryRes, whatsappRes] = await Promise.all([
        api.getRestaurantSettings(),
        api.getDeliverySettings(),
        api.getWhatsAppConfig(),
      ]);
      if (restaurantRes.data) setSettings(restaurantRes.data);
      if (deliveryRes.data) setDeliverySettings(deliveryRes.data);
      if (whatsappRes.data) setWhatsAppConfig(whatsappRes.data);
    } catch (err) {
      console.error('Failed to fetch settings:', err);
    }
  }, []);

  const fetchStaff = useCallback(async () => {
    try {
      const response = await api.getStaff();
      if (response.data?.staff) {
        setStaff(response.data.staff);
      }
    } catch (err) {
      console.error('Failed to fetch staff:', err);
    }
  }, []);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([fetchOrders(), fetchProducts(), fetchSettings(), fetchStaff()]);
    } catch (err) {
      setError('Failed to load data from server');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [fetchOrders, fetchProducts, fetchSettings, fetchStaff]);

  // Initial load
  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Set up Socket.io for real-time order updates
  useEffect(() => {
    let unsubscribeNew: (() => void) | undefined;
    let unsubscribeStatus: (() => void) | undefined;

    const setupSocket = async () => {
      try {
        const socket = await api.connectSocket();
        if (socket) {
          unsubscribeNew = api.onOrderNew((order) => {
            const mapped = mapBackendOrderToFrontend(order);
            setOrders((prev) => [mapped, ...prev]);
          });
          unsubscribeStatus = api.onOrderStatus((order) => {
            const mapped = mapBackendOrderToFrontend(order);
            setOrders((prev) => prev.map((o) => (o.id === mapped.id ? mapped : o)));
          });
        }
      } catch (err) {
        console.error('Socket setup failed:', err);
      }
    };

    setupSocket();

    return () => {
      unsubscribeNew?.();
      unsubscribeStatus?.();
    };
  }, []);

  // API-based mutations
  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus, note?: string) => {
    try {
      const response = await api.updateOrderStatus(orderId, { status: newStatus, note });
      if (response.data?.order) {
        const mapped = mapBackendOrderToFrontend(response.data.order);
        setOrders((prev) => prev.map((o) => (o.id === mapped.id ? mapped : o)));
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
      alert('Failed to update order status');
    }
  };

  const assignDriver = async (orderId: string, driverName: string) => {
    try {
      const driver = staff.find((d) => d.name === driverName);
      if (driver) {
        const response = await api.assignStaff(orderId, driver.id);
        if (response.data?.order) {
          const mapped = mapBackendOrderToFrontend(response.data.order);
          setOrders((prev) => prev.map((o) => (o.id === mapped.id ? mapped : o)));
        }
      }
    } catch (err) {
      console.error('Failed to assign driver:', err);
      alert('Failed to assign driver');
    }
  };

  const markCodCollected = async (orderId: string) => {
    try {
      const response = await api.markCodCollected(orderId);
      if (response.data?.order) {
        const mapped = mapBackendOrderToFrontend(response.data.order);
        setOrders((prev) => prev.map((o) => (o.id === mapped.id ? mapped : o)));
      }
    } catch (err) {
      console.error('Failed to mark COD collected:', err);
      alert('Failed to update payment status');
    }
  };

  const toggleProductAvailability = async (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    try {
      // Would need a PATCH /api/products/:id endpoint
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, isAvailable: !p.isAvailable } : p))
      );
    } catch (err) {
      console.error('Failed to toggle availability:', err);
    }
  };

  const toggleProductActive = async (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    try {
      // Would need a PATCH /api/products/:id endpoint
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, isActive: !p.isActive } : p))
      );
    } catch (err) {
      console.error('Failed to toggle active:', err);
    }
  };

  const pendingOrders = orders.filter((o) => o.status === 'PENDING');
  const paidRevenue = orders
    .filter((o) => o.paymentStatus === 'PAID' && o.status !== 'REJECTED' && o.status !== 'CANCELLED')
    .reduce((s, o) => s + o.grandTotal, 0);
  const pendingCodAmount = orders
    .filter((o) => o.paymentMethod === 'COD' && o.paymentStatus === 'PENDING')
    .reduce((s, o) => s + o.grandTotal, 0);

  const navItems = [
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

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const response = await api.login(loginPhone, loginPassword);
      if (response.user && ADMIN_ROLES.includes(response.user.role)) {
        api.setToken(response.token);
        setAdminUser(response.user);
        setIsAuthenticated(true);
        await loadAllData();
      } else {
        setLoginError('Invalid credentials or insufficient permissions');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    api.logout();
    setIsAuthenticated(false);
    setAdminUser(null);
    setOrders([]);
    setProducts([]);
    setSettings(null);
    setDeliverySettings(null);
  };

  // Check for existing token on mount
  useEffect(() => {
    const token = api.getToken();
    if (token) {
      // Try to verify token by fetching profile
      api.getProfile().then(res => {
        if (res.user && ADMIN_ROLES.includes(res.user.role)) {
          setAdminUser(res.user);
          setIsAuthenticated(true);
          loadAllData();
        } else {
          api.logout();
        }
      }).catch(() => {
        api.logout();
      });
    }
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-[0_8px_28px_rgba(0,0,0,0.08)] p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-[#111111] text-[#FFC107] font-display font-bold text-2xl flex items-center justify-center mx-auto mb-4">
                HC
              </div>
              <h1 className="font-display font-bold text-2xl text-[#111111]">Admin Login</h1>
              <p className="text-gray-500 mt-1">Hindustan Chicken Operations</p>
            </div>

            {loginError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span className="text-sm">{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="phone" className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FFC107] focus:border-transparent"
                  placeholder="+91 98765 43210"
                  required
                  disabled={loginLoading}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FFC107] focus:border-transparent pr-12"
                    placeholder="Enter password"
                    required
                    disabled={loginLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-[#111111] text-[#FFC107] font-bold py-3.5 rounded-xl text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:bg-[#333333]"
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-100 text-center text-xs text-gray-500">
              <p>Default admin: +91 98765 43210 / admin123</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-[#FFC107] animate-spin" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4]">
        <div className="text-center p-8">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadAllData}
            className="bg-[#111111] text-[#FFC107] px-6 py-3 rounded-xl font-bold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 inline mr-2" /> Retry
          </button>
        </div>
      </div>
    );
  }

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
              onClick={() => {
                setActiveTab(item.id as typeof activeTab);
                window.history.pushState({}, '', `?view=${item.id}`);
              }}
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
              onClick={() => {
                setActiveTab('kitchen');
                window.history.pushState({}, '', '?view=kitchen');
              }}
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
              setSettings((s) => (s ? { ...s, acceptOnlineOrders: !s.acceptOnlineOrders } : null))
            }
            disabled={!settings}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
              settings?.acceptOnlineOrders
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-[#E53935]/20 text-red-300 border border-red-500/30'
            }`}
          >
            <span className="flex items-center gap-2">
              <Power className="w-3.5 h-3.5" />
              Online Orders: {settings?.acceptOnlineOrders ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-white/10 hidden md:block">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#FFC107]/20 text-[#FFC107] font-bold text-sm flex items-center justify-center">
                {adminUser?.name?.charAt(0) || 'A'}
              </div>
              <div>
                <div className="text-sm font-medium">{adminUser?.name || 'Admin'}</div>
                <div className="text-[10px] text-white/50">{adminUser?.role || 'Admin'}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-white/60 hover:text-white text-xs font-medium flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display font-bold text-3xl uppercase">Dashboard Overview</h1>
              <p className="text-sm text-gray-500">
                Real-time snapshot for {settings?.name || 'Hindustan Chicken'}, Jewar (Asia/Kolkata)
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
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={orderDaysFilter}
                  onChange={(e) => setOrderDaysFilter(Number(e.target.value))}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-xs bg-white"
                >
                  <option value={7}>Last 7 Days</option>
                  <option value={30}>Last 30 Days</option>
                  <option value={90}>Last 90 Days</option>
                  <option value={0}>All Time</option>
                </select>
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
                    value={deliverySettings?.freeDeliveryMinOrder || 0}
                    onChange={(e) =>
                      setDeliverySettings((d) => ({
                        ...(d || { freeDeliveryMinOrder: 0, freeDeliveryRadiusKm: 0, perKmCharge: 0, maxDeliveryRadiusKm: 0, chargeRule: 'BEYOND_FREE_RADIUS' }),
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
                    value={deliverySettings?.freeDeliveryRadiusKm || 0}
                    onChange={(e) =>
                      setDeliverySettings((d) => ({
                        ...(d || { freeDeliveryMinOrder: 0, freeDeliveryRadiusKm: 0, perKmCharge: 0, maxDeliveryRadiusKm: 0, chargeRule: 'BEYOND_FREE_RADIUS' }),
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
                    value={deliverySettings?.perKmCharge || 0}
                    onChange={(e) =>
                      setDeliverySettings((d) => ({
                        ...(d || { freeDeliveryMinOrder: 0, freeDeliveryRadiusKm: 0, perKmCharge: 0, maxDeliveryRadiusKm: 0, chargeRule: 'BEYOND_FREE_RADIUS' }),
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
                    value={deliverySettings?.maxDeliveryRadiusKm || 0}
                    onChange={(e) =>
                      setDeliverySettings((d) => ({
                        ...(d || { freeDeliveryMinOrder: 0, freeDeliveryRadiusKm: 0, perKmCharge: 0, maxDeliveryRadiusKm: 0, chargeRule: 'BEYOND_FREE_RADIUS' }),
                        maxDeliveryRadiusKm: Number(e.target.value),
                      }))
                    }
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  ₹{deliverySettings?.perKmCharge || 0}/km Calculation Rule
                </label>
                <select
                  value={deliverySettings?.chargeRule || 'BEYOND_FREE_RADIUS'}
                  onChange={(e) =>
                    setDeliverySettings((d) => ({
                      ...(d || { freeDeliveryMinOrder: 0, freeDeliveryRadiusKm: 0, perKmCharge: 0, maxDeliveryRadiusKm: 0, chargeRule: 'BEYOND_FREE_RADIUS' }),
                      chargeRule: e.target.value as DeliverySettings['chargeRule'],
                    }))
                  }
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="BEYOND_FREE_RADIUS">
                    Only beyond {deliverySettings?.freeDeliveryRadiusKm || 3} km (e.g. 5 km = ₹40)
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
            {/* Restaurant Switches */}
            <div>
              <h1 className="font-display font-bold text-3xl uppercase">Restaurant Switches</h1>
              <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
                {([
                  { key: 'acceptOnlineOrders', label: 'Accept Online Orders' },
                  { key: 'deliveryEnabled', label: 'Delivery Service' },
                  { key: 'codEnabled', label: 'Cash on Delivery (COD)' },
                  { key: 'razorpayEnabled', label: 'Razorpay Online Payment' },
                ] as const).map((sw) => (
                  <div key={sw.key} className="p-4 flex items-center justify-between">
                    <span className="font-semibold text-sm">{sw.label}</span>
                    <button
                      onClick={() =>
                        setSettings((s) => (s ? { ...s, [sw.key]: !s[sw.key] } : null))
                      }
                      disabled={!settings}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                        settings?.[sw.key]
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {settings?.[sw.key] ? 'ON' : 'OFF'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* WhatsApp Configuration */}
            <div>
              <h1 className="font-display font-bold text-3xl uppercase">WhatsApp Notifications</h1>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">Enable WhatsApp Notifications</p>
                    <p className="text-xs text-gray-500">Send order notifications to Owner, Kitchen &amp; Delivery staff via WhatsApp</p>
                  </div>
                  <button
                    onClick={() => setWhatsAppConfig(w => w ? { ...w, isEnabled: !w.isEnabled } : null)}
                    disabled={!whatsappConfig}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      whatsappConfig?.isEnabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {whatsappConfig?.isEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                {whatsappConfig?.isEnabled && (
                  <div className="space-y-4 pt-4 border-t border-gray-100">
                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                        Owner WhatsApp Number (Receives all orders)
                      </label>
                      <input
                        type="tel"
                        value={whatsappConfig.ownerNumber}
                        onChange={(e) => setWhatsAppConfig(w => w ? { ...w, ownerNumber: e.target.value } : null)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                        placeholder="+91 87557 68267"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                        Kitchen Staff WhatsApp Number (Receives confirmed orders)
                      </label>
                      <input
                        type="tel"
                        value={whatsappConfig.kitchenStaffNumber || ''}
                        onChange={(e) => setWhatsAppConfig(w => w ? { ...w, kitchenStaffNumber: e.target.value } : null)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                        Delivery Staff WhatsApp Number (Receives ready-for-pickup orders)
                      </label>
                      <input
                        type="tel"
                        value={whatsappConfig.deliveryStaffNumber || ''}
                        onChange={(e) => setWhatsAppConfig(w => w ? { ...w, deliveryStaffNumber: e.target.value } : null)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                        placeholder="+91 98765 43211"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                        Twilio Account SID
                      </label>
                      <input
                        type="text"
                        value={whatsappConfig.accountSid || ''}
                        onChange={(e) => setWhatsAppConfig(w => w ? { ...w, accountSid: e.target.value } : null)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                        placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                        Twilio Auth Token
                      </label>
                      <input
                        type="password"
                        value={whatsappConfig.authToken || ''}
                        onChange={(e) => setWhatsAppConfig(w => w ? { ...w, authToken: e.target.value } : null)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                        placeholder="••••••••••••••••••••••••••••••••"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                        Twilio WhatsApp From Number
                      </label>
                      <input
                        type="tel"
                        value={whatsappConfig.fromNumber || ''}
                        onChange={(e) => setWhatsAppConfig(w => w ? { ...w, fromNumber: e.target.value } : null)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                        placeholder="whatsapp:+14155238886"
                      />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={async () => {
                          try {
                            const result = await api.testWhatsAppConnection();
                            alert(result.success ? 'WhatsApp connection successful!' : `Failed: ${result.error}`);
                          } catch (err: any) {
                            alert(`Error: ${err.message}`);
                          }
                        }}
                        className="px-4 py-2 bg-[#111111] text-[#FFC107] font-bold rounded-xl text-xs cursor-pointer"
                      >
                        Test Connection
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            const response = await api.updateWhatsAppConfig(whatsappConfig!);
                            if (response.data) {
                              setWhatsAppConfig(response.data);
                              alert('WhatsApp settings saved!');
                            }
                          } catch (err: any) {
                            alert(`Failed to save: ${err.message}`);
                          }
                        }}
                        className="px-4 py-2 bg-[#FFC107] text-[#111111] font-bold rounded-xl text-xs cursor-pointer"
                      >
                        Save WhatsApp Settings
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Staff & Credential Management */}
            <div>
              <h1 className="font-display font-bold text-3xl uppercase">Staff &amp; Credential Management</h1>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-5">
                {/* Add New Staff */}
                <div className="border-b border-gray-100 pb-5">
                  <h2 className="font-semibold text-sm mb-3">Add New Staff Member</h2>
                  <AddStaffForm onStaffAdded={fetchStaff} />
                </div>

                {/* Existing Staff List */}
                <div>
                  <h2 className="font-semibold text-sm mb-3">Existing Staff</h2>
                  <div className="space-y-2">
                    {staff.filter(s => s.role === 'DELIVERY_STAFF' || s.role === 'KITCHEN_STAFF' || s.role === 'RESTAURANT_ADMIN').map((member) => (
                      <StaffCard key={member.id} member={member} onUpdate={fetchStaff} />
                    ))}
                  </div>
                  {staff.filter(s => s.role === 'DELIVERY_STAFF' || s.role === 'KITCHEN_STAFF' || s.role === 'RESTAURANT_ADMIN').length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">No staff members added yet. Add kitchen or delivery staff above.</p>
                  )}
                </div>
              </div>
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