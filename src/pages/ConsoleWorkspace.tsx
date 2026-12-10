import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, KeyRound, QrCode, User } from "lucide-react";
import { loginWithDemoCredentials, useAccountSession } from "../authSession";
import {
  DEMO_CREDENTIALS,
  formatRupees,
  PREVIEW_CUSTOMERS,
  PREVIEW_MENU,
  PREVIEW_PLANS,
  PREVIEW_TRANSACTIONS,
} from "../data/previewData";
import { isSupabaseConfigured, supabase } from "../supabase";

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className={`brand ${inverse ? "brand-inverse" : ""}`}>
      <span className="brand-mark">
        HN<span>®</span>
      </span>
      <span className="brand-name">
        HEALTHY NATION<small>FOOD. BUILT DIFFERENT.</small>
      </span>
    </Link>
  );
}

export function AuthGate({ role }: { role: "admin" | "staff" }) {
  const { session, signOut } = useAccountSession();
  const demoCreds = role === "admin" ? DEMO_CREDENTIALS.admin : DEMO_CREDENTIALS.staff;

  const [email, setEmail] = useState(!isSupabaseConfigured ? demoCreds.email : "");
  const [password, setPassword] = useState(!isSupabaseConfigured ? demoCreds.password : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<any>(null);
  const [verifiedRole, setVerifiedRole] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setError("");
    if (!isSupabaseConfigured) {
      setEmail(demoCreds.email);
      setPassword(demoCreds.password);
    }
  }, [role, demoCreds.email, demoCreds.password]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  useEffect(() => {
    let alive = true;
    async function checkRole() {
      if (!supabase || !user) {
        setVerifiedRole(null);
        return;
      }
      const { data, error: roleErr } = await supabase
        .from("profiles")
        .select("role,active")
        .eq("id", user.id)
        .single();
      if (!alive) return;
      if (roleErr || !data?.active) {
        setVerifiedRole("denied");
        return;
      }
      setVerifiedRole(data.role);
    }
    checkRole();
    return () => {
      alive = false;
    };
  }, [user]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isSupabaseConfigured || !supabase) {
      const result = loginWithDemoCredentials(role, email, password);
      if (!result.ok) {
        setError(result.error);
      }
      return;
    }

    setBusy(true);
    const { data, error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (signInErr) {
      setError(signInErr.message);
      return;
    }
    setUser(data.user);
  }

  async function logout() {
    await signOut();
    setUser(null);
    setVerifiedRole(null);
    navigate("/");
  }

  // Demo mode authentication gate
  if (!isSupabaseConfigured) {
    const allowedInDemo =
      session.role === role || (role === "staff" && session.role === "admin");

    if (!allowedInDemo) {
      return (
        <div className="console-shell">
          <form className="console-card login-card" onSubmit={login}>
            <Brand />
            <span className="eyebrow">
              DEMO ACCESS · {role === "admin" ? "ADMINISTRATOR" : "TEAM MEMBER"}
            </span>
            <h1>
              {role === "admin" ? "Admin" : "Staff"}
              <br />
              Sign in.
            </h1>

            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={demoCreds.email}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>

            <div className="demo-creds-box">
              <div className="demo-creds-head">
                <span>
                  <KeyRound size={12} /> DEMO {role.toUpperCase()} CREDENTIALS
                </span>
                <button
                  type="button"
                  className="demo-fill-link"
                  onClick={() => {
                    setEmail(demoCreds.email);
                    setPassword(demoCreds.password);
                    setError("");
                  }}
                >
                  AUTOFILL
                </button>
              </div>
              <div className="demo-creds-values">
                <div>
                  <small>EMAIL</small>
                  <code>{demoCreds.email}</code>
                </div>
                <div>
                  <small>PASSWORD</small>
                  <code>{demoCreds.password}</code>
                </div>
              </div>
            </div>

            {error && <p className="error">{error}</p>}

            <button className="btn btn-lime">
              SIGN IN TO {role === "admin" ? "ADMIN PANEL" : "STAFF POS"} <ArrowRight size={16} />
            </button>
            <Link to="/login" className="back-link">
              Switch to Customer / Other Portal Login
            </Link>
            <Link to="/" className="back-link">
              Back to public website
            </Link>
          </form>
        </div>
      );
    }

    return (
      <ConsoleDashboard
        role={role}
        email={session.email || demoCreds.email}
        isDemo={true}
        logout={logout}
      />
    );
  }

  // Production Supabase Auth Gate
  if (!user) {
    return (
      <div className="console-shell">
        <form className="console-card" onSubmit={login}>
          <Brand />
          <span className="eyebrow">{role === "admin" ? "ADMINISTRATOR" : "TEAM MEMBER"} ACCESS</span>
          <h1>
            Welcome
            <br />
            back.
          </h1>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-lime" disabled={busy}>
            {busy ? "SIGNING IN..." : "SIGN IN"} <ArrowRight size={16} />
          </button>
          <Link to="/login" className="back-link">
            Switch portal (Customer / Admin / Staff)
          </Link>
          <Link to="/" className="back-link">
            Back to public website
          </Link>
        </form>
      </div>
    );
  }

  if (verifiedRole === null) {
    return (
      <div className="console-shell">
        <div className="console-card">
          <Brand />
          <span className="eyebrow">VERIFYING ACCESS</span>
          <h1>One moment.</h1>
          <p>Checking your assigned workspace permissions.</p>
        </div>
      </div>
    );
  }

  if (verifiedRole !== role && !(role === "staff" && verifiedRole === "admin")) {
    return (
      <div className="console-shell">
        <div className="console-card">
          <Brand />
          <span className="eyebrow">ACCESS NOT AUTHORIZED</span>
          <h1>
            This area
            <br />
            is restricted.
          </h1>
          <p>
            Your account does not have the required {role} role. Contact an administrator if you
            believe this is incorrect.
          </p>
          <button type="button" className="btn btn-dark" onClick={logout}>
            SIGN OUT
          </button>
          <Link to="/" className="back-link">
            Back to public website
          </Link>
        </div>
      </div>
    );
  }

  return <ConsoleDashboard role={role} email={user.email || ""} isDemo={false} logout={logout} />;
}

