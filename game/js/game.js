/* 互动城市 · 新篇章 — 核心逻辑 */
(() => {
'use strict';

const SAVE_KEY = 'interactive_city_v1';
const LEGACY_SAVE_KEY = 'ninecity_new_era_v1';
const IS_GAME_PAGE = !!document.getElementById('startScreen');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function profileAvatarHTML(size, homeSkin) {
  const id = S?.profile?.avatar || '🧑‍🌾';
  if (window.NineAvatar && NineAvatar.isNew(id)) return NineAvatar.avatarHTML(id, { size, homeSkin, className: 'profile-avatar' });
  return `<span class="avatarsvg profile-avatar" style="width:${size}px;height:${size}px;font-size:${size}px;line-height:${size}px">${esc(id)}</span>`;
}
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const now = () => Date.now();
function weighted(list) { const total = list.reduce((s, x) => s + x.w, 0); let r = Math.random() * total; for (const x of list) { r -= x.w; if (r <= 0) return x; } return list[list.length - 1]; }

const NAV = [
  { id: 'city', name: '中心城区', emoji: '🏙️' },
  { id: 'fishing', name: '渔场', emoji: '🎣' },
  { id: 'garden', name: '种植园', emoji: '🌷' },
  { id: 'bag', name: '背包仓库', emoji: '🎒' },
  { id: 'market', name: '交易市场', emoji: '⚖️' },
  { id: 'home', name: '我的家园', emoji: '🏠' },
  { id: 'seek', name: '寻人启事', emoji: '🔍' },
  { id: 'marriage', name: '婚姻殿堂', emoji: '💞' },
  { id: 'social', name: '好友私聊', emoji: '💬' },
  { id: 'tasks', name: '任务成就', emoji: '🏅' },
  { id: 'pvp', name: '骰子馆', emoji: '🎲' },
  { id: 'lottery', name: '时时乐透', emoji: '🎰' },
  { id: 'mine', name: '矿区淘金', emoji: '⛏️' },
  { id: 'wheel', name: '幸运转盘', emoji: '🎡' },
  { id: 'shop', name: '商店', emoji: '🛒' },
  { id: 'rank', name: '风云榜', emoji: '📜' }
];
const FISH_DICE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const TOWN_ITEMS = ['rod_bamboo', 'rod_carbon', 'bait_worm', 'bait_bread', 'bait_red', 'seed_sunflower', 'seed_rose', 'seed_tulip', 'food_bread', 'food_noodle', 'food_cake', 'tool_can', 'tool_scissors', 'decor_vase', 'decor_neon', 'decor_clock'];
const NPC_ITEMS = ['rod_gold', 'bait_lucky', 'seed_moon', 'tool_auto', 'special_expand', 'special_expand_big', 'special_dice'];
const STOCK_LIMIT = { rod_gold: 2, bait_lucky: 5, seed_moon: 3, tool_auto: 1, special_expand: 5, special_expand_big: 1, special_dice: 2 };

let S = null;
let view = 'city';
let selectedSeed = null;
let bagTab = 'bag';
let bagCat = 'all';
let marketCat = 'all';
let shopTab = 'town';
let rankMetric = 'exp';
let chatTarget = 'fisher';
let fishing = { stage: 'idle', pos: 0, dir: 1, speed: 1.1, raf: 0, timer: 0, result: null };
let pendingConfirm = null;
let pendingPrompt = null;
let startBuilder = null;
let avatarEditorBuilder = null;
let dragItem = null;
let cashShown = 0;
let gardenTicker = 0;
let lotteryTicker = 0;
let lotteryAnimating = false;
let mineTab = 'mine';
let panBonus = null;
let wheelAngle = 0;
let wheelSpinning = false;
let wheelResult = null;
let seekQuery = '';
let seekFilter = 'all';
let marriageTab = 'overview';

/* ---------- 存档与状态 ---------- */
function defaultAdmin() {
  return {
    logs: [],
    settings: {
      marketTax: 5, fishRate: 0, growRate: 1, eventChance: 30, freeCasts: 4, season: '', weather: '', pairCost: 200, divorceCost: 100,
      lotteryPrice: 10, lotteryInterval: 120, lotteryMultiplier: 80, lotteryEnabled: 1,
      lotteryAutoClean: 'off', lotteryKeep: 500,
      mineCost: 5, mineBase: 12, goldCost: 8, goldBase: 18, mineEventChance: 18,
      wheelEnabled: 1, wheelCost: 30, wheelFree: 2, wheelEventChance: 20, wheelJackpot: 1, wheelKeep: 60,
      wheelPrizes: null
    },
    tasks: {}, achievements: {}, notice: '欢迎来到互动城市 · 新篇章！'
  };
}
function defaultLottery() {
  return { seq: 0, winning: null, lastDraw: 0, nextDraw: 0, history: [], purchases: [], purchaseSeq: 0, lastClean: 0, wins: [], winSeq: 0, betTotal: 0, winBackfilled: 0 };
}
function defaultMine() {
  return { cells: Array.from({ length: 9 }, () => weighted(ORES.map(o => ({ key: o.key, w: o.w }))).key), dug: Array(9).fill(false), digs: 0, pans: 0, earned: 0, spent: 0, events: 0, records: [], lastEvent: null };
}
function defaultWheel() {
  return { spins: 0, freeUsed: 0, freeDate: '', earned: 0, spent: 0, events: 0, wins: 0, jackpots: 0, records: [], lastEvent: null };
}
function defaultMarriage() {
  return { spouse: null, since: 0, ring: null, venue: null, vow: '', love: 0, gifts: 0, dates: 0, history: [], proposals: [], divorced: 0, familyName: '' };
}
function affinityOf(id) {
  const base = NPCS.find(n => n.id === id)?.affinity ?? 30;
  return Math.max(0, Math.min(100, base + (S?.affinity?.[id] || 0)));
}
function addAffinity(id, n) {
  S.affinity = S.affinity || {};
  S.affinity[id] = Math.max(-baseOf(id), Math.min(100 - baseOf(id), (S.affinity[id] || 0) + n));
}
function baseOf(id) { return NPCS.find(n => n.id === id)?.affinity ?? 30; }
function newState(profile) {
  const st = {
    v: 1, profile, cash: 500, exp: 0, day: 1, date: dayKey(), admin: defaultAdmin(),
    stats: {}, bag: [], warehouse: [], whCap: 30, equipped: { rod: 'rod_bamboo', bait: null },
    plots: Array.from({ length: 6 }, () => ({ crop: null, plantedAt: 0, water: 70, fert: 70, pest: 70, pending: { water: 0, fert: 0, pest: 0 }, pendingActions: 0, auto: false })),
    spot: 1, castsDate: dayKey(), castsUsed: 0, outDate: '',
    tasks: { date: dayKey(), progress: {}, claimed: [] }, achievements: [], achNotified: [],
    market: [
      { id: 1, seller: '渔翁老张', key: 'fish_carp', qty: 5, price: 72 },
      { id: 2, seller: '渔翁老张', key: 'fish_koi', qty: 2, price: 300 },
      { id: 3, seller: '花匠阿香', key: 'crop_sunflower', qty: 8, price: 40 },
      { id: 4, seller: '花匠阿香', key: 'crop_rose', qty: 6, price: 105 },
      { id: 5, seller: '神秘商人', key: 'rod_gold', qty: 1, price: 1400 },
      { id: 6, seller: '神秘商人', key: 'bait_lucky', qty: 3, price: 175 },
      { id: 7, seller: '神秘商人', key: 'seed_moon', qty: 2, price: 330 },
      { id: 8, seller: '骰子馆老板', key: 'special_dice', qty: 1, price: 320 }
    ],
    marketLogs: [], marketSeq: 9,
    friends: ['fisher', 'gardener'], spouse: null, affinity: {}, marriage: defaultMarriage(),
    messages: {
      gov: [{ from: 'them', text: '欢迎来到互动城市，新篇章的小城主。市政厅永远为你亮着灯。', t: '09:00' }],
      fisher: [{ from: 'them', text: '年轻人，钓鱼讲究的是耐心。甩竿之后别急着拉！', t: '09:20' }],
      gardener: [{ from: 'them', text: '花圃照料完记得按「确认」哦，不然白忙一场。', t: '10:05' }],
      merchant: [{ from: 'them', text: '稀有货？看你有缘。每天来逛逛，库存有限。', t: '11:30' }],
      dice: [{ from: 'them', text: '愿赌服输，童叟无欺。要不要来掷两把？', t: '12:00' }]
    },
    home: { skin: 'courtyard', owned: ['courtyard'], motto: '欢迎来我的小城小屋坐坐。', decor: [], visitors: [], posts: [] },
    feed: [{ emoji: '🌆', text: '互动城市新篇章开城，居民们陆续搬入新家', t: '今天' }],
    eventsToday: 0, npcBought: {}, pvpRecords: [], weather: pick(WEATHERS).name,
    lottery: defaultLottery(), mine: defaultMine(), wheel: defaultWheel()
  };
  st.bag = [
    { key: 'rod_bamboo', qty: 1 }, { key: 'bait_worm', qty: 6 },
    { key: 'seed_sunflower', qty: 4 }, { key: 'food_bread', qty: 2 }
  ];
  syncDerived(st);
  return st;
}
function syncDerived(st = S) {
  st.stats.item_kinds = st.bag.length;
  st.stats.wh_cap = st.whCap;
}
function load() {
  try {
    const raw = JSON.parse((localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY)));
    if (!raw || raw.v !== 1) return null;
    const d = defaultAdmin();
    raw.admin = {
      ...d, ...(raw.admin || {}),
      settings: { ...d.settings, ...(raw.admin?.settings || {}) },
      tasks: raw.admin?.tasks || {}, achievements: raw.admin?.achievements || {}
    };
    const dl = defaultLottery(), dm = defaultMine(), dw = defaultWheel();
    raw.lottery = { ...dl, ...(raw.lottery || {}) };
    raw.lottery.history = Array.isArray(raw.lottery.history) ? raw.lottery.history : [];
    raw.lottery.purchases = Array.isArray(raw.lottery.purchases) ? raw.lottery.purchases : [];
    raw.lottery.wins = Array.isArray(raw.lottery.wins) ? raw.lottery.wins : [];
    raw.lottery.winSeq = raw.lottery.winSeq || 0;
    raw.lottery.betTotal = raw.lottery.betTotal || 0;
    if (!raw.lottery.winBackfilled) { backfillLotteryWins(raw.lottery); raw.lottery.winBackfilled = 1; }
    raw.mine = { ...dm, ...(raw.mine || {}) };
    raw.mine.cells = Array.isArray(raw.mine.cells) && raw.mine.cells.length === 9 ? raw.mine.cells : dm.cells;
    raw.mine.dug = Array.isArray(raw.mine.dug) && raw.mine.dug.length === 9 ? raw.mine.dug : Array(9).fill(false);
    raw.mine.records = Array.isArray(raw.mine.records) ? raw.mine.records : [];
    raw.wheel = { ...dw, ...(raw.wheel || {}) };
    raw.wheel.records = Array.isArray(raw.wheel.records) ? raw.wheel.records : [];
    const dm2 = defaultMarriage();
    raw.marriage = { ...dm2, ...(raw.marriage || {}) };
    raw.marriage.history = Array.isArray(raw.marriage.history) ? raw.marriage.history : [];
    raw.marriage.proposals = Array.isArray(raw.marriage.proposals) ? raw.marriage.proposals : [];
    raw.affinity = raw.affinity && typeof raw.affinity === 'object' ? raw.affinity : {};
    // 旧存档：S.spouse 有值但 marriage.spouse 缺失时同步
    if (raw.spouse && !raw.marriage.spouse) { raw.marriage.spouse = raw.spouse; raw.marriage.since = raw.marriage.since || now(); }
    return raw;
  } catch (e) { return null; }
}
function adminSet(key, value) { if (!S.admin) S.admin = defaultAdmin(); S.admin[key] = value; save(); }
function setting(name) { return S.admin?.settings?.[name]; }
function getTasks() { return DAILY_TASKS.map(t => ({ ...t, ...(S.admin?.tasks?.[t.key] || {}) })).filter(t => t.enabled !== false); }
function getAchievements() { return ACHIEVEMENTS.map(a => ({ ...a, ...(S.admin?.achievements?.[a.key] || {}) })).filter(a => a.enabled !== false); }
function adminLog(action, detail) {
  if (!S.admin) S.admin = defaultAdmin();
  S.admin.logs = S.admin.logs || [];
  S.admin.logs.unshift({ t: new Date().toLocaleString('zh-CN'), action, detail });
  S.admin.logs = S.admin.logs.slice(0, 200);
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { toast('保存失败：浏览器存储不可用', 'err'); } }

function levelInfo(exp) {
  let cur = LEVELS[0], next = null;
  for (let i = 0; i < LEVELS.length; i++) { if (exp >= LEVELS[i].exp) cur = LEVELS[i]; else { next = LEVELS[i]; break; } }
  const from = cur.exp, to = next ? next.exp : cur.exp + 1;
  return { lv: cur.lv, title: cur.title, pct: next ? Math.min(100, Math.round((exp - from) / (to - from) * 100)) : 100, next };
}
function fishLevel() { const c = S.stats.fish_cast || 0; return c >= 300 ? 5 : c >= 140 ? 4 : c >= 60 ? 3 : c >= 20 ? 2 : 1; }
function fishTitle() { const c = S.stats.fish_cast || 0; let t = FISH_TITLES[0].name; for (const x of FISH_TITLES) if (c >= x.casts) t = x.name; return t; }
function season() { const o = setting('season'); if (o) return o; const m = new Date().getMonth() + 1; return m >= 3 && m <= 5 ? '春' : m >= 6 && m <= 8 ? '夏' : m >= 9 && m <= 11 ? '秋' : '冬'; }
function seasonRate() { return { '春': 6, '夏': 3, '秋': 0, '冬': -5 }[season()]; }
function weatherInfo() { const o = setting('weather'); return WEATHERS.find(w => w.name === (o || S.weather)) || WEATHERS[0]; }

function stat(metric, n = 1) {
  S.stats[metric] = (S.stats[metric] || 0) + n;
  if (S.tasks.date === dayKey()) S.tasks.progress[metric] = (S.tasks.progress[metric] || 0) + n;
  checkAchievements(); save(); updateHUD(); renderSideInfo();
}
function checkAchievements() {
  for (const a of getAchievements()) {
    const value = a.metric === 'item_kinds' ? S.bag.length : a.metric === 'wh_cap' ? S.whCap : (S.stats[a.metric] || 0);
    if (value >= a.target && !S.achievements.includes(a.key) && !S.achNotified.includes(a.key)) {
      S.achNotified.push(a.key);
      toast(`🏅 成就达成：${a.name}（去任务成就页领取奖励）`, 'ok');
    }
  }
}
function floatNum(text, color = '#22b573') {
  const el = document.createElement('div'); el.className = 'float-num'; el.textContent = text;
  el.style.color = color; el.style.left = (window.innerWidth / 2 - 40) + 'px'; el.style.top = (window.innerHeight * .35) + 'px';
  $('#fxLayer').appendChild(el); setTimeout(() => el.remove(), 1200);
}
function addCash(n, quiet = false) {
  const before = S.cash;
  S.cash = Math.max(0, S.cash + n);
  if (n > 0) stat('earn', n); else save();
  updateHUD();
  if (!quiet && n !== 0) floatNum(`${n > 0 ? '+' : ''}${n} G`, n > 0 ? '#22b573' : '#e35d6a');
  return before !== S.cash;
}
function spend(n) { if (S.cash < n) { toast('互动币不够啦', 'warn'); return false; } addCash(-n); return true; }
function addExp(n) {
  const before = levelInfo(S.exp).lv;
  S.exp += n; stat('exp', n);
  const after = levelInfo(S.exp);
  if (after.lv > before) levelUp(after);
  else if (n > 0) floatNum(`+${n} EXP`, '#5b7cfa');
}
function levelUp(info) {
  if (!IS_GAME_PAGE) return;
  const el = document.createElement('div'); el.className = 'levelup';
  el.innerHTML = `<div class="levelup-card"><div class="big">🎉</div><h2>升级啦！Lv.${info.lv}</h2><p>你已成为「${esc(info.title)}」</p><button class="btn btn-primary" onclick="this.parentElement.parentElement.remove()">继续冒险</button></div>`;
  document.body.appendChild(el); confetti(); setTimeout(() => el.remove(), 4500);
}
function confetti() {
  const colors = ['#5b7cfa', '#ff8a5b', '#22b573', '#f5a623', '#e56b8c', '#a06cd5'];
  for (let i = 0; i < 46; i++) {
    const c = document.createElement('i'); c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw'; c.style.background = pick(colors);
    c.style.animationDelay = (Math.random() * .45) + 's'; c.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
    $('#fxLayer').appendChild(c); setTimeout(() => c.remove(), 2200);
  }
}
function pushFeed(emoji, text) { S.feed.unshift({ emoji, text, t: '刚刚' }); S.feed = S.feed.slice(0, 12); save(); }

function slots(arr) { return arr.reduce((s, it) => s + Math.ceil(it.qty / (ITEMS[it.key]?.stack || 1)), 0); }
function countItem(key, where = 'bag') { const arr = where === 'warehouse' ? S.warehouse : S.bag; return arr.filter(i => i.key === key).reduce((s, i) => s + i.qty, 0); }
function giveItem(key, qty = 1, where = 'bag') {
  if (!ITEMS[key]) return false;
  const arr = (where === 'warehouse' ? S.warehouse : S.bag).map(i => ({ ...i }));
  const existing = arr.find(i => i.key === key);
  if (existing) existing.qty += qty; else arr.push({ key, qty });
  const cap = where === 'warehouse' ? S.whCap : 20;
  if (slots(arr) > cap) return false;
  if (where === 'warehouse') S.warehouse = arr; else S.bag = arr;
  syncDerived(); checkAchievements(); save(); return true;
}
function giveOrCash(key, qty) {
  if (giveItem(key, qty)) return true;
  const val = (ITEMS[key].sell || 0) * qty;
  addCash(val, true); toast(`空间已满，${ITEMS[key].name} ×${qty} 自动折现 ${val} G`, 'warn'); return false;
}
function removeItem(key, qty = 1, where = 'bag') {
  const arr = where === 'warehouse' ? S.warehouse : S.bag;
  let left = qty;
  for (let i = arr.length - 1; i >= 0 && left > 0; i--) {
    if (arr[i].key === key) { const take = Math.min(left, arr[i].qty); arr[i].qty -= take; left -= take; if (arr[i].qty <= 0) arr.splice(i, 1); }
  }
  syncDerived(); save(); return left === 0;
}
function moveItem(key, from, to) {
  const qty = countItem(key, from); if (!qty) return;
  const src = from === 'bag' ? S.bag : S.warehouse, dst = to === 'bag' ? S.bag : S.warehouse;
  const trial = dst.map(i => ({ ...i })); const ex = trial.find(i => i.key === key);
  if (ex) ex.qty += qty; else trial.push({ key, qty });
  const cap = to === 'bag' ? 20 : S.whCap;
  if (slots(trial) > cap) { toast('目标空间不足', 'warn'); return; }
  removeItem(key, qty, from);
  const ex2 = dst.find(i => i.key === key); if (ex2) ex2.qty += qty; else dst.push({ key, qty });
  syncDerived(); save(); toast(`已将 ${ITEMS[key].name} ×${qty} 移入${to === 'bag' ? '背包' : '仓库'}`, 'ok');
  if (view === 'bag') renderBag();
}

/* ---------- 提示 / 弹窗 ---------- */
function toast(msg, type = '') {
  const area = $('#toastArea'); if (!area) return;
  const el = document.createElement('div'); el.className = `toast ${type}`; el.textContent = msg;
  area.appendChild(el); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 2900);
}
function showModal(html) { $('#modalRoot').innerHTML = `<div class="modal-mask"><div class="modal">${html}<button class="modal-close" data-act="close-modal" aria-label="关闭">×</button></div></div>`; }
function closeModal() { $('#modalRoot').innerHTML = ''; pendingConfirm = null; pendingPrompt = null; }
function confirmDialog(title, text, onOk, okLabel = '确定', emoji = '❓') {
  pendingConfirm = onOk;
  showModal(`<h3>${emoji} ${esc(title)}</h3><p>${text}</p><div class="modal-actions"><button class="btn btn-ghost" data-act="close-modal">取消</button><button class="btn btn-primary" data-act="confirm-ok">${esc(okLabel)}</button></div>`);
}
function promptDialog(title, label, value, onOk, emoji = '✏️') {
  pendingPrompt = onOk;
  showModal(`<h3>${emoji} ${esc(title)}</h3><div class="form-row"><label>${esc(label)}</label><input id="modalInput" type="text" maxlength="60" value="${esc(value)}"></div><div class="modal-actions"><button class="btn btn-ghost" data-act="close-modal">取消</button><button class="btn btn-primary" data-act="prompt-ok">保存</button></div>`);
  setTimeout(() => { const i = $('#modalInput'); if (i) { i.focus(); i.select(); } }, 50);
}

