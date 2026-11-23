# HEALTHY NATION – COMPLETE DIGITAL MANAGEMENT ECOSYSTEM
## Zero-Cost Infrastructure Edition

A production-quality digital management ecosystem for **Healthy Nation** (JP Nagar, Bengaluru). Designed for zero-cost operation on free-tier infrastructure: React 18, TypeScript, Tailwind CSS, Supabase Free Tier (PostgreSQL + RLS + Functions), Cloudflare Pages, jsPDF, and WhatsApp Click-to-Chat.

---

## 🌟 Key Functional Architecture

1. **Three Interconnected Application Interfaces**:
   - **Public Café Website (`/`)**: Editorial, minimal, food-focused public presence with signature dishes, dynamic macro profiles, food philosophy, prepaid fuel plans, and location/contact info.
   - **Mobile-First Staff POS (`/staff`)**: Designed specifically for smartphone screens (touch interaction, portrait orientation). Includes customer quick search, optical QR scanner, category filters, real-time macro target totals, instant wallet deduction, invoice generation, and WhatsApp receipt dispatch.
   - **Admin Management Suite (`/admin`)**: Executive dashboard with Recharts analytics, prepaid collections vs food consumption trends, dynamic subscription plan builder, menu & nutrition macro manager, date range filters, and CSV/PDF export.

2. **Immutable Transaction Ledger & Wallet Engine**:
   - Monetary values stored strictly in integer **paise** (1 INR = 100 paise) to prevent floating-point drift.
   - **Deduction Priority**: Promotional bonus credit consumed **first**; remaining balance deducted from paid credit.
   - Separate accounting of **Paid Balances** vs **Promotional Bonus Balances**.
   - Concurrency-safe database procedures with row locking (`FOR UPDATE`).
   - Mathematically verified reconciliation between transaction ledger entries and stored wallet balances.

3. **Zero-Cost WhatsApp Receipt Integration**:
   - Free click-to-chat URL encoding (`https://wa.me/`) with prefilled order summaries, previous balances, remaining balances, and nutrition notes.
   - Subscription activation confirmation templates.
   - Compensating refund confirmation templates.

4. **Safe Customer QR Identification**:
   - QR codes encode opaque customer tokens (`HN_CUST_XXXX`) rather than sensitive mobile numbers or balances.

---

## 🚀 Quick Start Guide

### 1. Installation & Local Development
```bash
# Clone the repository
git clone https://github.com/YourOrg/HealthyNation.git
cd HealthyNation

# Install dependencies (Node 18+)
npm install

# Start local Vite development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 2. Run Automated Test Suite
```bash
npm test
```
Executes 14 unit and integration tests covering phone normalization, bonus credit calculation, wallet deduction priority, compensating refunds, idempotency, and WhatsApp URL generation.

### 3. Production Build
```bash
npm run build
```
Creates production-optimized distribution files in `./dist`.

---

## 🗄️ Database Setup (Supabase Free Tier)

All migrations and seed files are located in `supabase/`:

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and execute in sequence:
   - `supabase/migrations/00001_initial_schema.sql` (Tables, indexes, and constraints)
   - `supabase/migrations/00002_functions_and_triggers.sql` (Concurrency-safe wallet & order procedures)
   - `supabase/migrations/00003_rls_policies.sql` (Row Level Security policies)
   - `supabase/seed.sql` (Sample plans, categories, macro-calibrated dishes, brand settings)
3. Copy your project URL and Anon key into a `.env` file:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
*(Note: If `.env` is omitted, the application seamlessly runs in local persistent storage mode with full POS functionality.)*

---

## ☁️ Deployment (Cloudflare Pages - Free Tier)

1. Push this repository to GitHub.
2. In Cloudflare Pages dashboard:
   - Select **Create an application** &rarr; **Pages** &rarr; **Connect to Git**.
   - Build command: `npm run build`
   - Build output directory: `dist`
3. Click **Save and Deploy**. Your site will be live instantly on a free `*.pages.dev` subdomain with automatic HTTPS and global edge CDN.

---

## 🔒 Security & Role Boundary

- **ADMIN**: Full managerial access to financial reports, menu editing, plan creation, and brand settings.
- **STAFF**: Access to counter POS, customer registration, subscription activation, order billing, and invoice generation. Blocked from modifying plan prices or food prices.
- Front-end role switcher pill is provided in the top header for rapid review and demonstration.

---

## 📋 License
Built under MIT License. Zero paid third-party dependencies required.
