import {
  Category,
  DeliverySettings,
  Order,
  OrderItemSnapshot,
  Product,
  RestaurantSettings,
  StaffMember,
  UserRole,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  WhatsAppConfig,
} from '@hc/shared-types';

// Backend API base URL - Vite replaces import.meta.env at build time
const API_BASE = import.meta.env.VITE_API_BASE || 'https://hindustan-chicken-backend.onrender.com/api';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://hindustan-chicken-backend.onrender.com';

// Types for API responses
interface ApiResponse<T> {
  data?: T;
  error?: string;
  orders?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

interface LoginResponse {
  user: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    role: UserRole;
  };
  token: string;
  isNew?: boolean;
}

interface CreateOrderRequest {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  distanceKm: number;
  paymentMethod: PaymentMethod;
  items: {
    productId: string;
    variantId: string;
    quantity: number;
    selectedAddonIds: string[];
  }[];
}

interface UpdateOrderStatusRequest {
  status: OrderStatus;
  note?: string;
  assignedStaffId?: string;
}

class ApiClient {
  private token: string | null = null;
  private socket: any = null;

  // Initialize with token from storage
  init() {
    try {
      const stored = localStorage.getItem('hc_auth_token');
      if (stored) this.token = stored;
    } catch {
      // Ignore localStorage errors
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('hc_auth_token', token);
    } else {
      localStorage.removeItem('hc_auth_token');
    }
  }

  getToken() {
    return this.token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error ${response.status}`);
    }

    return data;
  }

  // ============ Auth ============
  async login(phone: string, password?: string): Promise<LoginResponse> {
    return this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    });
  }

  async register(name: string, phone: string, email?: string, password?: string): Promise<LoginResponse> {
    return this.request<LoginResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, phone, email, password }),
    });
  }

  async getProfile() {
    return this.request<{ user: LoginResponse['user'] }>('/auth/me');
  }

  async logout() {
    this.setToken(null);
  }

  // ============ Settings ============
  async getRestaurantSettings(): Promise<ApiResponse<RestaurantSettings>> {
    // Backend returns { settings: RestaurantSettings }, transform to { data: RestaurantSettings }
    const response = await this.request<{ settings: RestaurantSettings }>('/settings/restaurant');
    return { data: response.settings };
  }

  async getDeliverySettings(): Promise<ApiResponse<DeliverySettings>> {
    // Backend returns { settings: DeliverySettings }, transform to { data: DeliverySettings }
    const response = await this.request<{ settings: DeliverySettings }>('/settings/delivery');
    return { data: response.settings };
  }

  async getWhatsAppConfig(): Promise<ApiResponse<WhatsAppConfig>> {
    // Backend returns { config: WhatsAppConfig }, transform to { data: WhatsAppConfig }
    const response = await this.request<{ config: WhatsAppConfig }>('/settings/whatsapp');
    return { data: response.config };
  }

  async updateWhatsAppConfig(config: Partial<WhatsAppConfig>): Promise<ApiResponse<WhatsAppConfig>> {
    const response = await this.request<{ config: WhatsAppConfig }>('/settings/whatsapp', {
      method: 'PATCH',
      body: JSON.stringify(config),
    });
    return { data: response.config };
  }

  async testWhatsAppConnection(): Promise<{ success: boolean; error?: string }> {
    return this.request<{ success: boolean; error?: string }>('/settings/whatsapp/test', {
      method: 'POST',
    });
  }

  // ============ Staff Management ============
  async getStaff(): Promise<ApiResponse<{ staff: StaffMember[] }>> {
    const response = await this.request<{ staff: StaffMember[] }>('/settings/staff');
    return { data: { staff: response.staff } };
  }

  async createStaff(data: { name: string; phone: string; role: UserRole }): Promise<ApiResponse<{ staff: StaffMember }>> {
    const response = await this.request<{ staff: StaffMember }>('/settings/staff', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { data: { staff: response.staff } };
  }

  async updateStaff(id: string, data: Partial<StaffMember>): Promise<ApiResponse<{ staff: StaffMember }>> {
    const response = await this.request<{ staff: StaffMember }>(`/settings/staff/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    return { data: { staff: response.staff } };
  }