/* ---------- 每日结算 ---------- */
function rollDay() {
  const t = dayKey();
  if (S.date === t) return;
  S.date = t; S.day += 1; S.eventsToday = 0; S.castsDate = t; S.castsUsed = 0;
  S.tasks = { date: t, progress: {}, claimed: [] }; S.npcBought = {};
  S.weather = pick(WEATHERS).name;
  S.plots.forEach(p => { if (p.auto) { p.water = p.fert = p.pest = 90; p.pending = { water: 0, fert: 0, pest: 0 }; p.pendingActions = 0; } });
  save();
}

/* ---------- HUD / 导航 ---------- */
function renderNav() {
  $('#mainNav').innerHTML = NAV.map(n => `<button class="nav-btn ${view === n.id ? 'active' : ''}" data-act="go" data-view="${n.id}"><span class="nav-emoji">${n.emoji}</span>${n.name}${navBadge(n.id)}</button>`).join('');
  $('#mobileNav').innerHTML = [
    { id: 'city', name: '城区', emoji: '🏙️' }, { id: 'fishing', name: '钓鱼', emoji: '🎣' },
    { id: 'garden', name: '花园', emoji: '🌷' }, { id: 'bag', name: '背包', emoji: '🎒' }, { id: 'more', name: '更多', emoji: '☰' }
  ].map(n => `<button class="${view === n.id ? 'active' : ''}" data-act="${n.id === 'more' ? 'toggle-sidebar' : 'go'}" data-view="${n.id}"><span>${n.emoji}</span>${n.name}</button>`).join('');
}
function navBadge(id) {
  if (id === 'tasks') { const n = claimableTasks() + claimableAch(); return n ? `<span class="nav-badge">${n}</span>` : ''; }
  if (id === 'garden') { const n = S.plots.filter(plotReady).length; return n ? `<span class="nav-badge">${n}</span>` : ''; }
  return '';
}
function claimableTasks() { return getTasks().filter(t => !S.tasks.claimed.includes(t.key) && (S.tasks.progress[t.metric] || 0) >= t.target).length; }
function claimableAch() { return getAchievements().filter(a => !S.achievements.includes(a.key) && ((a.metric === 'item_kinds' ? S.bag.length : a.metric === 'wh_cap' ? S.whCap : (S.stats[a.metric] || 0)) >= a.target)).length; }
function updateHUD() {
  if (!S || !IS_GAME_PAGE) return;
  const li = levelInfo(S.exp);
  $('#hudLevel').textContent = window.innerWidth <= 760 ? `Lv.${li.lv}` : `Lv.${li.lv} ${li.title}`;
  $('#hudExpBar').style.width = li.pct + '%';
  $('#hudExp').textContent = `${S.exp} / ${li.next ? li.next.exp : 'MAX'}`;
  animateCash(S.cash);
  $('#hudWeather').textContent = weatherInfo().emoji;
  $('#hudSeason').textContent = `${season()} · 第 ${S.day} 天`;
  $('#hudNick').textContent = S.profile.nickname;
  $('#hudAvatar').innerHTML = profileAvatarHTML(30);
  $('#onlineCount').textContent = `${5 + (S.friends.length > 2 ? S.friends.length - 2 : 0)} 位居民`;
}
function animateCash(target) {
  const el = $('#hudCash'); if (!el) return;
  const from = cashShown, diff = target - from; if (!diff) { el.textContent = target; return; }
  const t0 = performance.now();
  function step(t) { const p = Math.min(1, (t - t0) / 600); cashShown = Math.round(from + diff * (1 - Math.pow(1 - p, 3))); el.textContent = cashShown; if (p < 1) requestAnimationFrame(step); }
  requestAnimationFrame(step);
}
function renderSideInfo() {
  if (!S) return;
  const casts = Math.max(0, 4 - (S.castsDate === dayKey() ? S.castsUsed : 0));
  const ready = S.plots.filter(plotReady).length;
  $('#todayDate').textContent = `${dayKey()} · ${S.weather}`;
  $('#todaySummary').innerHTML = [
    ['🎣', '剩余甩竿', `${casts} 次`], ['🌷', '待收花圃', `${ready} 块`],
    ['✅', '可领任务', `${claimableTasks()} 项`], ['🏅', '可领成就', `${claimableAch()} 项`]
  ].map(([e, k, v]) => `<div class="stat-line"><span>${e} ${k}</span><b>${v}</b></div>`).join('');
  $('#cityFeed').innerHTML = S.feed.slice(0, 6).map(f => `<div class="feed-item"><em>${f.emoji}</em><div>${esc(f.text)}<small>${esc(f.t)}</small></div></div>`).join('');
}
function navigate(id) {
  if (id === 'more') return;
  view = id; renderNav(); renderView();
  $('#sidebar').classList.remove('open');
  $('#main').scrollTop = 0; window.scrollTo({ top: 0, behavior: 'smooth' });
  clearInterval(gardenTicker);
  if (id === 'garden') gardenTicker = setInterval(refreshGardenLive, 2000);
}
function renderView() {
  const map = { city: renderCity, fishing: renderFishing, garden: renderGarden, bag: renderBag, market: renderMarket, home: renderHome, seek: renderSeek, marriage: renderMarriage, social: renderSocial, tasks: renderTasks, pvp: renderPvp, lottery: renderLottery, mine: renderMine, wheel: renderWheel, shop: renderShop, rank: renderRank };
  (map[view] || renderCity)();
  renderSideInfo();
}
function head(emoji, title, desc, right = '') {
  return `<div class="view-head"><div class="head-left"><div class="head-emoji">${emoji}</div><div><h2>${title}</h2><p>${desc}</p></div></div>${right}</div>`;
}

/* ---------- 城区 ---------- */
// 城区首屏开奖播报滚动条：两组相同内容实现无缝循环
function lotteryTickerSig(L) { return `${L?.seq || 0}-${(L?.wins || []).length}`; }
function lotteryTickerDuration(L) { return Math.max(12, Math.min(30, (L?.history || []).length * 2.4)) + 's'; }
function lotteryTickerHTML(L) {
  const draws = (L?.history || []).slice(0, 12);
  const hitSeqs = new Set((L?.wins || []).map(w => w.drawSeq));
  const one = draws.map(h => `<span class="lt-item"><i class="lt-dot"></i>第 ${h.seq} 期 <b>${esc(h.num || '000')}</b><small>${esc(h.t || '')}</small>${hitSeqs.has(h.seq) ? '<em class="lt-hit">🎉 你中了</em>' : ''}</span>`).join('') || '<span class="lt-item">等待首期开奖…</span>';
  const group = `<div class="lt-group">${one.repeat(3)}</div>`;
  return group + `<div class="lt-group" aria-hidden="true">${one.repeat(3)}</div>`;
}
function renderCity() {
  const L = S.lottery || defaultLottery();
  const lastWins = (L.wins || []).filter(w => w.drawSeq === L.seq);
  const lastWinG = lastWins.reduce((s, w) => s + (w.payout || 0), 0);
  const petals = Array.from({ length: 12 }, () => `<span class="petal" style="left:${ri(0, 95)}%;animation-duration:${ri(7, 13)}s;animation-delay:-${ri(0, 10)}s">✿</span>`).join('');
  const npcCards = NPCS.map(n => {
    const isFriend = S.friends.includes(n.id);
    return `<div class="npc-card" style="--c:${n.color};--g:${n.color}22">
      <div class="npc-avatar">${n.emoji}</div><div style="flex:1;min-width:0">
      <h4>${n.name} ${isFriend ? '<span class="tag green">好友</span>' : ''}${S.spouse === n.id ? '<span class="tag red">♥ 伴侣</span>' : ''}</h4>
      <p>${esc(n.motto)}<br>${n.title} · ${n.exp} EXP</p>
      <div class="npc-actions"><button class="mini-btn" data-act="npc-visit" data-id="${n.id}">🚪 串门</button><button class="mini-btn" data-act="npc-chat" data-id="${n.id}">💬 私聊</button><button class="mini-btn" data-act="npc-challenge" data-id="${n.id}">🎲 挑战</button>${!isFriend ? `<button class="mini-btn" data-act="friend-add" data-id="${n.id}">➕ 好友</button>` : ''}</div>
      </div></div>`;
  }).join('');
  $('#main').innerHTML = `${head('🏙️', '中心城区', '喷泉、樱花与老朋友——今天也要好好生活。')}
    <div class="hero">${petals}<div class="hero-content"><h3>欢迎回到互动城市</h3><p>季节：${season()} · 天气：${weatherInfo().emoji} ${S.weather}<br>在这里，每一次点击都是一段新故事。</p>
      <div class="hero-buttons"><button class="btn btn-warm" data-act="city-out" ${S.outDate === dayKey() ? 'disabled title="今日已出城，明天再来"' : ''}>${S.outDate === dayKey() ? '✅ 今日已出城 · 明日再来' : '🏃 今日出城 · 领奖励'}</button><button class="btn btn-outline" data-act="go" data-view="fishing">🎣 去钓鱼</button></div></div></div>
    <div class="lottery-ticker" data-act="go" data-view="lottery" role="button" tabindex="0" aria-label="查看开奖结果并投注">
      <div class="lt-label">📢 开奖播报</div>
      <div class="lt-viewport"><div class="lt-track" id="lotteryTickerTrack" data-sig="${lotteryTickerSig(L)}" style="animation-duration:${lotteryTickerDuration(L)}">${lotteryTickerHTML(L)}</div></div>
    </div>
    <div class="city-lottery-card" data-act="go" data-view="lottery" role="button" tabindex="0" aria-label="进入时时乐透投注页">
      <div class="cl-shine"></div>
      <div class="cl-main">
        <div class="cl-kicker">🎰 时时乐透 · 最新开奖结果</div>
        <div class="cl-balls" id="cityLotteryBalls" data-num="${esc(L.winning || '000')}">${lotteryBalls(L.winning || '000')}</div>
        <div class="cl-meta"><span id="cityLotterySeq">第 ${L.seq || 0} 期</span><span id="cityLotteryTime">开奖 ${L.lastDraw ? timeLabel(L.lastDraw) : '待开奖'}</span><span class="cl-hit" id="cityLotteryHit" ${lastWins.length ? '' : 'style="display:none"'}>${lastWins.length ? `🎉 上期中 ${lastWins.length} 注 +${lastWinG} G` : ''}</span></div>
      </div>
      <div class="cl-side">
        <div class="cl-count"><small>距下期开奖</small><b id="cityLotteryCountdown">${lotteryLeft()} s</b></div>
        <div class="cl-bonus">🎁 ${lotteryMultiplier()} 倍奖金 · ${lotteryPrice()} G/注</div>
        <div class="cl-cta">立即投注 <span>→</span></div>
      </div>
    </div>
    <div class="grid grid-3">
      <div class="card"><h3 class="card-title">📰 小城快报</h3><p style="font-size:13px;color:var(--ink2);line-height:1.8;margin:0">${esc(S.admin?.notice || '钓鱼、种花、串门、掷骰——经典玩法全数归来。')}</p></div>
      <div class="card"><h3 class="card-title">🎯 快速开始</h3><div class="chips" style="margin:0">
        <button class="chip" data-act="go" data-view="garden">🌱 照料花园</button><button class="chip" data-act="go" data-view="market">⚖️ 逛交易市场</button><button class="chip" data-act="go" data-view="tasks">🏅 领任务奖励</button><button class="chip" data-act="go" data-view="shop">🛒 去商店</button></div></div>
      <div class="card"><h3 class="card-title">✨ 今日幸运</h3><div class="stat-line"><span>季节加成</span><b>+${seasonRate()}% 钓鱼</b></div><div class="stat-line"><span>天气加成</span><b>${weatherInfo().rate >= 0 ? '+' : ''}${weatherInfo().rate}% ${weatherInfo().name}</b></div><div class="stat-line"><span>今日奇遇</span><b>${S.eventsToday} / 3 次</b></div></div>
    </div>
    <div class="card"><h3 class="card-title">👥 居民名录 <small>点击卡片下的按钮与居民互动</small></h3><div class="grid grid-2">${npcCards}</div></div>`;
}
function cityOut() {
  rollDay();
  if (S.outDate === dayKey()) { toast('今天已经出过城啦，明天再来吧', 'warn'); return; }
  S.outDate = dayKey();
  stat('login');
  addCash(20, true); addExp(5);
  toast('出城成功！获得 20 G 与 5 EXP', 'ok');
  if (S.eventsToday < 3 && Math.random() * 100 < (setting('eventChance') ?? 30)) {
    S.eventsToday++; save();
    const ev = weighted(RANDOM_EVENTS.map(e => ({ ...e, w: 10 })));
    let reward = '';
    if (ev.kind === 'cash') { addCash(ev.amount, true); reward = `<span class="reward-chip">${ev.amount >= 0 ? '+' : ''}${ev.amount} G</span>`; }
    if (ev.kind === 'exp') { addExp(ev.amount); reward = `<span class="reward-chip">+${ev.amount} EXP</span>`; }
    if (ev.kind === 'item') { giveOrCash(ev.item, ev.qty); reward = `<span class="reward-chip">${ITEMS[ev.item].emoji} ${ITEMS[ev.item].name} ×${ev.qty}</span>`; }
    stat('event'); pushFeed(ev.emoji, `奇遇：${ev.name}`);
    showModal(`<div class="event-hero">${ev.emoji}</div><h3 style="justify-content:center">${esc(ev.name)}</h3><p style="text-align:center">${esc(ev.info)}</p><div class="reward-line" style="justify-content:center">${reward}</div><div class="modal-actions" style="justify-content:center"><button class="btn btn-primary" data-act="close-modal">收下啦</button></div>`);
    confetti();
  }
  pushFeed('🚪', '你走出家门，在中心广场逛了一圈');
  renderSideInfo(); renderNav(); save();
  if (view === 'city') renderCity();
}

/* ---------- 钓鱼 ---------- */
function renderFishing() {
  const spots = SPOTS.map(s => `<button class="chip ${S.spot === s.id ? 'active' : ''}" data-act="select-spot" data-id="${s.id}" ${fishLevel() < s.level ? 'disabled title="钓技等级不足"' : ''}>${s.emoji} ${s.name}${fishLevel() < s.level ? ` 🔒${s.level}级` : ''}</button>`).join('');
  const spot = SPOTS.find(s => s.id === S.spot) || SPOTS[0];
  const rodKey = S.equipped.rod, baitKey = S.equipped.bait;
  const castsLeft = Math.max(0, (setting('freeCasts') ?? 4) - (S.castsDate === dayKey() ? S.castsUsed : 0));
  $('#main').innerHTML = `${head('🎣', '渔场', `当前称号「${fishTitle()}」 · 钓技 Lv.${fishLevel()}`, `<span class="tag gold">今日剩余 ${castsLeft} 次免费甩竿</span>`)}
  <div class="fishing-layout">
    <div>
      <div class="scene-panel"><div class="scene-info"><h3>${spot.emoji} ${spot.name}</h3><p>${spot.desc}</p></div>
        <div class="water-ripple"></div><div class="water-ripple"></div><div class="water-ripple"></div>
        <div class="scene-bottom"><div class="scene-stat">综合成功率<b>${spot.rate + seasonRate() + weatherInfo().rate + (setting('fishRate') || 0)}%</b></div><div class="scene-stat">入场费<b>${spot.cost ? spot.cost + ' G' : '免费'}</b></div><div class="scene-stat">今日钓获<b>${S.stats.fish_catch || 0} 条</b></div></div></div>
      <div class="card" style="margin-top:16px"><h3 class="card-title">📋 钓鱼小贴士</h3><p style="font-size:12px;color:var(--ink2);line-height:1.9;margin:0">① 选择钓场、装备钓竿与鱼饵；② 甩竿后等待鱼儿咬钩；③ 绿色区域点击「拉竿」成功率最高。每日 ${setting('freeCasts') ?? 4} 次免费甩竿，之后每次 10 G。${season() === '春' ? '春天鱼儿最活跃！' : ''}</p></div>
    </div>
    <div>
      <div class="card"><h3 class="card-title">🎣 选择钓场</h3><div class="chips" style="margin:0">${spots}</div></div>
      <div class="card"><h3 class="card-title">🧰 装备</h3><div class="equip-row">
        <div class="equip-slot ${rodKey ? 'active' : ''}" data-act="open-equip" data-type="rod"><small>钓竿</small><b>${rodKey ? ITEMS[rodKey].emoji + ' ' + ITEMS[rodKey].name : '未装备'}</b></div>
        <div class="equip-slot ${baitKey ? 'active' : ''}" data-act="open-equip" data-type="bait"><small>鱼饵（每次消耗 1）</small><b>${baitKey ? ITEMS[baitKey].emoji + ' ' + ITEMS[baitKey].name : '无鱼饵'}</b></div>
      </div></div>
      <div class="card"><h3 class="card-title">🎬 钓鱼现场</h3><div class="fishing-stage" id="fishStage">${fishingHTML()}</div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" data-act="cast-fish" ${fishing.stage !== 'idle' || castsLeft <= 0 && S.cash < 10 ? 'disabled' : ''}>🎣 ${castsLeft > 0 ? '甩竿（免费）' : '甩竿（10 G）'}</button><button class="btn btn-ghost" data-act="go" data-view="bag">🎒 整理装备</button></div>
      </div>
    </div>
  </div>`;
}
function fishingHTML() {
  if (fishing.stage === 'casting') return `<div class="stage-icon" style="animation:castArc .8s ease">🎣</div><div>甩竿中……</div>`;
  if (fishing.stage === 'waiting') return `<div class="stage-icon">🎣</div><div>等待鱼儿咬钩…</div><div class="progress" style="width:80%"><i id="waitBar" style="width:0;transition:width 3s linear"></i></div>`;
  if (fishing.stage === 'bite') return `<div style="font-size:24px;font-weight:900;color:#e35d6a;animation:bob .5s infinite">❗ 咬钩了！快拉竿！</div><div class="reel-wrap"><div class="reel-track"><div class="reel-zone"></div><div class="reel-marker" id="reelMarker"></div></div><div class="reel-hint">在绿色区域点击按钮，越靠中间越好</div></div><button class="btn btn-warm" data-act="reel">⚡ 拉竿！</button>`;
  if (fishing.result) {
    const r = fishing.result;
    return `<div class="catch-card"><div class="catch-emoji">${ITEMS[r.key].emoji}</div><div style="text-align:left"><b>${r.ok ? r.junk ? '钓到垃圾了……' : '钓到大鱼啦！' : '鱼儿跑了'}</b><div style="font-size:12px;color:var(--ink2)">${r.ok ? `${ITEMS[r.key].name} ×1 · ${ITEMS[r.key].sell} G` : '下次记得在绿色区域拉竿'}</div></div></div>`;
  }
  return `<div class="stage-icon">🎣</div><div style="color:var(--ink2);font-size:13px">准备好了就点击「甩竿」</div>`;
}
function updateFishStage() { const el = $('#fishStage'); if (el) el.innerHTML = fishingHTML(); }
function selectSpot(id) { const s = SPOTS.find(x => x.id === id); if (!s) return; if (fishLevel() < s.level) { toast(`需要钓技 Lv.${s.level}`, 'warn'); return; } S.spot = id; save(); renderFishing(); }
function openEquip(type) {
  const list = S.bag.filter(i => ITEMS[i.key].cat === type);
  const body = list.length ? list.map(i => `<div class="shop-item" style="margin-bottom:8px"><span class="item-emoji">${ITEMS[i.key].emoji}</span><div><b>${ITEMS[i.key].name} ×${i.qty}</b><small>${ITEMS[i.key].desc}</small></div><button class="btn btn-sm btn-outline" data-act="equip" data-key="${i.key}">装备</button></div>`).join('') : `<div class="empty"><span>🫙</span>背包里还没有${type === 'rod' ? '钓竿' : '鱼饵'}，去商店逛逛吧</div>`;
  showModal(`<h3>🧰 选择${type === 'rod' ? '钓竿' : '鱼饵'}</h3>${body}<div class="modal-actions"><button class="btn btn-ghost" data-act="close-modal">关闭</button></div>`);
}
function equipItem(key) { S.equipped[ITEMS[key].cat] = key; save(); closeModal(); renderFishing(); toast(`已装备 ${ITEMS[key].name}`, 'ok'); }
function stopFishing() { cancelAnimationFrame(fishing.raf); clearTimeout(fishing.timer); fishing.stage = 'idle'; }
function castFish() {
  if (fishing.stage !== 'idle') return;
  const spot = SPOTS.find(s => s.id === S.spot) || SPOTS[0];
  const usedToday = S.castsDate === dayKey() ? S.castsUsed : 0;
  const free = usedToday < (setting('freeCasts') ?? 4);
  if (!free && !spend(10)) return;
  if (spot.cost && !spend(spot.cost)) return;
  if (S.equipped.bait && !removeItem(S.equipped.bait, 1)) S.equipped.bait = null;
  S.castsUsed = usedToday + 1; S.castsDate = dayKey(); save();
  stat('fish_cast');
  fishing.result = null; fishing.stage = 'casting'; updateFishStage(); renderNav();
  fishing.timer = setTimeout(() => {
    fishing.stage = 'waiting'; updateFishStage();
    setTimeout(() => { const bar = $('#waitBar'); if (bar) requestAnimationFrame(() => bar.style.width = '100%'); }, 40);
    fishing.timer = setTimeout(() => bite(), ri(1900, 3300));
  }, 850);
}
function bite() {
  if (fishing.stage !== 'waiting') return;
  fishing.stage = 'bite'; fishing.pos = 4; fishing.dir = 1; fishing.speed = 1.0 + Math.random() * .7;
  updateFishStage();
  let last = 0;
  const loop = t => {
    if (fishing.stage !== 'bite') return;
    if (!last) last = t;
    fishing.pos += fishing.dir * fishing.speed * (t - last) / 16;
    if (fishing.pos >= 100) { fishing.pos = 100; fishing.dir = -1; }
    if (fishing.pos <= 0) { fishing.pos = 0; fishing.dir = 1; }
    last = t;
    const marker = $('#reelMarker'); if (marker) marker.style.left = fishing.pos + '%';
    fishing.raf = requestAnimationFrame(loop);
  };
  fishing.raf = requestAnimationFrame(loop);
}
function reel() {
  if (fishing.stage !== 'bite') return;
  cancelAnimationFrame(fishing.raf);
  const accuracy = Math.max(0, 1 - Math.abs(fishing.pos - 50) / 50);
  const chance = Math.min(99, (SPOTS.find(s => s.id === S.spot)?.rate || 62) + seasonRate() + weatherInfo().rate
    + (setting('fishRate') || 0) + (ITEMS[S.equipped.rod]?.effect.power || 0) + (ITEMS[S.equipped.bait]?.effect.rate || 0) + fishLevel() * 2 + accuracy * 14);
  let result;
  if (Math.random() * 100 < chance) {
    const pool = FISH.filter(f => f.spot <= S.spot && fishLevel() >= (f.rarity === 4 ? 4 : f.rarity === 3 ? 3 : f.rarity === 2 ? 2 : 1)).map(f => ({ ...f, w: f.weight }));
    const caught = weighted(pool);
    giveOrCash(caught.key, 1);
    stat('fish_catch');
    if (caught.junk) { stat('fish_junk'); result = { ok: true, junk: true, key: caught.key }; toast('钓到了垃圾，不过也算一份收获', 'warn'); }
    else { addExp(4 + caught.rarity * 4); result = { ok: true, junk: false, key: caught.key }; toast(`钓到 ${ITEMS[caught.key].name}！`, 'ok'); confetti(); pushFeed(`🎣 ${ITEMS[caught.key].emoji}`, `你钓到了${ITEMS[caught.key].name}`); }
  } else {
    result = { ok: false, key: 'fish_boot' }; toast('鱼儿挣脱了，再试一次吧', 'warn');
  }
  fishing.result = result; fishing.stage = 'idle'; updateFishStage(); renderSideInfo(); renderNav();
}

