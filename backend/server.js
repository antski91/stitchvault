const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3001;
const DATA_DIR = process.env.DATA_DIR || '/data';
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'stitchvault.db');

// Ensure directories exist
[DATA_DIR, UPLOADS_DIR, path.join(UPLOADS_DIR, 'patterns'), path.join(UPLOADS_DIR, 'images')].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// DB setup
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS patterns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    craft TEXT NOT NULL DEFAULT 'knitting',
    category TEXT,
    subcategory TEXT,
    difficulty TEXT,
    yarn_weight TEXT,
    needle_size TEXT,
    gauge TEXT,
    yardage_min INTEGER,
    yardage_max INTEGER,
    description TEXT,
    notes TEXT,
    source TEXT,
    designer TEXT,
    filename TEXT,
    image_filename TEXT,
    tags TEXT DEFAULT '[]',
    status TEXT DEFAULT 'queue',
    rating INTEGER,
    external_url TEXT,
    seamly2d_file TEXT,
    freesewing_design TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS yarn (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    brand TEXT,
    colorway TEXT,
    color_hex TEXT,
    weight TEXT,
    fiber TEXT,
    yardage INTEGER,
    grams INTEGER,
    quantity REAL DEFAULT 1,
    unit TEXT DEFAULT 'skeins',
    needle_size TEXT,
    gauge TEXT,
    purchase_url TEXT,
    purchase_price REAL,
    notes TEXT,
    image_filename TEXT,
    tags TEXT DEFAULT '[]',
    status TEXT DEFAULT 'stash',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    pattern_id INTEGER REFERENCES patterns(id),
    status TEXT DEFAULT 'queued',
    craft TEXT,
    start_date TEXT,
    end_date TEXT,
    yarn_ids TEXT DEFAULT '[]',
    needle_size TEXT,
    gauge TEXT,
    notes TEXT,
    image_filename TEXT,
    progress INTEGER DEFAULT 0,
    tags TEXT DEFAULT '[]',
    rating INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT,
    size TEXT,
    material TEXT,
    brand TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const isImage = file.mimetype.startsWith('image/');
    cb(null, path.join(UPLOADS_DIR, isImage ? 'images' : 'patterns'));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// ─── PATTERNS ──────────────────────────────────────────────────────────────
app.get('/api/patterns', (req, res) => {
  const { craft, status, search, tag } = req.query;
  let query = 'SELECT * FROM patterns WHERE 1=1';
  const params = [];
  if (craft) { query += ' AND craft = ?'; params.push(craft); }
  if (status) { query += ' AND status = ?'; params.push(status); }
  if (search) { query += ' AND (title LIKE ? OR designer LIKE ? OR description LIKE ?)'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  query += ' ORDER BY created_at DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows.map(r => ({ ...r, tags: JSON.parse(r.tags || '[]') })));
});

app.get('/api/patterns/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM patterns WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json({ ...row, tags: JSON.parse(row.tags || '[]') });
});

app.post('/api/patterns', upload.fields([{ name: 'file' }, { name: 'image' }]), (req, res) => {
  const data = req.body;
  const filename = req.files?.file?.[0]?.filename || null;
  const image_filename = req.files?.image?.[0]?.filename || null;
  const tags = JSON.stringify(data.tags ? (Array.isArray(data.tags) ? data.tags : JSON.parse(data.tags)) : []);
  const stmt = db.prepare(`INSERT INTO patterns (title,craft,category,subcategory,difficulty,yarn_weight,needle_size,gauge,yardage_min,yardage_max,description,notes,source,designer,filename,image_filename,tags,status,rating,external_url,seamly2d_file,freesewing_design) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const info = stmt.run(data.title,data.craft||'knitting',data.category||null,data.subcategory||null,data.difficulty||null,data.yarn_weight||null,data.needle_size||null,data.gauge||null,data.yardage_min||null,data.yardage_max||null,data.description||null,data.notes||null,data.source||null,data.designer||null,filename,image_filename,tags,data.status||'queue',data.rating||null,data.external_url||null,data.seamly2d_file||null,data.freesewing_design||null);
  res.json({ id: info.lastInsertRowid });
});

app.put('/api/patterns/:id', upload.fields([{ name: 'file' }, { name: 'image' }]), (req, res) => {
  const data = req.body;
  const existing = db.prepare('SELECT * FROM patterns WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  const filename = req.files?.file?.[0]?.filename || existing.filename;
  const image_filename = req.files?.image?.[0]?.filename || existing.image_filename;
  const tags = JSON.stringify(data.tags ? (Array.isArray(data.tags) ? data.tags : JSON.parse(data.tags)) : JSON.parse(existing.tags || '[]'));
  db.prepare(`UPDATE patterns SET title=?,craft=?,category=?,subcategory=?,difficulty=?,yarn_weight=?,needle_size=?,gauge=?,yardage_min=?,yardage_max=?,description=?,notes=?,source=?,designer=?,filename=?,image_filename=?,tags=?,status=?,rating=?,external_url=?,seamly2d_file=?,freesewing_design=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(data.title||existing.title,data.craft||existing.craft,data.category||existing.category,data.subcategory||existing.subcategory,data.difficulty||existing.difficulty,data.yarn_weight||existing.yarn_weight,data.needle_size||existing.needle_size,data.gauge||existing.gauge,data.yardage_min||existing.yardage_min,data.yardage_max||existing.yardage_max,data.description||existing.description,data.notes||existing.notes,data.source||existing.source,data.designer||existing.designer,filename,image_filename,tags,data.status||existing.status,data.rating||existing.rating,data.external_url||existing.external_url,data.seamly2d_file||existing.seamly2d_file,data.freesewing_design||existing.freesewing_design,req.params.id);
  res.json({ success: true });
});

app.delete('/api/patterns/:id', (req, res) => {
  db.prepare('DELETE FROM patterns WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ─── YARN ──────────────────────────────────────────────────────────────────
app.get('/api/yarn', (req, res) => {
  const { status, weight, search } = req.query;
  let query = 'SELECT * FROM yarn WHERE 1=1';
  const params = [];
  if (status) { query += ' AND status = ?'; params.push(status); }
  if (weight) { query += ' AND weight = ?'; params.push(weight); }
  if (search) { query += ' AND (name LIKE ? OR brand LIKE ? OR colorway LIKE ?)'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  query += ' ORDER BY created_at DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows.map(r => ({ ...r, tags: JSON.parse(r.tags || '[]') })));
});

app.post('/api/yarn', upload.single('image'), (req, res) => {
  const data = req.body;
  const image_filename = req.file?.filename || null;
  const tags = JSON.stringify(data.tags ? (Array.isArray(data.tags) ? data.tags : JSON.parse(data.tags)) : []);
  const info = db.prepare(`INSERT INTO yarn (name,brand,colorway,color_hex,weight,fiber,yardage,grams,quantity,unit,needle_size,gauge,purchase_url,purchase_price,notes,image_filename,tags,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(data.name,data.brand||null,data.colorway||null,data.color_hex||null,data.weight||null,data.fiber||null,data.yardage||null,data.grams||null,data.quantity||1,data.unit||'skeins',data.needle_size||null,data.gauge||null,data.purchase_url||null,data.purchase_price||null,data.notes||null,image_filename,tags,data.status||'stash');
  res.json({ id: info.lastInsertRowid });
});

app.put('/api/yarn/:id', upload.single('image'), (req, res) => {
  const data = req.body;
  const existing = db.prepare('SELECT * FROM yarn WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  const image_filename = req.file?.filename || existing.image_filename;
  const tags = JSON.stringify(data.tags ? (Array.isArray(data.tags) ? data.tags : JSON.parse(data.tags)) : JSON.parse(existing.tags||'[]'));
  db.prepare(`UPDATE yarn SET name=?,brand=?,colorway=?,color_hex=?,weight=?,fiber=?,yardage=?,grams=?,quantity=?,unit=?,needle_size=?,gauge=?,purchase_url=?,purchase_price=?,notes=?,image_filename=?,tags=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(data.name||existing.name,data.brand||existing.brand,data.colorway||existing.colorway,data.color_hex||existing.color_hex,data.weight||existing.weight,data.fiber||existing.fiber,data.yardage||existing.yardage,data.grams||existing.grams,data.quantity||existing.quantity,data.unit||existing.unit,data.needle_size||existing.needle_size,data.gauge||existing.gauge,data.purchase_url||existing.purchase_url,data.purchase_price||existing.purchase_price,data.notes||existing.notes,image_filename,tags,data.status||existing.status,req.params.id);
  res.json({ success: true });
});

app.delete('/api/yarn/:id', (req, res) => {
  db.prepare('DELETE FROM yarn WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ─── PROJECTS ──────────────────────────────────────────────────────────────
app.get('/api/projects', (req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
  res.json(rows.map(r => ({ ...r, tags: JSON.parse(r.tags||'[]'), yarn_ids: JSON.parse(r.yarn_ids||'[]') })));
});

app.post('/api/projects', upload.single('image'), (req, res) => {
  const data = req.body;
  const image_filename = req.file?.filename || null;
  const tags = JSON.stringify(data.tags ? (Array.isArray(data.tags) ? data.tags : JSON.parse(data.tags)) : []);
  const yarn_ids = JSON.stringify(data.yarn_ids ? (Array.isArray(data.yarn_ids) ? data.yarn_ids : JSON.parse(data.yarn_ids)) : []);
  const info = db.prepare(`INSERT INTO projects (title,pattern_id,status,craft,start_date,end_date,yarn_ids,needle_size,gauge,notes,image_filename,progress,tags,rating) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(data.title,data.pattern_id||null,data.status||'queued',data.craft||null,data.start_date||null,data.end_date||null,yarn_ids,data.needle_size||null,data.gauge||null,data.notes||null,image_filename,data.progress||0,tags,data.rating||null);
  res.json({ id: info.lastInsertRowid });
});

app.put('/api/projects/:id', upload.single('image'), (req, res) => {
  const data = req.body;
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  const image_filename = req.file?.filename || existing.image_filename;
  const tags = JSON.stringify(data.tags ? (Array.isArray(data.tags) ? data.tags : JSON.parse(data.tags)) : JSON.parse(existing.tags||'[]'));
  const yarn_ids = JSON.stringify(data.yarn_ids ? (Array.isArray(data.yarn_ids) ? data.yarn_ids : JSON.parse(data.yarn_ids)) : JSON.parse(existing.yarn_ids||'[]'));
  db.prepare(`UPDATE projects SET title=?,pattern_id=?,status=?,craft=?,start_date=?,end_date=?,yarn_ids=?,needle_size=?,gauge=?,notes=?,image_filename=?,progress=?,tags=?,rating=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(data.title||existing.title,data.pattern_id||existing.pattern_id,data.status||existing.status,data.craft||existing.craft,data.start_date||existing.start_date,data.end_date||existing.end_date,yarn_ids,data.needle_size||existing.needle_size,data.gauge||existing.gauge,data.notes||existing.notes,image_filename,data.progress??existing.progress,tags,data.rating||existing.rating,req.params.id);
  res.json({ success: true });
});

app.delete('/api/projects/:id', (req, res) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ─── TOOLS ─────────────────────────────────────────────────────────────────
app.get('/api/tools', (req, res) => {
  res.json(db.prepare('SELECT * FROM tools ORDER BY type, name').all());
});
app.post('/api/tools', (req, res) => {
  const { name, type, size, material, brand, notes } = req.body;
  const info = db.prepare('INSERT INTO tools (name,type,size,material,brand,notes) VALUES (?,?,?,?,?,?)').run(name,type||null,size||null,material||null,brand||null,notes||null);
  res.json({ id: info.lastInsertRowid });
});
app.put('/api/tools/:id', (req, res) => {
  const { name, type, size, material, brand, notes } = req.body;
  const existing = db.prepare('SELECT * FROM tools WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare('UPDATE tools SET name=?,type=?,size=?,material=?,brand=?,notes=? WHERE id=?').run(name||existing.name,type||existing.type,size||existing.size,material||existing.material,brand||existing.brand,notes||existing.notes,req.params.id);
  res.json({ success: true });
});
app.delete('/api/tools/:id', (req, res) => {
  db.prepare('DELETE FROM tools WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ─── STATS ─────────────────────────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  const patterns = db.prepare('SELECT COUNT(*) as count FROM patterns').get().count;
  const yarn = db.prepare('SELECT COUNT(*) as count FROM yarn').get().count;
  const projects = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
  const active = db.prepare("SELECT COUNT(*) as count FROM projects WHERE status = 'active'").get().count;
  const yarnWeight = db.prepare('SELECT weight, COUNT(*) as count FROM yarn GROUP BY weight').all();
  const craftBreakdown = db.prepare('SELECT craft, COUNT(*) as count FROM patterns GROUP BY craft').all();
  res.json({ patterns, yarn, projects, active_projects: active, yarn_by_weight: yarnWeight, patterns_by_craft: craftBreakdown });
});

// ─── FILE SERVE ─────────────────────────────────────────────────────────────
app.get('/api/patterns/:id/download', (req, res) => {
  const row = db.prepare('SELECT * FROM patterns WHERE id = ?').get(req.params.id);
  if (!row?.filename) return res.status(404).json({ error: 'No file' });
  const filePath = path.join(UPLOADS_DIR, 'patterns', row.filename);
  res.download(filePath, row.title + path.extname(row.filename));
});

app.listen(PORT, () => console.log(`StitchVault API running on port ${PORT}`));
