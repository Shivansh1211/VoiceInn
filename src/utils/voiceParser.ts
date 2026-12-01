import { OrderItem, Product } from '../types/domain';

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const WORD_NUMBERS: Record<string, number> = {
  ek: 1,
  one: 1,
  a: 1,
  एक: 1,
  do: 2,
  two: 2,
  दो: 2,
  teen: 3,
  three: 3,
  तीन: 3,
  char: 4,
  chaar: 4,
  four: 4,
  चार: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  पांच: 5,
  पाँच: 5,
  chhe: 6,
  che: 6,
  six: 6,
  छह: 6,
  saat: 7,
  seven: 7,
  सात: 7,
  aath: 8,
  eight: 8,
  आठ: 8,
  nau: 9,
  nine: 9,
  नौ: 9,
  das: 10,
  ten: 10,
  दस: 10,
  barah: 12,
  twelve: 12,
  pandrah: 15,
  fifteen: 15,
  bees: 20,
  bis: 20,
  twenty: 20,
  बीस: 20,
  pachees: 25,
  pachis: 25,
  twentyfive: 25,
  tees: 30,
  thirty: 30,
  pachas: 50,
  fifty: 50,
  sau: 100,
  hundred: 100,
};

const UNIT_MAP: Record<string, string> = {
  kg: 'kg',
  kgs: 'kg',
  kilo: 'kg',
  kilos: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  किलो: 'kg',
  g: 'g',
  gm: 'g',
  gms: 'g',
  gram: 'g',
  grams: 'g',
  ग्राम: 'g',
  bag: 'bags',
  bags: 'bags',
  bori: 'bags',
  bora: 'bags',
  बोरी: 'bags',
  बैग: 'bags',
  packet: 'packets',
  packets: 'packets',
  pkt: 'packets',
  pkts: 'packets',
  pack: 'packets',
  packs: 'packets',
  pouch: 'packets',
  pouches: 'packets',
  पैकेट: 'packets',
  box: 'boxes',
  boxes: 'boxes',
  carton: 'boxes',
  cartons: 'boxes',
  peti: 'boxes',
  पेटी: 'boxes',
  litre: 'litre',
  litres: 'litre',
  liter: 'litre',
  liters: 'litre',
  ltr: 'litre',
  l: 'litre',
  लीटर: 'litre',
  bottle: 'bottles',
  bottles: 'bottles',
  btl: 'bottles',
  बोतल: 'bottles',
  piece: 'pcs',
  pieces: 'pcs',
  pcs: 'pcs',
  pc: 'pcs',
  nag: 'pcs',
  dozen: 'dozen',
  darjan: 'dozen',
};

const FILLER_WORDS = new Set([
  'mujhe',
  'mujhko',
  'humko',
  'hame',
  'hamein',
  'chahiye',
  'chahie',
  'chaahiye',
  'chahiye.',
  'bhejo',
  'bhej',
  'do',
  'dedo',
  'dena',
  'dijiye',
  'please',
  'plz',
  'bhai',
  'bhaiya',
  'ji',
  'sir',
  'order',
  'karna',
  'hai',
  'send',
  'need',
  'want',
  'give',
  'me',
  'of',
  'the',
  'ka',
  'ki',
  'ke',
  'tha',
  'मुझे',
  'चाहिए',
  'भेजो',
  'देना',
  'और',
]);

function normalizeTranscript(raw: string): string {
  let normalized = raw.trim();
  for (const [dev, ascii] of Object.entries(DEVANAGARI_DIGITS)) {
    normalized = normalized.split(dev).join(ascii);
  }
  return normalized
    .replace(/[।|]/g, ',')
    .replace(/\s+(aur|and|plus|with|और)\s+/gi, ', ')
    .replace(/[;\n]+/g, ', ');
}

function findMatchingProduct(phrase: string, catalogue: Product[]): Product | undefined {
  const clean = phrase.toLowerCase().trim();
  if (!clean) return undefined;

  let bestProduct: Product | undefined;
  let bestScore = 0;

  for (const product of catalogue) {
    const candidates = [
      product.shortName.toLowerCase(),
      product.name.toLowerCase(),
      ...product.aliases.map((a) => a.toLowerCase()),
    ];

    for (const alias of candidates) {
      if (clean === alias) {
        return product;
      }
      if (clean.includes(alias) && alias.length > bestScore) {
        bestScore = alias.length;
        bestProduct = product;
      } else if (alias.includes(clean) && clean.length >= 3 && clean.length > bestScore) {
        bestScore = clean.length;
        bestProduct = product;
      }
    }
  }

  return bestProduct;
}

function toTitleCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function parseSingleClause(clause: string, catalogue: Product[], index: number): OrderItem | null {
  const cleanedTokens = clause
    .replace(/[.!?]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (cleanedTokens.length === 0) return null;

  let quantity: number | null = null;
  let unit: string | null = null;
  const remainingWords: string[] = [];

  for (let i = 0; i < cleanedTokens.length; i++) {
    const rawToken = cleanedTokens[i];
    const lower = rawToken.toLowerCase();

    // Handle attached qty+unit like "5kg" or "20pkts"
    const attachedMatch = lower.match(/^(\d+(?:\.\d+)?)([a-z\u0900-\u097f]+)$/i);
    if (attachedMatch && quantity === null) {
      const parsedNum = Number(attachedMatch[1]);
      const maybeUnit = UNIT_MAP[attachedMatch[2].toLowerCase()];
      if (!Number.isNaN(parsedNum) && parsedNum > 0) {
        quantity = parsedNum;
        if (maybeUnit) {
          unit = maybeUnit;
          continue;
        }
      }
    }

    // Numeric quantity
    if (quantity === null && /^\d+(?:\.\d+)?$/.test(lower)) {
      const val = Number(lower);
      if (val > 0) {
        quantity = val;
        continue;
      }
    }

    // Word number ("five", "paanch") - only treat 'do' as 2 when followed by unit or product, not trailing "bhej do"
    if (quantity === null && WORD_NUMBERS[lower] !== undefined) {
      const isTrailingHindiDo = lower === 'do' && i === cleanedTokens.length - 1;
      if (!isTrailingHindiDo) {
        quantity = WORD_NUMBERS[lower];
        continue;
      }
    }

    // Unit match
    if (unit === null && UNIT_MAP[lower] && quantity !== null) {
      unit = UNIT_MAP[lower];
      continue;
    }

    // Ignore conversational fillers
    if (FILLER_WORDS.has(lower)) {
      continue;
    }

    remainingWords.push(rawToken);
  }

  const productPhrase = remainingWords.join(' ').trim();
  if (!productPhrase) return null;

  const matchedProduct = findMatchingProduct(productPhrase, catalogue);
  const resolvedQty = quantity ?? 1;

  if (matchedProduct) {
    const resolvedUnit = unit ?? matchedProduct.unit;
    const unitPrice = matchedProduct.wholesalePrice;
    return {
      id: `draft-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
      productId: matchedProduct.id,
      productName: matchedProduct.shortName,
      quantity: resolvedQty,
      unit: resolvedUnit,
      unitPrice,
      totalPrice: Math.round(resolvedQty * unitPrice),
      inStock: matchedProduct.inStock,
    };
  }

  // Fallback for spoken products outside catalogue
  const resolvedUnit = unit ?? 'units';
  return {
    id: `draft-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    productName: toTitleCase(productPhrase),
    quantity: resolvedQty,
    unit: resolvedUnit,
    unitPrice: 0,
    totalPrice: 0,
    inStock: true,
    isUnlisted: true,
  };
}

export function parseVoiceOrder(transcript: string, catalogue: Product[]): OrderItem[] {
  if (!transcript.trim()) return [];
  const normalized = normalizeTranscript(transcript);
  const clauses = normalized
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  const parsedItems: OrderItem[] = [];
  clauses.forEach((clause, idx) => {
    const item = parseSingleClause(clause, catalogue, idx);
    if (item) {
      // Merge duplicate product + unit entries cleanly
      const existing = parsedItems.find(
        (p) =>
          p.productName.toLowerCase() === item.productName.toLowerCase() &&
          p.unit === item.unit
      );
      if (existing) {
        existing.quantity += item.quantity;
        existing.totalPrice = Math.round(existing.quantity * existing.unitPrice);
      } else {
        parsedItems.push(item);
      }
    }
  });

  return parsedItems;
}

export function calculateOrderTotal(items: OrderItem[]): number {
  return items.reduce((sum, item) => sum + item.totalPrice, 0);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function singularizeUnit(unit: string): string {
  const map: Record<string, string> = {
    bags: 'bag',
    packets: 'packet',
    boxes: 'box',
    bottles: 'bottle',
    litres: 'litre',
    units: 'unit',
  };
  return map[unit] ?? unit;
}
