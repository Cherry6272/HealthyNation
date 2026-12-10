# Build plan after the fresh foundation

## Phase 1 — brand and real content
- Replace temporary art-directed CSS image placeholders with real café-owned/licensed assets.
- Confirm exact address, opening hours, contact, current menu, prices, recipes and nutrition values.
- Confirm final logo/brand lockup and legal business details.

## Phase 2 — secure backend workflows
- Add atomic `activate_subscription` RPC: verify role, confirmed payment, create subscription, credit paid/bonus buckets, write immutable ledger entries.
- Add atomic `create_order` RPC: verify role and idempotency key, lock wallet row, deduct bonus first then paid balance, reject insufficient funds, snapshot menu prices/macros, create order and ledger entries.
- Add refund RPC with compensating ledger entries and admin approval.
- Add customer registration RPC/flow and customer QR secure opaque token.
- Add role-aware protected routing; enforce all authorization server-side.

## Phase 3 — staff POS
- Customer lookup/register, customer profile, plan activation, cart, quantity, totals, tax configuration, wallet redemption, invoice PDF and WhatsApp click-to-chat.
- WhatsApp status remains manual/pending until staff confirms sending.

## Phase 4 — admin
- Menu/category/plan CRUD, staff management, refunds, audit trail, wallet reconciliation, sales/collection/liability reports.

## Phase 5 — quality and launch
- Unit/integration tests for insufficient balance, double-submit, concurrency, refunds, RLS and staff/admin boundaries.
- PWA shell; never finalize financial transactions offline.
- Backups, quota alerts, deployment and operational runbook.
