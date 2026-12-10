import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, LogIn, LogOut, ShieldCheck, Store, User, Wallet } from "lucide-react";
import { useAccountSession } from "../authSession";

export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const { session, signOut } = useAccountSession();
  const navigate = useNavigate();
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleEsc);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  async function handleSignOut() {
    await signOut();
    setOpen(false);
    navigate("/");
  }

  const isSignedIn = Boolean(session.role);
  const roleLabel =
    session.role === "admin"
      ? "ADMIN"
      : session.role === "staff"
      ? "STAFF"
      : session.role === "customer"
      ? "MEMBER"
      : "ACCOUNT";

  return (
    <div className="profile-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`profile-btn ${isSignedIn ? "signed-in" : ""}`}
        aria-label="Profile and workspace login"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <User size={18} strokeWidth={2.2} />
        {isSignedIn && <span className="profile-dot" aria-hidden="true" />}
      </button>

      {open && (
        <div className="profile-menu" role="menu" aria-label="Account navigation">
          <div className="profile-menu-head">
            <span className="eyebrow">{isSignedIn ? `SIGNED IN · ${roleLabel}` : "ACCOUNT & PORTALS"}</span>
            {isSignedIn ? (
              <strong>{session.fullName || session.email}</strong>
            ) : (
              <strong>Sign in to continue</strong>
            )}
          </div>

          <div className="profile-menu-links">
            <Link
              to="/customer"
              className="profile-menu-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <Wallet size={16} />
              <div>
                <b>CUSTOMER PORTAL</b>
                <small>Wallet balance, bonus &amp; member QR</small>
              </div>
              <ArrowUpRight size={14} />
            </Link>

            <Link
              to="/admin"
              className="profile-menu-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <ShieldCheck size={16} />
              <div>
                <b>ADMIN MANAGEMENT PANEL</b>
                <small>Customers, menu, plans &amp; reports</small>
              </div>
              <ArrowUpRight size={14} />
            </Link>

            <Link
              to="/staff"
              className="profile-menu-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <Store size={16} />
              <div>
                <b>STAFF POS DESK</b>
                <small>Counter lookup &amp; service workspace</small>
              </div>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="profile-menu-foot">
            {isSignedIn ? (
              <>
                <Link
                  to="/login"
                  className="profile-foot-link"
                  onClick={() => setOpen(false)}
                >
                  SWITCH ACCOUNT
                </Link>
                <button
                  type="button"
                  className="profile-signout"
                  onClick={handleSignOut}
                >
                  <LogOut size={13} /> SIGN OUT
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="btn btn-lime profile-login-btn"
                onClick={() => setOpen(false)}
              >
                <LogIn size={14} /> LOGIN / SWITCH PORTAL
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