/* ---------- 花园 ---------- */
function growMinutes() { return Math.max(.05, setting('growRate') ?? 1); }
function plotReady(p) { return !!p.crop && (now() - p.plantedAt) / (CROPS[p.crop].minutes * growMinutes() * 60000) >= 1; }
function plotProgress(p) { return p.crop ? Math.min(1, (now() - p.plantedAt) / (CROPS[p.crop].minutes * growMinutes() * 60000)) : 0; }
function renderGarden() {
  const seeds = S.bag.filter(i => ITEMS[i.key].cat === 'seed');
  const seedStrip = seeds.length ? seeds.map(i => `<button class="chip ${selectedSeed === i.key ? 'active' : ''}" data-act="select-seed" data-key="${i.key}">${ITEMS[i.key].emoji} ${ITEMS[i.key].name} ×${i.qty}</button>`).join('') : `<span style="font-size:12px;color:var(--muted)">背包里没有种子，先去商店买一点吧</span>`;
  const plots = S.plots.map((p, i) => {
    const pr = plotProgress(p), ready = plotReady(p);
    const crop = p.crop ? CROPS[p.crop] : null;
    const emoji = !crop ? '🟤' : ready ? crop.emoji : pr < .3 ? '🌱' : pr < .7 ? '🌿' : crop.emoji;
    const careBars = p.crop ? `<div class="care-bars"><div class="care-bar water" title="水分"><i style="width:${Math.min(100, p.water)}%"></i></div><div class="care-bar fert" title="肥力"><i style="width:${Math.min(100, p.fert)}%"></i></div><div class="care-bar pest" title="除虫"><i style="width:${Math.min(100, p.pest)}%"></i></div></div>` : '';
    const actions = !p.crop
      ? `<button class="mini-btn" data-act="plot-plant" data-i="${i}" ${!selectedSeed ? 'disabled' : ''}>🌱 播种</button>`
      : ready
        ? `<button class="btn btn-green btn-sm" data-act="plot-harvest" data-i="${i}">🌾 收获</button>`
        : `<button class="mini-btn" data-act="plot-care" data-i="${i}" data-kind="water">💧 浇水</button><button class="mini-btn" data-act="plot-care" data-i="${i}" data-kind="fert">🌾 施肥</button><button class="mini-btn" data-act="plot-care" data-i="${i}" data-kind="pest">🐛 除虫</button>${p.pendingActions ? `<button class="mini-btn" style="background:#fff0e6;color:#d36b2b" data-act="plot-confirm" data-i="${i}">✔ 确认 (${p.pendingActions})</button>` : ''}<button class="mini-btn" data-act="plot-auto" data-i="${i}" ${countItem('tool_auto') < 1 ? 'disabled' : ''}>🤖 超人</button>`;
    return `<div class="plot ${ready ? 'ready' : crop ? 'growing' : ''}" id="plot-${i}">
      <div class="plot-soil"><i style="font-size:${ready ? 36 : 30}px">${emoji}</i></div>
      <div style="width:100%"><h4>${crop ? crop.name : '空地'}</h4><small class="plot-time" data-i="${i}">${crop ? ready ? '✨ 可以收获了！' : `生长中 ${Math.floor(pr * 100)}% · 约 ${Math.max(1, Math.ceil((1 - pr) * crop.minutes * growMinutes()))} 分钟` : '选择种子后点击播种'}</small>
      ${careBars}<div class="progress ${ready ? 'green' : ''}" style="height:5px"><i class="plot-progress-fill" data-i="${i}" style="width:${pr * 100}%"></i></div>
      <div class="plot-actions">${actions}</div></div></div>`;
  }).join('');
  $('#main').innerHTML = `${head('🌷', '种植园', '浇水 · 施肥 · 除虫 · 确认 —— 老规矩，别忘了点确认！', `<span class="tag green">${S.plots.filter(plotReady).length} 块可收获</span>`)}
    <div class="garden-panel"><div><h3>🌿 你的秘密花园</h3><p>生长倍率 ${growMinutes()}×：向日葵 ${(3 * growMinutes()).toFixed(1)} 分钟、玫瑰 ${(5 * growMinutes()).toFixed(1)} 分钟、郁金香 ${(8 * growMinutes()).toFixed(1)} 分钟、月光花 ${(12 * growMinutes()).toFixed(1)} 分钟。照料越用心，收成越丰厚。</p></div></div>
    <div class="card"><h3 class="card-title">🌰 选择种子 <small>点选后再点空地播种</small></h3><div class="chips" style="margin:0">${seedStrip}</div></div>
    <div class="grid grid-3">${plots}</div>`;
}
function refreshGardenLive() {
  let changed = false;
  S.plots.forEach((p, i) => {
    const el = $(`.plot-time[data-i="${i}"]`), fill = $(`.plot-progress-fill[data-i="${i}"]`);
    if (!el || !p.crop) return;
    const pr = plotProgress(p), ready = pr >= 1;
    if (ready && !$('#plot-' + i).classList.contains('ready')) changed = true;
    el.textContent = ready ? '✨ 可以收获了！' : `生长中 ${Math.floor(pr * 100)}% · 约 ${Math.max(1, Math.ceil((1 - pr) * CROPS[p.crop].minutes))} 分钟`;
    if (fill) fill.style.width = (pr * 100) + '%';
  });
  if (changed) renderGarden();
}
function selectSeed(key) { selectedSeed = key; renderGarden(); toast(`已选中 ${ITEMS[key].name}，点击空地播种`, 'ok'); }
function plotPlant(i) {
  if (!selectedSeed) { toast('请先选择种子', 'warn'); return; }
  if (countItem(selectedSeed) < 1) { toast('种子不够了', 'warn'); return; }
  const cropKey = ITEMS[selectedSeed].effect.crop;
  if (levelInfo(S.exp).lv < CROPS[cropKey].level) { toast(`需要居民 Lv.${CROPS[cropKey].level}`, 'warn'); return; }
  removeItem(selectedSeed, 1);
  S.plots[i] = { crop: cropKey, plantedAt: now(), water: 60, fert: 60, pest: 60, pending: { water: 0, fert: 0, pest: 0 }, pendingActions: 0, auto: false };
  save(); renderGarden(); renderSideInfo(); toast(`${CROPS[cropKey].name} 已播种！`, 'ok');
}
function plotCare(i, kind) {
  const p = S.plots[i]; if (!p.crop || plotReady(p)) return;
  p.pending[kind] = Math.min(140, p.pending[kind] + 40); p.pendingActions++;
  save(); renderGarden();
  const drop = document.createElement('span'); drop.className = 'water-drop'; drop.textContent = kind === 'water' ? '💧' : kind === 'fert' ? '✨' : '🍃';
  const plotEl = $('#plot-' + i); if (plotEl) { plotEl.appendChild(drop); setTimeout(() => drop.remove(), 850); }
}
function plotConfirm(i) {
  const p = S.plots[i]; if (!p.pendingActions) return;
  for (const k of ['water', 'fert', 'pest']) p[k] = Math.min(140, p[k] + p.pending[k]);
  stat('care', p.pendingActions);
  p.pending = { water: 0, fert: 0, pest: 0 }; p.pendingActions = 0;
  save(); renderGarden(); toast('照料已确认！', 'ok');
}
function plotAuto(i) {
  if (countItem('tool_auto') < 1) { toast('需要「种植超人」道具', 'warn'); return; }
  removeItem('tool_auto', 1);
  const p = S.plots[i]; p.auto = true; p.water = p.fert = p.pest = 95; p.pending = { water: 0, fert: 0, pest: 0 }; p.pendingActions = 0;
  save(); renderGarden(); toast('种植超人已经接手这块地！', 'ok');
}
function plotHarvest(i) {
  const p = S.plots[i]; if (!plotReady(p)) return;
  const crop = CROPS[p.crop];
  const careScore = (p.water + p.fert + p.pest) / 3;
  const bonus = careScore >= 95 ? 1 : careScore >= 60 ? 0 : -1;
  const qty = Math.max(1, ri(crop.yield[0], crop.yield[1]) + bonus);
  giveOrCash(crop.item, qty);
  stat('harvest'); addExp(crop.minutes + 5);
  S.plots[i] = { crop: null, plantedAt: 0, water: 70, fert: 70, pest: 70, pending: { water: 0, fert: 0, pest: 0 }, pendingActions: 0, auto: false };
  confetti(); toast(`收获 ${crop.name} ×${qty}${bonus > 0 ? '（精心照料加成！）' : ''}`, 'ok');
  pushFeed(`🌾 ${crop.emoji}`, `你收获了${crop.name} ×${qty}`);
  save(); renderGarden(); renderSideInfo(); renderNav();
}

