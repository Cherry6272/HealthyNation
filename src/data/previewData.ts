export interface PreviewCustomer {
  id: string;
  customer_code: string;
  full_name: string;
  phone: string;
  email: string;
  consent_whatsapp: boolean;
  notes: string;
  qr_token: string;
  wallets: Array<{
    paid_balance_paise: number;
    bonus_balance_paise: number;
  }>;
}

export interface PreviewPlan {
  id: string;
  name: string;
  description: string;
  price_paise: number;
  bonus_paise: number;
  active: boolean;
}

export interface PreviewMenuItem {
  id: string;
  name: string;
  category: string;
  price_paise: number;
  protein_g: number;
  calories_kcal: number;
  available: boolean;
}

export interface PreviewTransaction {
  id: string;
  customer_id: string;
  transaction_type: "subscription_credit" | "bonus_credit" | "order_debit" | "refund_credit";
  paid_delta_paise: number;
  bonus_delta_paise: number;
  note: string;
  created_at: string;
}

export const DEMO_CREDENTIALS = {
  admin: {
    email: "admin@healthynation.in",
    password: "Admin@123",
    fullName: "Healthy Nation Admin",
  },
  staff: {
    email: "staff@healthynation.in",
    password: "Staff@123",
    fullName: "Café Counter Staff",
  },
  customer: {
    identifier: "9876543210",
    email: "vikram.m@example.com",
    password: "Demo@123",
    fullName: "Vikram Malhotra",
  },
} as const;

export function formatRupees(paise: number): string {
  const value = Math.round(paise) / 100;
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export const PREVIEW_PLANS: PreviewPlan[] = [
  {
    id: "plan-starter",
    name: "STARTER",
    description: "A little more room to build the habit. Unlimited validity.",
    price_paise: 300000,
    bonus_paise: 20000,
    active: true,
  },
  {
    id: "plan-regular",
    name: "REGULAR",
    description: "For the everyday Healthy Nation regular. Bonus redeemed first.",
    price_paise: 600000,
    bonus_paise: 70000,
    active: true,
  },
  {
    id: "plan-committed",
    name: "COMMITTED",
    description: "More value for a routine that sticks. Unlimited carry-forward.",
    price_paise: 1000000,
    bonus_paise: 150000,
    active: true,
  },
];

export const PREVIEW_MENU: PreviewMenuItem[] = [
  {
    id: "menu-berry-oats",
    name: "Berry Vanilla Whey Oats",
    category: "OATS",
    price_paise: 24900,
    protein_g: 32,
    calories_kcal: 410,
    available: true,
  },
  {
    id: "menu-paneer-bowl",
    name: "Creamy Paneer Burrito Bowl",
    category: "BOWLS",
    price_paise: 32900,
    protein_g: 38,
    calories_kcal: 520,
    available: true,
  },
  {
    id: "menu-chicken-bowl",
    name: "BBQ Chicken Burrito Bowl",
    category: "BOWLS",
    price_paise: 38000,
    protein_g: 48,
    calories_kcal: 560,
    available: true,
  },
  {
    id: "menu-cold-brew-shake",
    name: "Cold Brew Protein Shake",
    category: "SHAKES",
    price_paise: 22900,
    protein_g: 28,
    calories_kcal: 260,
    available: true,
  },
  {
    id: "menu-mango-cooler",
    name: "Mango Electrolyte Cooler",
    category: "DRINKS",
    price_paise: 16900,
    protein_g: 2,
    calories_kcal: 120,
    available: true,
  },
];

export const PREVIEW_CUSTOMERS: PreviewCustomer[] = [
  {
    id: "cust-1001",
    customer_code: "CUST-1001",
    full_name: "Vikram Malhotra",
    phone: "9876543210",
    email: "vikram.m@example.com",
    consent_whatsapp: true,
    notes: "Prefers almond milk in shakes. Post-training regular.",
    qr_token: "HN_CUST_1001_9F2A4C",
    wallets: [{ paid_balance_paise: 600000, bonus_balance_paise: 32000 }],
  },
  {
    id: "cust-1002",
    customer_code: "CUST-1002",
    full_name: "Ananya Sharma",
    phone: "9876543211",
    email: "ananya.s@example.com",
    consent_whatsapp: true,
    notes: "Vegetarian bowls & overnight protein oats.",
    qr_token: "HN_CUST_1002_3B8E1D",
    wallets: [{ paid_balance_paise: 300000, bonus_balance_paise: 20000 }],
  },
  {
    id: "cust-1003",
    customer_code: "CUST-1003",
    full_name: "Rohan Kapoor",
    phone: "9900112233",
    email: "rohan.k@example.com",
    consent_whatsapp: false,
    notes: "High-protein lunch bowl subscriber.",
    qr_token: "HN_CUST_1003_7C5D9A",
    wallets: [{ paid_balance_paise: 962000, bonus_balance_paise: 0 }],
  },
];

export const PREVIEW_TRANSACTIONS: PreviewTransaction[] = [
  {
    id: "txn-01",
    customer_id: "cust-1001",
    transaction_type: "subscription_credit",
    paid_delta_paise: 600000,
    bonus_delta_paise: 0,
    note: "REGULAR plan activation (UPI confirmed)",
    created_at: "2026-12-08T09:15:00.000Z",
  },
  {
    id: "txn-02",
    customer_id: "cust-1001",
    transaction_type: "bonus_credit",
    paid_delta_paise: 0,
    bonus_delta_paise: 70000,
    note: "Promotional bonus credit — REGULAR plan",
    created_at: "2026-12-08T09:15:05.000Z",
  },
  {
    id: "txn-03",
    customer_id: "cust-1001",
    transaction_type: "order_debit",
    paid_delta_paise: 0,
    bonus_delta_paise: -38000,
    note: "Order #1042 — BBQ Chicken Burrito Bowl (bonus consumed first)",
    created_at: "2026-12-09T13:20:00.000Z",
  },
  {
    id: "txn-04",
    customer_id: "cust-1002",
    transaction_type: "subscription_credit",
    paid_delta_paise: 300000,
    bonus_delta_paise: 0,
    note: "STARTER plan activation (Cash confirmed)",
    created_at: "2026-12-07T11:00:00.000Z",
  },
  {
    id: "txn-05",
    customer_id: "cust-1002",
    transaction_type: "bonus_credit",
    paid_delta_paise: 0,
    bonus_delta_paise: 20000,
    note: "Promotional bonus credit — STARTER plan",
    created_at: "2026-12-07T11:00:05.000Z",
  },
  {
    id: "txn-06",
    customer_id: "cust-1003",
    transaction_type: "subscription_credit",
    paid_delta_paise: 1000000,
    bonus_delta_paise: 0,
    note: "COMMITTED plan activation (Card confirmed)",
    created_at: "2026-12-05T10:10:00.000Z",
  },
  {
    id: "txn-07",
    customer_id: "cust-1003",
    transaction_type: "bonus_credit",
    paid_delta_paise: 0,
    bonus_delta_paise: 150000,
    note: "Promotional bonus credit — COMMITTED plan",
    created_at: "2026-12-05T10:10:05.000Z",
  },
  {
    id: "txn-08",
    customer_id: "cust-1003",
    transaction_type: "order_debit",
    paid_delta_paise: -38000,
    bonus_delta_paise: -150000,
    note: "Multi-visit meals — ₹1,500 bonus exhausted, ₹380 paid consumed",
    created_at: "2026-12-09T19:45:00.000Z",
  },
];
