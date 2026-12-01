import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Mic,
  PackageOpen,
  Phone,
  Replace,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  Distributor,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SuggestedAlternative,
  WhatsAppNotification,
} from '../types/domain';
import { formatINR } from '../utils/voiceParser';
import { OrderStatusTimeline, StatusBadge } from './StatusBadge';

interface DistributorDashboardProps {
  distributor: Distributor;
  orders: Order[];
  products: Product[];
  notifications: WhatsAppNotification[];
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  onSuggestAlternative: (
    orderId: string,
    itemId: string,
    alternative: SuggestedAlternative
  ) => void;
  onMarkNotificationsRead: () => void;
}

const NEXT_STATUS_ACTION: Partial<
  Record<OrderStatus, { next: OrderStatus; label: string; style: string }>
> = {
  ACCEPTED: {
    next: 'PROCESSING',
    label: 'Start Processing',
    style: 'bg-indigo-600 hover:bg-indigo-700 text-white',
  },
  PROCESSING: {
    next: 'DISPATCHED',
    label: 'Mark Dispatched',
    style: 'bg-violet-600 hover:bg-violet-700 text-white',
  },
  DISPATCHED: {
    next: 'DELIVERED',
    label: 'Mark Delivered',
    style: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
};

export const DistributorDashboard: React.FC<DistributorDashboardProps> = ({
  distributor,
  orders,
  products,
  notifications,
  selectedOrderId,
  onSelectOrder,
  onUpdateStatus,
  onSuggestAlternative,
  onMarkNotificationsRead,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'ACTIVE' | 'COMPLETED'>('ALL');
  const [noteInput, setNoteInput] = useState('');
  const [editingAltItemId, setEditingAltItemId] = useState<string | null>(null);
  const [altProductId, setAltProductId] = useState<string>('');
  const [altNote, setAltNote] = useState<string>('');

  const inStockProducts = useMemo(() => products.filter((p) => p.inStock), [products]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (filter === 'PENDING') return order.status === 'PENDING';
      if (filter === 'ACTIVE')
        return ['ACCEPTED', 'PROCESSING', 'DISPATCHED'].includes(order.status);
      if (filter === 'COMPLETED')
        return ['DELIVERED', 'REJECTED'].includes(order.status);
      return true;
    });
  }, [orders, filter]);

  const activeOrder = useMemo(() => {
    return (
      orders.find((o) => o.id === selectedOrderId) ??
      filteredOrders[0] ??
      orders[0] ??
      null
    );
  }, [orders, filteredOrders, selectedOrderId]);

  const metrics = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'PENDING').length;
    const active = orders.filter((o) =>
      ['ACCEPTED', 'PROCESSING', 'DISPATCHED'].includes(o.status)
    ).length;
    const delivered = orders.filter((o) => o.status === 'DELIVERED').length;
    return { pending, active, delivered };
  }, [orders]);

  const unreadNotifications = notifications.filter((n) => !n.read);

  const openAlternativePicker = (item: OrderItem) => {
    const originalProduct = products.find((p) => p.id === item.productId);
    const defaultAltId =
      originalProduct?.suggestedAlternativeId ?? inStockProducts[0]?.id ?? '';
    setEditingAltItemId(item.id);
    setAltProductId(defaultAltId);
    setAltNote(
      item.inStock
        ? ''
        : `${item.productName} is currently unavailable; ready-to-dispatch alternative.`
    );
  };

  const handleSaveAlternative = (orderId: string, itemId: string) => {
    const chosen = products.find((p) => p.id === altProductId);
    if (!chosen) return;
    onSuggestAlternative(orderId, itemId, {
      productId: chosen.id,
      productName: chosen.name,
      unit: chosen.unit,
      wholesalePrice: chosen.wholesalePrice,
      note: altNote.trim() || undefined,
    });
    setEditingAltItemId(null);
    setAltNote('');
  };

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
      {/* Header & Summary KPIs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              Distributor Operations Desk
            </span>
            <h1 className="mt-2 font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
              {distributor.businessName}
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Managed by {distributor.ownerName} • {distributor.area}, {distributor.city}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-center">
              <div className="font-display text-xl font-extrabold text-amber-700">
                {metrics.pending}
              </div>
              <div className="text-[11px] font-semibold text-amber-800">Pending</div>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-center">
              <div className="font-display text-xl font-extrabold text-indigo-700">
                {metrics.active}
              </div>
              <div className="text-[11px] font-semibold text-indigo-800">In Progress</div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-center">
              <div className="font-display text-xl font-extrabold text-emerald-700">
                {metrics.delivered}
              </div>
              <div className="text-[11px] font-semibold text-emerald-800">Delivered</div>
            </div>
          </div>
        </div>
      </section>

      {/* Unread WhatsApp-style Notification Inbox */}
      {unreadNotifications.length > 0 && (
        <section className="rounded-2xl border border-emerald-200 bg-[#ECE5DD]/60 p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-[#075E54]">
              <MessageCircle className="h-4 w-4 text-[#128C7E]" />
              <span>Incoming WhatsApp-Style Alerts ({unreadNotifications.length})</span>
            </div>
            <button
              type="button"
              onClick={onMarkNotificationsRead}
              className="text-xs font-semibold text-[#075E54] hover:underline"
            >
              Mark all read
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {unreadNotifications.map((notif) => (
              <div
                key={notif.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    New order received from {notif.shopkeeperName}.
                  </p>
                  <p className="truncate text-xs text-slate-600">
                    {notif.orderNumber}: {notif.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectOrder(notif.orderId);
                    onMarkNotificationsRead();
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#128C7E] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#075E54]"
                >
                  Open <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'PENDING', 'ACTIVE', 'COMPLETED'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              filter === tab
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab === 'ALL'
              ? `All Orders (${orders.length})`
              : tab === 'PENDING'
                ? `Pending (${metrics.pending})`
                : tab === 'ACTIVE'
                  ? `Active (${metrics.active})`
                  : `Completed (${orders.length - metrics.pending - metrics.active})`}
          </button>
        ))}
      </div>

      {/* Master-Detail Order Management */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Incoming Orders List */}
        <div className="space-y-3 lg:col-span-5">
          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No orders in this filter.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const isSelected = activeOrder?.id === order.id;
              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    onSelectOrder(order.id);
                    setEditingAltItemId(null);
                  }}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-slate-900">
                          {order.orderNumber}
                        </span>
                        <StatusBadge status={order.status} size="sm" />
                      </div>
                      <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                        <Store className="h-3.5 w-3.5 text-slate-400" />
                        {order.shopkeeperName}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-base font-extrabold text-slate-900">
                        {formatINR(order.estimatedTotal)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.items.length} item{order.items.length > 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate">
                      {order.items.map((i) => `${i.quantity} ${i.unit} ${i.productName}`).join(', ')}
                    </span>
                    <span className="ml-2 shrink-0">{formatTime(order.createdAt)}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Order Detail & Actions */}
        <div className="lg:col-span-7">
          {activeOrder ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-xl font-extrabold text-slate-900">
                      {activeOrder.orderNumber}
                    </h2>
                    <StatusBadge status={activeOrder.status} />
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-slate-600 sm:text-sm">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <Store className="h-4 w-4 text-emerald-600" />
                      <span>{activeOrder.shopkeeperName}</span>
                      <span className="font-normal text-slate-500">
                        ({activeOrder.shopkeeperOwner})
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {activeOrder.shopkeeperArea}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" /> {activeOrder.shopkeeperPhone}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-medium text-slate-500">Estimated Total</div>
                  <div className="font-display text-2xl font-extrabold text-slate-900">
                    {formatINR(activeOrder.estimatedTotal)}
                  </div>
                </div>
              </div>

              {/* Status Pipeline */}
              <div className="mt-4 rounded-2xl bg-slate-50 p-3">
                <OrderStatusTimeline status={activeOrder.status} />
              </div>

              {activeOrder.voiceTranscript && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-600">
                  <Mic className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <div>
                    <span className="font-semibold text-slate-800">Shopkeeper Voice Note:</span>{' '}
                    &ldquo;{activeOrder.voiceTranscript}&rdquo;
                  </div>
                </div>
              )}

              {/* Order Items & Alternative Suggestions */}
              <div className="mt-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Order Items ({activeOrder.items.length})
                </h3>
                {activeOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-3.5 ${
                      !item.inStock && !item.suggestedAlternative
                        ? 'border-amber-200 bg-amber-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            {item.productName}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                            {item.quantity} {item.unit}
                          </span>
                          {!item.inStock && !item.suggestedAlternative && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                              <AlertTriangle className="h-3 w-3" /> Out of stock
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.unitPrice > 0
                            ? `${formatINR(item.unitPrice)} / ${item.unit}`
                            : 'Custom item — quote price on confirmation'}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-display text-sm font-bold text-slate-900">
                          {item.totalPrice > 0 ? formatINR(item.totalPrice) : '—'}
                        </span>
                        {activeOrder.status !== 'DELIVERED' &&
                          activeOrder.status !== 'REJECTED' && (
                            <button
                              type="button"
                              onClick={() => openAlternativePicker(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
                            >
                              <Replace className="h-3.5 w-3.5" />
                              {item.suggestedAlternative
                                ? 'Change Alternative'
                                : 'Suggest Alternative'}
                            </button>
                          )}
                      </div>
                    </div>

                    {item.suggestedAlternative && (
                      <div className="mt-2.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900">
                        <span className="font-bold">Suggested Alternative:</span>{' '}
                        {item.suggestedAlternative.productName} (
                        {formatINR(item.suggestedAlternative.wholesalePrice)}/
                        {item.suggestedAlternative.unit})
                        {item.suggestedAlternative.note && (
                          <span className="block text-sky-700">
                            Note: {item.suggestedAlternative.note}
                          </span>
                        )}
                      </div>
                    )}

                    {editingAltItemId === item.id && (
                      <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                        <div className="text-xs font-bold text-slate-700">
                          Select an in-stock alternative for {item.productName}:
                        </div>
                        <select
                          value={altProductId}
                          onChange={(e) => setAltProductId(e.target.value)}
                          aria-label="Choose alternative product"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none"
                        >
                          {inStockProducts.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({formatINR(p.wholesalePrice)}/{p.unit})
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={altNote}
                          onChange={(e) => setAltNote(e.target.value)}
                          placeholder="Optional message for shopkeeper..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingAltItemId(null)}
                            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveAlternative(activeOrder.id, item.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                          >
                            <Check className="h-3.5 w-3.5" /> Save Alternative
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Distributor Note & Status Actions */}
              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <div>
                  <label
                    htmlFor="distributor-note"
                    className="block text-xs font-semibold text-slate-600"
                  >
                    Note for Shopkeeper (e.g. dispatch timing or stock update)
                  </label>
                  <input
                    id="distributor-note"
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={
                      activeOrder.distributorNote ??
                      'e.g. Packing now — will dispatch in the 5 PM local market van'
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                {activeOrder.distributorNote && (
                  <p className="text-xs text-slate-500">
                    Current saved note: <span className="font-medium">{activeOrder.distributorNote}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  {activeOrder.status === 'PENDING' && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateStatus(
                            activeOrder.id,
                            'ACCEPTED',
                            noteInput.trim() || 'Order accepted. Preparing your wholesale bill.'
                          );
                          setNoteInput('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Accept Order
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateStatus(
                            activeOrder.id,
                            'REJECTED',
                            noteInput.trim() || 'Unable to fulfil order at this time.'
                          );
                          setNoteInput('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject Order
                      </button>
                    </div>
                  )}

                  {NEXT_STATUS_ACTION[activeOrder.status] && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          const action = NEXT_STATUS_ACTION[activeOrder.status]!;
                          onUpdateStatus(
                            activeOrder.id,
                            action.next,
                            noteInput.trim() || undefined
                          );
                          setNoteInput('');
                        }}
                        className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-sm transition ${
                          NEXT_STATUS_ACTION[activeOrder.status]!.style
                        }`}
                      >
                        {activeOrder.status === 'ACCEPTED' && <PackageOpen className="h-4 w-4" />}
                        {activeOrder.status === 'PROCESSING' && <Truck className="h-4 w-4" />}
                        {activeOrder.status === 'DISPATCHED' && <CheckCircle2 className="h-4 w-4" />}
                        <span>{NEXT_STATUS_ACTION[activeOrder.status]!.label}</span>
                      </button>
                    </div>
                  )}

                  {activeOrder.status === 'DELIVERED' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Order fulfilled and delivered.
                    </span>
                  )}

                  <span className="text-[11px] text-slate-400">
                    Distributor arranges own local dispatch
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Select an order from the left to inspect details and update its status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
