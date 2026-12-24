import React, { useEffect, useState } from 'react';
import { LogOut, User } from 'lucide-react';
import { apiRequest, getStoredToken, setStoredToken } from './api.js';
import { AuthModal } from './components/AuthModal.jsx';

const TABS = [
  { id: 'live', label: 'Live' },
  { id: 'predict', label: 'Predict' },
  { id: 'chat', label: 'Chat' },
  { id: 'ask', label: 'Ask' },
  { id: 'table', label: 'Table' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('live');
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [health, setHealth] = useState({ status: 'checking', error: '' });
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 960 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 960px)');
    const onChange = (event) => setIsDesktop(event.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest('/api/health')
      .then((data) => {
        if (active) {
          setHealth({ status: data.status === 'ok' ? 'ok' : 'error', error: '' });
        }
      })
      .catch((err) => {
        if (active) {
          setHealth({ status: 'error', error: err.message });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    let active = true;
    apiRequest('/api/auth/me', { token })
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch(() => {
        setStoredToken('');
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleAuthenticated(token, account) {
    setStoredToken(token);
    setUser(account);
  }

  function handleSignOut() {
    setStoredToken('');
    setUser(null);
  }

  function handleTabKeyDown(event, index) {
    if (event.key === 'ArrowRight') {
      setActiveTab(TABS[(index + 1) % TABS.length].id);
    } else if (event.key === 'ArrowLeft') {
      setActiveTab(TABS[(index - 1 + TABS.length) % TABS.length].id);
    }
  }

  const showLive = isDesktop || activeTab === 'live';
  const showPredict = isDesktop || activeTab === 'predict';
  const showChat = isDesktop || activeTab === 'chat';
  const showAsk = isDesktop || activeTab === 'ask';
  const showTable = isDesktop || activeTab === 'table';

  return (
    <div>
      <header className="score-header">
        <div className="score-header-top">
          <h1 className="match-title">Deccan Hawks vs Coastal Mariners</h1>
          {user ? (
            <button
              type="button"
              className="header-auth-btn"
              onClick={handleSignOut}
              aria-label={`Sign out ${user.name}`}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              className="header-auth-btn"
              onClick={() => setAuthOpen(true)}
            >
              <User size={16} aria-hidden="true" />
              <span>Sign in</span>
            </button>
          )}
        </div>

        <div className="score-main-row" aria-live="polite">
          <span className="score-figure">0/0</span>
          <span className="score-meta">0.0 / 20 ov &nbsp; CRR 0.00</span>
        </div>

        <div className="score-status-row">
          <span className="status-dot" aria-hidden="true" />
          <span>
            {health.status === 'checking' && 'Checking server connection...'}
            {health.status === 'ok' && 'API connected — awaiting live ball simulator'}
            {health.status === 'error' && 'Server unreachable'}
          </span>
        </div>
      </header>

      <section className="over-strip" aria-label="Current over">
        <p className="over-strip-label">Current over (Over 1)</p>
        <div className="over-balls">
          {[1, 2, 3, 4, 5, 6].map((slot) => (
            <span
              key={slot}
              className="ball-circle"
              aria-label={`Ball ${slot} not yet bowled`}
            >
              &ndash;
            </span>
          ))}
        </div>
        <div className="over-players">
          <span>20 overs per innings</span>
          <span>1-based over numbering</span>
        </div>
      </section>

      <nav className="tab-bar" role="tablist" aria-label="Match sections">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            className="tab-btn"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(e) => handleTabKeyDown(e, index)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="main-content desktop-grid">
        <div>
          {showLive && (
            <section
              id="panel-live"
              role={isDesktop ? undefined : 'tabpanel'}
              aria-labelledby={isDesktop ? undefined : 'tab-live'}
              className="panel-section"
            >
              <h2 className="panel-title">Live feed</h2>
              {health.status === 'error' ? (
                <p className="inline-error" role="alert">
                  Could not reach the API server. Check that it is running and reload this page.
                </p>
              ) : (
                <p className="muted-copy">
                  No deliveries recorded yet. The ball simulator arrives in Phase 2 and live WebSocket streaming in Phase 3.
                </p>
              )}
              <div style={{ marginTop: '12px' }}>
                <div className="kv-row">
                  <span>API health</span>
                  <strong className="tabular">
                    {health.status === 'ok'
                      ? 'OK'
                      : health.status === 'checking'
                        ? 'Checking...'
                        : 'Unavailable'}
                  </strong>
                </div>
                <div className="kv-row">
                  <span>Account</span>
                  <strong>
                    {user ? `${user.name} (${user.role})` : 'Guest viewer'}
                  </strong>
                </div>
              </div>
            </section>
          )}

          {showAsk && (
            <section
              id="panel-ask"
              role={isDesktop ? undefined : 'tabpanel'}
              aria-labelledby={isDesktop ? undefined : 'tab-ask'}
              className="panel-section"
            >
              <h2 className="panel-title">Ask the match</h2>
              <p className="muted-copy">
                Stats-grounded match Q&amp;A connects in Phase 6 using server-computed facts.
              </p>
            </section>
          )}
        </div>

        <aside className={isDesktop ? 'desktop-side' : undefined}>
          {showPredict && (
            <section
              id="panel-predict"
              role={isDesktop ? undefined : 'tabpanel'}
              aria-labelledby={isDesktop ? undefined : 'tab-predict'}
              className="panel-section"
            >
              <h2 className="panel-title">Next over prediction</h2>
              {user ? (
                <p className="muted-copy">
                  Signed in as {user.name}. Over prediction locking opens once the simulator starts in Phase 4.
                </p>
              ) : (
                <>
                  <p className="muted-copy">
                    Sign in to predict runs in the upcoming over. Viewing live scores requires no account.
                  </p>
                  <div style={{ marginTop: '12px' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setAuthOpen(true)}
                    >
                      Sign in
                    </button>
                  </div>
                </>
              )}
            </section>
          )}

          {showTable && (
            <section
              id="panel-table"
              role={isDesktop ? undefined : 'tabpanel'}
              aria-labelledby={isDesktop ? undefined : 'tab-table'}
              className="panel-section"
            >
              <h2 className="panel-title">Leaderboard</h2>
              <p className="muted-copy">
                Cumulative prediction totals per user for this match will appear here in Phase 4.
              </p>
            </section>
          )}

          {showChat && (
            <section
              id="panel-chat"
              role={isDesktop ? undefined : 'tabpanel'}
              aria-labelledby={isDesktop ? undefined : 'tab-chat'}
              className="panel-section"
            >
              <h2 className="panel-title">Fan chat</h2>
              <p className="muted-copy">
                Live moderated fan chat opens in Phase 5.
              </p>
            </section>
          )}
        </aside>
      </main>

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </div>
  );
}