/* ---------- 背包 / 仓库 ---------- */
function itemActions(item, from) {
  const it = ITEMS[item.key], cat = it.cat;
  const acts = [];
  if (cat === 'food' || cat === 'special') acts.push(`<button class="mini-btn" data-act="use-item" data-key="${item.key}">使用</button>`);
  if (cat === 'rod' || cat === 'bait') acts.push(`<button class="mini-btn" data-act="equip-item" data-key="${item.key}">装备</button>`);
  if (cat === 'seed') acts.push(`<button class="mini-btn" data-act="go-seed" data-key="${item.key}">去种</button>`);
  if (cat === 'decor') acts.push(`<button class="mini-btn" data-act="place-decor" data-key="${item.key}">摆放</button>`);
  acts.push(`<button class="mini-btn" data-act="sell-open" data-key="${item.key}">出售</button>`);
  acts.push(`<button class="mini-btn" data-act="move-item" data-key="${item.key}" data-from="${from}">${from === 'bag' ? '存入仓库' : '取回背包'}</button>`);
  return acts.join('');
}
function itemCard(item, from) {
  const it = ITEMS[item.key];
  const art = window.NineVisuals ? NineVisuals.itemArt(item.key) : `<span class="item-emoji">${it.emoji}</span>`;
  return `<div class="item-card item-tile rare-${it.rare || 0}" draggable="true" data-key="${item.key}" data-from="${from}" title="${esc(it.desc)}">
    <span class="item-qty">×${item.qty}</span>${it.rare ? `<span class="rare-pill">${it.rare === 2 ? '典藏' : '稀有'}</span>` : ''}
    <div class="item-art">${art}</div><b>${it.name}</b><small>${CAT_NAMES[it.cat]} · ${it.sell} G</small>
    <div class="item-actions">${itemActions(item, from)}</div></div>`;
}
function renderBag() {
  const arr = bagTab === 'bag' ? S.bag : S.warehouse;
  const cap = bagTab === 'bag' ? 20 : S.whCap;
  const cats = ['all', ...Object.keys(CAT_NAMES)];
  const chips = cats.map(c => `<button class="chip ${bagCat === c ? 'active' : ''}" data-act="bag-cat" data-cat="${c}">${c === 'all' ? '全部' : CAT_NAMES[c]}</button>`).join('');
  const shown = arr.filter(i => bagCat === 'all' || ITEMS[i.key].cat === bagCat);
  const catStats = Object.keys(CAT_NAMES).map(c => {
    const n = arr.filter(i => ITEMS[i.key].cat === c).reduce((s, i) => s + i.qty, 0);
    return n ? `<span class="cat-pill">${CAT_NAMES[c]} <b>${n}</b></span>` : '';
  }).join('') || '<span class="cat-pill">还没有存放任何物品</span>';
  const banner = window.NineVisuals ? NineVisuals.storageArt(bagTab) : '';
  $('#main').innerHTML = `${head('🎒', '背包与仓库', '随身 20 格，仓库可扩容；物品卡可拖拽搬运。')}
    <div class="storage-tabs">
      <button class="storage-tab ${bagTab === 'bag' ? 'active' : ''}" data-act="bag-tab" data-tab="bag"><span class="storage-tab-icon">🎒</span><span><b>随身背包</b><small>${S.bag.length} 种物品</small></span></button>
      <button class="storage-tab ${bagTab === 'warehouse' ? 'active' : ''}" data-act="bag-tab" data-tab="warehouse"><span class="storage-tab-icon">🏚️</span><span><b>小城仓库</b><small>${S.whCap} 格空间</small></span></button>
      <span class="storage-tabs-spacer"></span><button class="btn btn-outline btn-sm" data-act="go" data-view="shop">🛒 去购物</button>
    </div>
    <div class="storage-hero">${banner}<div class="storage-hero-copy"><span class="hero-kicker">${bagTab === 'bag' ? 'READY TO GO' : 'STORAGE ROOM'}</span><h3>${bagTab === 'bag' ? '随身小背包' : '互动城大仓库'}</h3><p>${bagTab === 'bag' ? '钓竿、鱼饵、种子和心爱的摆件，都整整齐齐地装在这里。' : '木架与纸箱都备好了，把暂时用不到的宝贝存进来吧。'}</p><div class="cap-bar"><b>容量</b><div class="progress"><i style="width:${Math.min(100, slots(arr) / cap * 100)}%"></i></div><span>${slots(arr)} / ${cap} 格</span></div><div class="cat-pills">${catStats}</div></div></div>
    <div class="card storage-card">
      <div class="chips">${chips}</div>
      <div class="dropzone" data-dropzone="${bagTab}">
        ${shown.length ? `<div class="storage-grid">${shown.map(i => itemCard(i, bagTab)).join('')}</div>` : `<div class="empty"><span>📭</span>这里空空如也，去商店或市场淘点好东西吧</div>`}
      </div>
      <p style="font-size:11px;color:var(--muted);margin:12px 0 0">💡 拖拽物品卡到另一个页签的收纳区即可搬运；点击卡片按钮可使用、装备、出售或存入。</p>
    </div>`;
  bindDrag();
}
function bindDrag() {
  $$('.item-card[draggable]').forEach(el => {
    el.addEventListener('dragstart', e => { dragItem = { key: el.dataset.key, from: el.dataset.from }; el.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
    el.addEventListener('dragend', () => { el.classList.remove('dragging'); dragItem = null; });
  });
  $$('[data-dropzone]').forEach(zone => {
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drop-hover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drop-hover'));
    zone.addEventListener('drop', e => {
      e.preventDefault(); zone.classList.remove('drop-hover');
      if (!dragItem) return;
      const to = zone.dataset.dropzone;
      if (dragItem.from !== to) moveItem(dragItem.key, dragItem.from, to);
      dragItem = null;
    });
  });
}
function useItem(key) {
  const it = ITEMS[key]; if (!it) return;
  if (it.effect.exp) { removeItem(key, 1); addExp(it.effect.exp); toast(`吃下${it.name}，经验 +${it.effect.exp}`, 'ok'); }
  else if (it.effect.cap) { removeItem(key, 1); S.whCap += it.effect.cap; syncDerived(); save(); toast(`仓库扩容到 ${S.whCap} 格！`, 'ok'); checkAchievements(); }
  else { toast('这件物品暂时不能直接使用', 'warn'); return; }
  renderBag(); renderSideInfo(); renderNav();
}
function goSeed(key) { selectedSeed = key; navigate('garden'); toast('已选中种子，点击空地播种', 'ok'); }

/* ---------- 市场 ---------- */
function renderMarket() {
  const cats = ['all', ...Object.keys(CAT_NAMES)];
  const chips = cats.map(c => `<button class="chip ${marketCat === c ? 'active' : ''}" data-act="market-cat" data-cat="${c}">${c === 'all' ? '全部' : CAT_NAMES[c]}</button>`).join('');
  const tax = setting('marketTax') ?? 5;
  $('#main').innerHTML = `${head('⚖️', '交易市场', `全城居民摆摊，买入收取 ${tax}% 交易税。税率由后台管理。`)}
    <div class="market-hero">${window.NineVisuals ? NineVisuals.marketBanner() : ''}<div class="market-hero-note">🎈 今日开市 · ${S.market.length} 个摊位</div></div>
    <div class="market-toolbar card"><div class="market-search-wrap"><input id="marketSearch" class="search-input" placeholder="搜索摊位上的物品…"><span>🔍</span></div><button class="btn btn-primary btn-sm" data-act="sell-open">➕ 摆摊上架</button></div>
    <div class="chips market-chips">${chips}</div>
    <div class="market-grid" id="marketList">${marketRows()}</div>
    <div class="card" style="margin-top:16px"><h3 class="card-title">📜 最近成交</h3>${S.marketLogs.length ? S.marketLogs.slice(0, 8).map(l => `<div class="record-row"><span>${esc(l.text)}</span><small>${esc(l.t)}</small></div>`).join('') : '<div class="empty"><span>📭</span>还没有成交记录</div>'}</div>`;
  const search = $('#marketSearch');
  if (search) {
    if (window.__marketSearch) search.value = window.__marketSearch;
    const onSearch = () => { window.__marketSearch = search.value; refreshMarket(); };
    search.addEventListener('input', onSearch);
    search.addEventListener('keydown', e => { if (e.key === 'Escape') { search.value = ''; onSearch(); } });
  }
}
function marketRows() {
  const q = (window.__marketSearch || '').trim();
  const tax = setting('marketTax') ?? 5;
  const list = S.market.filter(l => (marketCat === 'all' || ITEMS[l.key].cat === marketCat) && (!q || ITEMS[l.key].name.includes(q) || l.seller.includes(q)));
  if (!list.length) return `<div class="empty market-empty"><span>🔍</span>没有符合条件的摊位，换个关键词试试吧</div>`;
  const awnings = ['#ffb3c6', '#a8e0c2', '#b8cbff', '#ffe0a3'];
  return list.map((l, idx) => {
    const it = ITEMS[l.key];
    const mine = l.seller === S.profile.nickname;
    const fee = Math.max(0, Math.round(l.price * tax / 100));
    const seller = window.NineVisuals ? NineVisuals.sellerAvatar(l.seller, 30) : `<span class="npc-avatar">🧑</span>`;
    const art = window.NineVisuals ? NineVisuals.itemArt(l.key, { size: 74 }) : `<span class="item-emoji">${it.emoji}</span>`;
    return `<div class="stall-card ${mine ? 'mine' : ''}" style="--awning:${awnings[idx % awnings.length]}">
      <div class="stall-awning"><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <div class="stall-art">${art}</div>
      <div class="stall-body"><b>${it.name} <em>×${l.qty}</em></b><small>${esc(it.desc)}</small></div>
      <div class="stall-seller">${seller}<span>${mine ? '我的摊位' : esc(l.seller)}</span></div>
      <div class="stall-foot"><div class="stall-price"><b>${l.price} G</b><small>${mine ? '售出免税' : `含税 ${fee} G`}</small></div><button class="btn btn-sm ${mine ? 'btn-ghost' : 'btn-warm'}" data-act="${mine ? 'market-own' : 'market-buy'}" data-id="${l.id}">${mine ? '下架' : '买下'}</button></div>
    </div>`;
  }).join('');
}
function refreshMarket() { const el = $('#marketList'); if (el) el.innerHTML = marketRows(); }
function marketBuy(id) {
  const l = S.market.find(x => x.id === id); if (!l) return;
  const tax = Math.max(0, Math.round(l.price * (setting('marketTax') ?? 5) / 100));
  const total = l.price + tax;
  if (S.cash < total) { toast(`互动币不足，需要 ${total} G（含税 ${tax} G）`, 'warn'); return; }
  if (!giveItem(l.key, l.qty)) { toast('背包空间不足', 'warn'); return; }
  spend(total);
  S.market = S.market.filter(x => x.id !== id);
  S.marketLogs.unshift({ text: `你从${l.seller}处购入 ${ITEMS[l.key].name} ×${l.qty}（货款 ${l.price} G + 税 ${tax} G）`, t: '刚刚' });
  pushFeed('⚖️', `你在交易市场买下了${ITEMS[l.key].name}`);
  save(); renderMarket(); toast(`购买成功！支付 ${total} G（含税 ${tax} G）`, 'ok');
}
function sellOpen(key) {
  const bag = key ? S.bag.filter(i => i.key === key) : S.bag;
  if (!bag.length) { toast('背包里没有可出售的物品', 'warn'); return; }
  const opts = bag.map(i => `<option value="${i.key}">${ITEMS[i.key].emoji} ${ITEMS[i.key].name}（持有 ${i.qty}）</option>`).join('');
  showModal(`<h3>💰 上架物品</h3><div class="form-row"><label>选择物品</label><select id="sellKey" style="width:100%;height:42px;border-radius:10px;border:1.5px solid var(--line);padding:0 10px">${opts}</select></div>
    <div style="display:flex;gap:10px"><div class="form-row" style="flex:1"><label>数量</label><input id="sellQty" type="number" min="1" value="1"></div><div class="form-row" style="flex:1"><label>单价 (G)</label><input id="sellPrice" type="number" min="1" value="${key ? ITEMS[key].sell : 10}"></div></div>
    <p style="font-size:12px">成交后收取 ${setting('marketTax') ?? 5}% 交易税，摆摊不收费。</p>
    <div class="modal-actions"><button class="btn btn-ghost" data-act="close-modal">取消</button><button class="btn btn-primary" data-act="sell-confirm">确认上架</button></div>`);
}
function sellConfirm() {
  const key = $('#sellKey')?.value, qty = parseInt($('#sellQty')?.value), price = parseInt($('#sellPrice')?.value);
  if (!key || !(qty > 0) || !(price > 0)) { toast('请填写正确的数量与价格', 'warn'); return; }
  if (countItem(key) < qty) { toast('数量不足', 'warn'); return; }
  removeItem(key, qty);
  S.market.push({ id: S.marketSeq++, seller: S.profile.nickname, key, qty, price });
  closeModal(); save(); renderMarket(); toast('挂单成功！', 'ok');
}
function buyFromMe(id) {
  const l = S.market.find(x => x.id === id); if (!l) return;
  if (l.seller !== S.profile.nickname) return;
  if (!giveItem(l.key, l.qty)) { toast('背包不足，无法下架', 'warn'); return; }
  S.market = S.market.filter(x => x.id !== id); save(); renderMarket(); toast('已下架，物品回到背包', 'ok');
}

/* ---------- 家园 ---------- */
function renderHome() {
  const skin = SKINS.find(s => s.key === S.home.skin) || SKINS[0];
  const skinCards = SKINS.map(s => `<div class="skin-card ${S.home.skin === s.key ? 'active' : ''}" style="background:${s.gradient}" data-act="${S.home.owned.includes(s.key) ? 'skin-use' : 'skin-buy'}" data-key="${s.key}"><b>${s.name}</b><small>${S.home.owned.includes(s.key) ? (S.home.skin === s.key ? '✔ 使用中' : '点击启用') : `${s.price} G · 点击购买`}</small></div>`).join('');
  const decor = S.home.decor.length ? S.home.decor.map(d => `<span title="${esc(d.name)}">${d.emoji}</span>`).join('') : '';
  const outfit = (window.NineAvatar && NineAvatar.HOME_OUTFITS[skin.key]) || { name: '休闲装' };
  const avatarDesc = window.NineAvatar ? NineAvatar.describe(S.profile.avatar) : '小城居民';
  const spouse = NPCS.find(n => n.id === S.spouse);
  const meAvatar = window.NineAvatar && NineAvatar.isNew(S.profile.avatar) ? profileAvatarHTML(spouse ? 100 : 118, skin.key) : `<span class="home-emoji-avatar">${esc(S.profile.avatar || '🧑‍🌾')}</span>`;
  const familyTitle = spouse ? `${S.profile.nickname} ♥ ${spouse.name} 的家` : `${S.profile.nickname}的小屋`;
  const people = spouse
    ? `<div class="home-person home-person-me">${meAvatar}</div><div class="home-person home-person-spouse">${npcAvatarHTML(spouse, 100, skin.key)}</div><span class="home-couple-heart">💞</span>`
    : `<div class="home-person">${meAvatar}</div>`;
  const familyCard = spouse ? `<div class="card family-card"><h3 class="card-title">👨‍👩‍👧 我的家庭 <span class="tag red">已婚 ${marriageDays()} 天</span><button class="mini-btn" data-act="go" data-view="marriage" style="float:right">💞 婚姻殿堂</button></h3>
      <div class="family-row"><div class="family-member">${profileAvatarHTML(56, skin.key)}<b>${esc(S.profile.nickname)}</b><small>屋主 · ${esc(outfit.name)}</small></div>
        <span class="family-link">💞</span>
        <div class="family-member">${npcAvatarHTML(spouse, 56, skin.key)}<b>${esc(spouse.name)}</b><small>伴侣 · ${esc(outfit.name)}</small></div></div>
      <div class="stat-line"><span>💍 婚戒 / 婚礼</span><b>${ringInfo(S.marriage.ring).name} · ${venueInfo(S.marriage.venue).name}</b></div>
      <div class="stat-line"><span>💗 亲密值</span><b>${affinityOf(spouse.id)} / 100</b></div>
      <p style="font-size:11px;color:var(--muted);margin:10px 0 0">家庭合影已同步到场景，换皮肤、摆件时两个人都会一起换装。</p></div>` : `<div class="card"><h3 class="card-title">🧍 我的形象 <button class="mini-btn" data-act="edit-avatar" style="float:right">🎭 更换形象</button></h3>
        <div class="home-identity">${profileAvatarHTML(60)}<div><b>${esc(S.profile.nickname)}</b><small>${esc(avatarDesc)}<br>居住环境：${skin.name} · 穿着 ${outfit.name}</small></div></div></div>`;
  $('#main').innerHTML = `${head('🏠', spouse ? '我们的家园' : '我的家园', `${familyTitle} · ${S.friends.length} 位好友`, `<button class="btn btn-outline btn-sm" data-act="edit-motto">✏️ 修改签名</button>`)}
    <div class="home-stage ${spouse ? 'home-couple' : ''}" style="background:${skin.gradient}">
      <div class="home-scene">${window.NineAvatar ? NineAvatar.sceneSVG(skin.key) : ''}</div>
      ${people}
      <span class="home-tag">🏡 ${skin.name} · ${esc(S.home.motto)}</span>
      <span class="home-outfit">👕 ${spouse ? '全家装扮' : '居家装扮'}：${outfit.name}</span>
      <div class="home-decor">${decor}</div>
    </div>
    <div class="grid grid-2" style="margin-top:16px">
      ${familyCard}
      <div class="card"><h3 class="card-title">🎨 家园皮肤</h3><div class="grid grid-3">${skinCards}</div></div>
    </div>
    <div class="grid grid-2">
      <div class="card"><h3 class="card-title">🪑 室内摆件</h3><p style="font-size:12px;color:var(--ink2)">在背包中点击摆件「摆放」，即可放到客厅，场景中的摆件会实时更新。</p><div class="chips">${S.bag.filter(i => ITEMS[i.key].cat === 'decor').map(i => `<button class="chip" data-act="place-decor" data-key="${i.key}">${ITEMS[i.key].emoji} ${ITEMS[i.key].name} ×${i.qty}</button>`).join('') || '<span style="font-size:12px;color:var(--muted)">暂无摆件</span>'}</div></div>
      <div class="card"><h3 class="card-title">📖 访客留言</h3><div class="chips" style="margin:0 0 12px"><button class="btn btn-primary btn-sm" data-act="guestbook-add">✍️ 写一条留言</button></div>
        ${S.home.posts.length ? S.home.posts.map((p, i) => `<div class="msg-bubble them" style="max-width:100%"><b>${esc(p.name)}</b>：${esc(p.text)} ${p.mine ? `<button class="mini-btn" data-act="guestbook-del" data-i="${i}" style="margin-left:8px">删除</button>` : ''}</div>`).join('') : '<div class="empty" style="padding:16px"><span>💬</span>还没有留言</div>'}</div>
    </div>
    <div class="grid grid-2">
      <div class="card"><h3 class="card-title">🚪 最近访客</h3>${S.home.visitors.length ? S.home.visitors.slice(0, 8).map(v => `<div class="friend-row"><span class="npc-avatar">${v.emoji}</span><div><b>${esc(v.name)}</b><small>来访过你的小屋</small></div></div>`).join('') : '<div class="empty" style="padding:16px"><span>👋</span>还没有人来访</div>'}</div>
    </div>`;
}
function skinBuy(key) {
  const s = SKINS.find(x => x.key === key); if (!s) return;
  if (!spend(s.price)) return;
  S.home.owned.push(key); S.home.skin = key; save(); renderHome(); toast(`已购得并启用「${s.name}」`, 'ok');
}
function skinUse(key) { S.home.skin = key; save(); renderHome(); toast('家园皮肤已切换', 'ok'); }
function placeDecor(key) {
  if (!removeItem(key, 1)) return;
  S.home.decor.push({ key, emoji: ITEMS[key].emoji, name: ITEMS[key].name });
  save(); renderHome(); toast(`${ITEMS[key].name} 已摆放到客厅`, 'ok');
}
function visitor(id) {
  const n = NPCS.find(x => x.id === id); if (!n) return;
  stat('visit'); addExp(3); addAffinity(id, 2);
  S.home.visitors.unshift({ name: n.name, emoji: n.emoji }); S.home.visitors = S.home.visitors.slice(0, 20);
  pushFeed('🚪', `${n.name} 欢迎你去串门`);
  save(); toast(`你拜访了${n.name}的家，经验 +3 · 好感 +2`, 'ok'); renderSideInfo();
  if (view === 'seek') renderSeek();
}

/* ---------- 社交 ---------- */
const REPLIES = ['哈哈，你说的很有道理！', '今天天气不错，适合钓鱼。', '有空来我家坐坐，我泡茶给你。', '我最近在照料花园，玫瑰快开了。', '小城的生活，慢一点也挺好。', '要不要去骰子馆玩两把？'];
function renderSocial() {
  const friends = NPCS.filter(n => S.friends.includes(n.id));
  const friendRows = friends.map(n => `<div class="friend-row"><div class="npc-avatar" style="background:${n.color}22">${n.emoji}</div><div><b>${n.name} ${S.spouse === n.id ? '<span class="tag red">♥ 伴侣</span>' : ''}</b><small>${n.title} · ${n.motto}</small></div><div class="spacer"></div><button class="mini-btn" data-act="npc-chat" data-id="${n.id}">私聊</button><button class="mini-btn" data-act="npc-visit" data-id="${n.id}">串门</button>${S.spouse === n.id ? `<button class="mini-btn" data-act="divorce">离婚</button>` : `<button class="mini-btn" data-act="propose" data-id="${n.id}">💍 求婚</button>`}<button class="mini-btn" data-act="friend-del" data-id="${n.id}">删除</button></div>`).join('');
  const msgs = (S.messages[chatTarget] || []).map(m => `<div class="msg-bubble ${m.from === 'me' ? 'me' : 'them'}">${esc(m.text)}<br><small style="opacity:.65;font-size:9px">${esc(m.t)}</small></div>`).join('');
  const target = NPCS.find(n => n.id === chatTarget) || NPCS[0];
  $('#main').innerHTML = `${head('💬', '好友与私聊', '结交居民、传递消息，也可以办一场喜屋婚礼。')}
    <div class="grid grid-2">
      <div class="card"><h3 class="card-title">🤝 我的好友 <small>${S.friends.length} 位</small></h3>${friendRows || '<div class="empty"><span>👥</span>还没有好友，去城区认识新居民吧</div>'}
        <h3 class="card-title" style="margin-top:18px">➕ 添加好友</h3>${NPCS.filter(n => !S.friends.includes(n.id)).map(n => `<div class="friend-row"><div class="npc-avatar" style="background:${n.color}22">${n.emoji}</div><div><b>${n.name}</b><small>${n.title}</small></div><div class="spacer"></div><button class="mini-btn" data-act="friend-add" data-id="${n.id}">加好友</button></div>`).join('') || '<small style="color:var(--muted)">所有居民都已是好友</small>'}</div>
      <div class="card"><h3 class="card-title">✉️ 与 ${target.emoji} ${target.name} 私聊</h3><div class="chips">${NPCS.map(n => `<button class="chip ${chatTarget === n.id ? 'active' : ''}" data-act="chat-with" data-id="${n.id}">${n.emoji}</button>`).join('')}</div>
        <div class="chat-box" id="chatBox">${msgs}</div>
        <div class="chat-input"><input id="chatInput" placeholder="说点什么…" onkeydown="if(event.key==='Enter')document.querySelector('[data-act=send-chat]').click()"><button class="btn btn-primary btn-sm" data-act="send-chat">发送</button></div>
        <p style="font-size:11px;color:var(--muted);margin-top:10px">${S.spouse ? `♥ 你与${NPCS.find(n => n.id === S.spouse)?.name || '伴侣'}已结婚，离婚需 ${setting('divorceCost') ?? 100} G。` : `求婚需要 1 朵玫瑰与 ${setting('pairCost') ?? 200} G。`}</p></div>
    </div>`;
  const box = $('#chatBox'); if (box) box.scrollTop = box.scrollHeight;
}
function chatWith(id) { chatTarget = id; renderSocial(); }
function sendChat() {
  const input = $('#chatInput'), text = input?.value.trim(); if (!text) return;
  const time = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  S.messages[chatTarget] = S.messages[chatTarget] || [];
  S.messages[chatTarget].push({ from: 'me', text, t: time });
  stat('msg'); save(); renderSocial();
  setTimeout(() => {
    S.messages[chatTarget].push({ from: 'them', text: pick(REPLIES), t: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) });
    save(); if (view === 'social') renderSocial();
  }, 900);
}
function friendAdd(id) {
  if (S.friends.includes(id)) return;
  S.friends.push(id); stat('friend'); save();
  toast('已添加好友！', 'ok'); if (view === 'city') renderCity(); else renderSocial();
}
function friendDel(id) { S.friends = S.friends.filter(x => x !== id); save(); renderSocial(); toast('好友已删除', 'ok'); }
function npcChat(id) { chatTarget = id; navigate('social'); }

/* ---------- 寻人启事 ---------- */
function npcAvatarHTML(n, size = 76, homeSkin) {
  if (window.NineAvatar && NineAvatar.isNew(n.avatar)) {
    return NineAvatar.avatarHTML(n.avatar, { size, homeSkin, className: 'seek-avatar' });
  }
  return `<span class="seek-avatar" style="width:${size}px;height:${size}px;font-size:${size * .6}px">${n.emoji}</span>`;
}
function ageName(a) { return ({ child: '少年', young: '青年', adult: '中年', senior: '老年' })[a] || a || '青年'; }
function renderSeek() {
  const all = NPCS.filter(n => {
    const q = seekQuery.trim().toLowerCase();
    const okQ = !q || [n.name, n.title, n.nation, n.hobby, n.personality, n.motto].some(s => String(s).toLowerCase().includes(q));
    const okF = seekFilter === 'all' || (seekFilter === 'friend' && S.friends.includes(n.id)) || (seekFilter === 'single' && !S.spouse) || (seekFilter === 'female' && n.gender === 'f') || (seekFilter === 'male' && n.gender === 'm');
    return okQ && okF;
  });
  const cards = all.map(n => {
    const aff = affinityOf(n.id), friend = S.friends.includes(n.id), spouse = S.spouse === n.id;
    const level = aff >= 70 ? '心动' : aff >= 50 ? '熟悉' : aff >= 35 ? '朋友' : '陌生';
    return `<div class="seek-card" style="--c:${n.color}">
      <div class="seek-portrait">${npcAvatarHTML(n, 78)}<span class="seek-badge">${n.emoji} ${n.title}</span></div>
      <div class="seek-body"><h4>${esc(n.name)} ${spouse ? '<span class="tag red">♥ 伴侣</span>' : friend ? '<span class="tag green">好友</span>' : ''}</h4>
        <p class="seek-motto">“${esc(n.motto)}”</p>
        <div class="seek-meta"><span>🌍 ${esc(n.nation)}</span><span>🎂 ${ageName(n.age)} · ${n.gender === 'f' ? '女' : '男'}</span><span>⭐ ${esc(n.constellation)}</span></div>
        <div class="seek-aff"><span>好感度 <b>${aff}</b> · ${level}</span><div class="progress green"><i style="width:${aff}%"></i></div></div>
        <div class="seek-actions"><button class="mini-btn" data-act="seek-profile" data-id="${n.id}">📋 资料</button><button class="mini-btn" data-act="npc-chat" data-id="${n.id}">💬 私聊</button><button class="mini-btn" data-act="npc-visit" data-id="${n.id}">🚪 串门</button>${!friend && !spouse ? `<button class="mini-btn" data-act="friend-add" data-id="${n.id}">➕ 好友</button>` : ''}${!spouse ? `<button class="mini-btn" data-act="propose" data-id="${n.id}">💍 求婚</button>` : ''}</div>
      </div></div>`;
  }).join('');
  const filters = [['all', '全部居民'], ['single', '单身可追'], ['friend', '我的好友'], ['female', '女生'], ['male', '男生']];
  $('#main').innerHTML = `${head('🔍', '寻人启事', `${NPCS.length} 位居民在这座城里生活——找到与你投缘的那一位。`)}
    <div class="seek-hero"><div class="seek-hero-art">${window.NineVisuals ? NineVisuals.marketBanner() : ''}</div><div class="seek-hero-copy"><span class="hero-kicker">FIND YOUR ONE</span><h3>茫茫人海 · 有缘千里</h3><p>看看资料，串个门、送份礼、聊聊天——好感度够了，就可以向 TA 求婚啦。</p></div></div>
    <div class="card"><div class="seek-toolbar"><input id="seekInput" class="seek-input" placeholder="搜索名字 / 职业 / 爱好 / 性格…" value="${esc(seekQuery)}"><div class="chips" style="margin:0">${filters.map(([k, label]) => `<button class="chip ${seekFilter === k ? 'active' : ''}" data-act="seek-filter" data-filter="${k}">${label}</button>`).join('')}</div></div>
      <p style="font-size:11px;color:var(--muted);margin:4px 0 14px">共找到 ${all.length} 位居民 · 提示：串门 +2 好感，送礼 +3~12 好感</p>
      <div class="seek-grid">${cards || '<div class="empty"><span>🔍</span>没有符合条件的居民，换个条件试试</div>'}</div></div>`;
  const input = $('#seekInput');
  if (input) input.addEventListener('input', e => { seekQuery = e.target.value; refreshSeek(); });
}
function refreshSeek() {
  const grid = $('.seek-grid'); if (!grid) return;
  const all = NPCS.filter(n => {
    const q = seekQuery.trim().toLowerCase();
    const okQ = !q || [n.name, n.title, n.nation, n.hobby, n.personality, n.motto].some(s => String(s).toLowerCase().includes(q));
    const okF = seekFilter === 'all' || (seekFilter === 'friend' && S.friends.includes(n.id)) || (seekFilter === 'single' && !S.spouse) || (seekFilter === 'female' && n.gender === 'f') || (seekFilter === 'male' && n.gender === 'm');
    return okQ && okF;
  });
  grid.innerHTML = all.map(n => {
    const aff = affinityOf(n.id), friend = S.friends.includes(n.id), spouse = S.spouse === n.id;
    const level = aff >= 70 ? '心动' : aff >= 50 ? '熟悉' : aff >= 35 ? '朋友' : '陌生';
    return `<div class="seek-card" style="--c:${n.color}"><div class="seek-portrait">${npcAvatarHTML(n, 78)}<span class="seek-badge">${n.emoji} ${n.title}</span></div>
      <div class="seek-body"><h4>${esc(n.name)} ${spouse ? '<span class="tag red">♥ 伴侣</span>' : friend ? '<span class="tag green">好友</span>' : ''}</h4>
      <p class="seek-motto">“${esc(n.motto)}”</p><div class="seek-meta"><span>🌍 ${esc(n.nation)}</span><span>🎂 ${ageName(n.age)} · ${n.gender === 'f' ? '女' : '男'}</span><span>⭐ ${esc(n.constellation)}</span></div>
      <div class="seek-aff"><span>好感度 <b>${aff}</b> · ${level}</span><div class="progress green"><i style="width:${aff}%"></i></div></div>
      <div class="seek-actions"><button class="mini-btn" data-act="seek-profile" data-id="${n.id}">📋 资料</button><button class="mini-btn" data-act="npc-chat" data-id="${n.id}">💬 私聊</button><button class="mini-btn" data-act="npc-visit" data-id="${n.id}">🚪 串门</button>${!friend && !spouse ? `<button class="mini-btn" data-act="friend-add" data-id="${n.id}">➕ 好友</button>` : ''}${!spouse ? `<button class="mini-btn" data-act="propose" data-id="${n.id}">💍 求婚</button>` : ''}</div></div></div>`;
  }).join('') || '<div class="empty"><span>🔍</span>没有符合条件的居民，换个条件试试</div>';
}
function seekProfile(id) {
  const n = NPCS.find(x => x.id === id); if (!n) return;
  const aff = affinityOf(id);
  const gifts = Object.keys(GIFT_AFFINITY).filter(k => countItem(k) > 0).map(k => `<button class="chip" data-act="seek-gift" data-id="${id}" data-key="${k}">${ITEMS[k].emoji} ${ITEMS[k].name} ×${countItem(k)} · 好感+${GIFT_AFFINITY[k]}</button>`).join('') || '<small style="color:var(--muted)">背包里没有可送的礼物（玫瑰/蛋糕/面包/花瓶）</small>';
  showModal(`<div class="profile-hero" style="--c:${n.color}">${npcAvatarHTML(n, 108)}<div><h3>${esc(n.name)}</h3><p>${n.emoji} ${esc(n.title)} · ${esc(n.nation)}人</p></div></div>
    <div class="profile-grid">
      <div class="stat-line"><span>🎂 年龄 / 性别</span><b>${ageName(n.age)} · ${n.gender === 'f' ? '女' : '男'}</b></div>
      <div class="stat-line"><span>⭐ 星座 / 生日</span><b>${esc(n.constellation)} · ${esc(n.birthday)}</b></div>
      <div class="stat-line"><span>🎯 爱好</span><b>${esc(n.hobby)}</b></div>
      <div class="stat-line"><span>💭 性格</span><b>${esc(n.personality)}</b></div>
      <div class="stat-line"><span>💌 理想伴侣</span><b>${esc(n.ideal)}</b></div>
      <div class="stat-line"><span>💰 身家 / 经验</span><b>${n.cash} G · ${n.exp} EXP</b></div>
    </div>
    <div class="seek-aff" style="margin-top:14px"><span>♥ 好感度 <b>${aff}</b> / 100 ${aff >= 60 ? '<span class="tag green">可以求婚</span>' : '<span class="tag">继续培养</span>'}</span><div class="progress green"><i style="width:${aff}%"></i></div></div>
    <h4 style="font-size:13px;margin:14px 0 8px">🎁 送一份礼物</h4><div class="chips">${gifts}</div>
    <div class="modal-actions"><button class="btn btn-ghost" data-act="close-modal">关闭</button>${!S.spouse ? `<button class="btn btn-warm" data-act="propose" data-id="${id}">💍 向 TA 求婚</button>` : ''}</div>`);
}
function seekGift(id, key) {
  if (!countItem(key)) { toast('背包里没有这件礼物', 'warn'); return; }
  removeItem(key, 1);
  addAffinity(id, GIFT_AFFINITY[key] || 3); S.marriage.gifts++; stat('gift');
  const n = NPCS.find(x => x.id === id);
  pushFeed('🎁', `你送给${n.name}一份${ITEMS[key].name}`);
  save(); toast(`${n.name}收下了礼物，好感度 +${GIFT_AFFINITY[key]}`, 'ok');
  if (view === 'seek') renderSeek();
  if ($('#modalRoot').innerHTML) seekProfile(id);
}

/* ---------- 婚姻殿堂 ---------- */
function ringInfo(key) { return RINGS.find(r => r.key === key) || RINGS[0]; }
function venueInfo(key) { return VENUES.find(v => v.key === key) || VENUES[0]; }
function marriageDays() { return S.marriage.since ? Math.max(1, Math.floor((now() - S.marriage.since) / 86400000) + 1) : 0; }
function renderMarriage() {
  const mg = S.marriage, spouse = NPCS.find(n => n.id === mg.spouse || n.id === S.spouse);
  const tabs = [['overview', '💞 婚姻概览'], ['history', '📜 婚姻纪事'], ['wedding', '💍 婚礼筹备']];
  let body = '';
  if (!spouse) {
    body = `<div class="marriage-single"><div class="marriage-ceremony-art">${window.NineVisuals ? NineVisuals.weddingBanner() : ''}</div>
      <div class="marriage-single-card"><span class="hero-kicker">MARRIAGE HALL</span><h3>💞 还没有另一半</h3>
      <p>去「寻人启事」逛逛，和喜欢的居民聊聊天、串串门、送送礼，等好感度到 <b>60</b>，就带上玫瑰和婚戒去求婚吧！</p>
      <div class="marriage-steps"><span>1️⃣ 寻人结缘</span><span>2️⃣ 培养好感</span><span>3️⃣ 求婚成功</span><span>4️⃣ 共建家园</span></div>
      <button class="btn btn-warm" data-act="go" data-view="seek">🔍 去寻人启事</button></div></div>`;
  } else {
    const aff = affinityOf(spouse.id), ring = ringInfo(mg.ring), venue = venueInfo(mg.venue);
    const vows = mg.vow || `我愿意与${spouse.name}一起，在互动城度过每一个春夏秋冬。`;
    if (marriageTab === 'history') {
      const rows = (mg.history || []).slice(0, 30).map(r => `<div class="record-row"><span>${r.emoji} <b>${esc(r.name)}</b> <small>${esc(r.t)}</small></span><span>${esc(r.detail || '')}</span></div>`).join('');
      const props = (mg.proposals || []).slice(0, 12).map(p => `<div class="record-row"><span>${esc(p.name)} · ${esc(p.t)}</span><span class="${p.ok ? 'win-text' : 'lose-text'}">${p.ok ? '♥ 接受' : '💔 婉拒'}</span></div>`).join('');
      body = `<div class="card"><h3 class="card-title">📜 婚姻纪事 <small>共 ${mg.history.length} 条</small></h3>${rows || '<div class="empty"><span>📜</span>还没有婚姻纪事</div>'}</div>
        <div class="card" style="margin-top:14px"><h3 class="card-title">💌 求婚记录</h3>${props || '<div class="empty"><span>💌</span>还没有求婚记录</div>'}</div>`;
    } else if (marriageTab === 'wedding') {
      const ringOpts = RINGS.map(r => `<div class="choice-card ${mg.ring === r.key ? 'active' : ''}" data-act="marry-ring" data-key="${r.key}"><span class="choice-emoji">${r.emoji}</span><b>${r.name}</b><small>${r.desc}</small><span class="tag gold">${r.price ? r.price + ' G' : '免费'} · 魅力+${r.charm}</span></div>`).join('');
      const venueOpts = VENUES.map(v => `<div class="choice-card ${mg.venue === v.key ? 'active' : ''}" data-act="marry-venue" data-key="${v.key}"><span class="choice-emoji">${v.emoji}</span><b>${v.name}</b><small>${v.desc}</small><span class="tag gold">${v.price ? v.price + ' G' : '免费'}</span></div>`).join('');
      body = `<div class="card"><h3 class="card-title">💍 婚戒与场地 <small>更换后家庭形象会同步更新</small></h3>
        <h4 class="sub-title">选择婚戒</h4><div class="choice-grid">${ringOpts}</div>
        <h4 class="sub-title">选择婚礼场地</h4><div class="choice-grid">${venueOpts}</div>
        <div class="form-row"><label>💌 婚礼誓言</label><textarea id="vowInput" rows="3" maxlength="120" placeholder="写下你们对彼此的承诺…">${esc(mg.vow)}</textarea></div>
        <div class="modal-actions" style="justify-content:flex-start"><button class="btn btn-primary" data-act="marry-vow">💾 保存誓言</button><button class="btn btn-warm" data-act="marry-renew">🎊 重温婚礼</button></div></div>`;
    } else {
      const spots = DATE_SPOTS.map(d => `<button class="date-card" data-act="marry-date" data-key="${d.key}"><span class="date-emoji">${d.emoji}</span><b>${d.name}</b><small>${d.info}</small><span class="tag gold">${d.cost ? d.cost + ' G' : '免费'} · 亲密+${d.love}</span></button>`).join('');
      body = `<div class="marriage-cert">
        <div class="cert-top"><span class="hero-kicker">MARRIAGE CERTIFICATE</span><h3>♥ 互动城婚姻证书 ♥</h3></div>
        <div class="cert-couple"><div class="cert-person">${profileAvatarHTML(86, mg.venue || S.home.skin)}<b>${esc(S.profile.nickname)}</b><small>${esc(window.NineAvatar ? NineAvatar.describe(S.profile.avatar) : '小城居民')}</small></div>
          <div class="cert-heart"><span>💞</span><small>${marriageDays()} 天</small></div>
          <div class="cert-person">${npcAvatarHTML(spouse, 86, mg.venue || S.home.skin)}<b>${esc(spouse.name)}</b><small>${esc(spouse.nation)} · ${ageName(spouse.age)} · ${ring.name}</small></div></div>
        <div class="cert-vow">“${esc(vows)}”</div>
        <div class="cert-meta"><span>💍 ${ring.name} · ${venue.name}</span><span>🎊 结婚于 ${new Date(mg.since).toLocaleDateString('zh-CN')}</span><span>🎁 收礼 ${mg.gifts} 次 · 约会 ${mg.dates} 次</span></div>
      </div>
      <div class="card" style="margin-top:14px"><h3 class="card-title">💗 亲密值 <small>约会与礼物能让感情升温</small></h3>
        <div class="seek-aff"><span>当前亲密值 <b>${aff}</b> / 100 ${aff >= 80 ? '<span class="tag red">如胶似漆</span>' : aff >= 60 ? '<span class="tag green">恩爱</span>' : '<span class="tag">新婚</span>'}</span><div class="progress green"><i style="width:${aff}%"></i></div></div>
        <div class="date-grid">${spots}</div></div>
      <div class="card" style="margin-top:14px"><h3 class="card-title">🏠 我们的家</h3><p style="font-size:13px;color:var(--ink2)">你们已共同生活 ${marriageDays()} 天，家园中两位的身影会一起出现。更换皮肤或摆件，两个人都会换上新装扮。</p>
        <button class="btn btn-outline btn-sm" data-act="go" data-view="home">🏡 去看看我们的家 →</button>
        <button class="btn btn-ghost btn-sm" data-act="divorce" style="margin-left:8px">💔 办理离婚</button></div>`;
    }
  }
  $('#main').innerHTML = `${head('💞', '婚姻殿堂', '从相知到相守，把日子过成一出温暖的戏。')}
    ${spouse ? `<div class="chips">${tabs.map(([k, label]) => `<button class="chip ${marriageTab === k ? 'active' : ''}" data-act="marriage-tab" data-tab="${k}">${label}</button>`).join('')}</div>` : ''}${body}`;
}
function marriageLog(emoji, name, detail) {
  S.marriage.history = S.marriage.history || [];
  S.marriage.history.unshift({ emoji, name, detail, t: new Date().toLocaleString('zh-CN') });
  S.marriage.history = S.marriage.history.slice(0, 200);
}
function propose(id) {
  if (S.spouse) { toast('你已经结婚啦', 'warn'); return; }
  const n = NPCS.find(x => x.id === id); if (!n) return;
  const aff = affinityOf(id);
  if (aff < 60) { toast(`好感度还不够（${aff}/60），再多聊聊天、串串门吧`, 'warn'); return; }
  if (countItem('crop_rose') < 1) { toast('求婚需要一朵玫瑰，去花园种一朵吧', 'warn'); return; }
  const ring = ringInfo(marriagePick.ring), venue = venueInfo(marriagePick.venue);
  const cost = (setting('pairCost') ?? 200) + ring.price + venue.price;
  confirmDialog('向对方求婚', `你将向 <b>${esc(n.name)}</b> 求婚：<br>💍 ${ring.name} · ${venue.name}<br>💰 合计 <b>${cost} G</b> + 玫瑰 ×1<br>🌹 当前好感度 ${aff}/100，TA 会答应的。`, () => {
    if (countItem('crop_rose') < 1) { toast('玫瑰不足', 'warn'); return; }
    if (!spend(cost)) return;
    removeItem('crop_rose', 1);
    S.spouse = id;
    S.marriage = { ...defaultMarriage(), ...S.marriage, spouse: id, since: now(), ring: ring.key, venue: venue.key, vow: marriagePick.vow || '' };
    stat('marry'); addAffinity(id, 10);
    S.marriage.proposals.unshift({ name: n.name, ok: true, t: new Date().toLocaleString('zh-CN') });
    marriageLog('💍', '喜结良缘', `与${n.name}在${venue.name}举行婚礼`);
    pushFeed('💞', `${S.profile.nickname}与${n.name}在${venue.name}结婚啦`);
    if (!S.home.owned.includes(venue.key)) S.home.owned.push(venue.key);
    S.home.skin = venue.key;
    save(); confetti(); weddingCeremony();
  }, '💍 求婚', '💍');
}
let marriagePick = { ring: 'plain', venue: 'peach', vow: '' };
function pickRing(k) {
  marriagePick.ring = k;
  if (S.spouse) { S.marriage.ring = k; marriageLog('💍', '更换婚戒', ringInfo(k).name); save(); }
  toast(`已选择 ${ringInfo(k).name}`, 'ok');
  if (view === 'marriage') renderMarriage();
}
function pickVenue(k) {
  marriagePick.venue = k;
  if (S.spouse) {
    S.marriage.venue = k;
    if (!S.home.owned.includes(k)) S.home.owned.push(k);
    S.home.skin = k;
    marriageLog('🎊', '更换婚礼场地', venueInfo(k).name);
    save();
  }
  toast(`已选择 ${venueInfo(k).name}`, 'ok');
  if (view === 'marriage') renderMarriage();
}
function saveVow() { marriagePick.vow = ($('#vowInput')?.value || '').trim(); S.marriage.vow = marriagePick.vow; save(); toast('誓言已保存', 'ok'); renderMarriage(); }
function weddingCeremony() {
  const spouse = NPCS.find(n => n.id === S.spouse); if (!spouse) return;
  const ring = ringInfo(S.marriage.ring), venue = venueInfo(S.marriage.venue);
  const vow = S.marriage.vow || `我愿意与${spouse.name}一起，在互动城度过每一个春夏秋冬。`;
  showModal(`<div class="wedding-modal"><div class="wedding-title">💐 ${venue.name} 💐</div>
    <div class="wedding-couple"><div>${profileAvatarHTML(92, S.marriage.venue)}<b>${esc(S.profile.nickname)}</b></div><span class="wedding-heart">💞</span><div>${npcAvatarHTML(spouse, 92, S.marriage.venue)}<b>${esc(spouse.name)}</b></div></div>
    <div class="wedding-ring">${ring.emoji} ${ring.name}</div><p class="wedding-vow">“${esc(vow)}”</p>
    <p style="text-align:center;color:var(--muted);font-size:12px">从今天起，这就是我们的家 ♥</p>
    <div class="modal-actions" style="justify-content:center"><button class="btn btn-primary" data-act="close-modal">💖 收下祝福</button><button class="btn btn-outline" data-act="go" data-view="home">🏡 去我们的家</button></div></div>`);
  confetti();
}
function marryDate(k) {
  const d = DATE_SPOTS.find(x => x.key === k); if (!d) return;
  if (!S.spouse) { toast('还没有另一半哦', 'warn'); return; }
  if (d.cost && !spend(d.cost)) return;
  const n = NPCS.find(x => x.id === S.spouse);
  addAffinity(n.id, d.love); S.marriage.dates++; stat('date');
  marriageLog(d.emoji, d.name, `与${n.name}${d.info}，亲密 +${d.love}`);
  pushFeed(d.emoji, `你和${n.name}去${d.name}了`);
  save(); confetti(); toast(`你和${n.name}${d.name}，亲密值 +${d.love}`, 'ok');
  if (view === 'marriage') renderMarriage();
}
function marryRenew() {
  if (!S.spouse) return;
  S.marriage.since = S.marriage.since || now();
  marriageLog('🎊', '重温婚礼', `再次许下爱的誓言`);
  save(); weddingCeremony();
}
function divorce() {
  if (!S.spouse) { toast('你还没有结婚', 'warn'); return; }
  const spouse = NPCS.find(n => n.id === S.spouse);
  confirmDialog('办理离婚', `离婚需要支付 <b>${setting('divorceCost') ?? 100} G</b> 手续费，离婚后家庭会恢复为单人家园，确定吗？`, () => {
    if (!spend(setting('divorceCost') ?? 100)) return;
    const prev = { ...S.marriage };
    marriageLog('💔', '办理离婚', `与${spouse.name}结束了婚姻`);
    const hist = S.marriage.history;
    S.spouse = null;
    S.marriage = { ...defaultMarriage(), divorced: (prev.divorced || 0) + 1, history: hist, proposals: prev.proposals || [] };
    addAffinity(spouse.id, -40);
    save(); closeModal(); toast('已办理离婚，家园已恢复单人', 'ok');
    if (view === 'marriage') renderMarriage(); else if (view === 'home') renderHome();
  }, '确定离婚', '💔');
}

/* ---------- 任务 / 成就 ---------- */
function renderTasks() {
  const tasks = getTasks().map(t => {
    const p = Math.min(t.target, S.tasks.progress[t.metric] || 0), done = p >= t.target, claimed = S.tasks.claimed.includes(t.key);
    return `<div class="task-row ${claimed ? 'done' : ''}"><div class="task-emoji">${t.emoji}</div><div class="task-info"><b>${t.name}</b><small>${t.info} · ${p}/${t.target}</small><div class="progress green" style="height:5px"><i style="width:${p / t.target * 100}%"></i></div></div><div class="task-reward">${t.cash}G · ${t.exp}EXP${t.item ? ` · ${ITEMS[t.item].name}` : ''}</div>${claimed ? '<span class="tag green">已领取</span>' : `<button class="btn btn-sm ${done ? 'btn-green' : 'btn-ghost'}" data-act="task-claim" data-key="${t.key}" ${done ? '' : 'disabled'}>领取</button>`}</div>`;
  }).join('');
  const achs = getAchievements().map(a => {
    const value = a.metric === 'item_kinds' ? S.bag.length : a.metric === 'wh_cap' ? S.whCap : (S.stats[a.metric] || 0);
    const ready = value >= a.target, claimed = S.achievements.includes(a.key);
    return `<div class="ach-card ${claimed ? 'claimed' : ready ? '' : 'locked'}">${claimed ? '<span class="ach-stamp">已领取</span>' : ready ? '<span class="ach-stamp" style="background:var(--gold)">可领取</span>' : ''}<div class="ach-emoji">${a.emoji}</div><b>${a.name}</b><small>${a.info}<br>${Math.min(value, a.target)} / ${a.target}</small><button class="btn btn-sm ${ready && !claimed ? 'btn-warm' : 'btn-ghost'}" data-act="ach-claim" data-key="${a.key}" ${ready && !claimed ? '' : 'disabled'}>${claimed ? '✔ 完成' : '领取奖励'}</button></div>`;
  }).join('');
  $('#main').innerHTML = `${head('🏅', '任务与成就', '每日任务每天 0 点刷新，成就终身只可领取一次。')}
    <div class="card"><h3 class="card-title">📅 每日任务 <small>${claimableTasks()} 项可领取</small></h3>${tasks}</div>
    <div class="card"><h3 class="card-title">🏆 成就殿堂 <small>${S.achievements.length} / ${getAchievements().length} 已领取</small></h3><div class="grid grid-4">${achs}</div></div>`;
}
function grantReward(r) {
  if (r.cash) addCash(r.cash, true);
  if (r.exp) addExp(r.exp);
  if (r.item) giveOrCash(r.item, r.qty || 1);
}
function taskClaim(key) {
  const t = getTasks().find(x => x.key === key); if (!t) return;
  if ((S.tasks.progress[t.metric] || 0) < t.target || S.tasks.claimed.includes(key)) return;
  S.tasks.claimed.push(key); stat('task_claim'); grantReward(t);
  save(); renderTasks(); renderNav(); confetti(); toast(`任务完成：${t.name}`, 'ok');
}
function achClaim(key) {
  const a = getAchievements().find(x => x.key === key); if (!a) return;
  const value = a.metric === 'item_kinds' ? S.bag.length : a.metric === 'wh_cap' ? S.whCap : (S.stats[a.metric] || 0);
  if (value < a.target || S.achievements.includes(key)) return;
  S.achievements.push(key); grantReward(a);
  save(); renderTasks(); renderNav(); confetti(); toast(`成就达成：${a.name}`, 'ok');
}

/* ---------- 骰子馆 ---------- */
let pvpRolling = false;
function diceHTML(arr, side) {
  return arr.map(v => window.NineVisuals ? NineVisuals.dieFace(v, side) : `<div class="die">${FISH_DICE[v - 1]}</div>`).join('');
}
function renderPvp() {
  const p = S.pvpRecords.filter(r => r.win).length;
  const meAvatar = profileAvatarHTML(58);
  const opAvatar = window.NineVisuals ? NineVisuals.sellerAvatar('骰子馆老板', 58) : `<span class="npc-avatar">🎩</span>`;
  $('#main').innerHTML = `${head('🎲', '骰子馆', '三骰比点，愿赌服输。持有幸运骰每局总点 +2。')}
    <div class="dice-arena viz-arena">
      <div class="arena-top"><span class="arena-badge">🎲 幸运骰子馆</span><span class="arena-pot">💰 奖池 <b id="potBet">20</b> G</span></div>
      <div class="fighter-row">
        <div class="fighter fighter-me"><div class="fighter-avatar">${meAvatar}</div><b>${esc(S.profile.nickname)}</b><small>挑战者</small><div class="score-bubble" id="pScore">?</div></div>
        <div class="arena-vs"><span>VS</span><small>一局定胜负</small></div>
        <div class="fighter fighter-op"><div class="fighter-avatar">${opAvatar}</div><b>骰子馆老板</b><small>庄家</small><div class="score-bubble" id="oScore">?</div></div>
      </div>
      <div class="dice-tray">
        <div class="dice-side"><span class="dice-label">你的骰子</span><div class="dice-row" id="pDice">${diceHTML([3, 3, 3], 'me')}</div></div>
        <div class="dice-divider">✦</div>
        <div class="dice-side"><span class="dice-label">老板骰子</span><div class="dice-row" id="oDice">${diceHTML([3, 3, 3], 'op')}</div></div>
      </div>
      <div class="bet-row"><span class="bet-label">🎯 下注</span><input id="betInput" class="bet-input" type="number" min="1" max="999" value="20" oninput="const p=document.getElementById('potBet');if(p)p.textContent=this.value"><button class="btn btn-warm" data-act="pvp-roll" id="rollBtn">🎲 掷骰开战</button></div>
      <div class="pvp-result" id="pvpResult">${pvpRolling ? '🎲 骰子滚动中……' : '✨ 下注后点击掷骰，点数高者获胜。'}</div>
    </div>
    <div class="card" style="margin-top:16px"><h3 class="card-title">📜 对战记录 <small>${S.pvpRecords.length} 场 · 胜 ${p} 场</small></h3>${S.pvpRecords.length ? S.pvpRecords.slice(0, 12).map(r => `<div class="record-row"><span class="${r.win ? 'win-text' : 'lose-text'}">${r.win ? '🏆 胜' : '🍀 负'} ${r.me} : ${r.op} 点</span><span>${r.bet > 0 ? '+' : ''}${r.delta} G · ${esc(r.t)}</span></div>`).join('') : '<div class="empty"><span>🎲</span>还没有对战记录</div>'}</div>`;
}
function pvpRoll() {
  if (pvpRolling) return;
  const bet = parseInt($('#betInput')?.value) || 0;
  if (bet < 1 || bet > 999) { toast('赌注需在 1–999 G 之间', 'warn'); return; }
  if (S.cash < bet) { toast('互动币不足', 'warn'); return; }
  pvpRolling = true; $('#rollBtn').disabled = true;
  const pd = [ri(1, 6), ri(1, 6), ri(1, 6)], od = [ri(1, 6), ri(1, 6), ri(1, 6)];
  const bonus = countItem('special_dice') > 0 ? 2 : 0;
  $$('#pDice .die, #oDice .die').forEach(d => d.classList.add('rolling'));
  const resultEl = $('#pvpResult'); if (resultEl) { resultEl.className = 'pvp-result rolling'; resultEl.textContent = '🎲 骰子咕噜咕噜滚动中……'; }
  const pot = $('#potBet'); if (pot) pot.textContent = bet;
  setTimeout(() => {
    const mine = pd.reduce((a, b) => a + b, 0) + bonus, theirs = od.reduce((a, b) => a + b, 0);
    const win = mine > theirs;
    const pDiceEl = $('#pDice'), oDiceEl = $('#oDice');
    if (pDiceEl) pDiceEl.innerHTML = diceHTML(pd, 'me');
    if (oDiceEl) oDiceEl.innerHTML = diceHTML(od, 'op');
    $$('#pDice .die').forEach(d => d.classList.add(win ? 'win' : 'lose'));
    $$('#oDice .die').forEach(d => d.classList.add(win ? 'lose' : 'win'));
    const ps = $('#pScore'), os = $('#oScore');
    if (ps) ps.textContent = mine + (bonus ? ` (+${bonus})` : '');
    if (os) os.textContent = theirs;
    const delta = win ? bet : -bet;
    addCash(delta); stat('pvp'); if (win) { stat('pvp_win'); confetti(); }
    S.pvpRecords.unshift({ me: mine, op: theirs, win, bet, delta, t: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) });
    S.pvpRecords = S.pvpRecords.slice(0, 20); save();
    if (resultEl) {
      resultEl.className = 'pvp-result ' + (win ? 'win' : 'lose');
      resultEl.innerHTML = `<span class="result-icon">${win ? '🏆' : '😵'}</span><div><b>${win ? '你赢了！老板惊呆了' : '哎呀，这局输了'}</b><small>${win ? `赢得 ${bet} G，金币叮当入袋` : `损失 ${bet} G，再来一局碰碰运气`}</small></div>`;
    }
    pvpRolling = false; const btn = $('#rollBtn'); if (btn) btn.disabled = false;
    renderSideInfo(); renderNav();
  }, 1300);
}

