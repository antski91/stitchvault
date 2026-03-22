import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, craftEmoji, imgUrl, CRAFT_TYPES, YARN_WEIGHTS, DIFFICULTIES, PATTERN_STATUSES, CATEGORIES } from '../lib/api';

export default function PatternViewer({ showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pattern, setPattern] = useState(null);
  const [tab, setTab] = useState('details');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    api.get(`/patterns/${id}`).then(p => {
      setPattern(p);
      setForm(p);
    });
  }, [id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'tags') fd.append(k, JSON.stringify(v || []));
      else if (v !== null && v !== undefined) fd.append(k, v);
    });
    await api.putForm(`/patterns/${id}`, fd);
    const updated = await api.get(`/patterns/${id}`);
    setPattern(updated);
    setForm(updated);
    setEditing(false);
    showToast('Pattern updated!');
  };

  const del = async () => {
    if (!window.confirm('Delete this pattern permanently?')) return;
    await api.delete(`/patterns/${id}`);
    navigate('/patterns');
    showToast('Pattern deleted', 'error');
  };

  if (!pattern) return (
    <div className="page" style={{paddingTop:'80px',textAlign:'center'}}>
      <p className="text-muted">Loading pattern…</p>
    </div>
  );

  const hasFile = pattern.filename;
  const freeswingUrl = pattern.freesewing_design
    ? `https://freesewing.eu/designs/${pattern.freesewing_design}`
    : null;

  return (
    <div className="page">
      {/* Back + actions */}
      <div className="flex items-center justify-between" style={{marginBottom:'24px'}}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/patterns')}>← Back to Patterns</button>
        <div className="flex gap-2">
          {hasFile && (
            <a href={`/api/patterns/${id}/download`} className="btn btn-secondary btn-sm" download>⬇ Download</a>
          )}
          {pattern.external_url && (
            <a href={pattern.external_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">↗ Source</a>
          )}
          {freeswingUrl && (
            <a href={freeswingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{background:'var(--sage)',color:'white',border:'none'}}>✂️ FreeSewing</a>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => setEditing(e => !e)}>
            {editing ? 'Cancel' : 'Edit'}
          </button>
          <button className="btn btn-danger btn-sm" onClick={del}>Delete</button>
        </div>
      </div>

      {/* Header */}
      <div style={{display:'flex',gap:'24px',marginBottom:'28px',alignItems:'flex-start'}}>
        <div style={{width:'120px',height:'120px',borderRadius:'var(--radius-lg)',overflow:'hidden',background:'var(--parchment-dark)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'3rem',flexShrink:0}}>
          {pattern.image_filename
            ? <img src={imgUrl(pattern.image_filename)} alt={pattern.title} style={{width:'100%',height:'100%',objectFit:'cover'}} />
            : craftEmoji(pattern.craft)
          }
        </div>
        <div style={{flex:1}}>
          <div className="flex items-center gap-2" style={{marginBottom:'6px'}}>
            <span className={`badge badge-craft-${pattern.craft}`}>{pattern.craft}</span>
            <span className={`badge badge-status-${pattern.status}`}>{pattern.status}</span>
            {pattern.difficulty && <span className="badge" style={{background:'var(--parchment-dark)',color:'var(--ink-soft)'}}>{pattern.difficulty}</span>}
          </div>
          <h1 style={{fontFamily:'var(--font-display)',fontSize:'2rem',lineHeight:1.1,marginBottom:'6px'}}>{pattern.title}</h1>
          {pattern.designer && <p style={{color:'var(--ink-soft)',fontSize:'0.95rem'}}>by <em>{pattern.designer}</em></p>}
          {pattern.source && <p className="text-sm text-muted">{pattern.source}</p>}
          {pattern.rating && <p style={{color:'var(--gold)',marginTop:'4px'}}>{'★'.repeat(pattern.rating)}{'☆'.repeat(5 - pattern.rating)}</p>}
        </div>
      </div>

      {/* Quick stats */}
      <div style={{display:'flex',gap:'16px',marginBottom:'24px',flexWrap:'wrap'}}>
        {pattern.yarn_weight && <div style={{padding:'8px 14px',background:'var(--cream)',border:'1px solid var(--border)',borderRadius:'var(--radius)',fontSize:'0.82rem'}}><strong>Weight:</strong> {pattern.yarn_weight}</div>}
        {pattern.needle_size && <div style={{padding:'8px 14px',background:'var(--cream)',border:'1px solid var(--border)',borderRadius:'var(--radius)',fontSize:'0.82rem'}}><strong>Needle/Hook:</strong> {pattern.needle_size}</div>}
        {pattern.gauge && <div style={{padding:'8px 14px',background:'var(--cream)',border:'1px solid var(--border)',borderRadius:'var(--radius)',fontSize:'0.82rem'}}><strong>Gauge:</strong> {pattern.gauge}</div>}
        {(pattern.yardage_min || pattern.yardage_max) && <div style={{padding:'8px 14px',background:'var(--cream)',border:'1px solid var(--border)',borderRadius:'var(--radius)',fontSize:'0.82rem'}}><strong>Yardage:</strong> {pattern.yardage_min}{pattern.yardage_max && pattern.yardage_max !== pattern.yardage_min ? `–${pattern.yardage_max}` : ''} yds</div>}
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn ${tab==='details'?'active':''}`} onClick={() => setTab('details')}>Details</button>
        {hasFile && <button className={`tab-btn ${tab==='pattern'?'active':''}`} onClick={() => setTab('pattern')}>📄 View Pattern</button>}
        <button className={`tab-btn ${tab==='notes'?'active':''}`} onClick={() => setTab('notes')}>Notes</button>
        {(freeswingUrl || pattern.seamly2d_file) && (
          <button className={`tab-btn ${tab==='design'?'active':''}`} onClick={() => setTab('design')}>Design Tools</button>
        )}
      </div>

      {/* Tab: Details */}
      {tab === 'details' && !editing && (
        <div>
          {pattern.description && (
            <div style={{marginBottom:'20px'}}>
              <h4 style={{marginBottom:'8px',fontSize:'0.8rem',textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--ink-soft)',opacity:0.6}}>Description</h4>
              <p style={{lineHeight:1.7}}>{pattern.description}</p>
            </div>
          )}
          {(pattern.tags||[]).length > 0 && (
            <div>
              <h4 style={{marginBottom:'8px',fontSize:'0.8rem',textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--ink-soft)',opacity:0.6}}>Tags</h4>
              <div className="tags">{(pattern.tags||[]).map(t => <span key={t} className="tag">{t}</span>)}</div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Details (editing) */}
      {tab === 'details' && editing && (
        <div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" value={form.title||''} onChange={e => set('title', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Craft</label>
              <select className="form-select" value={form.craft||'knitting'} onChange={e => set('craft', e.target.value)}>
                {CRAFT_TYPES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Designer</label>
              <input className="form-input" value={form.designer||''} onChange={e => set('designer', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status||'queue'} onChange={e => set('status', e.target.value)}>
                {PATTERN_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Difficulty</label>
              <select className="form-select" value={form.difficulty||''} onChange={e => set('difficulty', e.target.value)}>
                <option value="">—</option>
                {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Yarn Weight</label>
              <select className="form-select" value={form.yarn_weight||''} onChange={e => set('yarn_weight', e.target.value)}>
                <option value="">—</option>
                {YARN_WEIGHTS.map(w => <option key={w}>{w}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" value={form.description||''} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">FreeSewing Design</label>
            <input className="form-input" value={form.freesewing_design||''} onChange={e => set('freesewing_design', e.target.value)} placeholder="e.g. brian, simon..." />
          </div>
          <button className="btn btn-primary" onClick={save}>Save Changes</button>
        </div>
      )}

      {/* Tab: Pattern viewer */}
      {tab === 'pattern' && hasFile && (
        <div>
          <div style={{marginBottom:'12px',display:'flex',alignItems:'center',gap:'12px'}}>
            <p className="text-sm text-muted">Viewing: {pattern.filename}</p>
            <a href={`/api/patterns/${id}/download`} className="btn btn-secondary btn-sm" download>⬇ Download</a>
          </div>
          <iframe
            src={`/uploads/patterns/${pattern.filename}`}
            style={{width:'100%',height:'75vh',border:'none',borderRadius:'var(--radius)',background:'#525659'}}
            title={pattern.title}
          />
        </div>
      )}

      {/* Tab: Notes */}
      {tab === 'notes' && (
        <div>
          {!editing ? (
            <div>
              {pattern.notes
                ? <p style={{lineHeight:1.8,whiteSpace:'pre-wrap'}}>{pattern.notes}</p>
                : <p className="text-muted italic">No notes yet. Click Edit to add notes.</p>
              }
            </div>
          ) : (
            <div>
              <div className="form-group">
                <label className="form-label">Personal Notes</label>
                <textarea className="form-textarea" value={form.notes||''} onChange={e => set('notes', e.target.value)} style={{minHeight:'200px'}} placeholder="Modifications, tips, reminders..." />
              </div>
              <button className="btn btn-primary" onClick={save}>Save Notes</button>
            </div>
          )}
        </div>
      )}

      {/* Tab: Design Tools */}
      {tab === 'design' && (
        <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
          {freeswingUrl && (
            <div className="card">
              <div className="card-body">
                <h3 style={{fontFamily:'var(--font-display)',fontSize:'1.1rem',marginBottom:'8px'}}>✂️ FreeSewing</h3>
                <p className="text-sm text-muted" style={{marginBottom:'12px'}}>Generate a bespoke version of <strong>{pattern.freesewing_design}</strong> based on your measurements.</p>
                <a href={freeswingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  Open in FreeSewing ↗
                </a>
              </div>
            </div>
          )}
          <div className="card">
            <div className="card-body">
              <h3 style={{fontFamily:'var(--font-display)',fontSize:'1.1rem',marginBottom:'8px'}}>📐 Seamly2D</h3>
              <p className="text-sm text-muted" style={{marginBottom:'12px'}}>Use Seamly2D to draft or grade this pattern. Download the app and import your pattern file.</p>
              <div className="flex gap-2">
                <a href="https://seamly.io" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">Get Seamly2D ↗</a>
                {hasFile && <a href={`/api/patterns/${id}/download`} className="btn btn-primary btn-sm" download>⬇ Download Pattern File</a>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
