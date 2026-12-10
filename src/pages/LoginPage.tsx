import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, KeyRound, ShieldCheck, Store, Wallet } from "lucide-react";
import { AccountRole, loginWithDemoCredentials } from "../authSession";
import { DEMO_CREDENTIALS, PREVIEW_CUSTOMERS } from "../data/previewData";
import { isSupabaseConfigured, supabase } from "../supabase";

function getDemoDefaults(role: AccountRole): { id: string; password: string } {
  if (role === "admin") {
    return { id: DEMO_CREDENTIALS.admin.email, password: DEMO_CREDENTIALS.admin.password };
  }
  if (role === "staff") {
    return { id: DEMO_CREDENTIALS.staff.email, password: DEMO_CREDENTIALS.staff.password };
  }
  return { id: DEMO_CREDENTIALS.customer.identifier, password: DEMO_CREDENTIALS.customer.password };
}

export function LoginPage({ initialRole = "customer" }: { initialRole?: AccountRole }) {
  const initialDefaults = !isSupabaseConfigured
    ? getDemoDefaults(initialRole)
    : { id: "", password: "" };

  const [selectedRole, setSelectedRole] = useState<AccountRole>(initialRole);
  const [identifier, setIdentifier] = useState(initialDefaults.id);
  const [password, setPassword] = useState(initialDefaults.password);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function selectRole(nextRole: AccountRole) {
    setSelectedRole(nextRole);
    setError("");
    if (!isSupabaseConfigured) {
      const defaults = getDemoDefaults(nextRole);
      setIdentifier(defaults.id);
      setPassword(defaults.password);
    }
  }

  function fillDemoForRole(role: AccountRole, customId?: string) {
    const defaults = getDemoDefaults(role);
    setIdentifier(customId || defaults.id);
    setPassword(defaults.password);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isSupabaseConfigured || !supabase) {
      const result = loginWithDemoCredentials(selectedRole, identifier, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      navigate(
        selectedRole === "admin"
          ? "/admin"
          : selectedRole === "staff"
          ? "/staff"
          : "/customer"
      );
      return;
    }

    setBusy(true);
    const { data, error: signInErr } = await supabase.auth.signInWithPassword({
      email: identifier,
      password,
    });
    setBusy(false);

    if (signInErr) {
      setError(signInErr.message);
      return;
    }

    if (selectedRole === "customer") {
      navigate("/customer");
      return;
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role,active")
        .eq("id", data.user.id)
        .single();
      if (!profile?.active || profile.role !== selectedRole) {
        setError(`Signed in, but your account does not hold the ${selectedRole} role.`);
        return;
      }
    }

    navigate(selectedRole === "admin" ? "/admin" : "/staff");
  }

  const demoHint = getDemoDefaults(selectedRole);

  return (
    <div className="console-shell">
      <form className="console-card login-card" onSubmit={handleSubmit}>
        <Link to="/" className="brand">
          <span className="brand-mark">
            HN<span>®</span>
          </span>
          <span className="brand-name">
            HEALTHY NATION<small>FOOD. BUILT DIFFERENT.</small>
          </span>
        </Link>

        <span className="eyebrow">
          {isSupabaseConfigured ? "WORKSPACE & MEMBER LOGIN" : "DEMO ACCESS · HEALTHY NATION"}
        </span>

        <h1>
          Welcome
          <br />
          back.
        </h1>

        <div className="role-switch" role="tablist" aria-label="Select portal">
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === "customer"}
            className={selectedRole === "customer" ? "role-tab active" : "role-tab"}
            onClick={() => selectRole("customer")}
          >
            <Wallet size={14} /> CUSTOMER
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === "admin"}
            className={selectedRole === "admin" ? "role-tab active" : "role-tab"}
            onClick={() => selectRole("admin")}
          >
            <ShieldCheck size={14} /> ADMIN
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === "staff"}
            className={selectedRole === "staff" ? "role-tab active" : "role-tab"}
            onClick={() => selectRole("staff")}
          >
            <Store size={14} /> STAFF POS
          </button>
        </div>

        <label>
          {selectedRole === "customer" && !isSupabaseConfigured
            ? "Mobile Number, Member Code, or Email"
            : "Email address"}
          <input
            type={selectedRole === "customer" && !isSupabaseConfigured ? "text" : "email"}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={
              selectedRole === "customer"
                ? "9876543210 or CUST-1001"
                : selectedRole === "admin"
                ? DEMO_CREDENTIALS.admin.email
                : DEMO_CREDENTIALS.staff.email
            }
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

        {!isSupabaseConfigured && (
          <div className="demo-creds-box">
            <div className="demo-creds-head">
              <span>
                <KeyRound size={12} /> DEMO CREDENTIALS ({selectedRole.toUpperCase()})
              </span>
              <button
                type="button"
                className="demo-fill-link"
                onClick={() => fillDemoForRole(selectedRole)}
              >
                AUTOFILL
              </button>
            </div>
            <div className="demo-creds-values">
              <div>
                <small>{selectedRole === "customer" ? "ID / PHONE" : "EMAIL"}</small>
                <code>{demoHint.id}</code>
              </div>
              <div>
                <small>PASSWORD</small>
                <code>{demoHint.password}</code>
              </div>
            </div>

            {selectedRole === "customer" && (
              <div className="quick-pick-group">
                <span className="eyebrow">OTHER DEMO MEMBERS</span>
                <div className="quick-pick-row">
                  {PREVIEW_CUSTOMERS.map((cust) => (
                    <button
                      key={cust.id}
                      type="button"
                      className={`quick-pick-btn ${identifier === cust.phone ? "active" : ""}`}
                      onClick={() => fillDemoForRole("customer", cust.phone)}
                    >
                      {cust.full_name} ({cust.phone})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {error && <p className="error">{error}</p>}

        <button className="btn btn-lime" disabled={busy}>
          {busy
            ? "SIGNING IN..."
            : selectedRole === "admin"
            ? "SIGN IN TO ADMIN PANEL"
            : selectedRole === "staff"
            ? "SIGN IN TO STAFF POS"
            : "SIGN IN TO CUSTOMER PORTAL"}{" "}
          <ArrowRight size={16} />
        </button>

        <Link to="/" className="back-link">
          Back to public website
        </Link>
      </form>
    </div>
  );
}