/* ---------- 时时乐透 ---------- */
function lotteryIntervalSec() { return Math.max(10, parseInt(setting('lotteryInterval')) || 120); }
function lotteryPrice() { return Math.max(1, parseInt(setting('lotteryPrice')) || 10); }
function lotteryMultiplier() { return Math.max(1, parseInt(setting('lotteryMultiplier')) || 80); }
function rand3() { return String(ri(0, 999)).padStart(3, '0'); }
function timeLabel(ts) { return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
function ensureLotteryCycle() {
  if (!S || !S.lottery) return;
  const L = S.lottery, iv = lotteryIntervalSec() * 1000;
  if (!L.winning) {
    L.winning = rand3(); L.seq = 1; L.lastDraw = now();
    L.history.unshift({ seq: 1, num: L.winning, t: timeLabel(L.lastDraw), winners: 0, payout: 0 });
  }
  if (!L.nextDraw || Math.abs(L.nextDraw - (L.lastDraw + iv)) > 1000) L.nextDraw = L.lastDraw + iv;
  if (L.nextDraw <= now()) {
    // 长时间未在线时不补开历史奖期，从当前时刻重新计时
    L.lastDraw = now() - iv; L.nextDraw = now();
  }
}
function lotteryLeft() { return Math.max(0, Math.ceil(((S.lottery?.nextDraw || now()) - now()) / 1000)); }
// 中奖记录与购买记录分离保存，避免后台清理购买数据时抹掉中奖荣誉
function recordLotteryWin(p, mult) {
  const L = S?.lottery; if (!L) return;
  L.wins = Array.isArray(L.wins) ? L.wins : [];
  L.winSeq = L.winSeq || 0;
  L.wins.unshift({ wid: ++L.winSeq, pid: p.id, num: p.num, drawSeq: p.drawSeq, cost: p.cost || 0, mult: mult || 0, payout: p.payout || 0, t: timeLabel(now()), ts: now() });
  L.wins = L.wins.slice(0, 1000);
}
// 旧存档回填：从已结算的中奖注补建独立记录，只执行一次，保证幂等
function backfillLotteryWins(L) {
  if (!L) return;
  L.wins = Array.isArray(L.wins) ? L.wins : [];
  L.winSeq = L.winSeq || 0;
  const seen = new Set(L.wins.map(w => w.pid));
  (L.purchases || []).forEach(p => {
    if (!p || !p.settled || !p.win || seen.has(p.id)) return;
    seen.add(p.id);
    L.wins.unshift({ wid: ++L.winSeq, pid: p.id, num: p.num, drawSeq: p.drawSeq, cost: p.cost || 0, mult: 0, payout: p.payout || 0, t: p.t || timeLabel(p.ts || now()), ts: p.ts || now() });
  });
  L.wins.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  L.wins = L.wins.slice(0, 1000);
}
function cleanLotteryData(mode, keep, silent) {
  if (!S || !S.lottery) return 0;
  const L = S.lottery, before = L.purchases.length;
  const n = Math.max(1, parseInt(keep) || 500);
  if (mode === 'settled') L.purchases = L.purchases.filter(p => !p.settled);
  else if (mode === 'all') L.purchases = [];
  else if (mode === 'count') L.purchases = L.purchases.slice(-n);
  else if (mode === 'daily' || mode === 'weekly' || mode === 'monthly') {
    const days = mode === 'daily' ? 1 : mode === 'weekly' ? 7 : 30;
    const cut = now() - days * 86400000;
    L.purchases = L.purchases.filter(p => (p.ts || 0) >= cut);
    L.lastClean = now();
  } else return 0;
  save();
  const removed = before - L.purchases.length;
  if (!silent) toast(`已清理 ${removed} 条购买记录`, 'ok');
  return removed;
}
function maybeAutoCleanLottery() {
  const mode = setting('lotteryAutoClean') || 'off';
  if (mode === 'off' || !S?.lottery) return;
  const L = S.lottery;
  if (mode === 'count') { if (L.purchases.length > (parseInt(setting('lotteryKeep')) || 500)) cleanLotteryData('count', setting('lotteryKeep'), true); return; }
  if (now() - (L.lastClean || 0) < 6 * 3600 * 1000) return;
  cleanLotteryData(mode, setting('lotteryKeep'), true);
}
function drawLottery(silent) {
  if (!S || !S.lottery) return;
  ensureLotteryCycle();
  if (setting('lotteryEnabled') === 0) { S.lottery.nextDraw = now() + lotteryIntervalSec() * 1000; return; }
  const L = S.lottery;
  L.seq = (L.seq || 0) + 1;
  const winning = rand3(), mult = lotteryMultiplier();
  L.winning = winning; L.lastDraw = now(); L.nextDraw = now() + lotteryIntervalSec() * 1000;
  let winners = 0, payout = 0;
  L.purchases.forEach(p => {
    if (p.settled || p.drawSeq !== L.seq) return;
    p.settled = true; p.winning = winning; p.win = p.num === winning;
    p.payout = p.win ? p.cost * mult : 0;
    if (p.win) { winners++; payout += p.payout; recordLotteryWin(p, mult); }
  });
  L.history.unshift({ seq: L.seq, num: winning, t: timeLabel(L.lastDraw), winners, payout });
  L.history = L.history.slice(0, 40);
  stat('lottery_draw');
  if (payout) { addCash(payout, true); addExp(winners * 5); stat('lottery_win', winners); stat('lottery_payout', payout); }
  save();
  if (!silent) {
    if (winners) { confetti(); toast(`🎰 开奖 ${winning}！你中了 ${winners} 注，赢得 ${payout} G`, 'ok'); pushFeed('🎰', `时时乐透开奖 ${winning}，你赢了 ${payout} G`); }
    else toast(`本期开奖：${winning}，下次好运！`);
  }
  if (view === 'lottery') renderLottery();
  else if (view === 'city') refreshLotteryLive();
}
function buyLottery(nums) {
  if (!S) return;
  if (setting('lotteryEnabled') === 0) { toast('乐透已被管理员暂停', 'warn'); return; }
  ensureLotteryCycle();
  const list = nums.filter(n => /^\d{3}$/.test(n)).map(n => String(n));
  if (!list.length) { toast('请输入至少一注三位号码', 'warn'); return; }
  const price = lotteryPrice(), cost = price * list.length;
  if (S.cash < cost) { toast(`互动币不足，需要 ${cost} G`, 'warn'); return; }
  spend(cost);
  const L = S.lottery, drawSeq = L.seq + 1, t = timeLabel(now());
  list.forEach(num => {
    L.purchases.push({ id: ++L.purchaseSeq, num, cost: price, drawSeq, settled: false, win: false, payout: 0, ts: now(), t });
  });
  L.betTotal = (L.betTotal || 0) + list.length;
  stat('lottery_bet', list.length); stat('lottery_spend', cost);
  maybeAutoCleanLottery(); save();
  if (view === 'lottery') renderLottery();
  renderSideInfo();
  toast(`已购买 ${list.length} 注，等待第 ${drawSeq} 期开奖`, 'ok');
}
function startLotteryTicker() {
  clearInterval(lotteryTicker);
  if (!S) return;
  ensureLotteryCycle();
  lotteryTicker = setInterval(() => {
    if (!S || !S.lottery || setting('lotteryEnabled') === 0) return;
    maybeAutoCleanLottery();
    if (S.lottery.nextDraw <= now()) drawLottery(true);
    if (view === 'lottery' || view === 'city') refreshLotteryLive();
  }, 1000);
}
function refreshLotteryLive() {
  const left = lotteryLeft();
  const cd = $('#lotteryCountdown'); if (cd) cd.textContent = left + ' s';
  const status = $('#lotteryStatus');
  if (status) status.textContent = setting('lotteryEnabled') === 0 ? '已暂停' : (left <= 5 ? '即将开奖' : '投注中');
  // 城区首页乐透速览：倒计时、期号、开奖号码与中奖提示实时同步
  const ccd = $('#cityLotteryCountdown'); if (ccd) ccd.textContent = left + ' s';
  const cseq = $('#cityLotterySeq'); if (cseq && S?.lottery) cseq.textContent = '第 ' + (S.lottery.seq || 0) + ' 期';
  const ct = $('#cityLotteryTime'); if (ct && S?.lottery?.lastDraw) ct.textContent = '开奖 ' + timeLabel(S.lottery.lastDraw);
  const cballs = $('#cityLotteryBalls');
  if (cballs && S?.lottery?.winning && cballs.dataset.num !== S.lottery.winning) {
    cballs.dataset.num = S.lottery.winning;
    cballs.innerHTML = lotteryBalls(S.lottery.winning);
    cballs.classList.add('spinning');
    setTimeout(() => { if (cballs) cballs.classList.remove('spinning'); }, 900);
  }
  const hit = $('#cityLotteryHit');
  if (hit && S?.lottery) {
    const ws = (S.lottery.wins || []).filter(w => w.drawSeq === S.lottery.seq);
    if (ws.length) { hit.style.display = ''; hit.textContent = `🎉 上期中 ${ws.length} 注 +${ws.reduce((s, w) => s + (w.payout || 0), 0)} G`; }
    else hit.style.display = 'none';
  }
  const ticker = $('#lotteryTickerTrack');
  if (ticker && S?.lottery) {
    const sig = lotteryTickerSig(S.lottery);
    if (ticker.dataset.sig !== sig) {
      ticker.dataset.sig = sig;
      ticker.style.animationDuration = lotteryTickerDuration(S.lottery);
      ticker.innerHTML = lotteryTickerHTML(S.lottery);
    }
  }
}
function lotteryBalls(num, cls) {
  return String(num || '000').split('').map((d, i) => `<span class="lot-ball ${cls || ''}" style="animation-delay:${i * .12}s">${d}</span>`).join('');
}
function renderLottery() {
  ensureLotteryCycle();
  const L = S.lottery, price = lotteryPrice(), mult = lotteryMultiplier();
  const buys = L.purchases.length, stake = L.purchases.reduce((s, p) => s + p.cost, 0);
  const won = L.purchases.filter(p => p.win).length, payout = L.purchases.reduce((s, p) => s + (p.payout || 0), 0);
  const pending = L.purchases.filter(p => !p.settled).length;
  const tickets = L.purchases.slice(-12).reverse();
  const rows = tickets.map(p => `<div class="lot-ticket ${p.win ? 'hit' : ''} ${p.settled ? '' : 'pending'}">
    <div class="ticket-balls">${lotteryBalls(p.num, 'small')}</div>
    <div class="ticket-meta"><b>第 ${p.drawSeq} 期</b><small>${esc(p.t)}</small></div>
    <div class="ticket-state">${!p.settled ? '<span class="badge gold">待开奖</span>' : p.win ? `<span class="badge green">中奖 +${p.payout} G</span>` : '<span class="badge grey">未中</span>'}</div>
  </div>`).join('');
  const wins = L.wins || [], winPayout = wins.reduce((s, w) => s + (w.payout || 0), 0);
  const bestWin = wins.reduce((m, w) => Math.max(m, w.payout || 0), 0);
  const winRate = L.betTotal ? (wins.length / L.betTotal * 100).toFixed(2) : '0.00';
  const winRows = wins.slice(0, 30).map(w => `<div class="lot-win-row">
    <div class="ticket-balls">${lotteryBalls(w.num, 'small')}</div>
    <div class="ticket-meta"><b>第 ${w.drawSeq} 期</b><small>${esc(w.t || '')}</small></div>
    <div class="win-prize">+${w.payout} G</div>
  </div>`).join('');
  const draws = L.history.slice(0, 12).map(h => `<div class="draw-chip"><small>第 ${h.seq} 期</small><b>${h.num}</b><small>${esc(h.t)}</small></div>`).join('');
  $('#main').innerHTML = `${head('🎰', '时时乐透', `每 ${lotteryIntervalSec()} 秒开奖一次，三位数字 000–999，不限注数。`, `<span class="badge ${setting('lotteryEnabled') === 0 ? 'red' : 'green'}">${setting('lotteryEnabled') === 0 ? '已暂停' : '正常开奖'}</span>`)}
    <div class="lottery-banner">${window.NineVisuals ? NineVisuals.lotteryBanner() : ''}</div>
    <div class="lottery-hero">
      <div class="lottery-stage"><div class="lottery-kicker">第 ${L.seq + 1} 期 · 奖池进行中</div>
        <div class="lottery-balls" id="lotteryDrawBalls">${lotteryBalls(L.winning)}</div>
        <div class="lottery-meta"><span>本期开奖倒计时</span><b id="lotteryCountdown">${lotteryLeft()} s</b><span id="lotteryStatus">${setting('lotteryEnabled') === 0 ? '已暂停' : '投注中'}</span></div>
      </div>
      <div class="lottery-info"><div class="prize-badge">🎁 中奖倍率 ${mult} 倍</div><h3>猜中三位，奖金翻倍</h3><p>每注 ${price} G，开奖号码为 000–999 的三位数字。号码完全匹配即中，奖金 = 单注金额 × ${mult}。可自选号码，也可一键随机，购买数量不设上限。</p><div class="lottery-mini">📣 近期开奖：${draws ? L.history.slice(0, 3).map(h => `<b>${h.num}</b>`).join(' · ') : '等待首期'}</div></div>
    </div>
    <div class="card lottery-buy"><h3 class="card-title">🎟️ 购买彩票 <small>三位数字逐位填写，0–9 任选</small></h3>
      <div class="lottery-inputs"><input id="lot0" class="lot-digit" type="number" min="0" max="9" value="${ri(0, 9)}" aria-label="第一位"><span>-</span><input id="lot1" class="lot-digit" type="number" min="0" max="9" value="${ri(0, 9)}" aria-label="第二位"><span>-</span><input id="lot2" class="lot-digit" type="number" min="0" max="9" value="${ri(0, 9)}" aria-label="第三位"></div>
      <div class="lottery-actions"><button class="btn btn-outline btn-sm" data-act="lottery-random">🎲 随机一注</button><button class="btn btn-ghost btn-sm" data-act="lottery-clear">清空</button><button class="btn btn-primary" data-act="lottery-buy">购买 1 注 · ${price} G</button></div>
      <div class="lottery-bulk"><label>随机批量购买 <input id="lotCount" type="number" min="1" value="10"> 注</label><button class="btn btn-warm btn-sm" data-act="lottery-bulk">随机购买 · ${price} G/注</button></div>
      <p class="hint">当前待开奖 ${pending} 注 · 已购 ${buys} 注 · 投入 ${stake} G · 中奖 ${won} 注 · 派奖 ${payout} G</p>
    </div>
    <div class="admin-grid g2">
      <div class="card"><h3 class="card-title">🎫 我的彩票 <small>${buys} 注记录</small></h3>${tickets ? `<div class="lot-tickets">${rows}</div>` : '<div class="empty"><span>🎟️</span>还没有购买记录，先选一组号码吧</div>'}</div>
      <div class="card"><h3 class="card-title">📅 往期开奖 <small>${L.history.length} 期</small></h3><div class="draw-chips">${draws}</div></div>
    </div>
    <div class="card lot-win-card"><h3 class="card-title">🏆 我的中奖记录 <small>${wins.length} 注中奖 · 独立永久保留</small></h3>
      <div class="lot-win-stats">
        <div><small>中奖注数</small><b>${wins.length}</b></div>
        <div><small>累计派奖</small><b class="win-text">${winPayout} G</b></div>
        <div><small>最高单注</small><b>${bestWin} G</b></div>
        <div><small>中奖率</small><b>${winRate}%</b></div>
      </div>
      ${winRows ? `<div class="lot-win-list">${winRows}</div>` : '<div class="empty"><span>🏆</span>还没有中奖记录，好运正在路上！</div>'}
    </div>`;
}
function refreshLotteryBalls() {
  const el = $('#lotteryDrawBalls'); if (!el) return;
  el.classList.add('spinning');
  setTimeout(() => { if (el) el.classList.remove('spinning'); }, 900);
}

/* ---------- 矿区与淘金 ---------- */
function mineCost() { return Math.max(0, parseInt(setting('mineCost')) || 0); }
function mineBase() { return Math.max(1, parseInt(setting('mineBase')) || 12); }
function goldCost() { return Math.max(0, parseInt(setting('goldCost')) || 0); }
function goldBase() { return Math.max(1, parseInt(setting('goldBase')) || 18); }
function newVein() {
  if (!S?.mine) return;
  S.mine.cells = Array.from({ length: 9 }, () => weighted(ORES.map(o => ({ key: o.key, w: o.w }))).key);
  S.mine.dug = Array(9).fill(false);
}
function rollMineEvent(source) {
  const chance = Math.max(0, Math.min(100, parseInt(setting('mineEventChance')) || 0));
  if (Math.random() * 100 >= chance) return null;
  const e = pick(MINE_EVENTS), delta = ri(e.min, e.max);
  if (delta) addCash(delta, true);
  if (e.exp) addExp(e.exp);
  S.mine.events++; stat('mine_event');
  if (delta > 0) S.mine.earned += delta; else S.mine.spent += Math.abs(delta);
  return { ...e, delta, source };
}
function mineRecord(kind, name, reward, ev) {
  S.mine.records.unshift({ kind, name, reward, ev: ev ? `${ev.emoji} ${ev.name} ${ev.delta > 0 ? '+' : ''}${ev.delta} G` : '', t: timeLabel(now()), ts: now() });
  S.mine.records = S.mine.records.slice(0, 40);
}
function renderMine() {
  const m = S.mine;
  const isMine = mineTab === 'mine';
  const cost = isMine ? mineCost() : goldCost();
  const cells = m.cells.map((key, i) => {
    const ore = ORES.find(o => o.key === key) || ORES[0], dug = m.dug?.[i];
    return `<button class="ore-cell ${dug ? 'dug' : ''}" style="--ore:${ore.color}" data-act="mine-dig" data-i="${i}" ${dug ? 'disabled' : ''}>
      <span class="ore-icon">${dug ? ore.emoji : '<i class="rock-art" aria-hidden="true"></i>'}</span><small>${dug ? ore.name : '未知矿脉'}</small></button>`;
  }).join('');
  const allDug = m.dug && m.dug.every(Boolean);
  const ev = m.lastEvent;
  const records = m.records.slice(0, 12).map(r => `<div class="record-row"><span>${r.kind === '挖矿' ? '⛏️' : '🪣'} <b>${esc(r.name)}</b> <small>${esc(r.t)}</small></span><span class="${r.reward >= 0 ? 'win-text' : 'lose-text'}">${r.reward >= 0 ? '+' : ''}${r.reward} G ${r.ev ? `<small class="event-tag">${esc(r.ev)}</small>` : ''}</span></div>`).join('');
  $('#main').innerHTML = `${head('⛏️', '居民矿区', '挖矿与淘金都能赚钱，每次行动都可能触发随机事件。')}
    <div class="mine-hero"><div class="mine-hero-art">${window.NineVisuals ? NineVisuals.mineBanner() : ''}</div><div class="mine-hero-copy"><span class="hero-kicker">CITY MINES</span><h3>互动城西郊 · 淘金热</h3><p>矿石与金沙藏在山水之间。选一把矿镐挖开岩层，或端起淘金盘在水流里碰碰运气。</p><div class="mine-kpis"><span>⛏️ 挖矿 ${m.digs} 次</span><span>🪣 淘金 ${m.pans} 次</span><span>✨ 奇遇 ${m.events} 次</span><span>💰 净赚 ${m.earned - m.spent} G</span></div></div></div>
    ${ev ? `<div class="mine-event ${ev.delta >= 0 ? 'good' : 'bad'}"><span>${ev.emoji}</span><div><b>${esc(ev.name)}</b><small>${esc(ev.source)}时触发 · ${ev.delta >= 0 ? '+' : ''}${ev.delta} G${ev.exp ? ` · +${ev.exp} EXP` : ''}</small></div></div>` : ''}
    <div class="chips"><button class="chip ${isMine ? 'active' : ''}" data-act="mine-tab" data-tab="mine">⛏️ 矿洞挖矿</button><button class="chip ${!isMine ? 'active' : ''}" data-act="mine-tab" data-tab="gold">🪣 河边淘金</button><span style="flex:1"></span><span class="badge gold">本次成本 ${cost} G</span></div>
    ${isMine ? `<div class="card"><h3 class="card-title"><i class="rock-art rock-art-inline" aria-hidden="true"></i> 矿脉九宫格 <small>点击岩石开采，采空后可换一条新矿脉</small></h3>
      <div class="ore-grid">${cells}</div>
      <div class="mine-actions"><button class="btn btn-outline btn-sm" data-act="mine-reset">🔄 换一条新矿脉</button><span class="hint">挖矿成本 ${cost} G/次 · 基础收益系数 ${mineBase()}</span></div></div>`
      : `<div class="card"><h3 class="card-title">🌊 淘金河道 <small>金光滑到中央时点击淘金，奖励最高</small></h3>
      <div class="pan-scene"><div class="pan-river"><span class="pan-shine"></span><div class="pan-track" id="goldTrack"><div class="pan-marker" id="goldMarker">✨</div><div class="pan-sweet"></div></div></div><div class="pan-tool">🪣</div></div>
      <div class="mine-actions"><button class="btn btn-primary" data-act="gold-pan">🪣 淘金一次 · ${cost} G</button><span class="hint">基础收益 ${goldBase()} G · 精准度越高奖励越高</span></div>
      ${panBonus ? `<div class="pan-bonus">🎉 淘到 <b>${panBonus.reward} G</b> · 精准度 ${Math.round(panBonus.acc * 100)}%</div>` : ''}</div>`}
    <div class="card" style="margin-top:14px"><h3 class="card-title">📜 淘金日志 <small>累计挖矿 ${m.digs} · 淘金 ${m.pans} · 奇遇 ${m.events}</small></h3>${records || '<div class="empty"><span>💰</span>还没有劳动记录，快去挖第一桶金吧</div>'}</div>`;
}
function mineDig(i) {
  const m = S.mine;
  if (!m || m.dug?.[i]) return;
  const cost = mineCost();
  if (S.cash < cost) { toast('互动币不足，无法支付开采成本', 'warn'); return; }
  if (cost) spend(cost);
  const ore = ORES.find(o => o.key === m.cells[i]) || ORES[0];
  const reward = Math.max(0, Math.round(ri(ore.min, ore.max) * mineBase() / 12));
  addCash(reward, true);
  m.spent += cost; m.earned += reward; m.digs++; m.dug[i] = true;
  stat('mine_dig'); stat('mine_earn', reward);
  const ev = rollMineEvent('挖矿');
  m.lastEvent = ev;
  mineRecord('挖矿', `挖到${ore.name}`, reward - cost, ev);
  save(); renderMine(); renderSideInfo();
  if (m.dug.every(Boolean)) toast('矿脉采空啦，换一条新矿脉继续吧', 'ok');
}
function goldPan() {
  const m = S.mine, cost = goldCost();
  if (S.cash < cost) { toast('互动币不足，无法淘金', 'warn'); return; }
  if (cost) spend(cost);
  const track = $('#goldTrack'), marker = $('#goldMarker');
  let acc = 0.5;
  if (track && marker) {
    const tr = track.getBoundingClientRect(), mr = marker.getBoundingClientRect();
    const pos = (mr.left + mr.width / 2 - tr.left) / tr.width;
    acc = Math.max(0, 1 - Math.abs(pos - 0.5) * 2);
  }
  const reward = Math.max(1, Math.round(goldBase() * (0.5 + acc * 2.5)));
  addCash(reward, true);
  m.spent += cost; m.earned += reward; m.pans++;
  stat('gold_pan'); stat('gold_earn', reward);
  panBonus = { acc, reward, t: now() };
  const ev = rollMineEvent('淘金');
  m.lastEvent = ev;
  mineRecord('淘金', acc > .8 ? '金沙满满一盘' : acc > .45 ? '淘到几粒金砂' : '只捞到泥沙', reward - cost, ev);
  save(); renderMine(); renderSideInfo();
}

/* ---------- 幸运转盘（随机事件） ---------- */
function wheelCost() { return Math.max(0, parseInt(setting('wheelCost')) || 0); }
function wheelFree() { return Math.max(0, parseInt(setting('wheelFree')) || 0); }
function wheelEventChance() { return Math.max(0, Math.min(100, parseInt(setting('wheelEventChance')) || 0)); }
function wheelJackpotMult() { return Math.max(1, parseInt(setting('wheelJackpot')) || 1); }
function wheelPrizeList() {
  const cfg = S.admin?.settings?.wheelPrizes;
  return WHEEL_PRIZES.map(p => {
    const o = (cfg && cfg[p.key]) || {};
    return { ...p, w: Math.max(0, parseInt(o.w ?? p.w) || 0), enabled: o.enabled !== false, value: Math.max(0, parseInt(o.value ?? p.value) || 0), qty: Math.max(1, parseInt(o.qty ?? p.qty) || 1) };
  });
}
function wheelFreeLeft() {
  if (!S?.wheel) return 0;
  if (S.wheel.freeDate !== dayKey()) return wheelFree();
  return Math.max(0, wheelFree() - (S.wheel.freeUsed || 0));
}
function wheelPrizeByIndex(i) { const l = wheelPrizeList(); return l[i] || l[0]; }
function wheelWedgeSVG(size) {
  const list = wheelPrizeList(), n = list.length, r = size / 2 - 6, cx = size / 2, cy = size / 2;
  const rad = d => d * Math.PI / 180;
  return list.map((p, i) => {
    const center = -90 + i * 360 / n, a1 = center - 180 / n, a2 = center + 180 / n;
    const x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
    const x2 = cx + r * Math.cos(rad(a2)), y2 = cy + r * Math.sin(rad(a2));
    const lx = cx + r * .63 * Math.cos(rad(center)), ly = cy + r * .63 * Math.sin(rad(center));
    return `<path d="M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z" fill="${p.color}" stroke="#fff" stroke-width="2.5"/>
      <text x="${lx.toFixed(1)}" y="${(ly - 7).toFixed(1)}" text-anchor="middle" font-size="19">${p.emoji}</text>
      <text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="sans-serif">${esc(p.name)}</text>`;
  }).join('');
}
function renderWheel() {
  const W = S.wheel, freeLeft = wheelFreeLeft(), cost = wheelCost();
  const canSpin = freeLeft > 0 || S.cash >= cost;
  const n = wheelPrizeList().length;
  const idx = ((Math.round(-wheelAngle / (360 / n)) % n) + n) % n;
  const landed = wheelPrizeByIndex(idx);
  const last = W.records[0];
  const rows = W.records.slice(0, 14).map(r => `<div class="wheel-record ${r.net >= 0 ? 'win' : ''}">
    <span class="wr-emoji">${r.emoji}</span><span class="wr-name"><b>${esc(r.prize)}</b><small>${esc(r.t)}${r.free ? ' · 免费' : ''}</small></span>
    <span class="wr-event">${r.event ? esc(r.event) : '—'}</span><span class="wr-net ${r.net >= 0 ? 'win-text' : 'lose-text'}">${r.net >= 0 ? '+' : ''}${r.net} G</span></div>`).join('');
  const prizeRows = wheelPrizeList().map(p => `<div class="wheel-prize-chip ${p.enabled ? '' : 'off'}"><span>${p.emoji}</span><b>${esc(p.name)}</b><small>${p.type === 'none' ? '—' : p.type === 'jackpot' ? `${p.value * wheelJackpotMult()} G` : p.type === 'cash' ? `${p.value} G` : p.type === 'exp' ? `${p.value} EXP` : `${ITEMS[p.item]?.emoji || ''} ×${p.qty}`}</small></div>`).join('');
  const ev = W.lastEvent;
  $('#main').innerHTML = `${head('🎡', '幸运转盘', `每天 ${wheelFree()} 次免费机会，之后每次 ${cost} G。指针停下即得奖品，还有机会触发随机事件！`, `<span class="badge ${setting('wheelEnabled') === 0 ? 'red' : 'green'}">${setting('wheelEnabled') === 0 ? '已暂停' : '正常营业'}</span>`)}
    <div class="lottery-banner">${window.NineVisuals ? NineVisuals.wheelBanner() : ''}</div>
    <div class="wheel-stage">
      <div class="wheel-shell"><div class="wheel-pointer">▼</div>
        <div class="wheel-disc" id="wheelDisc" style="transform:rotate(${wheelAngle}deg)">
          <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${wheelWedgeSVG(300)}</svg>
          <div class="wheel-hub"><span>互</span><small> LUCKY </small></div>
        </div>
      </div>
      <div class="wheel-control">
        <span class="hero-kicker">FORTUNE WHEEL</span><h3>转出你的今日好运</h3>
        <p>转盘上有金币、经验、稀有道具与幸运大奖。每次转动后都可能触发惊喜事件——奖励翻倍、商人打赏，也可能遇上小雨让奖励减半。</p>
        <div class="wheel-kpis"><span>🎯 累计转动 <b>${W.spins}</b></span><span>🆓 今日免费 <b>${freeLeft}</b></span><span>✨ 事件 <b>${W.events}</b></span><span>🌟 大奖 <b>${W.jackpots}</b></span></div>
        <div class="wheel-big-result" id="wheelBigResult">${last ? `<span>${last.emoji}</span><div><b>${esc(last.prize)}</b><small>${last.net >= 0 ? '净赚' : '净耗'} ${Math.abs(last.net)} G${last.event ? ' · ' + esc(last.event) : ''}</small></div>` : '<span>🎡</span><div><b>等待第一次转动</b><small>好运正在路上</small></div>'}</div>
        <button class="btn btn-primary btn-lg" data-act="wheel-spin" id="wheelSpinBtn" ${!canSpin || wheelSpinning || setting('wheelEnabled') === 0 ? 'disabled' : ''}>${wheelSpinning ? '🎡 转动中…' : freeLeft > 0 ? `🎡 免费转动（剩 ${freeLeft} 次）` : `🎡 转动一次 · ${cost} G`}</button>
        <p class="hint">${setting('wheelEnabled') === 0 ? '转盘已被管理员暂停' : freeLeft > 0 ? '今天还有免费次数，抓紧试试手气' : `互动币不足 ${cost} G 时无法转动`}</p>
      </div>
    </div>
    ${ev ? `<div class="mine-event ${ev.good ? 'good' : 'bad'}"><span>${ev.emoji}</span><div><b>随机事件：${esc(ev.name)}</b><small>${esc(ev.info)} · 本次奖励${ev.kind === 'double' ? '翻倍' : ev.kind === 'half' ? '减半' : '已结算'}</small></div></div>` : ''}
    <div class="card"><h3 class="card-title">🎁 奖池一览 <small>概率与奖励由后台配置</small></h3><div class="wheel-prizes">${prizeRows}</div></div>
    <div class="card" style="margin-top:14px"><h3 class="card-title">📜 转动记录 <small>累计净收益 ${W.earned - W.spent} G · 中奖 ${W.wins} 次</small></h3>${rows ? `<div class="wheel-records">${rows}</div>` : '<div class="empty"><span>🎡</span>还没有转动记录，点上面的按钮试试手气吧</div>'}</div>`;
}
function spinWheel() {
  if (wheelSpinning || !S?.wheel) return;
  if (setting('wheelEnabled') === 0) { toast('转盘已被管理员暂停', 'warn'); return; }
  const freeLeft = wheelFreeLeft(), cost = wheelCost();
  if (freeLeft <= 0 && S.cash < cost) { toast(`互动币不足，需要 ${cost} G`, 'warn'); return; }
  const enabled = wheelPrizeList().map((p, i) => p.enabled ? i : -1).filter(i => i >= 0);
  if (!enabled.length) { toast('奖池为空，请联系管理员', 'warn'); return; }
  wheelSpinning = true;
  const prizeIdx = pick(enabled);
  const n = wheelPrizeList().length, per = 360 / n;
  const current = ((wheelAngle % 360) + 360) % 360;
  const want = (360 - prizeIdx * per) % 360;
  const delta = ((want - current) % 360 + 360) % 360;
  wheelAngle = current + 360 * 5 + delta;
  const btn = $('#wheelSpinBtn'); if (btn) { btn.disabled = true; btn.textContent = '🎡 转动中…'; }
  const disc = $('#wheelDisc'); if (disc) { disc.style.transition = 'transform 2.8s cubic-bezier(.15,.72,.12,1)'; requestAnimationFrame(() => { disc.style.transform = `rotate(${wheelAngle}deg)`; }); }
  setTimeout(() => resolveWheelSpin(prizeIdx, freeLeft > 0, cost), 2900);
}
function resolveWheelSpin(prizeIdx, free, cost) {
  const W = S.wheel, p = wheelPrizeByIndex(prizeIdx);
  if (free) { W.freeUsed = (W.freeDate === dayKey() ? W.freeUsed : 0) + 1; W.freeDate = dayKey(); }
  else if (cost) { spend(cost); W.spent += cost; }
  let reward = p.value, itemKey = p.item, itemQty = p.qty, label = p.name;
  let event = null;
  if (Math.random() * 100 < wheelEventChance()) {
    const e = pick(WHEEL_EVENTS);
    let delta = 0;
    if (e.kind === 'double') reward = reward * 2;
    else if (e.kind === 'half') reward = Math.max(0, Math.floor(reward / 2));
    else if (e.kind === 'cash') { delta = e.amount; addCash(delta, true); W.earned += delta; W.spent += Math.max(0, -delta); }
    else if (e.kind === 'exp') addExp(e.amount);
    else if (e.kind === 'item') { if (giveItem(e.item, e.qty)) { itemKey = e.item; itemQty = (itemQty || 0) + e.qty; } }
    if (delta || e.kind === 'double' || e.kind === 'half') event = `${e.emoji} ${e.name}`;
    W.events++; stat('wheel_event');
    W.lastEvent = { ...e, good: e.good };
  } else W.lastEvent = null;
  let gained = 0;
  if (p.type === 'jackpot') {
    reward = p.value * wheelJackpotMult(); gained = reward; addCash(reward, true); W.jackpots++; W.wins++;
    stat('wheel_jackpot'); confetti(); pushFeed('🌟', `你在幸运转盘抽中幸运大奖 ${reward} G`);
  } else if (p.type === 'cash') { gained = reward; addCash(reward, true); W.wins++; }
  else if (p.type === 'exp') { addExp(reward); W.wins++; }
  else if (p.type === 'item' && itemKey) { if (giveItem(itemKey, itemQty || 1)) W.wins++; else { const v = (ITEMS[itemKey]?.sell || 0) * (itemQty || 1); addCash(v, true); gained = v; } }
  W.earned += gained;
  if (gained > 0) stat('wheel_earn', gained);
  W.spins++; stat('wheel_spin');
  const net = gained - (free ? 0 : cost);
  W.records.unshift({ id: W.spins, prize: label, emoji: p.emoji, net, free, event: event || '', t: timeLabel(now()), ts: now() });
  const keep = Math.max(10, parseInt(setting('wheelKeep')) || 60);
  W.records = W.records.slice(0, keep);
  wheelSpinning = false;
  save(); renderWheel(); renderSideInfo();
  toast(event ? `🎡 ${label}！触发 ${event}` : `🎡 转到了：${label}`, 'ok');
}

/* ---------- 商店 ---------- */
function renderShop() {
  const list = shopTab === 'town' ? TOWN_ITEMS : NPC_ITEMS;
  const cards = list.map(k => {
    const it = ITEMS[k], limit = STOCK_LIMIT[k] || 0, bought = S.npcBought[k] || 0, left = limit ? Math.max(0, limit - bought) : null;
    return `<div class="shop-item"><span class="item-emoji">${it.emoji}</span><div><b>${it.name} ${it.rare ? '<span class="tag gold">稀有</span>' : ''}</b><small>${it.desc}</small><small>${limit ? `今日剩余 ${left} 件` : '无限供应'}</small></div><div style="text-align:right"><div class="price-tag">${it.price} G</div><button class="btn btn-sm btn-outline" data-act="shop-buy" data-key="${k}" ${left === 0 ? 'disabled' : ''}>购买</button></div></div>`;
  }).join('');
  $('#main').innerHTML = `${head('🛒', '小城商店', '中心商店日常供应，神秘商人限量稀有货。')}
    <div class="chips"><button class="chip ${shopTab === 'town' ? 'active' : ''}" data-act="shop-tab" data-tab="town">🏪 中心商店</button><button class="chip ${shopTab === 'npc' ? 'active' : ''}" data-act="shop-tab" data-tab="npc">🎩 神秘商人</button></div>
    <div class="grid grid-2">${cards}</div>`;
}
function shopBuy(key) {
  const it = ITEMS[key]; if (!it) return;
  const limit = STOCK_LIMIT[key] || 0;
  if (limit && (S.npcBought[key] || 0) >= limit) { toast('今日库存已售罄', 'warn'); return; }
  if (!spend(it.price)) return;
  if (!giveItem(key, 1)) { addCash(it.price, true); toast('背包已满', 'warn'); return; }
  if (limit) { S.npcBought[key] = (S.npcBought[key] || 0) + 1; }
  stat('buy'); pushFeed('🛒', `你在商店买下了${it.name}`);
  save(); renderShop(); toast(`购买 ${it.name} 成功`, 'ok');
}

/* ---------- 风云榜 ---------- */
function renderRank() {
  const me = { id: 'me', name: S.profile.nickname, emoji: S.profile.avatar, exp: S.exp, cash: S.cash, title: levelInfo(S.exp).title, me: true };
  const sortKey = rankMetric === 'title' ? 'exp' : rankMetric;
  const list = [...NPCS, me].sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0));
  const tabs = [['exp', '社会经验'], ['cash', '财富'], ['title', '称号']].map(([k, n]) => `<button class="chip ${rankMetric === k ? 'active' : ''}" data-act="rank-tab" data-metric="${k}">${n}</button>`).join('');
  const rows = list.map((p, i) => `<div class="rank-row ${i < 3 ? 'top' + (i + 1) : ''} ${p.me ? 'me' : ''}"><span class="rank-no">${i + 1}</span><span class="npc-avatar" style="width:34px;height:34px;font-size:19px;background:#eef2ff">${p.me ? profileAvatarHTML(34) : p.emoji}</span><b>${esc(p.name)} ${p.me ? '<span class="tag">你</span>' : ''}</b><span>${esc(p.title)}</span><span>${rankMetric === 'cash' ? p.cash + ' G' : p.exp + ' EXP'}</span></div>`).join('');
  $('#main').innerHTML = `${head('📜', '风云榜', '看看你在小城里的影响力。')}<div class="card"><div class="chips">${tabs}</div><div class="market-list">${rows}</div></div>`;
}

