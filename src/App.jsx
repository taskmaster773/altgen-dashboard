import React, { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  // Initial accounts pool
  const initialAccounts = [
    { username: "JackCrystalMystic200", password: "Generated$2799231", id: "8303546331", created: "4/13/2025", status: "Working" },
    { username: "AltUser123456", password: "Generated$987654", id: "123456789", created: "4/14/2025", status: "Working" },
    { username: "AltUser654321", password: "Generated$123456", id: "987654321", created: "4/15/2025", status: "Working" },
  ];

  // Keys and roles
  const keys = {
    "premium48294729": "premium",
    "applefan773": "owner",
    "extreme48374937493": "extreme",
    "FREE25": "free",
  };

  // State
  const [role, setRole] = useState(null);
  const [enteredKey, setEnteredKey] = useState("");
  const [displayName, setDisplayName] = useState("joshuaknows_you");
  const [accountsPool] = useState(initialAccounts);
  const [account, setAccount] = useState(null);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [cooldown, setCooldown] = useState("0s");
  const [usedAccounts, setUsedAccounts] = useState(() => {
    return JSON.parse(localStorage.getItem("usedAccounts") || "[]");
  });

  // Persist used accounts
  useEffect(() => {
    localStorage.setItem("usedAccounts", JSON.stringify(usedAccounts));
  }, [usedAccounts]);

  // Sidebar
  const sidebarItems = [
    { icon: "⚡", name: "Generate", active: true },
    { icon: "🗂️", name: "Accounts", extreme: true },
    { icon: "🍪", name: "Cookie Checker", extreme: true },
    { icon: "🔎", name: "Scrape", extreme: true },
    { icon: "🔔", name: "Updates" },
    { icon: "👑", name: "Upgrade" },
  ];

  // Toast notifications (replaces alert())
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const notify = (message, type = "info") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  };

  // Copy to clipboard
  const [copiedField, setCopiedField] = useState(null);
  const copy = async (field, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      notify("Couldn't copy to clipboard", "error");
    }
  };

  const [keyError, setKeyError] = useState(false);

  // Redeem key
  const redeemKey = () => {
    const selectedRole = keys[enteredKey];
    if (selectedRole) {
      setRole(selectedRole);
    } else {
      setKeyError(true);
      setTimeout(() => setKeyError(false), 400);
      notify("Invalid key", "error");
    }
  };

  // Status buttons
  const handleStatusClick = (status) => {
    setAccount(prev => ({ ...prev, status }));
  };

  // Cooldown logic
  const startCooldown = (seconds) => {
    setCooldown(`${Math.floor(seconds / 60)}m ${seconds % 60}s`);
    const timer = setInterval(() => {
      seconds -= 1;
      if (seconds <= 0) {
        clearInterval(timer);
        setCooldown("0s");
        localStorage.removeItem("cooldownTimestamp");
      } else {
        setCooldown(`${Math.floor(seconds / 60)}m ${seconds % 60}s`);
      }
    }, 1000);
  };

  // On component mount, restore cooldown
  useEffect(() => {
    const savedTimestamp = localStorage.getItem("cooldownTimestamp");
    if (savedTimestamp) {
      const now = Date.now();
      const remaining = Math.floor((savedTimestamp - now) / 1000);
      if (remaining > 0) startCooldown(remaining);
    }
  }, []);

  // Generate alt
  const generateAlt = () => {
    if (cooldown !== "0s") {
      notify("Please wait for the cooldown to finish", "error");
      return;
    }

    const nextAccount = accountsPool.find(a => !usedAccounts.includes(a.username));
    if (!nextAccount) {
      notify("No more unused accounts", "error");
      return;
    }

    setUsedAccounts(prev => [...prev, nextAccount.username]);
    setAccount(nextAccount);
    setHasGenerated(true);
    notify("Account generated", "success");

    let seconds = 5 * 60; // 5-minute cooldown
    startCooldown(seconds);
    localStorage.setItem("cooldownTimestamp", Date.now() + seconds * 1000);
  };

  // Generate premium/2010 alt (owner only)
  const generatePremiumAlt = () => {
    if (role !== "owner") {
      notify("Upgrade to unlock this account type", "error");
      return;
    }
    generateAlt();
  };

  // Reset used alts (owner only)
  const resetAlts = () => {
    if (role !== "owner") return;
    setUsedAccounts([]);
    localStorage.removeItem("cooldownTimestamp");
    setCooldown("0s");
    notify("All accounts have been reset", "success");
  };

  const roleLabel =
    role === "owner" ? "👑 Owner" :
    role === "premium" ? "👑 Premium" :
    role === "extreme" ? "🔥 Extreme" :
    role === "free" ? "Free Access" : "";

  const isOwner = role === "owner";
  const ready = cooldown === "0s";
  const remaining = accountsPool.filter(a => !usedAccounts.includes(a.username)).length;

  const toastEl = toast && (
    <div className={`toast ${toast.type}`} role="status">
      <span>{toast.type === "error" ? "⚠️" : toast.type === "success" ? "✅" : "ℹ️"}</span>
      {toast.message}
    </div>
  );

  // Key redemption screen
  if (!role) {
    return (
      <div className="login">
        <div className="bg-glow" />
        <div className="bg-grid" />
        <div className="login-card">
          <div className="login-logo">⚡</div>
          <h1 className="gradient-text">AltGenator</h1>
          <p className="sub">Enter your access key to unlock the dashboard</p>
          <form
            className="login-form"
            onSubmit={(e) => { e.preventDefault(); redeemKey(); }}
          >
            <input
              className={`input ${keyError ? "shake" : ""}`}
              value={enteredKey}
              onChange={(e) => setEnteredKey(e.target.value)}
              placeholder="XXXX-XXXX-XXXX"
              autoFocus
            />
            <button type="submit" className="btn btn-primary">Redeem key →</button>
          </form>
          <div className="login-foot">Don't have a key? Visit the <b>Upgrade</b> page to get one.</div>
        </div>
        {toastEl}
      </div>
    );
  }

  // Dashboard
  return (
    <div className="app">
      <div className="bg-glow" />
      <div className="bg-grid" />

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">⚡</div>
          AltGenator
        </div>

        <div className="nav-label">Menu</div>
        <nav>
          <ul className="nav">
            {sidebarItems.map((item) => (
              <li
                key={item.name}
                className={`nav-item ${item.active ? "active" : ""} ${item.extreme ? "locked" : ""}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.name}
                {item.extreme && <span className="badge badge-accent">Extreme</span>}
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-spacer" />

        <div className="side-links">
          <a href="#">📧 Support</a>
          <a href="#">💲 Earn Money</a>
        </div>

        <div className="profile">
          <div className="avatar">{(displayName || "?").charAt(0).toUpperCase()}</div>
          <div className="profile-info">
            <input
              className="profile-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Display name"
            />
            <div className={`role-tag ${role === "free" ? "free" : ""}`}>{roleLabel}</div>
          </div>
        </div>

        {isOwner && (
          <button onClick={resetAlts} className="btn btn-ghost btn-sm reset-btn">
            ↺ Reset Alts
          </button>
        )}
      </aside>

      {/* Main */}
      <main className="main">
        <div className="main-inner">
          <header className="header">
            <div>
              <div className="eyebrow"><span className="pulse-dot" /> Generator online</div>
              <h1 className="gradient-text">Account Generator</h1>
              <p>Generate unlimited Roblox accounts instantly</p>
            </div>
            <button className="btn btn-primary" onClick={generateAlt} disabled={!ready}>
              ⚡ {ready ? "Generate Alt" : `Ready in ${cooldown}`}
            </button>
          </header>

          <div className="stats">
            <div className="stat">
              <div className="stat-label">Available accounts</div>
              <div className="stat-value">{remaining}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Generated by you</div>
              <div className="stat-value">{usedAccounts.length}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Cooldown</div>
              <div className={`stat-value ${ready ? "ready" : ""}`}>{ready ? "Ready" : cooldown}</div>
            </div>
          </div>

          <div className="section-head">
            <h2>Account Type Selection</h2>
            <span>Choose an account type to generate</span>
          </div>

          <div className="types">
            <button
              className="type-card available"
              onClick={generateAlt}
            >
              <div className="type-top">
                <div className="type-icon">👤</div>
                <span className="badge badge-green">Free</span>
              </div>
              <div className="type-body">
                <h3>Alt</h3>
                <p>Generate Roblox alt account</p>
              </div>
              <div className="type-foot">
                <span>Cooldown</span>
                <span className={`cooldown ${ready ? "ready" : ""}`}>{ready ? "● Ready" : cooldown}</span>
              </div>
            </button>

            <button
              className={`type-card ${isOwner ? "available" : "locked"}`}
              onClick={generatePremiumAlt}
            >
              <div className="type-top">
                <div className="type-icon">🎲</div>
                <span className="badge badge-gold">Premium</span>
              </div>
              <div className="type-body">
                <h3>Random</h3>
                <p>Generate random account with Robux or items</p>
              </div>
              <div className="type-foot">
                {isOwner ? <span>Unlocked</span> : <><span>Locked</span><span className="btn btn-gold">👑 Upgrade</span></>}
              </div>
            </button>

            <button
              className={`type-card ${isOwner ? "available" : "locked"}`}
              onClick={generatePremiumAlt}
            >
              <div className="type-top">
                <div className="type-icon">🕰️</div>
                <span className="badge badge-gold">Premium</span>
              </div>
              <div className="type-body">
                <h3>2010 Unchecked</h3>
                <p>Generate random account with 2010 join date</p>
              </div>
              <div className="type-foot">
                {isOwner ? <span>Unlocked</span> : <><span>Locked</span><span className="btn btn-gold">👑 Upgrade</span></>}
              </div>
            </button>
          </div>

          {hasGenerated && account && (
            <section className="result" key={account.username}>
              <div className="result-head">
                <div className="result-avatar">👤</div>
                <div className="result-meta">
                  <h3>{account.username} <span className="badge badge-accent">Alt</span></h3>
                  <div className="result-sub">
                    <span>ID <b>{account.id}</b></span>
                    <span>Created <b>{account.created}</b></span>
                  </div>
                </div>
                <div className="result-actions">
                  <button className="btn btn-ghost btn-sm">Roblox Profile ↗</button>
                  <button className="btn btn-primary btn-sm">Roblox Login</button>
                </div>
              </div>

              <div className="result-body">
                {[
                  { key: "user", label: "Username", value: account.username },
                  { key: "pass", label: "Password", value: account.password },
                  { key: "combo", label: "Combo Format (username:password)", value: `${account.username}:${account.password}` },
                ].map((f) => (
                  <div className="field" key={f.key}>
                    <label>{f.label}</label>
                    <div className="field-row">
                      <input className="input" type="text" value={f.value} readOnly />
                      <button
                        className={`btn btn-ghost copy-btn ${copiedField === f.key ? "copied" : ""}`}
                        onClick={() => copy(f.key, f.value)}
                      >
                        {copiedField === f.key ? "✓ Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="field">
                  <label>Account Status</label>
                  <div className="status-group">
                    {[
                      { value: "Working", cls: "working" },
                      { value: "Not Working", cls: "broken" },
                      { value: "Not Checked", cls: "unchecked" },
                    ].map((s) => (
                      <button
                        key={s.value}
                        className={`status-btn ${s.cls} ${account.status === s.value ? "active" : ""}`}
                        onClick={() => handleStatusClick(s.value)}
                      >
                        <span className="dot" /> {s.value}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {toastEl}
    </div>
  );
}

export default App;
