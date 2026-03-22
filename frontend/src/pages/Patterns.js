import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api, CRAFT_TYPES, YARN_WEIGHTS, DIFFICULTIES, PATTERN_STATUSES, CATEGORIES, craftEmoji, imgUrl } from '../lib/api';

function PatternModal({ pattern, onClose, onSave }) {
  const [form, setForm] = useState(pattern || {
    title:'', craft:'knitting', category:'', difficulty:'', yarn_weight:'', needle_size:'', gauge:'',
    yardage_min:'', yardage_max:'', description:'', notes:'', source:'', designer:'',
    status:'queue', external_url:'', freesewing_design:'', tags:[], rating:''
  });
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      set('tags', [...(form.tags||[]), tagInput.trim()]);
      setTagInput('');
      e.preventDefault();
    }
  };
  const removeTag = (t) => set('tags', form.tags.filter(x => x !== t));

  const submit = async () => {
    if (!form.title) return;
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'tags') fd.append(k, JSON.stringify(v));
      else if (v !== null && v !== undefined && v !== '') fd.append(k, v);
    });
    if (file) fd.append('file', file);
    if (image) fd.append('image', image);
    try {
      if (pattern?.id) await api.putForm(`/patterns/${pattern.id}`, fd);
      else await api.postForm('/patterns', fd);
      onSave();
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{pattern ? 'Edit Pattern' : 'Add Pattern'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Pattern name" />
            </div>
            <div className="form-group">
              <label className="form-label">Craft</label>
              <select className="form-select" value={form.craft} onChange={e => set('craft', e.target.value)}>
                {CRAFT_TYPES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Designer / Author</label>
              <input className="form-input" value={form.designer} onChange={e => set('designer', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Source</label>
              <input className="form-input" value={form.source} onChange={e => set('source', e.target.value)} placeholder="Book, magazine, website..." />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">— select —</option>
                {(CATEGORIES[form.craft] || CATEGORIES.knitting).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Difficulty</label>
              <select className="form-select" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                <option value="">— select —</option>
                {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Yarn Weight</label>
              <select className="form-select" value={form.yarn_weight} onChange={e => set('yarn_weight', e.target.value)}>
                <option value="">— select —</option>
                {YARN_WEIGHTS.map(w => <option key={w}>{w}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Needle / Hook Size</label>
              <input className="form-input" value={form.needle_size} onChange={e => set('needle_size', e.target.value)} placeholder="e.g. 4mm, US 6" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Yardage (min)</label>
              <input className="form-input" type="number" value={form.yardage_min} onChange={e => set('yardage_min', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Yardage (max)</label>
              <input className="form-input" type="number" value={form.yardage_max} onChange={e => set('yardage_max', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Gauge</label>
            <input className="form-input" value={form.gauge} onChange={e => set('gauge', e.target.value)} placeholder="e.g. 22 sts × 28 rows = 10cm" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                {PATTERN_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Rating (1–5)</label>
              <input className="form-input" type="number" min="1" max="5" value={form.rating} onChange={e => set('rating', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">External URL</label>
            <input className="form-input" value={form.external_url} onChange={e => set('external_url', e.target.value)} placeholder="https://..." />
          </div>
          <div className="form-group">
            <label className="form-label">FreeSewing Design Name</label>
            <input className="form-input" value={form.freesewing_design} onChange={e => set('freesewing_design', e.target.value)} placeholder="e.g. brian, simon, carlita..." />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Personal notes, modifications..." />
          </div>
          <div className="form-group">
            <label className="form-label">Tags (press Enter)</label>
            <input className="form-input" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="colourwork, top-down..." />
            <div className="tags mt-2">
              {(form.tags||[]).map(t => (
                <span key={t} className="tag" style={{cursor:'pointer'}} onClick={() => removeTag(t)}>{t} ✕</span>
              ))}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Pattern File (PDF)</label>
              <input type="file" accept=".pdf,.zip,.svg" onChange={e => setFile(e.target.files[0])} style={{fontSize:'0.85rem'}} />
            </div>
            <div className="form-group">
              <label className="form-label">Cover Image</label>
              <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} style={{fontSize:'0.85rem'}} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={saving || !form.title}>
            {saving ? 'Saving…' : 'Save Pattern'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Patterns({ showToast }) {
  const [patterns, setPatterns] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCraft, setFilterCraft] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | pattern obj
  const [view, setView] = useState('grid');

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (filterCraft) q.set('craft', filterCraft);
    if (filterStatus) q.set('status', filterStatus);
    if (search) q.set('search', search);
    api.get(`/patterns?${q}`).then(setPatterns);
  }, [search, filterCraft, filterStatus]);

  useEffect(() => { load(); }, [load]);

  const onSave = () => {
    setModal(null);
    load();
    showToast('Pattern saved!');
  };

  const onDelete = async (id, e) => {
    e.preventDefault();
    if (!window.confirm('Delete this pattern?')) return;
    await api.delete(`/patterns/${id}`);
    load();
    showToast('Pattern deleted', 'error');
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Patterns</h1>
          <p className="page-subtitle">{patterns.length} pattern{patterns.length !== 1 ? 's' : ''} in your library</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add Pattern</button>
      </div>

      <div className="toolbar">
        <div className="search-input">
          <span className="search-icon">🔍</span>
          <input placeholder="Search patterns…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{width:'auto',minWidth:'130px'}} value={filterCraft} onChange={e => setFilterCraft(e.target.value)}>
          <option value="">All crafts</option>
          {CRAFT_TYPES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="form-select" style={{width:'auto',minWidth:'120px'}} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All statuses</option>
          {PATTERN_STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <div className="flex gap-2">
          <button className={`btn btn-ghost btn-icon ${view==='grid'?'active':''}`} onClick={() => setView('grid')} title="Grid">⊞</button>
          <button className={`btn btn-ghost btn-icon ${view==='list'?'active':''}`} onClick={() => setView('list')} title="List">≡</button>
        </div>
      </div>

      {patterns.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <h3>No patterns yet</h3>
          <p>Add your first pattern to get started.</p>
          <button className="btn btn-primary" style={{marginTop:'16px'}} onClick={() => setModal('add')}>Add Pattern</button>
        </div>
      )}

      {view === 'grid' && patterns.length > 0 && (
        <div className="grid-auto">
          {patterns.map(p => (
            <Link to={`/patterns/${p.id}`} key={p.id} style={{textDecoration:'none'}}>
              <div className="card">
                <div className="card-img">
                  {p.image_filename
                    ? <img src={imgUrl(p.image_filename)} alt={p.title} />
                    : <span>{craftEmoji(p.craft)}</span>
                  }
                </div>
                <div className="card-body">
                  <div className="flex items-center justify-between mb-2" style={{marginBottom:'6px'}}>
                    <span className={`badge badge-craft-${p.craft}`}>{p.craft}</span>
                    {p.rating && <span style={{color:'var(--gold)',fontSize:'0.8rem'}}>{'★'.repeat(p.rating)}</span>}
                  </div>
                  <h3 style={{fontSize:'0.95rem',fontFamily:'var(--font-display)',marginBottom:'4px'}} className="truncate">{p.title}</h3>
                  {p.designer && <p className="text-sm text-muted">by {p.designer}</p>}
                  {p.difficulty && <p className="text-sm text-muted">{p.difficulty}</p>}
                  <div className="flex items-center justify-between mt-2" style={{marginTop:'10px'}}>
                    <span className={`badge badge-status-${p.status}`}>{p.status}</span>
                    <button className="btn btn-ghost btn-sm" style={{padding:'4px 6px',fontSize:'0.75rem'}}
                      onClick={(e) => { e.preventDefault(); setModal(p); }}>Edit</button>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {view === 'list' && patterns.length > 0 && (
        <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
          {patterns.map(p => (
            <div key={p.id} className="card" style={{borderRadius:'var(--radius)'}}>
              <div style={{display:'flex',alignItems:'center',gap:'16px',padding:'14px 18px'}}>
                <span style={{fontSize:'1.5rem',width:'32px',textAlign:'center'}}>{craftEmoji(p.craft)}</span>
                <Link to={`/patterns/${p.id}`} style={{flex:1,textDecoration:'none',color:'inherit',minWidth:0}}>
                  <div style={{fontWeight:500}}>{p.title}</div>
                  <div className="text-sm text-muted">{[p.designer,p.source,p.yarn_weight].filter(Boolean).join(' · ')}</div>
                </Link>
                <span className={`badge badge-craft-${p.craft}`}>{p.craft}</span>
                <span className={`badge badge-status-${p.status}`}>{p.status}</span>
                {p.difficulty && <span className="text-sm text-muted">{p.difficulty}</span>}
                <div className="flex gap-2">
                  <button className="btn btn-secondary btn-sm" onClick={() => setModal(p)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={(e) => onDelete(p.id, e)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(modal === 'add' || (modal && modal.id)) && (
        <PatternModal
          pattern={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={onSave}
        />
      )}
    </div>
  );
}