/* ---------- 通用弹窗操作 ---------- */
function openAvatarEditor() {
  if (!window.NineAvatar) return;
  showModal(`<div class="avatar-modal"><h3>🎭 更换形象</h3><p style="font-size:12px;color:var(--muted);margin:0 0 14px">选择国家 / 地区、年龄与性别，或点选下方预设。家园里的你也会换上对应的居家装扮。</p>
    ${NineAvatar.builderHTML(S.profile.avatar, 'avatarEditor')}
    <div class="modal-actions"><button class="btn btn-ghost" data-act="close-modal">取消</button><button class="btn btn-primary" data-act="save-avatar">保存形象</button></div></div>`);
  avatarEditorBuilder = NineAvatar.initBuilder($('#avatarEditor'));
}
function saveAvatar() {
  const id = avatarEditorBuilder && avatarEditorBuilder.get();
  if (!id) return;
  S.profile.avatar = id; avatarEditorBuilder = null; closeModal();
  save(); updateHUD(); renderHome(); toast('新形象已保存，家园装扮已同步', 'ok');
}
function openHelp() {
  showModal(`<h3>📖 玩法说明</h3><p><b>钓鱼：</b>选钓场与装备 → 甩竿 → 等咬钩 → 绿区拉竿。钓技随甩竿次数提升，可解锁更高级钓场。</p>
  <p><b>种花：</b>选种子点空地播种 → 浇水/施肥/除虫 → 点「确认」生效 → 成熟后收获。照料越用心，产量越高。</p>
  <p><b>赚钱：</b>时时乐透猜三位号码，矿区挖矿淘金，幸运转盘每天有免费次数，还有随机事件加成。</p>
  <p><b>互动：</b>寻人启事结缘，串门/私聊/送礼提升好感，好感 60 即可求婚；结婚后家园显示双人家庭；背包仓库可拖拽搬运；市场可自由挂单交易。</p>
  <p><b>存档：</b>所有进度自动保存在本机浏览器；右上角 ✦ 可关闭动画。</p><div class="modal-actions"><button class="btn btn-primary" data-act="close-modal">知道了</button></div>`);
}

