export type UserRole =
  | 'CUSTOMER'
  | 'RESTAURANT_ADMIN'
  | 'KITCHEN_STAFF'
  | 'DELIVERY_STAFF'
  | 'SUPER_ADMIN';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'REJECTED'
  | 'CANCELLED';

export type PaymentMethod = 'COD' | 'RAZORPAY';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface Category {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductVariant {
  id: string;
  name: string; // e.g., "Half (4 pcs)", "Full (8 pcs)", "Regular"
  price: number;
  isDefault?: boolean;
}

export interface Addon {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
}

export interface AddonGroup {
  id: string;
  name: string;
  required: boolean;
  maxSelect: number;
  addons: Addon[];
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl: string;
  isVeg: boolean;
  isBestseller: boolean;
  rating: number;
  ratingCount: number;
  prepTimeMins: number;
  isAvailable: boolean; // Temporarily sold out when false
  isActive: boolean; // Archived when false
  variants: ProductVariant[];
  addonGroups: AddonGroup[];
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  variant: ProductVariant;
  selectedAddons: Addon[];
  quantity: number;
  notes?: string;
}

export interface OrderItemSnapshot {
  id: string;
  productName: string;
  variantName: string;
  addonNames: string[];
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string; // e.g., HC-1042
  invoiceNo: string; // e.g., INV-1042
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  distanceKm: number;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  grandTotal: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  assignedDeliveryStaff?: string;
  statusHistory: OrderStatusHistoryEntry[];
}

export interface RestaurantSettings {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  openingHours: string;
  acceptOnlineOrders: boolean;
  deliveryEnabled: boolean;
  codEnabled: boolean;
  razorpayEnabled: boolean;
}

export interface DeliverySettings {
  freeDeliveryMinOrder: number;
  freeDeliveryRadiusKm: number;
  perKmCharge: number;
  maxDeliveryRadiusKm: number;
  chargeRule: 'ALL_KM' | 'BEYOND_FREE_RADIUS';
}

export interface StaffMember {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
}

export interface WhatsAppConfig {
  id: string;
  accountSid?: string;
  authToken?: string;
  fromNumber?: string;
  ownerNumber: string;
  kitchenStaffNumber?: string;
  deliveryStaffNumber?: string;
  isEnabled: boolean;
  updatedAt: string;
}

export interface CustomerProfile {
  name: string;
  phone: string;
}

export * from './mockData';
