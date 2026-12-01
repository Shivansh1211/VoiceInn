import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { OrderItem, Product } from '../types/domain';
import { calculateOrderTotal, formatINR, singularizeUnit } from '../utils/voiceParser';

interface OrderReviewCardProps {
  items: OrderItem[];
  voiceTranscript?: string;
  catalogue: Product[];
  onUpdateItems: (items: OrderItem[]) => void;
  onConfirmOrder: () => void;
  onClearDraft: () => void;
}

export const OrderReviewCard: React.FC<OrderReviewCardProps> = ({
  items,
  voiceTranscript,
  catalogue,
  onUpdateItems,
  onConfirmOrder,
  onClearDraft,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(catalogue[0]?.id ?? '');
  const [addQuantity, setAddQuantity] = useState<number>(1);

  const estimatedTotal = calculateOrderTotal(items);

  const handleQuantityChange = (itemId: string, nextQty: number) => {
    if (nextQty <= 0) {
      onUpdateItems(items.filter((i) => i.id !== itemId));
      return;
    }
    onUpdateItems(
      items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              quantity: nextQty,
              totalPrice: Math.round(nextQty * item.unitPrice),
            }
          : item
      )
    );
  };

  const handleUnitChange = (itemId: string, nextUnit: string) => {
    onUpdateItems(
      items.map((item) => (item.id === itemId ? { ...item, unit: nextUnit } : item))
    );
  };

  const handleRemoveItem = (itemId: string) => {
    onUpdateItems(items.filter((i) => i.id !== itemId));
  };

  const handleAddCatalogueItem = (e: React.FormEvent) => {
    e.preventDefault();
    const product = catalogue.find((p) => p.id === selectedProductId);
    if (!product || addQuantity <= 0) return;

    const existing = items.find((i) => i.productId === product.id && i.unit === product.unit);
    if (existing) {
      handleQuantityChange(existing.id, existing.quantity + addQuantity);
    } else {
      const newItem: OrderItem = {
        id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: product.id,
        productName: product.shortName,
        quantity: addQuantity,
        unit: product.unit,
        unitPrice: product.wholesalePrice,
        totalPrice: Math.round(addQuantity * product.wholesalePrice),
        inStock: product.inStock,
      };
      onUpdateItems([...items, newItem]);
    }
    setAddQuantity(1);
  };

  const hasOutOfStock = items.some((i) => !i.inStock);

  return (
    <section
      aria-label="Review Order"
      className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-md shadow-emerald-950/5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Review Structured Order
            </h2>
          </div>
          {voiceTranscript && (
            <p className="mt-1.5 text-xs text-slate-500">
              From speech: <span className="font-medium text-slate-700">&ldquo;{voiceTranscript}&rdquo;</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClearDraft}
          className="text-xs font-semibold text-slate-500 hover:text-rose-600"
        >
          Clear Draft
        </button>
      </div>

      {hasOutOfStock && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            One or more items are currently marked out of stock. You can still submit the order and
            the distributor can suggest an alternative.
          </span>
        </div>
      )}

      {/* Structured Items Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[460px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-2.5 pr-3">Product</th>
              <th className="py-2.5 px-3">Quantity</th>
              <th className="py-2.5 px-3">Unit</th>
              <th className="py-2.5 px-3 text-right">Est. Price</th>
              <th className="py-2.5 pl-2 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const catalogMatch = catalogue.find((p) => p.id === item.productId);
              const unitOptions = catalogMatch
                ? Array.from(new Set([item.unit, ...catalogMatch.allowedUnits]))
                : [item.unit, 'kg', 'bags', 'packets', 'boxes', 'litre'];

              return (
                <tr key={item.id} className="group">
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-slate-900">{item.productName}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                      {item.isUnlisted ? (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                          Custom request (price confirmed by distributor)
                        </span>
                      ) : (
                        <span className="text-slate-500">
                          {formatINR(item.unitPrice)} /{' '}
                          {singularizeUnit(catalogMatch?.unit ?? item.unit)}
                        </span>
                      )}
                      {!item.inStock && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          Out of stock
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        aria-label={`Decrease ${item.productName} quantity`}
                        className="p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          handleQuantityChange(item.id, Math.max(1, Number(e.target.value) || 1))
                        }
                        aria-label={`${item.productName} quantity`}
                        className="w-12 bg-transparent text-center text-sm font-semibold text-slate-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        aria-label={`Increase ${item.productName} quantity`}
                        className="p-1.5 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <select
                      value={item.unit}
                      onChange={(e) => handleUnitChange(item.id, e.target.value)}
                      aria-label={`${item.productName} unit`}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none"
                    >
                      {unitOptions.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-3 text-right font-semibold text-slate-900">
                    {item.isUnlisted ? '—' : formatINR(item.totalPrice)}
                  </td>
                  <td className="py-3 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Remove ${item.productName}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add More Items */}
      <form
        onSubmit={handleAddCatalogueItem}
        className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-3"
      >
        <span className="text-xs font-semibold text-slate-600">Add more items:</span>
        <select
          value={selectedProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
          aria-label="Select product to add"
          className="min-w-[180px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none"
        >
          {catalogue.map((p) => (
            <option key={p.id} value={p.id}>
              {p.shortName} ({formatINR(p.wholesalePrice)}/{p.unit})
              {!p.inStock ? ' — Out of Stock' : ''}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          value={addQuantity}
          onChange={(e) => setAddQuantity(Math.max(1, Number(e.target.value) || 1))}
          aria-label="Quantity to add"
          className="w-16 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-center text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-900"
        >
          <Plus className="h-3.5 w-3.5" /> Add Item
        </button>
      </form>

      {/* Summary & Explicit Confirm CTA */}
      <div className="mt-5 flex flex-col items-stretch justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-medium text-slate-500">
            Estimated Wholesale Total ({items.length} item{items.length > 1 ? 's' : ''})
          </span>
          <div className="font-display text-2xl font-extrabold text-slate-900">
            {formatINR(estimatedTotal)}
          </div>
        </div>

        <button
          type="button"
          onClick={onConfirmOrder}
          disabled={items.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span>Confirm Order</span>
        </button>
      </div>
    </section>
  );
};