/* ---------- 事件绑定 ---------- */
const ACT = {
  'continue-game': () => startApp(),
  'new-game': () => {
    const nick = $('#nickInput').value.trim() || '小城新人';
    const avatar = startBuilder ? startBuilder.get() : AVATARS[0];
    S = newState({ nickname: nick, avatar }); save(); startApp(); toast(`欢迎来到互动城市，${nick}！`, 'ok');
  },
  'toggle-sidebar': () => $('#sidebar').classList.toggle('open'),
  'go': el => navigate(el.dataset.view),
  'open-help': openHelp,
  'toggle-motion': () => { document.body.classList.toggle('no-motion'); toast(document.body.classList.contains('no-motion') ? '动画已关闭' : '动画已开启'); },
  'reset-game': () => confirmDialog('重置存档', '这会清除当前小城的全部进度，确定吗？', () => { localStorage.removeItem(SAVE_KEY), localStorage.removeItem(LEGACY_SAVE_KEY); location.reload(); }, '确定重置', '⚠️'),
  'close-modal': closeModal,
  'confirm-ok': () => { const fn = pendingConfirm; closeModal(); if (fn) fn(); },
  'prompt-ok': () => { const fn = pendingPrompt, val = $('#modalInput')?.value.trim(); closeModal(); if (fn && val) fn(val); },
  'city-out': cityOut,
  'npc-visit': el => visitor(el.dataset.id),
  'npc-chat': el => npcChat(el.dataset.id),
  'npc-challenge': () => navigate('pvp'),
  'friend-add': el => friendAdd(el.dataset.id),
  'friend-del': el => friendDel(el.dataset.id),
  'select-spot': el => selectSpot(parseInt(el.dataset.id)),
  'open-equip': el => openEquip(el.dataset.type),
  'equip': el => equipItem(el.dataset.key),
  'equip-item': el => { equipItem(el.dataset.key); if (view !== 'fishing') renderBag(); },
  'cast-fish': castFish,
  'reel': reel,
  'select-seed': el => selectSeed(el.dataset.key),
  'go-seed': el => goSeed(el.dataset.key),
  'plot-plant': el => plotPlant(parseInt(el.dataset.i)),
  'plot-care': el => plotCare(parseInt(el.dataset.i), el.dataset.kind),
  'plot-confirm': el => plotConfirm(parseInt(el.dataset.i)),
  'plot-auto': el => plotAuto(parseInt(el.dataset.i)),
  'plot-harvest': el => plotHarvest(parseInt(el.dataset.i)),
  'bag-tab': el => { bagTab = el.dataset.tab; renderBag(); },
  'bag-cat': el => { bagCat = el.dataset.cat; renderBag(); },
  'use-item': el => useItem(el.dataset.key),
  'move-item': el => moveItem(el.dataset.key, el.dataset.from, el.dataset.from === 'bag' ? 'warehouse' : 'bag'),
  'sell-open': el => sellOpen(el.dataset.key || null),
  'sell-confirm': sellConfirm,
  'market-cat': el => { marketCat = el.dataset.cat; renderMarket(); },
  'market-buy': el => marketBuy(parseInt(el.dataset.id)),
  'market-own': el => buyFromMe(parseInt(el.dataset.id)),
  'skin-buy': el => skinBuy(el.dataset.key),
  'skin-use': el => skinUse(el.dataset.key),
  'place-decor': el => placeDecor(el.dataset.key),
  'edit-avatar': openAvatarEditor,
  'save-avatar': saveAvatar,
  'edit-motto': () => promptDialog('修改家园签名', '写一句你的生活宣言', S.home.motto, v => { S.home.motto = v; save(); renderHome(); toast('签名已更新', 'ok'); }),
  'guestbook-add': () => promptDialog('写下留言', '给小屋留一句话', '今天也是美好的一天！', v => { S.home.posts.unshift({ name: S.profile.nickname, text: v, mine: true }); save(); renderHome(); toast('留言成功', 'ok'); }),
  'guestbook-del': el => { S.home.posts.splice(parseInt(el.dataset.i), 1); save(); renderHome(); },
  'chat-with': el => chatWith(el.dataset.id),
  'send-chat': sendChat,
  'seek-filter': el => { seekFilter = el.dataset.filter; renderSeek(); },
  'seek-profile': el => seekProfile(el.dataset.id),
  'seek-gift': el => seekGift(el.dataset.id, el.dataset.key),
  'marriage-tab': el => { marriageTab = el.dataset.tab; renderMarriage(); },
  'marry-ring': el => pickRing(el.dataset.key),
  'marry-venue': el => pickVenue(el.dataset.key),
  'marry-vow': saveVow,
  'marry-renew': marryRenew,
  'marry-date': el => marryDate(el.dataset.key),
  'propose': el => propose(el.dataset.id),
  'divorce': divorce,
  'task-claim': el => taskClaim(el.dataset.key),
  'ach-claim': el => achClaim(el.dataset.key),
  'pvp-roll': pvpRoll,
  'lottery-random': () => { $$('.lot-digit').forEach(el => { el.value = ri(0, 9); }); toast('已生成随机号码', 'ok'); },
  'lottery-clear': () => $$('.lot-digit').forEach(el => { el.value = 0; }),
  'lottery-buy': () => buyLottery([[0, 1, 2].map(i => String($(`#lot${i}`)?.value ?? '0').trim()).join('')]),
  'lottery-bulk': () => {
    const n = parseInt($('#lotCount')?.value) || 0;
    if (n < 1) { toast('请输入正确的购买注数', 'warn'); return; }
    buyLottery(Array.from({ length: n }, () => rand3()));
  },
  'mine-tab': el => { mineTab = el.dataset.tab; renderMine(); },
  'mine-dig': el => mineDig(parseInt(el.dataset.i)),
  'mine-reset': () => { newVein(); save(); renderMine(); toast('新矿脉已生成', 'ok'); },
  'gold-pan': goldPan,
  'wheel-spin': spinWheel,
  'shop-tab': el => { shopTab = el.dataset.tab; renderShop(); },
  'shop-buy': el => shopBuy(el.dataset.key),
  'rank-tab': el => { rankMetric = el.dataset.metric; renderRank(); },
  'open-admin': () => { location.href = 'admin.html'; }
};
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-mask')) { closeModal(); return; }
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act]; if (fn) fn(el);
});

