import React, { useEffect, useState, useCallback } from 'react';
import { api, YARN_WEIGHTS, YARN_STATUSES, imgUrl } from '../lib/api';

const FIBERS = ['wool','merino','alpaca','cashmere','cotton','linen','silk','acrylic','nylon','bamboo','mohair','blend','other'];

function YarnModal({ yarn, onClose, onSave }) {
  const [form, setForm] = useState(yarn || {
    name:'', brand:'', colorway:'', color_hex:'#c9973a', weight:'worsted', fiber:'',
    yardage:'', grams:'', quantity:1, unit:'skeins', needle_size:'', gauge:'',
    purchase_url:'', purchase_price:'', notes:'', status:'stash', tags:[]
  });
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

  const submit = async () => {
    if (!form.name) return;
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'tags') fd.append(k, JSON.stringify(v || []));
      else if (v !== null && v !== undefined && v !== '') fd.append(k, v);
    });
    if (image) fd.append('image', image);
    try {
      if (yarn?.id) await api.putForm(`/yarn/${yarn.id}`, fd);
      else await api.postForm('/yarn', fd);
      onSave();
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{yarn ? 'Edit Yarn' : 'Add Yarn'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Yarn Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Malabrigo Rios" />
            </div>
            <div className="form-group">
              <label className="form-label">Brand</label>
              <input className="form-input" value={form.brand} onChange={e => set('brand', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Colorway</label>
              <input className="form-input" value={form.colorway} onChange={e => set('colorway', e.target.value)} placeholder="e.g. Azul Profundo" />
            </div>
            <div className="form-group">
              <label className="form-label">Colour</label>
              <div className="flex gap-2 items-center">
                <input type="color" value={form.color_hex||'#c9973a'} onChange={e => set('color_hex', e.target.value)}
                  style={{width:'44px',height:'38px',border:'1.5px solid var(--border)',borderRadius:'var(--radius)',cursor:'pointer',padding:'2px'}} />
                <input className="form-input" value={form.color_hex||''} onChange={e => set('color_hex', e.target.value)} placeholder="#rrggbb" />
              </div>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Weight</label>
              <select className="form-select" value={form.weight} onChange={e => set('weight', e.target.value)}>
                <option value="">— select —</option>
                {YARN_WEIGHTS.map(w => <option key={w}>{w}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Fibre</label>
              <select className="form-select" value={form.fiber} onChange={e => set('fiber', e.target.value)}>
                <option value="">— select —</option>
                {FIBERS.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Yardage per skein</label>
              <input className="form-input" type="number" value={form.yardage} onChange={e => set('yardage', e.target.value)} placeholder="yards" />
            </div>
            <div className="form-group">
              <label className="form-label">Grams per skein</label>
              <input className="form-input" type="number" value={form.grams} onChange={e => set('grams', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input className="form-input" type="number" min="0" step="0.5" value={form.quantity} onChange={e => set('quantity', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Unit</label>
              <select className="form-select" value={form.unit} onChange={e => set('unit', e.target.value)}>
                {['skeins','balls','hanks','cones','grams','yards'].map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Recommended Needle</label>
              <input className="form-input" value={form.needle_size} onChange={e => set('needle_size', e.target.value)} placeholder="e.g. 5mm" />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                {YARN_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Purchase URL</label>
              <input className="form-input" value={form.purchase_url} onChange={e => set('purchase_url', e.target.value)} placeholder="https://..." />
            </div>
            <div className="form-group">
              <label className="form-label">Price Paid</label>
              <input className="form-input" type="number" step="0.01" value={form.purchase_price} onChange={e => set('purchase_price', e.target.value)} placeholder="£0.00" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Dye lot, care instructions, thoughts..." />
          </div>
          <div className="form-group">
            <label className="form-label">Tags (press Enter)</label>
            <input className="form-input" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} />
            <div className="tags mt-2">
              {(form.tags||[]).map(t => (
                <span key={t} className="tag" style={{cursor:'pointer'}} onClick={() => set('tags', form.tags.filter(x=>x!==t))}>{t} ✕</span>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Photo</label>
            <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} style={{fontSize:'0.85rem'}} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={saving || !form.name}>
            {saving ? 'Saving…' : 'Save Yarn'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function YarnStash({ showToast }) {
  const [yarn, setYarn] = useState([]);
  const [search, setSearch] = useState('');
  const [filterWeight, setFilterWeight] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [modal, setModal] = useState(null);

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (filterWeight) q.set('weight', filterWeight);
    if (filterStatus) q.set('status', filterStatus);
    if (search) q.set('search', search);
    api.get(`/yarn?${q}`).then(setYarn);
  }, [search, filterWeight, filterStatus]);

  useEffect(() => { load(); }, [load]);

  const onSave = () => { setModal(null); load(); showToast('Yarn saved!'); };

  const onDelete = async (id) => {
    if (!window.confirm('Remove this yarn?')) return;
    await api.delete(`/yarn/${id}`);
    load();
    showToast('Yarn removed', 'error');
  };

  const totalYardage = yarn.reduce((sum, y) => sum + ((y.yardage || 0) * (y.quantity || 1)), 0);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Yarn Stash</h1>
          <p className="page-subtitle">{yarn.length} entr{yarn.length !== 1 ? 'ies' : 'y'} · ~{Math.round(totalYardage).toLocaleString()} total yards</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add Yarn</button>
      </div>

      <div className="toolbar">
        <div className="search-input">
          <span className="search-icon">🔍</span>
          <input placeholder="Search yarn…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{width:'auto',minWidth:'130px'}} value={filterWeight} onChange={e => setFilterWeight(e.target.value)}>
          <option value="">All weights</option>
          {YARN_WEIGHTS.map(w => <option key={w}>{w}</option>)}
        </select>
        <select className="form-select" style={{width:'auto',minWidth:'120px'}} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All statuses</option>
          {YARN_STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {yarn.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🧶</div>
          <h3>Your stash is empty</h3>
          <p>Add your first yarn to start tracking your stash.</p>
          <button className="btn btn-primary" style={{marginTop:'16px'}} onClick={() => setModal('add')}>Add Yarn</button>
        </div>
      )}

      {yarn.length > 0 && (
        <div className="grid-auto">
          {yarn.map(y => (
            <div key={y.id} className="card">
              <div className="card-img" style={{aspectRatio:'3/2',background: y.color_hex || 'var(--parchment-dark)'}}>
                {y.image_filename
                  ? <img src={imgUrl(y.image_filename)} alt={y.name} />
                  : (
                    <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100%',gap:'6px'}}>
                      <div style={{width:'48px',height:'48px',borderRadius:'50%',background:y.color_hex||'var(--gold)',border:'3px solid rgba(255,255,255,0.5)',boxShadow:'0 2px 8px rgba(0,0,0,0.2)'}} />
                      <span style={{fontSize:'0.75rem',color:'rgba(255,255,255,0.8)',fontWeight:500}}>{y.colorway || y.name}</span>
                    </div>
                  )
                }
              </div>
              <div className="card-body">
                <div className="flex items-center justify-between" style={{marginBottom:'4px'}}>
                  <h3 style={{fontSize:'0.92rem',fontWeight:600}} className="truncate">{y.name}</h3>
                  <span className="color-swatch" style={{background:y.color_hex||'var(--gold-light)'}} title={y.color_hex} />
                </div>
                {y.brand && <p className="text-sm text-muted">{y.brand}</p>}
                {y.colorway && <p className="text-sm italic" style={{color:'var(--sienna)'}}>{y.colorway}</p>}
                <div className="divider" style={{margin:'10px 0'}} />
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'6px',fontSize:'0.78rem',color:'var(--ink-soft)'}}>
                  {y.weight && <span>⚖ {y.weight}</span>}
                  {y.fiber && <span>🌿 {y.fiber}</span>}
                  {y.yardage && <span>📏 {y.yardage} yds</span>}
                  {y.grams && <span>🏋 {y.grams}g</span>}
                </div>
                <div style={{marginTop:'10px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                  <span style={{fontWeight:600,fontSize:'0.9rem'}}>{y.quantity} {y.unit}</span>
                  <span style={{fontSize:'0.75rem',padding:'2px 8px',borderRadius:'12px',
                    background: y.status === 'stash' ? 'rgba(107,124,94,0.15)' : y.status === 'earmarked' ? 'rgba(201,151,58,0.15)' : 'rgba(118,138,150,0.15)',
                    color: y.status === 'stash' ? 'var(--sage)' : y.status === 'earmarked' ? 'var(--gold)' : 'var(--slate)'
                  }}>{y.status}</span>
                </div>
                <div className="flex gap-2" style={{marginTop:'10px'}}>
                  <button className="btn btn-secondary btn-sm" style={{flex:1}} onClick={() => setModal(y)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDelete(y.id)}>✕</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(modal === 'add' || (modal && modal.id)) && (
        <YarnModal
          yarn={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={onSave}
        />
      )}
    </div>
  );
}
