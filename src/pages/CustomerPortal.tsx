import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, KeyRound, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import { loginWithDemoCredentials, useAccountSession } from "../authSession";
import {
  DEMO_CREDENTIALS,
  formatRupees,
  PREVIEW_CUSTOMERS,
  PREVIEW_TRANSACTIONS,
  PreviewCustomer,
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

export function CustomerPortal() {
  const { session, signOut } = useAccountSession();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState<string>(DEMO_CREDENTIALS.customer.identifier);
  const [password, setPassword] = useState<string>(DEMO_CREDENTIALS.customer.password);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"wallet" | "history" | "qr">("wallet");

  const requestedCustomerId = searchParams.get("id");
  const canViewDemoCustomer =
    !isSupabaseConfigured && (session.role === "customer" || (session.role === "admin" && Boolean(requestedCustomerId)));

  const activeCustomer: PreviewCustomer | null = useMemo(() => {
    if (isSupabaseConfigured) return null;
    const targetId = requestedCustomerId || session.customerId;
    if (!targetId && session.role !== "customer") return null;
    return PREVIEW_CUSTOMERS.find((c) => c.id === targetId) || PREVIEW_CUSTOMERS[0];
  }, [requestedCustomerId, session.customerId, session.role]);

  const customerTxns = useMemo(() => {
    if (!activeCustomer) return [];
    return PREVIEW_TRANSACTIONS.filter((t) => t.customer_id === activeCustomer.id);
  }, [activeCustomer]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isSupabaseConfigured || !supabase) {
      const result = loginWithDemoCredentials("customer", identifier, password);
      if (!result.ok) {
        setError(result.error);
      }
      return;
    }

    setBusy(true);
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email: identifier,
      password,
    });
    setBusy(false);
    if (authErr) setError(authErr.message);
  }

  async function handleLogout() {
    await signOut();
    navigate("/");
  }

  if (session.loading) {
    return (
      <div className="console-shell">
        <div className="console-card">
          <Brand />
          <span className="eyebrow">LOADING ACCOUNT</span>
          <h1>One moment.</h1>
          <p>Checking your Healthy Nation session.</p>
        </div>
      </div>
    );
  }

  if (isSupabaseConfigured) {
    if (!session.role) {
      return (
        <div className="console-shell">
          <form className="console-card" onSubmit={handleSignIn}>
            <Brand />
            <span className="eyebrow">MEMBER WALLET PORTAL</span>
            <h1>
              Welcome
              <br />
              back.
            </h1>
            <label>
              Email address
              <input
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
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
              {busy ? "SIGNING IN..." : "SIGN IN TO PORTAL"} <ArrowRight size={16} />
            </button>
            <Link to="/login" className="back-link">
              Switch to Admin / Staff login
            </Link>
            <Link to="/" className="back-link">
              Back to public website
            </Link>
          </form>
        </div>
      );
    }

    return (
      <div className="console-shell">
        <div className="console-card">
          <Brand />
          <span className="eyebrow">SIGNED IN · {session.email}</span>
          <h1>
            Customer
            <br />
            Portal.
          </h1>
          <p>
            You are signed in. Open your assigned workspace or sign out below.
          </p>
          {(session.role === "admin" || session.role === "staff") && (
            <Link className="btn btn-lime" to={session.role === "admin" ? "/admin" : "/staff"}>
              OPEN {session.role.toUpperCase()} PANEL <ArrowRight size={16} />
            </Link>
          )}
          <button type="button" className="btn btn-dark" onClick={handleLogout}>
            SIGN OUT
          </button>
          <Link to="/" className="back-link">
            Back to public website
          </Link>
        </div>
      </div>
    );
  }

  if (!canViewDemoCustomer || !activeCustomer) {
    return (
      <div className="console-shell">
        <form className="console-card login-card" onSubmit={handleSignIn}>
          <Brand />
          <span className="eyebrow">CUSTOMER WALLET · DEMO ACCESS</span>
          <h1>
            Member
            <br />
            Wallet.
          </h1>
          <label>
            Mobile Number, Member Code, or Email
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. 9876543210 or CUST-1001"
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
                <KeyRound size={12} /> DEMO CUSTOMER CREDENTIALS
              </span>
              <button
                type="button"
                className="demo-fill-link"
                onClick={() => {
                  setIdentifier(DEMO_CREDENTIALS.customer.identifier);
                  setPassword(DEMO_CREDENTIALS.customer.password);
                  setError("");
                }}
              >
                AUTOFILL
              </button>
            </div>
            <div className="demo-creds-values">
              <div>
                <small>PHONE / ID</small>
                <code>{DEMO_CREDENTIALS.customer.identifier}</code>
              </div>
              <div>
                <small>PASSWORD</small>
                <code>{DEMO_CREDENTIALS.customer.password}</code>
              </div>
            </div>
            <div className="quick-pick-group">
              <span className="eyebrow">DEMO MEMBERS</span>
              <div className="quick-pick-row">
                {PREVIEW_CUSTOMERS.map((cust) => (
                  <button
                    key={cust.id}
                    type="button"
                    className={`quick-pick-btn ${identifier === cust.phone ? "active" : ""}`}
                    onClick={() => {
                      setIdentifier(cust.phone);
                      setPassword(DEMO_CREDENTIALS.customer.password);
                      setError("");
                    }}
                  >
                    {cust.full_name} ({cust.phone})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && <p className="error">{error}</p>}

          <button className="btn btn-lime">
            SIGN IN TO WALLET <ArrowRight size={16} />
          </button>
          <Link to="/login" className="back-link">
            Switch to Admin / Staff Login
          </Link>
          <Link to="/" className="back-link">
            Back to public website
          </Link>
        </form>
      </div>
    );
  }

  const wallet = activeCustomer.wallets[0] || { paid_balance_paise: 0, bonus_balance_paise: 0 };
  const totalPaise = wallet.paid_balance_paise + wallet.bonus_balance_paise;

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Brand inverse />
        <div className="sidebar-label">MEMBER PORTAL</div>
        <button
          type="button"
          className={tab === "wallet" ? "side-link selected" : "side-link"}
          onClick={() => setTab("wallet")}
        >
          WALLET BALANCE
        </button>
        <button
          type="button"
          className={tab === "history" ? "side-link selected" : "side-link"}
          onClick={() => setTab("history")}
        >
          LEDGER &amp; ORDERS
        </button>
        <button
          type="button"
          className={tab === "qr" ? "side-link selected" : "side-link"}
          onClick={() => setTab("qr")}
        >
          IN-STORE QR PASS
        </button>

        <div className="sidebar-bottom">
          <span>
            {activeCustomer.full_name} · {activeCustomer.customer_code}
          </span>
          {session.role === "admin" && <Link to="/admin">ADMIN PANEL ↗</Link>}
          <Link to="/menu">THE MENU ↗</Link>
          <Link to="/">PUBLIC SITE ↗</Link>
          <button type="button" onClick={handleLogout}>
            SIGN OUT ↗
          </button>
        </div>
      </aside>

      <section className="app-main">
        <div className="app-top">
          <div>
            <span className="eyebrow">
              HEALTHY NATION MEMBER · {activeCustomer.customer_code}
            </span>
            <h1>
              {tab === "wallet"
                ? `Hi, ${activeCustomer.full_name.split(" ")[0]}.`
                : tab === "history"
                ? "Wallet Ledger"
                : "In-Store QR Pass"}
            </h1>
          </div>
          <span className="live-pill preview-pill">
            <i /> DEMO ACCOUNT
          </span>
        </div>

        {tab === "wallet" && (
          <>
            <div className="metric-grid customer-metrics">
              <div className="metric-highlight">
                <span>AVAILABLE CREDIT</span>
                <b>{formatRupees(totalPaise)}</b>
              </div>
              <div>
                <span>PROMOTIONAL BONUS (USED FIRST)</span>
                <b>{formatRupees(wallet.bonus_balance_paise)}</b>
              </div>
              <div>
                <span>PAID BALANCE</span>
                <b>{formatRupees(wallet.paid_balance_paise)}</b>
              </div>
              <div>
                <span>VALIDITY</span>
                <b className="small-metric">UNLIMITED</b>
              </div>
            </div>

            <div className="portal-two-col">
              <div className="table-panel">
                <div className="panel-heading">
                  <h2>MEMBER PROFILE</h2>
                  <span className="eyebrow">{activeCustomer.customer_code}</span>
                </div>
                <div className="simple-list">
                  <div>
                    <span>FULL NAME</span>
                    <b>{activeCustomer.full_name}</b>
                  </div>
                  <div>
                    <span>MOBILE NUMBER</span>
                    <b>+91 {activeCustomer.phone}</b>
                  </div>
                  <div>
                    <span>WHATSAPP RECEIPTS</span>
                    <b>{activeCustomer.consent_whatsapp ? "ENABLED" : "MANUAL ONLY"}</b>
                  </div>
                  <div>
                    <span>PREFERENCES &amp; NOTES</span>
                    <b>{activeCustomer.notes || "—"}</b>
                  </div>
                </div>
              </div>

              <div className="table-panel qr-pass-card">
                <div className="panel-heading">
                  <h2>QUICK CHECK-IN TOKEN</h2>
                  <Sparkles size={16} />
                </div>
                <div className="qr-token-box">
                  <QrCode size={58} strokeWidth={1.6} />
                  <div>
                    <strong>{activeCustomer.qr_token}</strong>
                    <p>
                      Opaque identifier for café counter check-in. No phone number or wallet balance
                      is encoded inside this token.
                    </p>
                  </div>
                </div>
                <div className="qr-actions">
                  <button type="button" className="btn btn-dark" onClick={() => setTab("history")}>
                    VIEW LEDGER HISTORY <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "history" && (
          <div className="table-panel">
            <div className="panel-heading">
              <h2>IMMUTABLE WALLET LEDGER</h2>
              <span className="eyebrow">PROMO DEDUCTED FIRST</span>
            </div>
            <div className="data-table">
              <div className="data-row table-head">
                <span>ENTRY</span>
                <span>TYPE</span>
                <span>CHANGE</span>
              </div>
              {customerTxns.map((txn) => {
                const netPaise = txn.paid_delta_paise + txn.bonus_delta_paise;
                const prefix = netPaise > 0 ? "+" : "";
                return (
                  <div className="data-row" key={txn.id}>
                    <span>{txn.note}</span>
                    <span>{txn.transaction_type.replace("_", " ").toUpperCase()}</span>
                    <span>
                      {prefix}
                      {formatRupees(netPaise)}
                    </span>
                  </div>
                );
              })}
              {!customerTxns.length && (
                <p className="empty-state">No wallet transactions recorded yet.</p>
              )}
            </div>
          </div>
        )}

        {tab === "qr" && (
          <div className="table-panel qr-full-panel">
            <span className="eyebrow">PRESENT AT COUNTER</span>
            <h2>{activeCustomer.full_name}</h2>
            <div className="qr-visual-frame">
              <QrCode size={136} strokeWidth={1.4} />
            </div>
            <strong className="qr-code-text">{activeCustomer.qr_token}</strong>
            <p>
              Staff scan this opaque member ID at Healthy Nation POS to look up your profile and
              apply your wallet balance ({formatRupees(totalPaise)} available).
            </p>
            <div className="qr-security-note">
              <ShieldCheck size={15} />
              <span>Privacy safe: QR contains no balance or mobile digits.</span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
