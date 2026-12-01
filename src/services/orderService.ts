import {
  INITIAL_ORDERS,
  MOCK_DISTRIBUTOR,
  MOCK_PRODUCTS,
  MOCK_SHOPKEEPER,
} from '../data/mockData';
import {
  Distributor,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  Shopkeeper,
  SuggestedAlternative,
  WhatsAppNotification,
} from '../types/domain';
import { calculateOrderTotal, formatINR } from '../utils/voiceParser';

const STORAGE_KEYS = {
  ORDERS: 'voiceinn_orders_v1',
  NOTIFICATIONS: 'voiceinn_notifications_v1',
};

/**
 * Modular data/service layer designed to mirror future Java Spring Boot REST endpoints:
 * - GET    /api/products
 * - GET    /api/orders
 * - POST   /api/orders
 * - PATCH  /api/orders/{id}/status
 * - POST   /api/orders/{id}/items/{itemId}/alternative
 */
export const voiceInnService = {
  getProducts(): Product[] {
    return MOCK_PRODUCTS;
  },

  getShopkeeper(): Shopkeeper {
    return MOCK_SHOPKEEPER;
  },

  getDistributor(): Distributor {
    return MOCK_DISTRIBUTOR;
  },

  loadOrders(): Order[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (raw) {
        const parsed = JSON.parse(raw) as Order[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial mock orders
    }
    return INITIAL_ORDERS;
  },

  saveOrders(orders: Order[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors in prototype
    }
  },

  loadNotifications(): WhatsAppNotification[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (raw) {
        const parsed = JSON.parse(raw) as WhatsAppNotification[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return [];
  },

  saveNotifications(notifications: WhatsAppNotification[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    } catch {
      // Ignore
    }
  },

  createOrder(params: {
    items: OrderItem[];
    voiceTranscript?: string;
    languageHint?: 'en-IN' | 'hi-IN';
  }): { order: Order; notification: WhatsAppNotification } {
    const now = new Date().toISOString();
    const orderNumber = `VIN-${Math.floor(1050 + Math.random() * 8900)}`;
    const estimatedTotal = calculateOrderTotal(params.items);

    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      shopkeeperId: MOCK_SHOPKEEPER.id,
      shopkeeperName: MOCK_SHOPKEEPER.storeName,
      shopkeeperOwner: MOCK_SHOPKEEPER.ownerName,
      shopkeeperPhone: MOCK_SHOPKEEPER.phone,
      shopkeeperArea: MOCK_SHOPKEEPER.area,
      distributorId: MOCK_DISTRIBUTOR.id,
      items: params.items,
      estimatedTotal,
      status: 'PENDING',
      voiceTranscript: params.voiceTranscript,
      languageHint: params.languageHint,
      createdAt: now,
      updatedAt: now,
    };

    const previewItems = params.items
      .slice(0, 3)
      .map((i) => `${i.quantity} ${i.unit} ${i.productName}`)
      .join(', ');
    const extraCount = params.items.length > 3 ? ` +${params.items.length - 3} more` : '';

    const notification: WhatsAppNotification = {
      id: `notif-${Date.now()}`,
      orderId: order.id,
      orderNumber: order.orderNumber,
      shopkeeperName: order.shopkeeperName,
      summary: `${previewItems}${extraCount} • Est. ${formatINR(estimatedTotal)}`,
      itemCount: params.items.length,
      estimatedTotal,
      createdAt: now,
      read: false,
    };

    return { order, notification };
  },

  applyAlternativeSuggestion(
    order: Order,
    itemId: string,
    alternative: SuggestedAlternative
  ): Order {
    const updatedItems = order.items.map((item) => {
      if (item.id !== itemId) return item;
      const newTotal = Math.round(item.quantity * alternative.wholesalePrice);
      return {
        ...item,
        unitPrice: alternative.wholesalePrice,
        totalPrice: newTotal,
        suggestedAlternative: alternative,
      };
    });

    return {
      ...order,
      items: updatedItems,
      estimatedTotal: calculateOrderTotal(updatedItems),
      updatedAt: new Date().toISOString(),
    };
  },

  updateOrderStatus(order: Order, status: OrderStatus, distributorNote?: string): Order {
    return {
      ...order,
      status,
      distributorNote: distributorNote ?? order.distributorNote,
      updatedAt: new Date().toISOString(),
    };
  },
};
