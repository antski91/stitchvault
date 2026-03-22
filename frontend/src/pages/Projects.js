import React, { useEffect, useState, useCallback } from 'react';
import { api, CRAFT_TYPES, PROJECT_STATUSES, craftEmoji, imgUrl } from '../lib/api';

function ProjectModal({ project, patterns, yarn, onClose, onSave }) {
  const [form, setForm] = useState(project || {
    title:'', pattern_id:'', status:'queued', craft:'knitting',
    start_date:'', end_date:'', needle_size:'', gauge:'', notes:'', progress:0, rating:'', tags:[]
  });
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.title) return;
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'tags' || k === 'yarn_ids') fd.append(k, JSON.stringify(Array.isArray(v) ? v : []));
      else if (v !== null && v !== undefined && v !== '') fd.append(k, v);
    });
    if (image) fd.append('image', image);
    try {
      if (project?.id) await api.putForm(`/projects/${project.id}`, fd);
      else await api.postForm('/projects', fd);
      onSave();
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{project ? 'Edit Project' : 'New Project'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Project Title *</label>
              <input className="form-input" value={form.title} onChange={e => set('title', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Craft</label>
              <select className="form-select" value={form.craft} onChange={e => set('craft', e.target.value)}>
                {CRAFT_TYPES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Pattern</label>
            <select className="form-select" value={form.pattern_id||''} onChange={e => set('pattern_id', e.target.value)}>
              <option value="">— no pattern —</option>
              {patterns.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                {PROJECT_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Progress %</label>
              <input className="form-input" type="number" min="0" max="100" value={form.progress} onChange={e => set('progress', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input className="form-input" type="date" value={form.start_date} onChange={e => set('start_date', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input className="form-input" type="date" value={form.end_date} onChange={e => set('end_date', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Needle / Hook Size</label>
              <input className="form-input" value={form.needle_size} onChange={e => set('needle_size', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Gauge</label>
              <input className="form-input" value={form.gauge} onChange={e => set('gauge', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Modifications, row count, reminders..." />
          </div>
          <div className="form-group">
            <label className="form-label">Rating (1–5)</label>
            <input className="form-input" type="number" min="1" max="5" value={form.rating} onChange={e => set('rating', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Photo</label>
            <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} style={{fontSize:'0.85rem'}} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={saving || !form.title}>
            {saving ? 'Saving…' : 'Save Project'}
          </button>
        </div>
      </div>
    </div>
  );
}

const STATUS_COLORS = {
  queued: 'var(--slate)', active: 'var(--sage)', finished: 'var(--gold)', hibernating: '#a0522d', frogged: '#c0392b'
};

export default function Projects({ showToast }) {
  const [projects, setProjects] = useState([]);
  const [patterns, setPatterns] = useState([]);
  const [yarn, setYarn] = useState([]);
  const [modal, setModal] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(() => {
    api.get('/projects').then(setProjects);
  }, []);

  useEffect(() => {
    load();
    api.get('/patterns').then(setPatterns);
    api.get('/yarn').then(setYarn);
  }, [load]);

  const onSave = () => { setModal(null); load(); showToast('Project saved!'); };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    await api.delete(`/projects/${id}`);
    load();
    showToast('Project deleted', 'error');
  };

  const updateProgress = async (proj, newProgress) => {
    const fd = new FormData();
    fd.append('title', proj.title);
    fd.append('progress', newProgress);
    fd.append('status', proj.status);
    await api.putForm(`/projects/${proj.id}`, fd);
    load();
  };

  const filtered = filterStatus ? projects.filter(p => p.status === filterStatus) : projects;
  const getPattern = (id) => patterns.find(p => p.id === id);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{projects.filter(p => p.status === 'active').length} active WIP{projects.filter(p=>p.status==='active').length!==1?'s':''} · {projects.filter(p=>p.status==='finished').length} finished</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>+ New Project</button>
      </div>

      <div className="toolbar">
        <div className="flex gap-2">
          {['', ...PROJECT_STATUSES].map(s => (
            <button key={s} className={`btn ${filterStatus === s ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              onClick={() => setFilterStatus(s)}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🧷</div>
          <h3>No projects {filterStatus ? `with status "${filterStatus}"` : 'yet'}</h3>
          {!filterStatus && <p>Start tracking your WIPs and finished objects.</p>}
          {!filterStatus && (
            <button className="btn btn-primary" style={{marginTop:'16px'}} onClick={() => setModal('add')}>New Project</button>
          )}
        </div>
      )}

      <div className="grid-auto">
        {filtered.map(proj => {
          const linkedPattern = proj.pattern_id ? getPattern(proj.pattern_id) : null;
          return (
            <div key={proj.id} className="card">
              <div className="card-img" style={{aspectRatio:'4/3',background:'var(--parchment-dark)'}}>
                {proj.image_filename
                  ? <img src={imgUrl(proj.image_filename)} alt={proj.title} />
                  : (
                    <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100%',gap:'8px'}}>
                      <span style={{fontSize:'2.5rem'}}>{craftEmoji(proj.craft)}</span>
                      <span style={{fontSize:'0.75rem',color:'var(--ink-soft)',opacity:0.5}}>No photo yet</span>
                    </div>
                  )
                }
                <div style={{position:'absolute',top:'10px',right:'10px'}}>
                  <span style={{padding:'3px 10px',borderRadius:'12px',fontSize:'0.72rem',fontWeight:600,background:STATUS_COLORS[proj.status]||'var(--slate)',color:'white'}}>
                    {proj.status}
                  </span>
                </div>
              </div>
              <div className="card-body">
                <h3 style={{fontFamily:'var(--font-display)',fontSize:'1rem',marginBottom:'4px'}}>{proj.title}</h3>
                {linkedPattern && (
                  <p className="text-sm text-muted" style={{marginBottom:'8px'}}>
                    Pattern: <em>{linkedPattern.title}</em>
                  </p>
                )}

                {/* Progress */}
                <div style={{marginBottom:'10px'}}>
                  <div className="flex items-center justify-between" style={{marginBottom:'4px',fontSize:'0.75rem',color:'var(--ink-soft)'}}>
                    <span>Progress</span>
                    <span>{proj.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{width:`${proj.progress}%`}} />
                  </div>
                  <input type="range" min="0" max="100" value={proj.progress}
                    onChange={e => updateProgress(proj, e.target.value)}
                    style={{width:'100%',marginTop:'4px',accentColor:'var(--sage)',cursor:'pointer'}}
                  />
                </div>

                {(proj.start_date || proj.end_date) && (
                  <p className="text-sm text-muted" style={{marginBottom:'8px'}}>
                    {proj.start_date && `Started ${proj.start_date}`}
                    {proj.end_date && ` · Finished ${proj.end_date}`}
                  </p>
                )}

                {proj.rating && <p style={{color:'var(--gold)',fontSize:'0.8rem',marginBottom:'8px'}}>{'★'.repeat(proj.rating)}</p>}

                <div className="flex gap-2">
                  <button className="btn btn-secondary btn-sm" style={{flex:1}} onClick={() => setModal(proj)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDelete(proj.id)}>✕</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {(modal === 'add' || (modal && modal.id)) && (
        <ProjectModal
          project={modal === 'add' ? null : modal}
          patterns={patterns}
          yarn={yarn}
          onClose={() => setModal(null)}
          onSave={onSave}
        />
      )}
    </div>
  );
}
