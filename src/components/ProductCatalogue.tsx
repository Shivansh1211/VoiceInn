import React, { useMemo, useState } from 'react';
import { CheckCircle2, PackageX, Plus, Search } from 'lucide-react';
import { Product, ProductCategory } from '../types/domain';
import { formatINR, singularizeUnit } from '../utils/voiceParser';

interface ProductCatalogueProps {
  products: Product[];
  onAddToOrder?: (product: Product) => void;
}

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Grains & Staples',
  'Snacks & Beverages',
  'Spices & Masala',
  'Oils & Dairy',
  'Household',
];

export const ProductCatalogue: React.FC<ProductCatalogueProps> = ({
  products,
  onAddToOrder,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [products, search, selectedCategory]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search wholesale products (e.g. rice, atta, chips, oil)..."
            aria-label="Search wholesale catalogue"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === category
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No matching products found in distributor catalogue.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <div
              key={product.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-4 transition ${
                product.inStock
                  ? 'border-slate-200 hover:border-emerald-200 hover:shadow-sm'
                  : 'border-slate-200/80 bg-slate-50/60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {product.category}
                  </span>
                  {product.inStock ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> In Stock
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                      <PackageX className="h-3 w-3" /> Out of Stock
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 text-sm font-bold text-slate-900">{product.name}</h3>
                {product.stockNote && (
                  <p className="mt-0.5 text-xs text-slate-500">{product.stockNote}</p>
                )}
              </div>

              <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-lg font-extrabold text-slate-900">
                      {formatINR(product.wholesalePrice)}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      / {singularizeUnit(product.unit)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    MRP {formatINR(product.mrp)} • SKU {product.sku}
                  </div>
                </div>

                {onAddToOrder && (
                  <button
                    type="button"
                    onClick={() => onAddToOrder(product)}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
