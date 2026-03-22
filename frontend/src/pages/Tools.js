import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';

const TOOL_TYPES = ['straight needles','circular needles','dpns','interchangeable tips','crochet hook','tunisian hook','tapestry needle','stitch markers','row counter','blocking mat','swift','ball winder','other'];
const MATERIALS = ['bamboo','wood','metal','aluminium','plastic','carbon fibre','other'];

function ToolModal({ tool, onClose, onSave }) {
  const [form, setForm] = useState(tool || { name:'', type:'', size:'', material:'', brand:'', notes:'' });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.name) return;
    setSaving(true);
    try {
      if (tool?.id) await api.put(`/tools/${tool.id}`, form); // would need route, simplified
      else {
        // Use patterns endpoint pattern for simplicity - tools stored directly
        await fetch('/api/tools', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
      }
      onSave();
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{tool ? 'Edit Tool' : 'Add Tool'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Name *</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. KnitPro Symfonie, 4mm" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="">— select —</option>
                {TOOL_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Size</label>
              <input className="form-input" value={form.size} onChange={e => set('size', e.target.value)} placeholder="e.g. 4mm / US 6" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Material</label>
              <select className="form-select" value={form.material} onChange={e => set('material', e.target.value)}>
                <option value="">— select —</option>
                {MATERIALS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Brand</label>
              <input className="form-input" value={form.brand} onChange={e => set('brand', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={saving || !form.name}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

const TOOL_ICONS = {
  'straight needles': '📍', 'circular needles': '🔄', dpns: '⚡',
  'interchangeable tips': '🔧', 'crochet hook': '🪡', 'tapestry needle': '🧵',
  'stitch markers': '⭕', 'row counter': '🔢', 'blocking mat': '🟫', 'swift': '💫', 'ball winder': '🎣', other: '🛠️'
};

export default function Tools({ showToast }) {
  const [tools, setTools] = useState([]);
  const [modal, setModal] = useState(null);
  const [filterType, setFilterType] = useState('');

  const load = useCallback(async () => {
    const res = await fetch('/api/tools');
    const data = await res.json();
    setTools(data);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onSave = () => { setModal(null); load(); showToast('Tool saved!'); };

  const onDelete = async (id) => {
    if (!window.confirm('Remove this tool?')) return;
    await fetch(`/api/tools/${id}`, { method: 'DELETE' });
    load();
    showToast('Tool removed', 'error');
  };

  const filtered = filterType ? tools.filter(t => t.type === filterType) : tools;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tools & Needles</h1>
          <p className="page-subtitle">{tools.length} tool{tools.length !== 1 ? 's' : ''} in your kit</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add Tool</button>
      </div>

      <div className="toolbar">
        <select className="form-select" style={{width:'auto',minWidth:'180px'}} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All types</option>
          {TOOL_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🪡</div>
          <h3>No tools yet</h3>
          <p>Track your needles, hooks, and accessories.</p>
          <button className="btn btn-primary" style={{marginTop:'16px'}} onClick={() => setModal('add')}>Add Tool</button>
        </div>
      )}

      {filtered.length > 0 && (
        <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
          {/* Group by type */}
          {TOOL_TYPES.filter(type => filtered.some(t => t.type === type || (!t.type && type === 'other'))).map(type => {
            const group = filtered.filter(t => t.type === type || (!t.type && type === 'other'));
            if (!group.length) return null;
            return (
              <div key={type}>
                <h3 style={{fontSize:'0.75rem',textTransform:'uppercase',letterSpacing:'0.12em',color:'var(--ink-soft)',opacity:0.5,marginBottom:'8px',marginTop:'16px'}}>
                  {TOOL_ICONS[type] || '🛠️'} {type}
                </h3>
                {group.map(tool => (
                  <div key={tool.id} className="card" style={{borderRadius:'var(--radius)',marginBottom:'6px'}}>
                    <div style={{display:'flex',alignItems:'center',gap:'16px',padding:'14px 18px'}}>
                      <span style={{fontSize:'1.4rem'}}>{TOOL_ICONS[tool.type] || '🛠️'}</span>
                      <div style={{flex:1}}>
                        <span style={{fontWeight:500}}>{tool.name}</span>
                        <div className="flex gap-3 mt-2" style={{marginTop:'4px'}}>
                          {tool.size && <span className="text-sm text-muted">Size: {tool.size}</span>}
                          {tool.material && <span className="text-sm text-muted">Material: {tool.material}</span>}
                          {tool.brand && <span className="text-sm text-muted">{tool.brand}</span>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm" onClick={() => setModal(tool)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => onDelete(tool.id)}>✕</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
          {/* Ungrouped */}
          {filtered.filter(t => !t.type).map(tool => (
            <div key={tool.id} className="card" style={{borderRadius:'var(--radius)',marginBottom:'6px'}}>
              <div style={{display:'flex',alignItems:'center',gap:'16px',padding:'14px 18px'}}>
                <span style={{fontSize:'1.4rem'}}>🛠️</span>
                <div style={{flex:1}}><span style={{fontWeight:500}}>{tool.name}</span></div>
                <div className="flex gap-2">
                  <button className="btn btn-secondary btn-sm" onClick={() => setModal(tool)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDelete(tool.id)}>✕</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(modal === 'add' || (modal && modal.id)) && (
        <ToolModal
          tool={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={onSave}
        />
      )}
    </div>
  );
}