  async deleteStaff(id: string): Promise<ApiResponse<{ message: string }>> {
    const response = await this.request<{ message: string }>(`/settings/staff/${id}`, {
      method: 'DELETE',
    });
    return { data: response };
  }

  // ============ Products ============
  async getProducts(): Promise<ApiResponse<{ products: Product[] }>> {
    // Backend returns { products: Product[] }, transform to { data: { products: Product[] } }
    const response = await this.request<{ products: Product[] }>('/products');
    return { data: { products: response.products } };
  }

  async getCategories(): Promise<ApiResponse<{ categories: Category[] }>> {
    // Backend returns { categories: Category[] }, transform to { data: { categories: Category[] } }
    const response = await this.request<{ categories: Category[] }>('/products/categories/all');
    return { data: { categories: response.categories } };
  }

  async getProduct(id: string): Promise<ApiResponse<{ product: Product }>> {
    // Backend returns { product: Product }, transform to { data: { product: Product } }
    const response = await this.request<{ product: Product }>(`/products/${id}`);
    return { data: { product: response.product } };
  }

  // ============ Orders ============
  async createOrder(order: CreateOrderRequest): Promise<ApiResponse<{ order: Order }>> {
    // Backend returns { order: Order }, transform to { data: { order: Order } }
    const response = await this.request<{ order: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
    return { data: { order: response.order } };
  }

  async getOrders(params?: { status?: string; page?: number; limit?: number; search?: string; days?: number }): Promise<ApiResponse<Order[]>> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set('status', params.status);
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.search) searchParams.set('search', params.search);
    if (params?.days) searchParams.set('days', String(params.days));
    const query = searchParams.toString();
    // Backend returns { orders: Order[], pagination: ... }, transform to { data: Order[], pagination: ... }
    const response = await this.request<{ orders: Order[]; pagination: any }>(`/orders${query ? `?${query}` : ''}`);
    return { data: response.orders, pagination: response.pagination };
  }

  async getOrder(id: string): Promise<ApiResponse<{ order: Order }>> {
    // Backend returns { order: Order }, transform to { data: { order: Order } }
    const response = await this.request<{ order: Order }>(`/orders/${id}`);
    return { data: { order: response.order } };
  }

  async trackOrder(invoiceNo: string): Promise<ApiResponse<{ order: Order }>> {
    // Backend returns { order: Order }, transform to { data: { order: Order } }
    const response = await this.request<{ order: Order }>(`/orders/track/${invoiceNo}`);
    return { data: { order: response.order } };
  }

  async updateOrderStatus(id: string, data: UpdateOrderStatusRequest): Promise<ApiResponse<{ order: Order }>> {
    // Backend returns { order: Order }, transform to { data: { order: Order } }
    const response = await this.request<{ order: Order }>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    return { data: { order: response.order } };
  }

  async assignStaff(id: string, staffId: string): Promise<ApiResponse<{ order: Order }>> {
    // Backend returns { order: Order }, transform to { data: { order: Order } }
    const response = await this.request<{ order: Order }>(`/orders/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ staffId }),
    });
    return { data: { order: response.order } };
  }

  async markCodCollected(id: string): Promise<ApiResponse<{ order: Order }>> {
    // Backend returns { order: Order }, transform to { data: { order: Order } }
    const response = await this.request<{ order: Order }>(`/orders/${id}/cod-collected`, {
      method: 'PATCH',
    });
    return { data: { order: response.order } };
  }

  async getCustomerHistory(days?: number): Promise<ApiResponse<Order[]>> {
    // Backend returns { orders: Order[] }, transform to { data: Order[] }
    const query = days ? `?days=${days}` : '';
    const response = await this.request<{ orders: Order[] }>(`/orders/customer/history${query}`);
    return { data: response.orders };
  }

  // ============ Addresses ============
  async getAddresses(): Promise<ApiResponse<{ addresses: any[] }>> {
    // Backend returns { addresses: Address[] }, transform to { data: { addresses: Address[] } }
    const response = await this.request<{ addresses: any[] }>('/addresses');
    return { data: { addresses: response.addresses } };
  }

  async createAddress(data: any): Promise<ApiResponse<{ address: any }>> {
    // Backend returns { address: Address }, transform to { data: { address: Address } }
    const response = await this.request<{ address: any }>('/addresses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { data: { address: response.address } };
  }

  async updateAddress(id: string, data: any): Promise<ApiResponse<{ address: any }>> {
    // Backend returns { address: Address }, transform to { data: { address: Address } }
    const response = await this.request<{ address: any }>(`/addresses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    return { data: { address: response.address } };
  }

  async deleteAddress(id: string): Promise<ApiResponse<void>> {
    await this.request(`/addresses/${id}`, { method: 'DELETE' });
    return { data: undefined };
  }

  // ============ Socket.io ============
  async connectSocket() {
    if (this.socket?.connected) return this.socket;

    // Dynamically import socket.io-client
    const { io } = await import('socket.io-client');

    this.socket = io(SOCKET_URL, {
      path: '/socket.io/',
      transports: ['websocket', 'polling'],
      auth: this.token ? { token: this.token } : undefined,
    });

    this.socket.on('connect', () => {
      console.log('🔌 Socket connected:', this.socket.id);
      // Join orders room for admin/kitchen
      this.socket.emit('join:orders');
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    this.socket.on('connect_error', (err: Error) => {
      console.error('🔌 Socket connection error:', err.message);
    });

    return this.socket;
  }

  disconnectSocket() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinOrderRoom(orderId: string) {
    if (this.socket?.connected) {
      this.socket.emit('join:order', orderId);
    }
  }

  leaveOrderRoom(orderId: string) {
    if (this.socket?.connected) {
      this.socket.emit('leave:order', orderId);
    }
  }

  onOrderNew(callback: (order: Order) => void) {
    this.socket?.on('order:new', callback);
    return () => this.socket?.off('order:new', callback);
  }

  onOrderStatus(callback: (order: Order) => void) {
    this.socket?.on('order:status', callback);
    return () => this.socket?.off('order:status', callback);
  }

  onOrderAssigned(callback: (order: Order) => void) {
    this.socket?.on('order:assigned', callback);
    return () => this.socket?.off('order:assigned', callback);
  }

  onOrderPayment(callback: (order: Order) => void) {
    this.socket?.on('order:payment', callback);
    return () => this.socket?.off('order:payment', callback);
  }
}

// Export singleton instance
export const api = new ApiClient();

// Initialize on import
api.init();

// Helper to convert backend Order to frontend Order type
export function mapBackendOrderToFrontend(backendOrder: any): Order {
  return {
    id: backendOrder.id,
    invoiceNo: backendOrder.invoiceNo,
    createdAt: backendOrder.createdAt,
    customerName: backendOrder.customerName,
    customerPhone: backendOrder.customerPhone,
    deliveryAddress: backendOrder.deliveryAddress,
    distanceKm: backendOrder.distanceKm,
    items: backendOrder.items?.map((item: any): OrderItemSnapshot => ({
      id: item.id,
      productName: item.productName,
      variantName: item.variantName,
      addonNames: typeof item.addonNames === 'string' ? JSON.parse(item.addonNames || '[]') : (item.addonNames || []),
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })) || [],
    subtotal: backendOrder.subtotal,
    deliveryFee: backendOrder.deliveryFee,
    discount: backendOrder.discount || 0,
    grandTotal: backendOrder.grandTotal,
    status: backendOrder.status,
    paymentMethod: backendOrder.paymentMethod,
    paymentStatus: backendOrder.paymentStatus,
    assignedDeliveryStaff: backendOrder.assignedStaff?.name,
    statusHistory: backendOrder.statusHistory?.map((h: any) => ({
      status: h.status,
      timestamp: h.timestamp,
      note: h.note,
    })) || [],
  };
}