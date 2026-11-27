export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
  sortOrder?: number;
  featured?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CartItem {
  dishId: string;
  quantity: number;
}

export interface CartItemWithDish extends CartItem {
  dish: Dish;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  downpayment: number;
  balance: number;
  paymentReference: string;
  pickupDate: string;
  pickupTime: string;
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  pickupCode: string;
  specialInstructions?: string;
  customerName: string;
  customerMobile: string;
  createdAt: number;
  updatedAt: number;
}

export interface OrderItem {
  dishId: string;
  name: string;
  price: number;
  quantity: number;
}

export type OrderStatus =
  | 'Awaiting Downpayment Verification'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Completed'
  | 'Cancelled'
  | 'No-Show';

export interface StatusHistoryEntry {
  status: OrderStatus;
  timestamp: number;
  by: 'customer' | 'admin';
  reason?: string;
}

export interface User {
  id: string;
  name: string;
  mobile: string;
  email: string;
  password: string;
  role: 'customer' | 'admin';
  createdAt: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  setHydrated: (value: boolean) => void;
}

export interface RegisterData {
  name: string;
  mobile: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: number;
}

export interface Settings {
  businessName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  googleMapsUrl: string;
  hours: string;
  pickupHours: string;
  pickupCounter: string;
  facebookUrl: string;
  footerDescription: string;
  downpaymentPercentage: number;
  holdTimeMinutes: number;
  gcashNumber: string;
  gcashAccountName: string;
  gcashQrImage: string;
  mayaNumber: string;
  mayaAccountName: string;
  mayaQrImage: string;
  pickupReminders: string[];
  firstSlot: string;
  lastSlot: string;
  slotIntervalMinutes: number;
  leadTimeMinutes: number;
  daysAhead: number;
  aboutStory1: string;
  aboutStory2: string;
  mission: string;
  vision: string;
  queueExplanation: string;
}

export interface MenuState {
  dishes: Dish[];
  deletedDishIds: string[];
  categories: string[];
  isHydrated: boolean;
  addDish: (dish: Omit<Dish, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateDish: (id: string, dish: Partial<Dish>) => void;
  deleteDish: (id: string) => void;
  toggleAvailability: (id: string) => void;
  setHydrated: (value: boolean) => void;
}

export interface CartState {
  items: CartItem[];
  isOpen: boolean;
  isHydrated: boolean;
  addItem: (dishId: string) => void;
  removeItem: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setHydrated: (value: boolean) => void;
}

export interface OrderState {
  orders: Order[];
  isHydrated: boolean;
  addOrder: (orderData: Omit<Order, 'id' | 'pickupCode' | 'statusHistory' | 'createdAt' | 'updatedAt'>) => Order;
  updateOrder: (id: string, order: Partial<Order>) => void;
  updateOrderStatus: (id: string, newStatus: OrderStatus, by: 'customer' | 'admin', reason?: string) => boolean;
  cancelOrder: (id: string, reason: string, by: 'customer' | 'admin') => boolean;
  verifyDownpayment: (id: string) => boolean;
  getOrdersByUser: (userId: string) => Order[];
  getAllOrders: () => Order[];
  setHydrated: (value: boolean) => void;
}

export interface MessageState {
  messages: Message[];
  isHydrated: boolean;
  addMessage: (message: Omit<Message, 'id' | 'createdAt' | 'read'>) => void;
  markAsRead: (id: string) => void;
  deleteMessage: (id: string) => void;
  setHydrated: (value: boolean) => void;
}

export interface SettingsState {
  settings: Settings;
  isHydrated: boolean;
  updateSettings: (settings: Partial<Settings>) => void;
  setHydrated: (value: boolean) => void;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
}

export interface ToastState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}