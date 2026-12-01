# VoiceInn

**Just Speak. We'll Connect.**

> Built for the **Wispr Flow × Scaler Hackathon** — a voice-first B2B ordering prototype connecting local Indian Kirana shopkeepers with wholesale distributors.

---

## Overview

Kirana shopkeepers frequently place repeat wholesale orders over phone calls or fragmented chat messages, leading to missed items, manual entry errors, and delays. **VoiceInn** turns natural spoken requests in **Hindi, English, or Hinglish** into structured, reviewable wholesale orders in seconds—without changing how shopkeepers naturally communicate.

Example voice input:
> *"Mujhe 5 kg rice, 2 bags chips aur 20 masala packets chahiye."*

VoiceInn parses the speech into an editable order table with estimated wholesale totals, lets the shopkeeper verify before confirming, notifies the distributor via a WhatsApp-style alert, and keeps both sides synced across the full order lifecycle.

---

## Key Features

### 1. Shopkeeper Dashboard (Mobile-First)
- **Voice-First Ordering Hero**: Prominent **"Speak Your Order"** microphone control powered by browser `SpeechRecognition` / `webkitSpeechRecognition` with `en-IN` (Hinglish/English) and `hi-IN` (Hindi) language modes.
- **Text Fallback & Sample Prompts**: Built-in text input fallback (automatically available if Speech Recognition is unsupported) and 1-click Hinglish/Hindi sample prompts for instant testing.
- **Natural-Language Hinglish/Hindi Parser**: Extracts product names, quantities, and units (`kg`, `bags`, `packets`, `boxes`, `litre`, `bottles`, `pcs`, `dozen`), handles Devanagari digits/words and connectors (`aur`, `and`), and matches aliases (e.g., `chawal` → Rice, `cheeni` → Sugar, `chai patti` → Tea Powder).
- **Explicit Order Review (No Auto-Submit)**: Displays an editable table where shopkeepers can adjust quantities, switch units, remove items, or add more products from the catalogue before clicking **"Confirm Order"**.
- **Wholesale Product Catalogue**: Searchable, category-filtered catalogue showing wholesale prices, MRP, units, and real-time `In Stock` / `Out of Stock` badges.
- **Order Tracking & Reorder**: View recent and previous orders with a 5-step progress timeline, distributor notes, alternative suggestions, and 1-click reorder.

### 2. Distributor Dashboard
- **Incoming Order Queue**: Filterable orders (`All`, `Pending`, `Active`, `Completed`) with shopkeeper store details, phone, area, and original voice transcript.
- **Accept / Reject & Status Lifecycle**: Progress orders through:
  `PENDING → ACCEPTED → PROCESSING → DISPATCHED → DELIVERED`
- **Suggest Alternatives**: For out-of-stock items (such as *Kachi Ghani Mustard Oil* or *Instant Masala Noodles*) or custom requests, distributors can suggest an in-stock alternative with updated pricing and a note visible to the shopkeeper.

### 3. Simulated WhatsApp Notifications
- Placing an order triggers an in-app WhatsApp-style alert (*"New order received from Rahul Kirana Store."*) with an item summary and an **"Open in Distributor Dashboard"** action.

### 4. Scope
VoiceInn is an **ordering and communication platform**—not a delivery or logistics app. Distributors remain responsible for arranging local dispatch; no driver allocation, route optimization, or payment gateway is included in this prototype.

---

## Prototype Demo Flow

1. Open the **Shopkeeper Dashboard** (default view).
2. Click **"Speak Your Order"** (or use **Type Order Instead** / a quick sample prompt) with:
   `Mujhe 5 kg rice, 2 bags chips aur 20 masala packets chahiye.`
3. Review the structured table (`Rice 5 kg`, `Chips 2 bags`, `Masala packets 20 packets`, est. `₹910`), adjust quantities if needed, and click **"Confirm Order"**.
4. Observe the WhatsApp-style notification toast and click **"Open in Distributor Dashboard"** (or use the top **Role Switcher**).
5. **Accept** the incoming order and update its status to **Processing** or **Dispatched** (optionally suggest an alternative for out-of-stock items).
6. Switch back to the **Shopkeeper Dashboard** to see the live updated status and timeline.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Voice Input**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) + Text Fallback
- **State & Persistence**: Modular service layer (`src/services/orderService.ts`) backed by `localStorage` and mock data, structured for drop-in integration with a **Java Spring Boot** REST backend.

---

## Project Structure

```text
src/
├── components/
│   ├── DistributorDashboard.tsx      # Distributor order management & alternative suggestions
│   ├── Navbar.tsx                    # Brand header, Shopkeeper/Distributor switcher, demo reset
│   ├── OrderReviewCard.tsx           # Editable structured order review & Confirm Order CTA
│   ├── ProductCatalogue.tsx          # Searchable, category-filtered wholesale catalogue
│   ├── ShopkeeperDashboard.tsx       # Mobile-first shopkeeper home, orders & catalogue tabs
│   ├── StatusBadge.tsx               # Status pills and 5-step OrderStatusTimeline
│   ├── VoiceOrderPanel.tsx           # Microphone hero, Web Speech API & text fallback
│   └── WhatsAppNotificationBanner.tsx# In-app WhatsApp-style incoming order alert
├── data/
│   └── mockData.ts                   # Mock shopkeeper, distributor, 14 products & sample orders
├── services/
│   └── orderService.ts               # Modular state/API abstraction for future Spring Boot backend
├── types/
│   └── domain.ts                     # Shared domain interfaces & status types
├── utils/
│   └── voiceParser.ts                # Hinglish/Hindi/English voice-to-order parser & INR helpers
├── App.tsx
└── main.tsx
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production (TypeScript check + Vite bundle)
npm run build
```
