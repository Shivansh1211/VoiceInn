import { useEffect, useState } from 'react';
import { DistributorDashboard } from './components/DistributorDashboard';
import { Navbar } from './components/Navbar';
import { ShopkeeperDashboard } from './components/ShopkeeperDashboard';
import { WhatsAppNotificationBanner } from './components/WhatsAppNotificationBanner';
import { INITIAL_ORDERS } from './data/mockData';
import { voiceInnService } from './services/orderService';
import {
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SuggestedAlternative,
  UserRole,
  WhatsAppNotification,
} from './types/domain';
import { parseVoiceOrder } from './utils/voiceParser';

export function App() {
  const products = voiceInnService.getProducts();
  const shopkeeper = voiceInnService.getShopkeeper();
  const distributor = voiceInnService.getDistributor();

  const [role, setRole] = useState<UserRole>('SHOPKEEPER');
  const [orders, setOrders] = useState<Order[]>(() => voiceInnService.loadOrders());
  const [notifications, setNotifications] = useState<WhatsAppNotification[]>(() =>
    voiceInnService.loadNotifications()
  );
  const [activeToast, setActiveToast] = useState<WhatsAppNotification | null>(null);
  const [selectedDistributorOrderId, setSelectedDistributorOrderId] = useState<string | null>(
    null
  );

  // Voice draft state (never submitted automatically!)
  const [draftItems, setDraftItems] = useState<OrderItem[]>([]);
  const [draftTranscript, setDraftTranscript] = useState<string | undefined>(undefined);
  const [draftLanguage, setDraftLanguage] = useState<'en-IN' | 'hi-IN'>('en-IN');
  const [lastPlacedOrderNumber, setLastPlacedOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    voiceInnService.saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    voiceInnService.saveNotifications(notifications);
  }, [notifications]);

  const handleTranscriptParsed = (transcript: string, languageHint: 'en-IN' | 'hi-IN') => {
    const parsed = parseVoiceOrder(transcript, products);
    setDraftTranscript(transcript);
    setDraftLanguage(languageHint);
    setLastPlacedOrderNumber(null);

    if (parsed.length > 0) {
      setDraftItems(parsed);
    } else {
      // If spoken phrase had no quantity/item match, create a single editable custom item so nothing is lost
      setDraftItems([
        {
          id: `custom-${Date.now()}`,
          productName: transcript,
          quantity: 1,
          unit: 'units',
          unitPrice: 0,
          totalPrice: 0,
          inStock: true,
          isUnlisted: true,
        },
      ]);
    }
  };

  const handleAddProductToDraft = (product: Product) => {
    setLastPlacedOrderNumber(null);
    setDraftItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id && i.unit === product.unit);
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id
            ? {
                ...i,
                quantity: i.quantity + 1,
                totalPrice: Math.round((i.quantity + 1) * i.unitPrice),
              }
            : i
        );
      }
      return [
        ...prev,
        {
          id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          productName: product.shortName,
          quantity: 1,
          unit: product.unit,
          unitPrice: product.wholesalePrice,
          totalPrice: product.wholesalePrice,
          inStock: product.inStock,
        },
      ];
    });
  };

  const handleConfirmOrder = () => {
    if (draftItems.length === 0) return;

    const { order, notification } = voiceInnService.createOrder({
      items: draftItems,
      voiceTranscript: draftTranscript,
      languageHint: draftLanguage,
    });

    setOrders((prev) => [order, ...prev]);
    setNotifications((prev) => [notification, ...prev]);
    setActiveToast(notification);
    setSelectedDistributorOrderId(order.id);
    setLastPlacedOrderNumber(order.orderNumber);

    setDraftItems([]);
    setDraftTranscript(undefined);
  };

  const handleReorderItems = (order: Order) => {
    const clonedItems: OrderItem[] = order.items.map((item, idx) => ({
      ...item,
      id: `reorder-${Date.now()}-${idx}`,
      suggestedAlternative: undefined,
    }));
    setDraftItems(clonedItems);
    setDraftTranscript(`Reorder from ${order.orderNumber}`);
    setLastPlacedOrderNumber(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus, note?: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? voiceInnService.updateOrderStatus(order, status, note) : order
      )
    );
  };

  const handleSuggestAlternative = (
    orderId: string,
    itemId: string,
    alternative: SuggestedAlternative
  ) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? voiceInnService.applyAlternativeSuggestion(order, itemId, alternative)
          : order
      )
    );
  };

  const handleOpenNotificationInDistributor = (notif: WhatsAppNotification) => {
    setRole('DISTRIBUTOR');
    setSelectedDistributorOrderId(notif.orderId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    setActiveToast(null);
  };

  const handleMarkNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleResetDemo = () => {
    setOrders(INITIAL_ORDERS);
    setNotifications([]);
    setActiveToast(null);
    setDraftItems([]);
    setDraftTranscript(undefined);
    setLastPlacedOrderNumber(null);
    setSelectedDistributorOrderId(INITIAL_ORDERS[0]?.id ?? null);
    setRole('SHOPKEEPER');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        role={role}
        onSwitchRole={(nextRole) => {
          setRole(nextRole);
          if (nextRole === 'DISTRIBUTOR' && activeToast) {
            setSelectedDistributorOrderId(activeToast.orderId);
          }
        }}
        unreadNotifications={unreadCount}
        onOpenNotifications={() => {
          setRole('DISTRIBUTOR');
          if (notifications[0]) {
            setSelectedDistributorOrderId(notifications[0].orderId);
          }
        }}
        onResetDemo={handleResetDemo}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {role === 'SHOPKEEPER' ? (
          <ShopkeeperDashboard
            shopkeeper={shopkeeper}
            distributor={distributor}
            products={products}
            orders={orders}
            draftItems={draftItems}
            draftTranscript={draftTranscript}
            lastPlacedOrderNumber={lastPlacedOrderNumber}
            onTranscriptParsed={handleTranscriptParsed}
            onUpdateDraftItems={setDraftItems}
            onClearDraft={() => {
              setDraftItems([]);
              setDraftTranscript(undefined);
            }}
            onConfirmOrder={handleConfirmOrder}
            onAddProductToDraft={handleAddProductToDraft}
            onReorderItems={handleReorderItems}
            onSwitchToDistributor={() => setRole('DISTRIBUTOR')}
          />
        ) : (
          <DistributorDashboard
            distributor={distributor}
            orders={orders}
            products={products}
            notifications={notifications}
            selectedOrderId={selectedDistributorOrderId}
            onSelectOrder={setSelectedDistributorOrderId}
            onUpdateStatus={handleUpdateOrderStatus}
            onSuggestAlternative={handleSuggestAlternative}
            onMarkNotificationsRead={handleMarkNotificationsRead}
          />
        )}
      </main>

      {activeToast && (
        <WhatsAppNotificationBanner
          notification={activeToast}
          onOpenInDistributor={handleOpenNotificationInDistributor}
          onDismiss={() => setActiveToast(null)}
        />
      )}
    </div>
  );
}

export default App;
