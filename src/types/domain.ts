export type UserRole = 'SHOPKEEPER' | 'DISTRIBUTOR';

export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PROCESSING'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'REJECTED';

export type ProductCategory =
  | 'Grains & Staples'
  | 'Snacks & Beverages'
  | 'Spices & Masala'
  | 'Oils & Dairy'
  | 'Household';

export interface Product {
  id: string;
  sku: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  unit: string;
  allowedUnits: string[];
  wholesalePrice: number;
  mrp: number;
  inStock: boolean;
  stockNote?: string;
  aliases: string[];
  suggestedAlternativeId?: string;
}

export interface Distributor {
  id: string;
  businessName: string;
  ownerName: string;
  city: string;
  area: string;
  phone: string;
  responseSla: string;
  verified: boolean;
}

export interface Shopkeeper {
  id: string;
  storeName: string;
  ownerName: string;
  city: string;
  area: string;
  phone: string;
  connectedDistributorId: string;
}

export interface SuggestedAlternative {
  productId: string;
  productName: string;
  unit: string;
  wholesalePrice: number;
  note?: string;
}

export interface OrderItem {
  id: string;
  productId?: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  inStock: boolean;
  isUnlisted?: boolean;
  suggestedAlternative?: SuggestedAlternative;
}

export interface Order {
  id: string;
  orderNumber: string;
  shopkeeperId: string;
  shopkeeperName: string;
  shopkeeperOwner: string;
  shopkeeperPhone: string;
  shopkeeperArea: string;
  distributorId: string;
  items: OrderItem[];
  estimatedTotal: number;
  status: OrderStatus;
  voiceTranscript?: string;
  languageHint?: 'en-IN' | 'hi-IN';
  createdAt: string;
  updatedAt: string;
  distributorNote?: string;
}

export interface WhatsAppNotification {
  id: string;
  orderId: string;
  orderNumber: string;
  shopkeeperName: string;
  summary: string;
  itemCount: number;
  estimatedTotal: number;
  createdAt: string;
  read: boolean;
}
