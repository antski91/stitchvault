import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, craftEmoji } from '../lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#b85c38','#6b7c5e','#c9973a','#7a8a96','#c4847a'];

export default function Dashboard({ showToast }) {
  const [stats, setStats] = useState(null);
  const [recentPatterns, setRecentPatterns] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);

  useEffect(() => {
    api.get('/stats').then(setStats);
    api.get('/patterns').then(d => setRecentPatterns(d.slice(0,4)));
    api.get('/projects').then(d => setRecentProjects(d.slice(0,4)));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your crafting library at a glance</p>
        </div>
        <div className="flex gap-3">
          <Link to="/patterns" className="btn btn-secondary btn-sm">Add Pattern</Link>
          <Link to="/yarn" className="btn btn-primary btn-sm">Add Yarn</Link>
        </div>
      </div>

      {stats && (
        <div className="grid-4 mb-4" style={{marginBottom:'28px'}}>
          <div className="stat-card sienna">
            <div className="stat-icon">📄</div>
            <div className="stat-number">{stats.patterns}</div>
            <div className="stat-label">Patterns</div>
          </div>
          <div className="stat-card sage">
            <div className="stat-icon">🧶</div>
            <div className="stat-number">{stats.yarn}</div>
            <div className="stat-label">Yarn Entries</div>
          </div>
          <div className="stat-card gold">
            <div className="stat-icon">🧷</div>
            <div className="stat-number">{stats.projects}</div>
            <div className="stat-label">Projects</div>
          </div>
          <div className="stat-card slate">
            <div className="stat-icon">⚡</div>
            <div className="stat-number">{stats.active_projects}</div>
            <div className="stat-label">Active WIPs</div>
          </div>
        </div>
      )}

      <div className="grid-2" style={{marginBottom:'28px'}}>
        {stats?.patterns_by_craft?.length > 0 && (
          <div className="card">
            <div className="card-body">
              <h3 style={{fontFamily:'var(--font-display)',fontSize:'1.1rem',marginBottom:'16px'}}>Patterns by Craft</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={stats.patterns_by_craft} dataKey="count" nameKey="craft" cx="50%" cy="50%" outerRadius={70} label={({craft,count}) => `${craft} (${count})`}>
                    {stats.patterns_by_craft.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {stats?.yarn_by_weight?.length > 0 && (
          <div className="card">
            <div className="card-body">
              <h3 style={{fontFamily:'var(--font-display)',fontSize:'1.1rem',marginBottom:'16px'}}>Yarn by Weight</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={stats.yarn_by_weight} margin={{left:-20}}>
                  <XAxis dataKey="weight" tick={{fontSize:11}} />
                  <YAxis tick={{fontSize:11}} />
                  <Tooltip />
                  <Bar dataKey="count" fill="var(--gold)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {(!stats?.patterns_by_craft?.length && !stats?.yarn_by_weight?.length) && (
          <div className="card" style={{gridColumn:'1/-1'}}>
            <div className="card-body">
              <div className="empty-state" style={{padding:'40px 20px'}}>
                <div className="empty-icon">✨</div>
                <h3>Welcome to StitchVault!</h3>
                <p style={{marginTop:8}}>Start by adding your first pattern or yarn to your stash.</p>
                <div className="flex gap-3" style={{justifyContent:'center',marginTop:16}}>
                  <Link to="/patterns" className="btn btn-primary">Add Pattern</Link>
                  <Link to="/yarn" className="btn btn-secondary">Add Yarn</Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid-2">
        <div>
          <div className="flex items-center justify-between mb-2" style={{marginBottom:'12px'}}>
            <h2 style={{fontFamily:'var(--font-display)',fontSize:'1.3rem'}}>Recent Patterns</h2>
            <Link to="/patterns" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
            {recentPatterns.length === 0 && <p className="text-muted text-sm">No patterns yet.</p>}
            {recentPatterns.map(p => (
              <Link to={`/patterns/${p.id}`} key={p.id} style={{textDecoration:'none'}}>
                <div className="card" style={{borderRadius:'var(--radius)'}}>
                  <div className="card-body" style={{padding:'14px 16px',display:'flex',alignItems:'center',gap:'12px'}}>
                    <span style={{fontSize:'1.4rem'}}>{craftEmoji(p.craft)}</span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontWeight:500,fontSize:'0.9rem'}} className="truncate">{p.title}</div>
                      <div className="text-sm text-muted">{p.designer || p.craft}</div>
                    </div>
                    <span className={`badge badge-craft-${p.craft}`}>{p.craft}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between" style={{marginBottom:'12px'}}>
            <h2 style={{fontFamily:'var(--font-display)',fontSize:'1.3rem'}}>Active Projects</h2>
            <Link to="/projects" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
            {recentProjects.length === 0 && <p className="text-muted text-sm">No projects yet.</p>}
            {recentProjects.map(p => (
              <div key={p.id} className="card" style={{borderRadius:'var(--radius)'}}>
                <div className="card-body" style={{padding:'14px 16px'}}>
                  <div className="flex items-center justify-between mb-2" style={{marginBottom:'8px'}}>
                    <span style={{fontWeight:500,fontSize:'0.9rem'}}>{p.title}</span>
                    <span className={`badge badge-status-${p.status}`}>{p.status}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{width:`${p.progress || 0}%`}} />
                  </div>
                  <div className="text-sm text-muted mt-2" style={{marginTop:'6px'}}>{p.progress || 0}% complete</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Integration cards */}
      <div style={{marginTop:'28px'}}>
        <h2 style={{fontFamily:'var(--font-display)',fontSize:'1.3rem',marginBottom:'12px'}}>Design Tools</h2>
        <div className="grid-3">
          <a href="https://freesewing.eu" target="_blank" rel="noopener noreferrer" style={{textDecoration:'none'}}>
            <div className="card" style={{background:'linear-gradient(135deg,var(--sage) 0%,var(--sage-light) 100%)'}}>
              <div className="card-body" style={{color:'white'}}>
                <div style={{fontSize:'1.8rem',marginBottom:'8px'}}>✂️</div>
                <h3 style={{fontSize:'1rem',marginBottom:'4px',color:'white'}}>FreeSewing</h3>
                <p style={{fontSize:'0.8rem',opacity:0.85}}>Generate bespoke sewing patterns from your measurements</p>
                <span style={{fontSize:'0.75rem',opacity:0.7,marginTop:'8px',display:'block'}}>freesewing.eu ↗</span>
              </div>
            </div>
          </a>
          <a href="https://seamly.io" target="_blank" rel="noopener noreferrer" style={{textDecoration:'none'}}>
            <div className="card" style={{background:'linear-gradient(135deg,var(--sienna) 0%,#d4784f 100%)'}}>
              <div className="card-body" style={{color:'white'}}>
                <div style={{fontSize:'1.8rem',marginBottom:'8px'}}>📐</div>
                <h3 style={{fontSize:'1rem',marginBottom:'4px',color:'white'}}>Seamly2D</h3>
                <p style={{fontSize:'0.8rem',opacity:0.85}}>Open source pattern drafting and grading software</p>
                <span style={{fontSize:'0.75rem',opacity:0.7,marginTop:'8px',display:'block'}}>seamly.io ↗</span>
              </div>
            </div>
          </a>
          <a href="https://www.ravelry.com" target="_blank" rel="noopener noreferrer" style={{textDecoration:'none'}}>
            <div className="card" style={{background:'linear-gradient(135deg,var(--gold) 0%,#dba84c 100%)'}}>
              <div className="card-body" style={{color:'white'}}>
                <div style={{fontSize:'1.8rem',marginBottom:'8px'}}>🌐</div>
                <h3 style={{fontSize:'1rem',marginBottom:'4px',color:'white'}}>Ravelry</h3>
                <p style={{fontSize:'0.8rem',opacity:0.85}}>Browse patterns from the world's largest knitting community</p>
                <span style={{fontSize:'0.75rem',opacity:0.7,marginTop:'8px',display:'block'}}>ravelry.com ↗</span>
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