/* ---------- 启动 ---------- */
function startApp() {
  rollDay();
  if (window.IC_I18N) window.IC_I18N.mount();
  $('#startScreen').classList.add('hidden');
  $('#app').classList.remove('hidden');
  cashShown = S.cash; updateHUD(); renderSideInfo(); navigate('city');
  startLotteryTicker();
  pushFeed('🏙️', `${S.profile.nickname} 回到了互动城市`);
}
function initStart() {
  if (!IS_GAME_PAGE) return; // 后台页只复用状态接口，不启动游戏界面
  const avatarRoot = $('#avatarBuilder');
  if (window.NineAvatar && avatarRoot) {
    avatarRoot.innerHTML = NineAvatar.builderHTML(AVATARS[0], 'avatarBuilder');
    startBuilder = NineAvatar.initBuilder(avatarRoot);
  }
  const saved = load();
  if (saved) {
    S = saved;
    $('#continueBox').classList.remove('hidden');
    $('#continueAvatar').innerHTML = profileAvatarHTML(44);
    $('#continueName').textContent = S.profile.nickname;
    const li = levelInfo(S.exp);
    $('#continueMeta').textContent = `Lv.${li.lv} ${li.title} · ${S.cash} G`;
  }
  // 演示模式：index.html?demo=1 可直接进入游戏，便于预览与分享
  const params = new URLSearchParams(location.search);
  if (params.has('demo')) {
    if (!S) { S = newState({ nickname: '小城旅人', avatar: AVATARS[0] }); save(); }
    startApp();
    const target = params.get('view');
    if (target && NAV.some(n => n.id === target)) navigate(target);
  }
}
initStart();

/* 后台管理接口：供 admin.html 使用（同一浏览器存档） */
window.CityAPI = {
  SAVE_KEY, newState, defaultAdmin, defaultLottery, defaultMine, defaultWheel, defaultMarriage, load, save: () => save(),
  ensureState: () => { if (!S) S = load() || newState({ nickname: '管理员', avatar: '🦊' }); return S; },
  getState: () => S,
  setState: st => { S = st; save(); },
  refresh: () => { if (S) { updateHUD(); renderSideInfo(); renderView(); } },
  adminLog: (action, detail) => { adminLog(action, detail); save(); },
  drawLottery: (silent) => drawLottery(silent), cleanLottery: (mode, keep, silent) => cleanLotteryData(mode, keep, silent),
  ensureLotteryCycle, getTasks, getAchievements, levelInfo,
  getWheelPrizes: wheelPrizeList, cleanWheel: keep => { if (!S?.wheel) return 0; const before = S.wheel.records.length; S.wheel.records = S.wheel.records.slice(0, Math.max(1, parseInt(keep) || 60)); save(); return before - S.wheel.records.length; }
};
window.addEventListener('storage', e => {
  if (!IS_GAME_PAGE || e.key !== SAVE_KEY || !e.newValue || !S) return;
  try { S = JSON.parse(e.newValue); ensureLotteryCycle(); updateHUD(); renderSideInfo(); renderView(); }
  catch (err) { /* 忽略坏数据 */ }
});
})();
