const BASE = '/api';

export const api = {
  get: (path) => fetch(`${BASE}${path}`).then(r => r.json()),
  post: (path, body) => fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).then(r => r.json()),
  postForm: (path, formData) => fetch(`${BASE}${path}`, {
    method: 'POST', body: formData
  }).then(r => r.json()),
  putForm: (path, formData) => fetch(`${BASE}${path}`, {
    method: 'PUT', body: formData
  }).then(r => r.json()),
  put: (path, body) => fetch(`${BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  }).then(r => r.json()),
  delete: (path) => fetch(`${BASE}${path}`, { method: 'DELETE' }).then(r => r.json()),
};

export const CRAFT_TYPES = ['knitting', 'crochet', 'sewing', 'weaving', 'embroidery', 'other'];
export const YARN_WEIGHTS = ['lace', 'fingering', 'sport', 'DK', 'worsted', 'aran', 'bulky', 'super bulky'];
export const DIFFICULTIES = ['beginner', 'easy', 'intermediate', 'advanced', 'expert'];
export const PATTERN_STATUSES = ['queue', 'active', 'finished', 'frogged'];
export const PROJECT_STATUSES = ['queued', 'active', 'finished', 'hibernating', 'frogged'];
export const YARN_STATUSES = ['stash', 'earmarked', 'used up'];
export const CATEGORIES = {
  knitting: ['accessories', 'garments', 'home', 'toys', 'other'],
  crochet: ['accessories', 'garments', 'home', 'amigurumi', 'other'],
  sewing: ['clothing', 'quilting', 'home dec', 'accessories', 'other'],
  weaving: ['scarves', 'blankets', 'home', 'other'],
};

export const imgUrl = (filename) => `/uploads/images/${filename}`;
export const craftEmoji = (craft) => ({ knitting: '🧶', crochet: '🪡', sewing: '✂️', weaving: '🧵', embroidery: '🌸', other: '🎨' })[craft] || '🧶';
export const weightEmoji = (w) => ({ lace: '🕸️', fingering: '•', sport: '••', DK: '•••', worsted: '••••', aran: '•••••', bulky: '◉', 'super bulky': '◉◉' })[w] || '';