function ConsoleDashboard({
  role,
  email,
  isDemo,
  logout,
}: {
  role: "admin" | "staff";
  email: string;
  isDemo: boolean;
  logout: () => void;
}) {
  const [customers, setCustomers] = useState<any[]>(isDemo ? PREVIEW_CUSTOMERS : []);
  const [plansData, setPlansData] = useState<any[]>(isDemo ? PREVIEW_PLANS : []);
  const [menu, setMenu] = useState<any[]>(isDemo ? PREVIEW_MENU : []);
  const [tab, setTab] = useState(role === "admin" ? "overview" : "pos");
  const [search, setSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    isDemo ? PREVIEW_CUSTOMERS[0].id : null
  );

  useEffect(() => {
    if (isDemo || !supabase) return;
    supabase
      .from("customers")
      .select(
        "id,customer_code,full_name,phone,email,consent_whatsapp,notes,wallets(paid_balance_paise,bonus_balance_paise)"
      )
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data }) => {
        const rows = data || [];
        setCustomers(rows);
        if (rows.length && !selectedCustomerId) setSelectedCustomerId(rows[0].id);
      });
    supabase
      .from("subscription_plans")
      .select("*")
      .eq("active", true)
      .then(({ data }) => setPlansData(data || []));
    supabase
      .from("menu_items")
      .select("*")
      .eq("available", true)
      .then(({ data }) => setMenu(data || []));
  }, [isDemo]);

  const filtered = useMemo(
    () =>
      customers.filter((c) =>
        `${c.full_name} ${c.phone} ${c.customer_code || ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [customers, search]
  );

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || filtered[0] || null,
    [customers, filtered, selectedCustomerId]
  );

  const walletStats = useMemo(() => {
    let paidPaise = 0;
    let bonusPaise = 0;
    customers.forEach((c) => {
      paidPaise += c.wallets?.[0]?.paid_balance_paise || 0;
      bonusPaise += c.wallets?.[0]?.bonus_balance_paise || 0;
    });
    return { paidPaise, bonusPaise, totalPaise: paidPaise + bonusPaise };
  }, [customers]);

  const tabs = role === "admin" ? ["overview", "customers", "menu", "plans", "reports"] : ["pos", "customers"];

  function inspectCustomer(customerId: string) {
    setSelectedCustomerId(customerId);
    setTab("customers");
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Brand inverse />
        <div className="sidebar-label">{role === "admin" ? "ADMIN MANAGEMENT" : "SERVICE DESK"}</div>
        {tabs.map((t) => (
          <button
            type="button"
            className={tab === t ? "side-link selected" : "side-link"}
            onClick={() => setTab(t)}
            key={t}
          >
            {t.toUpperCase()}
          </button>
        ))}
        <div className="sidebar-bottom">
          <span>{email}</span>
          {isDemo && <Link to="/customer">CUSTOMER PORTAL ↗</Link>}
          <Link to={role === "admin" ? "/staff" : "/admin"}>
            {role === "admin" ? "STAFF POS DESK ↗" : "ADMIN PANEL ↗"}
          </Link>
          <Link to="/">PUBLIC SITE ↗</Link>
          <button type="button" onClick={logout}>
            SIGN OUT ↗
          </button>
        </div>
      </aside>

      <section className="app-main">
        <div className="app-top">
          <div>
            <span className="eyebrow">{role.toUpperCase()} WORKSPACE</span>
            <h1>
              {tab === "overview"
                ? "Overview"
                : tab === "pos"
                ? "Point of sale"
                : tab[0].toUpperCase() + tab.slice(1)}
            </h1>
          </div>
          <span className={`live-pill ${isDemo ? "preview-pill" : ""}`}>
            <i /> {isDemo ? "DEMO MODE" : "CONNECTED · SUPABASE"}
          </span>
        </div>

        {tab === "overview" && (
          <>
            <div className="metric-grid">
              <div>
                <span>REGISTERED CUSTOMERS</span>
                <b>{customers.length}</b>
              </div>
              <div>
                <span>ACTIVE MENU ITEMS</span>
                <b>{menu.length}</b>
              </div>
              <div>
                <span>ACTIVE PLANS</span>
                <b>{plansData.length}</b>
              </div>
              <div>
                <span>WALLET LIABILITY</span>
                <b>{formatRupees(walletStats.totalPaise)}</b>
              </div>
            </div>
            <div className="table-panel">
              <div className="panel-heading">
                <h2>RECENT CUSTOMERS (CLICK TO INSPECT)</h2>
                <button type="button" className="text-link" onClick={() => setTab("customers")}>
                  FULL DIRECTORY <ArrowUpRight size={13} />
                </button>
              </div>
              <CustomerTable
                rows={filtered.slice(0, 8)}
                onSelect={inspectCustomer}
                selectedId={selectedCustomer?.id}
              />
            </div>
          </>
        )}

        {tab === "customers" && (
          <div className="pos-layout customer-admin-layout">
            <div className="table-panel">
              <div className="panel-heading">
                <h2>CUSTOMER DIRECTORY</h2>
                <input
                  placeholder="Search name, phone or ID"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <CustomerTable
                rows={filtered}
                onSelect={(id) => setSelectedCustomerId(id)}
                selectedId={selectedCustomer?.id}
              />
            </div>

            <div className="table-panel">
              <h2>SELECTED CUSTOMER PROFILE</h2>
              {selectedCustomer ? (
                <CustomerDetailCard customer={selectedCustomer} isDemo={isDemo} />
              ) : (
                <p className="empty-state">Select a customer row to view wallet and profile details.</p>
              )}
            </div>
          </div>
        )}

        {tab === "menu" && (
          <div className="table-panel">
            <h2>MENU ITEMS &amp; PRICING</h2>
            <div className="simple-list">
              {menu.map((m) => (
                <div key={m.id}>
                  <span>
                    {m.name}{" "}
                    {m.protein_g ? (
                      <small className="inline-meta">
                        · {m.protein_g}g protein · {m.calories_kcal} kcal
                      </small>
                    ) : null}
                  </span>
                  <b>{formatRupees(m.price_paise)}</b>
                </div>
              ))}
              {!menu.length && <p className="empty-state">No active menu items found.</p>}
            </div>
          </div>
        )}

        {tab === "plans" && (
          <div className="table-panel">
            <h2>SUBSCRIPTION PLANS</h2>
            <div className="simple-list">
              {plansData.map((p) => (
                <div key={p.id}>
                  <span>
                    {p.name}
                    {p.description ? <small className="inline-meta"> · {p.description}</small> : null}
                  </span>
                  <b>
                    {formatRupees(p.price_paise)} + {formatRupees(p.bonus_paise)} bonus
                  </b>
                </div>
              ))}
              {!plansData.length && <p className="empty-state">No active subscription plans found.</p>}
            </div>
          </div>
        )}

        {tab === "reports" && (
          <div className="portal-two-col">
            <div className="table-panel">
              <h2>WALLET LIABILITY RECONCILIATION</h2>
              <div className="simple-list">
                <div>
                  <span>OUTSTANDING PAID CREDIT</span>
                  <b>{formatRupees(walletStats.paidPaise)}</b>
                </div>
                <div>
                  <span>OUTSTANDING PROMO BONUS</span>
                  <b>{formatRupees(walletStats.bonusPaise)}</b>
                </div>
                <div>
                  <span>COMBINED WALLET LIABILITY</span>
                  <b>{formatRupees(walletStats.totalPaise)}</b>
                </div>
              </div>
            </div>

            <div className="table-panel">
              <h2>LEDGER AUDIT POLICY</h2>
              <p className="report-copy">
                Subscription collections, food redemptions, and outstanding customer wallet balances
                are accounted separately inside the wallet ledger. Promotional bonus credits are
                always consumed before paid wallet balances.
              </p>
            </div>
          </div>
        )}

        {tab === "pos" && (
          <div className="pos-layout">
            <div className="table-panel">
              <h2>FIND CUSTOMER</h2>
              <input
                placeholder="Search customer by name, phone or code"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <CustomerTable
                rows={filtered.slice(0, 12)}
                onSelect={(id) => inspectCustomer(id)}
                selectedId={selectedCustomer?.id}
              />
            </div>
            <div className="table-panel">
              <h2>MENU QUICK VIEW</h2>
              <p className="report-copy">
                Select a customer to inspect their wallet balance before creating an order.
              </p>
              {menu.slice(0, 8).map((m) => (
                <div className="pos-item" key={m.id}>
                  <span>{m.name}</span>
                  <b>{formatRupees(m.price_paise)}</b>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function CustomerTable({
  rows,
  onSelect,
  selectedId,
}: {
  rows: any[];
  onSelect?: (id: string) => void;
  selectedId?: string | null;
}) {
  return (
    <div className="data-table">
      <div className="data-row table-head">
        <span>CUSTOMER</span>
        <span>PHONE</span>
        <span>WALLET</span>
      </div>
      {rows.map((c) => {
        const paid = c.wallets?.[0]?.paid_balance_paise || 0;
        const bonus = c.wallets?.[0]?.bonus_balance_paise || 0;
        const isSelected = selectedId === c.id;
        return (
          <button
            type="button"
            className={`data-row data-row-btn ${isSelected ? "selected" : ""}`}
            key={c.id}
            onClick={() => onSelect?.(c.id)}
          >
            <span>
              {c.full_name}
              {c.customer_code ? <small className="inline-meta"> · {c.customer_code}</small> : null}
            </span>
            <span>{c.phone}</span>
            <span>{formatRupees(paid + bonus)}</span>
          </button>
        );
      })}
      {!rows.length && <p className="empty-state">No customer records found.</p>}
    </div>
  );
}

function CustomerDetailCard({ customer, isDemo }: { customer: any; isDemo: boolean }) {
  const paid = customer.wallets?.[0]?.paid_balance_paise || 0;
  const bonus = customer.wallets?.[0]?.bonus_balance_paise || 0;
  const total = paid + bonus;
  const txns = isDemo
    ? PREVIEW_TRANSACTIONS.filter((t) => t.customer_id === customer.id)
    : [];

  return (
    <div className="customer-detail">
      <div className="customer-detail-head">
        <div className="customer-avatar">
          <User size={18} />
        </div>
        <div>
          <strong>{customer.full_name}</strong>
          <span>
            {customer.customer_code || "MEMBER"} · +91 {customer.phone}
          </span>
        </div>
      </div>

      <div className="customer-wallet-split">
        <div>
          <span>PAID CREDIT</span>
          <b>{formatRupees(paid)}</b>
        </div>
        <div>
          <span>PROMO BONUS</span>
          <b>{formatRupees(bonus)}</b>
        </div>
        <div className="split-total">
          <span>TOTAL WALLET</span>
          <b>{formatRupees(total)}</b>
        </div>
      </div>

      <div className="simple-list">
        {customer.email && (
          <div>
            <span>EMAIL</span>
            <b>{customer.email}</b>
          </div>
        )}
        <div>
          <span>WHATSAPP CONSENT</span>
          <b>{customer.consent_whatsapp ? "YES" : "NO"}</b>
        </div>
        {customer.qr_token && (
          <div>
            <span>
              <QrCode size={12} style={{ verticalAlign: "middle", marginRight: 6 }} />
              OPAQUE QR TOKEN
            </span>
            <b>{customer.qr_token}</b>
          </div>
        )}
        {customer.notes && (
          <div>
            <span>NOTES</span>
            <b>{customer.notes}</b>
          </div>
        )}
      </div>

      {isDemo && (
        <div className="customer-detail-actions">
          <Link to={`/customer?id=${customer.id}`} className="btn btn-dark">
            VIEW AS CUSTOMER <ArrowUpRight size={14} />
          </Link>
        </div>
      )}

      {txns.length > 0 && (
        <div className="customer-mini-ledger">
          <span className="eyebrow">RECENT LEDGER ENTRIES</span>
          {txns.slice(0, 4).map((t) => (
            <div key={t.id} className="mini-ledger-row">
              <span>{t.note}</span>
              <b>{formatRupees(t.paid_delta_paise + t.bonus_delta_paise)}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
