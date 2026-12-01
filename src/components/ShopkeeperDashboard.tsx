import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  History,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Distributor, Order, OrderItem, Product, Shopkeeper } from '../types/domain';
import { formatINR } from '../utils/voiceParser';
import { OrderReviewCard } from './OrderReviewCard';
import { ProductCatalogue } from './ProductCatalogue';
import { OrderStatusTimeline, StatusBadge } from './StatusBadge';
import { VoiceOrderPanel } from './VoiceOrderPanel';

interface ShopkeeperDashboardProps {
  shopkeeper: Shopkeeper;
  distributor: Distributor;
  products: Product[];
  orders: Order[];
  draftItems: OrderItem[];
  draftTranscript?: string;
  lastPlacedOrderNumber: string | null;
  onTranscriptParsed: (transcript: string, languageHint: 'en-IN' | 'hi-IN') => void;
  onUpdateDraftItems: (items: OrderItem[]) => void;
  onClearDraft: () => void;
  onConfirmOrder: () => void;
  onAddProductToDraft: (product: Product) => void;
  onReorderItems: (order: Order) => void;
  onSwitchToDistributor: () => void;
}

export const ShopkeeperDashboard: React.FC<ShopkeeperDashboardProps> = ({
  shopkeeper,
  distributor,
  products,
  orders,
  draftItems,
  draftTranscript,
  lastPlacedOrderNumber,
  onTranscriptParsed,
  onUpdateDraftItems,
  onClearDraft,
  onConfirmOrder,
  onAddProductToDraft,
  onReorderItems,
  onSwitchToDistributor,
}) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'catalogue'>('orders');
  const [orderFilter, setOrderFilter] = useState<'recent' | 'all'>('recent');

  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);
  const displayedOrders = orderFilter === 'recent' ? recentOrders : orders;

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Connected Distributor Card */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" /> Shopkeeper Portal
            </span>
            <h1 className="mt-2.5 font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
              Namaste, {shopkeeper.ownerName} 👋
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Ordering for <span className="font-semibold text-slate-900">{shopkeeper.storeName}</span>{' '}
              • {shopkeeper.area}, {shopkeeper.city}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-slate-400" /> {shopkeeper.phone}
            </span>
            <span className="inline-flex items-center gap-1">
              <Package className="h-3.5 w-3.5 text-slate-400" /> {orders.length} total orders
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Connected Distributor
              </span>
              {distributor.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified Partner
                </span>
              )}
            </div>
            <div className="mt-2 flex items-start gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {distributor.businessName}
                </h2>
                <p className="text-xs text-slate-500">
                  Contact: {distributor.ownerName} • {distributor.phone}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" /> {distributor.area}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <Clock className="h-3.5 w-3.5" /> {distributor.responseSla}
            </span>
          </div>
        </div>
      </section>

      {/* Visual Centre: Speak Your Order */}
      <VoiceOrderPanel onTranscriptParsed={onTranscriptParsed} />

      {/* Confirmation Feedback Banner */}
      {lastPlacedOrderNumber && draftItems.length === 0 && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-bold">
                Order {lastPlacedOrderNumber} confirmed &amp; sent to {distributor.businessName}!
              </p>
              <p className="text-xs text-emerald-800">
                A WhatsApp-style alert has been sent to the distributor. Switch to the Distributor
                Dashboard to accept and update its status.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchToDistributor}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            <span>Open Distributor View</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Structured Draft Order Review */}
      {draftItems.length > 0 && (
        <OrderReviewCard
          items={draftItems}
          voiceTranscript={draftTranscript}
          catalogue={products}
          onUpdateItems={onUpdateDraftItems}
          onConfirmOrder={onConfirmOrder}
          onClearDraft={onClearDraft}
        />
      )}

      {/* Navigation Tabs: Orders vs Product Catalogue */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'orders'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="h-4 w-4" />
              <span>Recent &amp; Previous Orders ({orders.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('catalogue')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeTab === 'catalogue'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>Product Catalogue ({products.length})</span>
            </button>
          </div>

          {activeTab === 'orders' && orders.length > 3 && (
            <button
              type="button"
              onClick={() => setOrderFilter((prev) => (prev === 'recent' ? 'all' : 'recent'))}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              {orderFilter === 'recent'
                ? `View All Previous Orders (${orders.length})`
                : 'Show Recent 3 Orders'}
            </button>
          )}
        </div>

        {activeTab === 'orders' ? (
          <div className="space-y-4">
            {displayedOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-slate-900">
                        {order.orderNumber}
                      </span>
                      <StatusBadge status={order.status} size="sm" />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Placed {formatTime(order.createdAt)} • Updated {formatTime(order.updatedAt)}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-slate-500">Estimated Total</div>
                    <div className="font-display text-lg font-extrabold text-slate-900">
                      {formatINR(order.estimatedTotal)}
                    </div>
                  </div>
                </div>

                {/* 5-step Status Progress */}
                <div className="mt-4 rounded-xl bg-slate-50/80 px-3 py-2.5">
                  <OrderStatusTimeline status={order.status} />
                </div>

                {/* Ordered Items Summary */}
                <div className="mt-4 space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/40 px-3 py-2 text-xs sm:text-sm"
                    >
                      <div>
                        <span className="font-semibold text-slate-900">{item.productName}</span>
                        <span className="ml-2 text-slate-600">
                          — {item.quantity} {item.unit}
                        </span>
                        {item.suggestedAlternative && (
                          <div className="mt-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs text-sky-900">
                            <span className="font-bold">Distributor Suggested Alternative:</span>{' '}
                            {item.suggestedAlternative.productName} (
                            {formatINR(item.suggestedAlternative.wholesalePrice)}/
                            {item.suggestedAlternative.unit})
                            {item.suggestedAlternative.note
                              ? ` — ${item.suggestedAlternative.note}`
                              : ''}
                          </div>
                        )}
                      </div>
                      <span className="font-semibold text-slate-700">
                        {item.totalPrice > 0 ? formatINR(item.totalPrice) : 'TBD'}
                      </span>
                    </div>
                  ))}
                </div>

                {order.distributorNote && (
                  <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-900">
                    <span className="font-bold">Distributor Note:</span> {order.distributorNote}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  {order.voiceTranscript ? (
                    <span className="text-xs text-slate-500">
                      Voice: &ldquo;{order.voiceTranscript}&rdquo;
                    </span>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={() => onReorderItems(order)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reorder Items
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <ProductCatalogue products={products} onAddToOrder={onAddProductToDraft} />
        )}
      </div>
    </div>
  );
};
