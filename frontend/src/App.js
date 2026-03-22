import React, { useState } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Patterns from './pages/Patterns';
import YarnStash from './pages/YarnStash';
import Projects from './pages/Projects';
import Tools from './pages/Tools';
import PatternViewer from './pages/PatternViewer';

const NAV = [
  { section: 'Overview', items: [
    { to: '/', label: 'Dashboard', icon: '◈' },
  ]},
  { section: 'Library', items: [
    { to: '/patterns', label: 'Patterns', icon: '📄' },
    { to: '/projects', label: 'Projects', icon: '🧷' },
  ]},
  { section: 'Stash', items: [
    { to: '/yarn', label: 'Yarn Stash', icon: '🧶' },
    { to: '/tools', label: 'Tools & Needles', icon: '🪡' },
  ]},
  { section: 'Design', items: [
    { to: '/freesewing', label: 'FreeSewing', icon: '✂️', external: 'https://freesewing.eu' },
    { to: '/seamly2d', label: 'Seamly2D', icon: '📐', external: 'https://seamly.io' },
  ]},
];

export default function App() {
  const location = useLocation();
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>StitchVault</h1>
          <span>Pattern & Stash Manager</span>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(section => (
            <div className="nav-section" key={section.section}>
              <div className="nav-section-label">{section.section}</div>
              {section.items.map(item => (
                item.external ? (
                  <a key={item.to} href={item.external} target="_blank" rel="noopener noreferrer" className="nav-item">
                    <span className="nav-icon">{item.icon}</span>
                    {item.label}
                    <span style={{marginLeft:'auto',fontSize:'0.65rem',opacity:0.4}}>↗</span>
                  </a>
                ) : (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                    end={item.to === '/'}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {item.label}
                  </NavLink>
                )
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          StitchVault v1.0 · Self-hosted
        </div>
      </aside>

      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard showToast={showToast} />} />
          <Route path="/patterns" element={<Patterns showToast={showToast} />} />
          <Route path="/patterns/:id" element={<PatternViewer showToast={showToast} />} />
          <Route path="/yarn" element={<YarnStash showToast={showToast} />} />
          <Route path="/projects" element={<Projects showToast={showToast} />} />
          <Route path="/tools" element={<Tools showToast={showToast} />} />
        </Routes>
      </main>

      {toast && (
        <div className={`toast ${toast.type}`}>{toast.msg}</div>
      )}
    </div>
  );
}
