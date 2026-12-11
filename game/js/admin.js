/* 互动城市 · 新篇章 — 后台管理控制台 */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const API = window.CityAPI;
const PIN_KEY = 'ninecity_admin_pin', SESSION_KEY = 'ninecity_admin_unlocked', IDLE_KEY = 'ninecity_admin_idle_limit';
let S = null, view = 'dashboard', unlocked = false, lastAction = Date.now();

/* ---------- 基础 ---------- */
function ensure() {
  S = API.ensureState();
  if (!S.admin) { S.admin = API.defaultAdmin(); API.save(); }
}
function toast(msg, type = '') {
  const el = document.createElement('div'); el.className = `toast ${type}`; el.textContent = msg;
  $('#toastArea').appendChild(el); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2600);
}
function markSave() { const el = $('#saveMeta'); if (el) el.textContent = `已同步 ${new Date().toLocaleTimeString('zh-CN')}`; }
function commit(msg, action, detail) {
  if (action) API.adminLog(action, detail || '');
  API.save(); markSave(); if (msg) toast(msg, 'ok'); render();
}
function confirmDialog(title, text, onOk, okLabel = '确定执行') {
  const root = $('#modalRoot');
  root.innerHTML = `<div class="modal-mask"><div class="modal"><h3>⚠️ ${esc(title)}</h3><p>${text}</p><div class="modal-actions"><button class="btn btn-ghost" data-act="close-modal">取消</button><button class="btn btn-warm" data-act="confirm-ok">${esc(okLabel)}</button></div></div></div>`;
  window.__pendingConfirm = onOk;
}
function closeModal() { $('#modalRoot').innerHTML = ''; window.__pendingConfirm = null; }
function head(title, desc, right = '') {
  return `<div class="admin-head"><div><div class="breadcrumb">GM CONSOLE / ${esc(title)}</div><h1>${esc(title)}</h1><p>${desc}</p></div>${right}</div>`;
}
function card(title, body, small = '') { return `<div class="admin-card"><h3>${title}${small ? ` <small>${small}</small>` : ''}</h3>${body}</div>`; }
function table(headers, rows) {
  return `<div class="table-scroll"><table class="admin-table"><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${headers.length}"><div class="admin-empty"><span>📭</span>暂无数据</div></td></tr>`}</tbody></table></div>`;
}
function field(label, inner, hint = '') { return `<div class="field"><label>${label}</label>${inner}${hint ? `<small class="hint">${hint}</small>` : ''}</div>`; }
function kpi(emoji, value, label, sub, color) { return `<div class="kpi" style="--kc:${color || '#eef2ff'}"><span class="k-emoji">${emoji}</span><b>${value}</b><span>${label}</span><small>${sub}</small></div>`; }
function barChart(items) {
  const w = 640, h = 190, pad = 30, n = items.length, bw = (w - pad * 2) / n;
  const max = Math.max(1, ...items.map(i => i.v));
  const colors = ['#5b7cfa', '#22b573', '#ff8a5b', '#a06cd5', '#f5a623', '#e56b8c', '#32a899', '#7c5cfa'];
  const bars = items.map((it, i) => {
    const bh = Math.max(3, it.v / max * 120), x = pad + i * bw + bw * .18, y = 140 - bh;
    return `<rect x="${x}" y="${y}" width="${bw * .64}" height="${bh}" rx="5" fill="${colors[i % colors.length]}"/><text x="${x + bw * .32}" y="${y - 6}" text-anchor="middle" font-size="11" fill="#5d6b86">${it.v}</text><text x="${x + bw * .32}" y="160" text-anchor="middle" font-size="10" fill="#8b98b0">${esc(it.label)}</text>`;
  }).join('');
  return `<div class="chart-box"><svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><line x1="${pad}" y1="140" x2="${w - pad}" y2="140" stroke="#dfe6f4"/>${bars}</svg></div>`;
}
function donut(pct, label, color = '#5b7cfa') {
  const r = 42, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return `<div style="text-align:center"><svg viewBox="0 0 110 110" style="width:110px;height:110px"><circle cx="55" cy="55" r="${r}" fill="none" stroke="#e9eef8" stroke-width="10"/><circle cx="55" cy="55" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 55 55)"/><text x="55" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#1d2740">${Math.round(pct)}%</text><text x="55" y="68" text-anchor="middle" font-size="10" fill="#8b98b0">${esc(label)}</text></svg></div>`;
}
function lineChart(series, labels) {
  const w = 640, h = 200, pad = 32, n = labels.length;
  const max = Math.max(1, ...series.flatMap(s => s.data));
  const colors = ['#5b7cfa', '#22b573', '#ff8a5b', '#a06cd5'];
  const x = i => pad + (n <= 1 ? (w - pad * 2) / 2 : i * (w - pad * 2) / (n - 1));
  const y = v => 150 - v / max * 118;
  const lines = series.map((s, si) => {
    const pts = s.data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const dots = s.data.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3" fill="${colors[si % colors.length]}"><title>${esc(labels[i])} ${s.name} ${v}</title></circle>`).join('');
    return `<polyline points="${pts}" fill="none" stroke="${colors[si % colors.length]}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dots}`;
  }).join('');
  const legends = series.map((s, i) => `<span style="margin-right:12px;font-size:11px;color:#5d6b86"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${colors[i % colors.length]};margin-right:4px"></i>${esc(s.name)}</span>`).join('');
  const xa = labels.map((l, i) => `<text x="${x(i).toFixed(1)}" y="172" text-anchor="middle" font-size="10" fill="#8b98b0">${esc(l)}</text>`).join('');
  return `<div class="chart-box"><div style="margin-bottom:4px">${legends}</div><svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><line x1="${pad}" y1="150" x2="${w - pad}" y2="150" stroke="#dfe6f4"/>${lines}${xa}</svg></div>`;
}
function dayBuckets(tsList, days) {
  const out = [];
  for (let d = days - 1; d >= 0; d--) {
    const dt = new Date(); dt.setHours(0, 0, 0, 0); dt.setDate(dt.getDate() - d);
    const key = `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;
    const count = tsList.filter(ts => { const t = new Date(ts); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}` === key; }).length;
    out.push({ key, label: `${dt.getMonth() + 1}/${dt.getDate()}`, count });
  }
  return out;
}
function slots(arr) { return arr.reduce((s, it) => s + Math.ceil(it.qty / (ITEMS[it.key]?.stack || 1)), 0); }
function enabledSwitch(on, act, key) { return `<label class="switch"><input type="checkbox" ${on ? 'checked' : ''} data-act="${act}" data-key="${key}"><i></i></label>`; }

/* ---------- 解锁与安全 ---------- */
function getPin() { return localStorage.getItem(PIN_KEY) || '1999'; }
function showLock() {
  unlocked = false;
  $('#adminApp').classList.add('hidden');
  $('#lockScreen').classList.remove('hidden');
  if (window.IC_I18N) window.IC_I18N.mount();
  setTimeout(() => $('#pinInput')?.focus(), 60);
}
function doUnlock() {
  const v = $('#pinInput').value.trim();
  if (v !== getPin()) { toast('PIN 不正确', 'err'); return; }
  unlocked = true; sessionStorage.setItem(SESSION_KEY, '1'); lastAction = Date.now();
  $('#lockScreen').classList.add('hidden'); $('#adminApp').classList.remove('hidden');
  if (window.IC_I18N) window.IC_I18N.mount();
  ensure(); renderNav(); render();
}
function doLock() { sessionStorage.removeItem(SESSION_KEY); showLock(); }
function watchIdle() {
  ['mousemove', 'keydown', 'click'].forEach(e => document.addEventListener(e, () => { lastAction = Date.now(); }, { passive: true }));
  setInterval(() => {
    if (!unlocked) return;
    const limit = parseInt(localStorage.getItem(IDLE_KEY) || '0', 10);
    if (limit > 0 && Date.now() - lastAction > limit * 60000) { doLock(); toast('因长时间无操作已自动锁定'); }
  }, 20000);
}

/* ---------- 导航 ---------- */
function renderNav() {
  $$('#adminSidebar .nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
}
function navigate(v) { view = v; renderNav(); render(); $('#adminSidebar').classList.remove('open'); }
function render() {
  const map = {
    dashboard: renderDashboard, stats: renderStats, players: renderPlayers, items: renderItems, economy: renderEconomy,
    tasks: renderTaskConfig, achievements: renderAchConfig, world: renderWorld, social: renderSocial,
    lottery: renderLotteryAdmin, mine: renderMineAdmin, wheel: renderWheelAdmin,
    logs: renderLogs, data: renderData, security: renderSecurity
  };
  (map[view] || renderDashboard)();
  markSave();
}

/* ---------- 仪表盘 ---------- */
function renderDashboard() {
  const li = API.levelInfo(S.exp), tasks = API.getTasks(), achs = API.getAchievements();
  const taskDone = tasks.filter(t => S.tasks.claimed.includes(t.key)).length;
  const achDone = achs.filter(a => S.achievements.includes(a.key)).length;
  const kpis = [
    kpi('⭐', `Lv.${li.lv}`, '居民等级', li.title, '#eef2ff'),
    kpi('💰', S.cash, '当前互动币', `累计赚取 ${S.stats.earn || 0} G`, '#fff5df'),
    kpi('🎣', S.stats.fish_cast || 0, '累计甩竿', `钓获 ${S.stats.fish_catch || 0} 条`, '#e7f8f0'),
    kpi('🌷', S.stats.harvest || 0, '累计收获', `照料 ${S.stats.care || 0} 次`, '#ffeef2'),
    kpi('✅', `${taskDone}/${tasks.length}`, '今日任务', `${taskDone ? Math.round(taskDone / tasks.length * 100) : 0}% 完成`, '#eef2ff'),
    kpi('🏆', `${achDone}/${achs.length}`, '成就领取', `${Math.round(achDone / achs.length * 100)}% 完成`, '#fff5df'),
    kpi('🤝', S.friends.length, '好友数量', S.spouse ? '已婚 ♥' : '未婚', '#e7f8f0'),
    kpi('⚖️', S.market.length, '市场挂单', `成交 ${S.marketLogs.length} 笔`, '#f1ecff')
  ];
  const stats = [
    { label: '甩竿', v: S.stats.fish_cast || 0 }, { label: '钓获', v: S.stats.fish_catch || 0 },
    { label: '照料', v: S.stats.care || 0 }, { label: '收获', v: S.stats.harvest || 0 },
    { label: '购物', v: S.stats.buy || 0 }, { label: '串门', v: S.stats.visit || 0 },
    { label: '私聊', v: S.stats.msg || 0 }, { label: '对战', v: S.stats.pvp || 0 }
  ];
  const logs = (S.admin.logs || []).slice(0, 6).map(l => `<div class="log-row"><time>${esc(l.t)}</time><div><b>${esc(l.action)}</b> ${esc(l.detail)}</div></div>`).join('');
  $('#adminMain').innerHTML = `${head('数据仪表盘', '小城运营状态一览 · 所有数据来自当前浏览器存档', `<button class="btn btn-primary btn-sm" data-act="backup-create">💾 立即备份</button>`)}
    <div class="admin-grid g4">${kpis.join('')}</div>
    <div class="admin-grid g2">
      ${card('📈 玩家行为统计', barChart(stats), '累计次数')}
      ${card('🎯 完成度概览', `<div class="inline" style="justify-content:space-around">${donut(tasks.length ? taskDone / tasks.length * 100 : 0, '每日任务')}${donut(achs.length ? achDone / achs.length * 100 : 0, '成就殿堂', '#22b573')}</div>`)}
    </div>
    <div class="admin-grid g2">
      ${card('🕒 最近操作', logs || '<div class="admin-empty"><span>📜</span>暂无操作记录</div>', `<button class="mini-btn" data-act="admin-go" data-view="logs">查看全部</button>`)}
      ${card('⚡ 快捷操作', `<div class="inline">
        <button class="btn btn-sm btn-outline" data-act="quick-cash" data-v="100">💰 发放 100 G</button>
        <button class="btn btn-sm btn-outline" data-act="grant-open">📦 发放道具</button>
        <button class="btn btn-sm btn-outline" data-act="daily-reset">🔄 重置今日</button>
        <button class="btn btn-sm btn-outline" data-act="admin-go" data-view="stats">📈 购买统计</button>
        <button class="btn btn-sm btn-outline" data-act="admin-go" data-view="world">🌤️ 世界设置</button>
      </div><p class="hint">快捷操作会立即写入存档并同步到游戏页面。</p>`)}
    </div>`;
}

/* ---------- 购买与统计面板 ---------- */
function renderStats() {
  const L = S.lottery || API.defaultLottery(), M = S.mine || API.defaultMine(), W = S.wheel || API.defaultWheel();
  const lotBuys = L.purchases.length, lotStake = L.purchases.reduce((s, p) => s + p.cost, 0);
  const lotPayout = L.purchases.reduce((s, p) => s + (p.payout || 0), 0), lotWins = L.purchases.filter(p => p.win).length;
  const mineActions = (M.digs || 0) + (M.pans || 0), mineSpend = M.spent || 0, mineEarn = M.earned || 0;
  const wheelNet = (W.earned || 0) - (W.spent || 0);
  const totalSpend = lotStake + mineSpend + (W.spent || 0);
  const totalEarn = lotPayout + mineEarn + (W.earned || 0);
  const kpis = [
    kpi('🎟️', lotBuys, '乐透购买注数', `中奖 ${lotWins} 注`, '#f1ecff'),
    kpi('⛏️', mineActions, '矿区劳动次数', `挖矿 ${M.digs || 0} · 淘金 ${M.pans || 0}`, '#fff5df'),
    kpi('🎡', W.spins || 0, '转盘转动次数', `免费 ${W.freeUsed || 0} 次`, '#e7f8f0'),
    kpi('💸', totalSpend, '累计投入', `乐透 ${lotStake} G`, '#ffeef2'),
    kpi('💰', totalEarn, '累计产出', `派奖+收益`, '#e7f8f0'),
    kpi('📊', totalSpend - totalEarn, '平台净收入', `三玩法合计`, '#eef2ff'),
    kpi('✨', (M.events || 0) + (W.events || 0), '随机事件触发', `矿区 ${M.events || 0} · 转盘 ${W.events || 0}`, '#fff5df'),
    kpi('🌟', W.jackpots || 0, '转盘头奖次数', `中奖率 ${W.spins ? ((W.wins || 0) / W.spins * 100).toFixed(1) : '0.0'}%`, '#f1ecff')
  ].join('');
  const days = dayBuckets([
    ...L.purchases.filter(p => p.ts).map(p => p.ts),
    ...(M.records || []).filter(r => r.ts).map(r => r.ts),
    ...(W.records || []).filter(r => r.ts).map(r => r.ts)
  ], 7);
  const lotTs = L.purchases.filter(p => p.ts).map(p => p.ts);
  const mineTs = (M.records || []).filter(r => r.ts).map(r => r.ts);
  const wheelTs = (W.records || []).filter(r => r.ts).map(r => r.ts);
  const trend = lineChart([
    { name: '乐透投注', data: dayBuckets(lotTs, 7).map(b => b.count) },
    { name: '矿区劳动', data: dayBuckets(mineTs, 7).map(b => b.count) },
    { name: '转盘转动', data: dayBuckets(wheelTs, 7).map(b => b.count) }
  ], days.map(b => b.label));
  const incomeBars = barChart([
    { label: '乐透投注', v: lotStake }, { label: '乐透派奖', v: lotPayout },
    { label: '矿区成本', v: mineSpend }, { label: '矿区收益', v: mineEarn },
    { label: '转盘投入', v: W.spent || 0 }, { label: '转盘产出', v: W.earned || 0 }
  ]);
  const payoutRate = lotStake ? Math.min(100, lotPayout / lotStake * 100) : 0;
  const mineRate = mineSpend ? Math.min(100, mineEarn / mineSpend * 100) : 0;
  const lastLot = L.purchases.slice(-10).reverse().map(p => `<tr><td class="num">#${p.id}</td><td><b style="letter-spacing:2px">${esc(p.num)}</b></td><td class="num">${p.cost} G</td><td>${!p.settled ? '<span class="badge gold">待开奖</span>' : p.win ? `<span class="badge green">+${p.payout} G</span>` : '<span class="badge grey">未中</span>'}</td><td>${esc(p.t)}</td></tr>`);
  const lastWheel = (W.records || []).slice(0, 10).map(r => `<tr><td>${r.emoji} ${esc(r.prize)}</td><td>${esc(r.event || '—')}</td><td class="num ${r.net >= 0 ? 'win-text' : 'lose-text'}">${r.net >= 0 ? '+' : ''}${r.net} G</td><td>${esc(r.t)}</td></tr>`);
  const lastMine = (M.records || []).slice(0, 10).map(r => `<tr><td>${r.kind === '挖矿' ? '⛏️' : '🪣'} ${esc(r.kind)}</td><td>${esc(r.name)}</td><td class="num ${r.reward >= 0 ? 'win-text' : 'lose-text'}">${r.reward >= 0 ? '+' : ''}${r.reward} G</td><td>${esc(r.t)}</td></tr>`);
  $('#adminMain').innerHTML = `${head('购买与统计', '汇总三大玩法（乐透 / 矿区 / 转盘）的购买、产出与事件数据', `<button class="btn btn-outline btn-sm" data-act="export-stats">⬇ 导出统计 CSV</button>`)}
    <div class="admin-grid g4">${kpis}</div>
    <div class="admin-grid g2">
      ${card('📈 近 7 日玩法活跃度', trend, '按日统计操作次数')}
      ${card('💰 资金流向', incomeBars, '单位 G')}
    </div>
    <div class="admin-grid g2">
      ${card('🎯 回报率概览', `<div class="inline" style="justify-content:space-around">${donut(payoutRate, '乐透派奖率', '#a06cd5')}${donut(mineRate, '矿区回报率', '#22b573')}${donut(W.spins ? (W.wins || 0) / W.spins * 100 : 0, '转盘中奖率', '#ff8a5b')}</div>`, '产出 / 投入 × 100%')}
      ${card('🧾 数据口径说明', `<p class="hint">• 平台净收入 = 累计投入 − 累计产出，反映三大玩法的资金沉淀。</p><p class="hint">• 乐透投注额计入投入，派奖额计入产出；抽奖未中部分形成平台收入。</p><p class="hint">• 矿区成本计入投入，矿石与奇遇收益计入产出。</p><p class="hint">• 转盘付费转动计入投入，免费转动的奖品仍计入产出。</p><p class="hint">• 图表按本地时间聚合最近 7 天，历史清理后对应记录不再计入。</p>`)}
    </div>
    <div class="admin-grid g2">
      ${card('🎫 最近购彩记录', table(['编号', '号码', '金额', '状态', '时间'], lastLot), `${lotBuys} 注累计`)}
      ${card('🎡 最近转动记录', table(['奖品', '随机事件', '净收益', '时间'], lastWheel), `${W.spins || 0} 次累计`)}
    </div>
    ${card('⛏️ 最近劳动记录', table(['玩法', '结果', '净收益', '时间'], lastMine), `${mineActions} 次累计`)}`;
}

/* ---------- 玩家与角色 ---------- */
function renderPlayers() {
  const li = API.levelInfo(S.exp);
  const A = window.NineAvatar;
  const avatarOptions = A ? A.NATIONS.map(n => `<optgroup label="${n.flag} ${n.name}">${A.AGES.flatMap(a => A.GENDERS.map(g => {
    const id = A.makeId(n.id, a.id, g.id);
    return `<option value="${id}" ${S.profile.avatar === id ? 'selected' : ''}>${a.name}${g.name} · ${n.style}</option>`;
  })).join('')}</optgroup>`).join('') : `<option value="🧑‍🌾">经典形象</option>`;
  const avatarPreview = A && A.isNew(S.profile.avatar) ? A.avatarHTML(S.profile.avatar, { size: 46 }) : `<span style="font-size:34px">${esc(S.profile.avatar || '🧑‍🌾')}</span>`;
  const body = `<div class="field-row three">
      ${field('昵称', `<input id="pNick" maxlength="12" value="${esc(S.profile.nickname)}">`)}
      ${field('形象', `<select id="pAvatar">${avatarOptions}</select><div id="pAvatarPreview" style="margin-top:6px">${avatarPreview}</div><small class="hint">按国家 / 年龄 / 性别组合，选择后立即同步到游戏。</small>`)}
      ${field('家园皮肤', `<select id="pSkin">${SKINS.map(s => `<option value="${s.key}" ${S.home.skin === s.key ? 'selected' : ''}>${s.name}</option>`).join('')}</select>`)}
    </div>
    <div class="field-row three">
      ${field('互动币 (G)', `<input id="pCash" type="number" min="0" value="${S.cash}">`)}
      ${field('社会经验 (EXP)', `<input id="pExp" type="number" min="0" value="${S.exp}">`)}
      ${field('仓库容量 (格)', `<input id="pWhCap" type="number" min="1" max="500" value="${S.whCap}">`)}
    </div>
    <div class="inline"><span class="badge">当前 Lv.${li.lv} ${li.title}</span><span class="badge green">经验进度 ${li.pct}%</span><span class="badge grey">背包 ${slots(S.bag)}/20 格</span><span class="badge grey">仓库 ${slots(S.warehouse)}/${S.whCap} 格</span></div>
    <div class="form-actions"><button class="btn btn-primary" data-act="save-player">保存角色资料</button></div>`;
  const danger = `<h4>危险操作</h4><p class="hint">重置进度会保留角色资料、后台配置与操作日志，清空所有玩法数据；清空存档则删除全部内容。</p>
    <div class="inline"><button class="btn btn-ghost btn-sm" data-act="reset-progress">重置玩法进度</button><button class="btn btn-warm btn-sm" data-act="wipe-save">清空全部存档</button></div>`;
  $('#adminMain').innerHTML = `${head('玩家与角色', '编辑角色核心属性，所有修改即时生效于游戏页面')}
    ${card('👤 角色资料', body)}
    ${card('⚠️ 危险区域', danger)}`;
  const avSel = $('#pAvatar');
  if (avSel) avSel.addEventListener('change', () => {
    const id = avSel.value;
    $('#pAvatarPreview').innerHTML = A && A.isNew(id) ? A.avatarHTML(id, { size: 46 }) : `<span style="font-size:34px">${esc(id)}</span>`;
  });
}

/* ---------- 物品与库存 ---------- */
let itemCat = 'all';
function renderItems() {
  const cats = ['all', ...Object.keys(CAT_NAMES)];
  const chips = cats.map(c => `<button class="chip ${itemCat === c ? 'active' : ''}" data-act="item-cat" data-cat="${c}">${c === 'all' ? '全部' : CAT_NAMES[c]}</button>`).join('');
  const q = (window.__itemSearch || '').trim();
  const rows = Object.keys(ITEMS).filter(k => (itemCat === 'all' || ITEMS[k].cat === itemCat) && (!q || ITEMS[k].name.includes(q) || k.includes(q)))
    .map(k => { const it = ITEMS[k]; return `<tr><td class="num">${k}</td><td>${it.emoji} <b>${it.name}</b></td><td>${CAT_NAMES[it.cat]}</td><td>${it.rare ? '<span class="badge gold">稀有</span>' : '<span class="badge grey">普通</span>'}</td><td class="num">${it.price}</td><td class="num">${it.sell}</td><td class="num">${it.stack}</td><td>${esc(it.desc)}</td></tr>`; });
  const itemOpts = Object.keys(ITEMS).map(k => `<option value="${k}">${ITEMS[k].emoji} ${ITEMS[k].name}</option>`).join('');
  const bagOpts = [...new Set([...S.bag, ...S.warehouse].map(i => i.key))].map(k => `<option value="${k}">${ITEMS[k]?.emoji || '📦'} ${ITEMS[k]?.name || k}（背包 ${S.bag.filter(i => i.key === k).reduce((s, i) => s + i.qty, 0)} / 仓库 ${S.warehouse.filter(i => i.key === k).reduce((s, i) => s + i.qty, 0)}）</option>`).join('');
  const invRows = [...S.bag.map(i => ({ ...i, from: '背包' })), ...S.warehouse.map(i => ({ ...i, from: '仓库' }))]
    .map(i => `<tr><td>${ITEMS[i.key]?.emoji || '❔'} ${ITEMS[i.key]?.name || i.key}</td><td>${i.from}</td><td class="num">${i.qty}</td><td><button class="mini-btn" data-act="inv-remove" data-key="${i.key}" data-from="${i.from}">移除全部</button></td></tr>`);
  $('#adminMain').innerHTML = `${head('物品与库存', '查看道具图鉴、发放/回收物品、管理背包与仓库')}
    ${card('📦 道具图鉴', `<input id="itemSearch" class="search-input" placeholder="搜索名称或 ID…" oninput="window.__itemSearch=this.value;document.querySelector('[data-act=item-search]').click()" style="margin-bottom:12px">
      <button class="hidden" data-act="item-search"></button><div class="chips">${chips}</div>${table(['ID', '物品', '分类', '稀有', '买价', '卖价', '堆叠', '说明'], rows)}`, `${Object.keys(ITEMS).length} 种道具`)}
    <div class="admin-grid g2">
      ${card('🎁 发放物品', `<div class="field-row">${field('选择道具', `<select id="grantItem">${itemOpts}</select>`)}${field('数量', `<input id="grantQty" type="number" min="1" value="1">`)}</div>
        ${field('发放到', `<select id="grantTarget"><option value="bag">背包</option><option value="warehouse">仓库</option></select>`)}
        <div class="form-actions"><button class="btn btn-primary" data-act="grant-item">发放</button></div>`)}
      ${card('🗑️ 回收物品', `${field('选择道具', `<select id="reclaimItem">${bagOpts || '<option value="">暂无库存</option>'}</select>`)}
        ${field('数量', `<input id="reclaimQty" type="number" min="1" value="1">`)}
        <div class="form-actions"><button class="btn btn-warm" data-act="reclaim-item">回收</button></div>`)}
    </div>
    ${card('🧺 当前库存', table(['物品', '所在', '数量', '操作'], invRows), `背包 ${slots(S.bag)}/20 格 · 仓库 ${slots(S.warehouse)}/${S.whCap} 格`)}`;
  const si = $('#itemSearch'); if (si && window.__itemSearch) si.value = window.__itemSearch;
}

/* ---------- 经济与交易 ---------- */
function renderEconomy() {
  const st = S.admin.settings;
  const rows = S.market.map(l => `<tr><td class="num">#${l.id}</td><td>${ITEMS[l.key]?.emoji || '📦'} ${ITEMS[l.key]?.name || l.key} ×${l.qty}</td><td>${esc(l.seller)}</td><td class="num">${l.price} G</td><td><button class="mini-btn" data-act="listing-del" data-id="${l.id}">下架</button></td></tr>`);
  const logs = S.marketLogs.slice(0, 12).map(l => `<div class="log-row"><div>${esc(l.text)}</div><time>${esc(l.t)}</time></div>`).join('');
  $('#adminMain').innerHTML = `${head('经济与交易', '管理税率、婚礼费用、市场挂单与货币发放')}
    <div class="admin-grid g2">
      ${card('⚙️ 经济参数', `<div class="field-row three">
        ${field('交易税率 (%)', `<input id="setTax" type="number" min="0" max="50" value="${st.marketTax ?? 5}">`)}
        ${field('求婚费用 (G)', `<input id="setPair" type="number" min="0" value="${st.pairCost ?? 200}">`)}
        ${field('离婚费用 (G)', `<input id="setDivorce" type="number" min="0" value="${st.divorceCost ?? 100}">`)}
      </div><div class="form-actions"><button class="btn btn-primary" data-act="save-economy">保存参数</button></div>
      <p class="hint">税率在玩家购买市场挂单时生效；费用在求婚 / 离婚时生效，前台会实时同步。</p>`)}
      ${card('💰 货币调节', `<div class="field-row">${field('增减数额 (可为负)', `<input id="cashDelta" type="number" value="100">`)}${field('事由', `<input id="cashReason" value="管理员调整">`)}</div>
        <div class="inline"><button class="btn btn-green btn-sm" data-act="cash-adjust" data-sign="1">增加</button><button class="btn btn-warm btn-sm" data-act="cash-adjust" data-sign="-1">扣除</button></div>
        <p class="hint">当前余额 <b>${S.cash} G</b> · 累计赚取 <b>${S.stats.earn || 0} G</b></p>`)}
    </div>
    ${card('⚖️ 市场挂单管理', table(['ID', '物品', '卖家', '单价', '操作'], rows), `${S.market.length} 个挂单`)}
    ${card('📜 成交记录', logs || '<div class="admin-empty"><span>📭</span>暂无成交</div>')}`;
}

/* ---------- 任务配置 ---------- */
function renderTaskConfig() {
  const rows = API.getTasks().map(t => `<tr>
    <td><b>${t.emoji} ${t.name}</b><br><small class="hint">${esc(t.info)}</small></td>
    <td><input type="number" min="1" style="width:70px" value="${t.target}" data-cfg="${t.key}" data-field="target"></td>
    <td><input type="number" min="0" style="width:70px" value="${t.cash}" data-cfg="${t.key}" data-field="cash"></td>
    <td><input type="number" min="0" style="width:70px" value="${t.exp}" data-cfg="${t.key}" data-field="exp"></td>
    <td>${t.item ? `${ITEMS[t.item]?.emoji || ''} ${ITEMS[t.item]?.name || t.item} ×${t.qty || 1}` : '—'}</td>
    <td class="num">${Math.min(t.target, S.tasks.progress[t.metric] || 0)}/${t.target}</td>
    <td>${enabledSwitch(t.enabled !== false, 'task-toggle', t.key)}</td>
    <td><button class="mini-btn" data-act="task-save" data-key="${t.key}">保存</button></td></tr>`);
  $('#adminMain').innerHTML = `${head('每日任务配置', '修改目标次数与奖励，前台任务列表会立即刷新')}
    ${card('✅ 任务列表', table(['任务', '目标', '奖励 G', '奖励 EXP', '道具奖励', '今日进度', '启用', '操作'], rows), `${API.getTasks().length} 项任务`)}
    ${card('ℹ️ 配置说明', `<p class="hint">任务进度按任务定义的 metric 自动累计；关闭的任务不会在前台显示，也不会计入可领取数量。修改目标后，已达成的进度会按新目标重新判定。</p>`)}`;
}

/* ---------- 成就配置 ---------- */
function renderAchConfig() {
  const rows = API.getAchievements().map(a => {
    const value = a.metric === 'item_kinds' ? S.bag.length : a.metric === 'wh_cap' ? S.whCap : (S.stats[a.metric] || 0);
    return `<tr>
      <td><b>${a.emoji} ${a.name}</b><br><small class="hint">${esc(a.info)}</small></td>
      <td><code>${a.metric}</code></td>
      <td><input type="number" min="1" style="width:70px" value="${a.target}" data-ach="${a.key}" data-field="target"></td>
      <td><input type="number" min="0" style="width:70px" value="${a.cash}" data-ach="${a.key}" data-field="cash"></td>
      <td><input type="number" min="0" style="width:70px" value="${a.exp}" data-ach="${a.key}" data-field="exp"></td>
      <td class="num">${Math.min(value, a.target)}/${a.target}</td>
      <td>${S.achievements.includes(a.key) ? '<span class="badge green">已领取</span>' : '<span class="badge grey">未领取</span>'}</td>
      <td>${enabledSwitch(a.enabled !== false, 'ach-toggle', a.key)}</td>
      <td><button class="mini-btn" data-act="ach-save" data-key="${a.key}">保存</button></td></tr>`;
  });
  $('#adminMain').innerHTML = `${head('成就系统配置', '配置 22 项成就的目标与奖励，支持单独启用/停用')}
    ${card('🏆 成就列表', table(['成就', '指标', '目标', '奖励 G', '奖励 EXP', '进度', '状态', '启用', '操作'], rows), `${API.getAchievements().length} 项成就`)}`;
}

/* ---------- 世界与规则 ---------- */
function renderWorld() {
  const st = S.admin.settings;
  const m = new Date().getMonth() + 1;
  const curSeason = m >= 3 && m <= 5 ? '春' : m >= 6 && m <= 8 ? '夏' : m >= 9 && m <= 11 ? '秋' : '冬';
  $('#adminMain').innerHTML = `${head('世界与规则', '控制季节天气、钓鱼与种植倍率、奇遇概率、公告等全局参数')}
    ${card('🌤️ 环境与时间', `<div class="field-row">
      ${field('季节覆盖', `<select id="wSeason"><option value="">跟随真实月份（${curSeason}）</option>${['春', '夏', '秋', '冬'].map(s => `<option value="${s}" ${st.season === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`)}
      ${field('天气覆盖', `<select id="wWeather"><option value="">每日随机（当前 ${S.weather}）</option>${WEATHERS.map(w => `<option value="${w.name}" ${st.weather === w.name ? 'selected' : ''}>${w.emoji} ${w.name}</option>`).join('')}</select>`)}
    </div><div class="form-actions"><button class="btn btn-primary" data-act="save-world-env">保存环境</button></div>`)}
    ${card('🎮 玩法倍率', `<div class="field-row three">
      ${field('钓鱼成功率加成 (%)', `<input id="wFishRate" type="number" min="-50" max="100" value="${st.fishRate ?? 0}">`, '叠加到所有钓场的成功率')}
      ${field('作物生长倍率 (×)', `<input id="wGrowRate" type="number" min="0.05" max="10" step="0.05" value="${st.growRate ?? 1}">`, '0.5 = 加速一倍')}
      ${field('奇遇触发概率 (%)', `<input id="wEventChance" type="number" min="0" max="100" value="${st.eventChance ?? 30}">`, '每次出城判定')}
      ${field('每日免费甩竿 (次)', `<input id="wFreeCasts" type="number" min="0" max="99" value="${st.freeCasts ?? 4}">`)}
    </div><div class="form-actions"><button class="btn btn-primary" data-act="save-world-rules">保存规则</button></div>`)}
    ${card('📢 小城公告', `${field('公告内容', `<textarea id="wNotice">${esc(S.admin.notice || '')}</textarea>`, '显示在游戏首页「小城快报」卡片中')}
      <div class="form-actions"><button class="btn btn-primary" data-act="save-world-notice">发布公告</button></div>`)}
    ${card('🔍 当前生效值', `<div class="inline">
      <span class="badge">季节 ${st.season || '自动'}</span><span class="badge">天气 ${st.weather || '随机'}</span>
      <span class="badge green">钓鱼 +${st.fishRate ?? 0}%</span><span class="badge green">生长 ${st.growRate ?? 1}×</span>
      <span class="badge gold">奇遇 ${st.eventChance ?? 30}%</span><span class="badge gold">免费甩竿 ${st.freeCasts ?? 4} 次</span>
      <span class="badge grey">税率 ${st.marketTax ?? 5}%</span></div>`)}`;
}

/* ---------- 时时乐透管理 ---------- */
function renderLotteryAdmin() {
  const st = S.admin.settings, L = S.lottery || API.defaultLottery();
  const buys = L.purchases.length;
  const stake = L.purchases.reduce((s, p) => s + p.cost, 0);
  const payout = L.purchases.reduce((s, p) => s + (p.payout || 0), 0);
  const wins = L.purchases.filter(p => p.win).length;
  const pending = L.purchases.filter(p => !p.settled).length;
  const kpis = [
    kpi('🎟️', buys, '累计购买注数', `${pending} 注待开奖`, '#f1ecff'),
    kpi('💰', stake, '累计投注金额', `已派奖 ${payout} G`, '#fff5df'),
    kpi('🏆', wins, '中奖注数', `中奖率 ${buys ? (wins / buys * 100).toFixed(1) : '0.0'}%`, '#e7f8f0'),
    kpi('📊', stake - payout, '净收入', `倍率 ${st.lotteryMultiplier ?? 80}×`, '#ffeef2')
  ].join('');
  const rows = L.purchases.slice().reverse().map(p => `<tr><td class="num">#${p.id}</td><td><b style="letter-spacing:2px">${esc(p.num)}</b></td><td class="num">第 ${p.drawSeq} 期</td><td class="num">${p.cost} G</td><td>${!p.settled ? '<span class="badge gold">待开奖</span>' : p.win ? `<span class="badge green">中奖 +${p.payout} G</span>` : '<span class="badge grey">未中</span>'}</td><td>${esc(p.t)}</td></tr>`);
  const hist = L.history.slice(0, 20).map(h => `<tr><td class="num">第 ${h.seq} 期</td><td><b style="letter-spacing:2px">${esc(h.num)}</b></td><td class="num">${h.winners || 0} 注</td><td class="num">${h.payout || 0} G</td><td>${esc(h.t)}</td></tr>`);
  const modes = [['off', '关闭（不自动删除）'], ['daily', '每天自动清理过期记录'], ['weekly', '每周自动清理过期记录'], ['monthly', '每月自动清理过期记录'], ['count', '仅保留最近 N 条记录']];
  const tbl = table(['编号', '号码', '期号', '单注金额', '状态', '购买时间'], rows).replace('class="table-scroll"', 'class="table-scroll" style="max-height:390px;overflow:auto"');
  $('#adminMain').innerHTML = `${head('时时乐透管理', '设置开奖周期、单注价格与中奖倍率，查看全部购彩记录并管理数据清理', `<button class="btn btn-outline btn-sm" data-act="lottery-draw-now">🎲 立即开奖</button>`)}
    ${card('🎛️ 开奖参数', `<div class="field-row three">
      ${field('每注价格 (G)', `<input id="lPrice" type="number" min="1" value="${st.lotteryPrice ?? 10}">`)}
      ${field('开奖间隔 (秒)', `<input id="lInterval" type="number" min="10" max="86400" value="${st.lotteryInterval ?? 120}">`, '最小 10 秒，保存后立即生效')}
      ${field('中奖倍率 (×)', `<input id="lMult" type="number" min="1" max="9999" value="${st.lotteryMultiplier ?? 80}">`, '奖金 = 单注金额 × 倍率')}
    </div><div class="field-row"><div class="field"><label>开奖开关</label>${enabledSwitch((st.lotteryEnabled ?? 1) == 1, 'lottery-enable', 'lotteryEnabled')}<small class="hint">暂停后前台停止开奖与购买</small></div></div>
    <div class="form-actions"><button class="btn btn-primary" data-act="save-lottery-config">保存开奖参数</button></div>
    <div class="inline" style="margin-top:12px"><span class="badge green">当前开奖 ${S.lottery?.winning || '—'}</span><span class="badge">第 ${S.lottery?.seq || 0} 期</span><span class="badge gold">下次开奖 ${S.lottery?.nextDraw ? new Date(S.lottery.nextDraw).toLocaleTimeString('zh-CN') : '待计算'}</span></div>`)}
    ${card('📊 购彩统计', `<div class="kpi-grid">${kpis}</div>`)}
    ${card('🧹 购买数据管理', `<div class="field-row">
      ${field('自动清理方式', `<select id="lAuto">${modes.map(([v, label]) => `<option value="${v}" ${(st.lotteryAutoClean || 'off') === v ? 'selected' : ''}>${label}</option>`).join('')}</select>`)}
      ${field('保留最近 (条)', `<input id="lKeep" type="number" min="1" value="${st.lotteryKeep ?? 500}">`, '用于「仅保留最近 N 条」模式')}
    </div><div class="form-actions"><button class="btn btn-primary" data-act="save-lottery-clean">保存清理策略</button><button class="btn btn-ghost btn-sm" data-act="lottery-clean-now" data-mode="settled">清理已结算</button><button class="btn btn-warm btn-sm" data-act="lottery-clean-now" data-mode="all">清空全部记录</button></div>
    <p class="hint">自动清理按月/周/天策略每 6 小时检查一次；数量策略在购买后自动裁剪。手动清空不可撤销，建议先创建备份。</p>`)}
    ${card('🎫 全部购买记录', tbl, `${buys} 条记录`)}
    ${card('📅 往期开奖', table(['期号', '中奖号码', '中奖注数', '派奖金额', '开奖时间'], hist), `${L.history.length} 期`)}`;
}

/* ---------- 矿区管理 ---------- */
function renderMineAdmin() {
  const st = S.admin.settings, m = S.mine || API.defaultMine();
  const kpis = [
    kpi('⛏️', m.digs || 0, '挖矿次数', `累计收益 ${m.earned || 0} G`, '#f1ecff'),
    kpi('🪣', m.pans || 0, '淘金次数', `基础收益 ${st.goldBase ?? 18} G`, '#fff5df'),
    kpi('✨', m.events || 0, '随机事件触发', `概率 ${st.mineEventChance ?? 18}%`, '#e7f8f0'),
    kpi('💰', (m.earned || 0) - (m.spent || 0), '矿区净收益', `成本 ${m.spent || 0} G`, '#ffeef2')
  ].join('');
  const rows = (m.records || []).slice(0, 60).map(r => `<tr><td>${r.kind === '挖矿' ? '⛏️' : '🪣'} ${esc(r.kind)}</td><td>${esc(r.name)}</td><td class="num">${r.reward >= 0 ? '+' : ''}${r.reward} G</td><td>${esc(r.ev || '—')}</td><td>${esc(r.t)}</td></tr>`);
  const tbl = table(['玩法', '结果', '净收益', '随机事件', '时间'], rows).replace('class="table-scroll"', 'class="table-scroll" style="max-height:360px;overflow:auto"');
  const eventRows = MINE_EVENTS.map(e => `<tr><td>${e.emoji} ${esc(e.name)}</td><td class="num">${e.min} ~ ${e.max} G</td><td class="num">+${e.exp} EXP</td><td>${e.good ? '<span class="badge green">奖励</span>' : '<span class="badge red">损失</span>'}</td></tr>`);
  $('#adminMain').innerHTML = `${head('矿区与淘金管理', '调整挖矿/淘金成本与收益、随机事件概率，查看居民劳动记录', `<button class="btn btn-outline btn-sm" data-act="go-game">🎮 前往游戏</button>`)}
    ${card('🎛️ 收益参数', `<div class="field-row three">
      ${field('挖矿成本 (G/次)', `<input id="mCost" type="number" min="0" value="${st.mineCost ?? 5}">`)}
      ${field('挖矿基础系数', `<input id="mBase" type="number" min="1" value="${st.mineBase ?? 12}">`, '矿石收益 × 系数 / 12')}
      ${field('淘金成本 (G/次)', `<input id="gCost" type="number" min="0" value="${st.goldCost ?? 8}">`)}
      ${field('淘金基础收益 (G)', `<input id="gBase" type="number" min="1" value="${st.goldBase ?? 18}">`)}
      ${field('随机事件概率 (%)', `<input id="mEvent" type="number" min="0" max="100" value="${st.mineEventChance ?? 18}">`, '每次挖矿或淘金后判定')}
    </div><div class="form-actions"><button class="btn btn-primary" data-act="save-mine-config">保存矿区参数</button></div>`)}
    ${card('📊 经营数据', `<div class="kpi-grid">${kpis}</div>`)}
    ${card('📜 劳动记录', tbl, `${(m.records || []).length} 条记录`)}
    ${card('🎲 随机事件一览', table(['事件', '金币变化', '经验', '类型'], eventRows), `${MINE_EVENTS.length} 种事件`)}`;
}

/* ---------- 幸运转盘管理 ---------- */
function renderWheelAdmin() {
  const st = S.admin.settings, W = S.wheel || API.defaultWheel();
  const prizes = API.getWheelPrizes();
  const kpis = [
    kpi('🎡', W.spins || 0, '累计转动', `免费 ${W.freeUsed || 0} 次`, '#f1ecff'),
    kpi('🏆', W.wins || 0, '中奖次数', `头奖 ${W.jackpots || 0} 次`, '#fff5df'),
    kpi('✨', W.events || 0, '随机事件', `概率 ${st.wheelEventChance ?? 20}%`, '#e7f8f0'),
    kpi('💰', (W.earned || 0) - (W.spent || 0), '转盘净收益', `产出 ${W.earned || 0} G`, '#ffeef2')
  ].join('');
  const prizeRows = prizes.map((p, i) => `<tr>
    <td>${p.emoji} <b>${esc(p.name)}</b><br><small class="hint">${esc(p.type)}</small></td>
    <td class="num">${i}</td>
    <td><input type="number" min="0" max="9999" style="width:70px" value="${p.value}" data-prize="${p.key}" data-field="value"></td>
    <td><input type="number" min="1" style="width:60px" value="${p.qty}" data-prize="${p.key}" data-field="qty"></td>
    <td><input type="number" min="0" max="999" style="width:60px" value="${p.w}" data-prize="${p.key}" data-field="w"></td>
    <td>${enabledSwitch(p.enabled !== false, 'wheel-prize-toggle', p.key)}</td>
    <td><button class="mini-btn" data-act="wheel-prize-save" data-key="${p.key}">保存</button></td></tr>`);
  const eventRows = WHEEL_EVENTS.map(e => `<tr><td>${e.emoji} ${esc(e.name)}</td><td>${esc(e.info)}</td><td>${e.good ? '<span class="badge green">奖励</span>' : '<span class="badge red">减益</span>'}</td></tr>`);
  const rows = (W.records || []).slice(0, 60).map(r => `<tr><td>${r.emoji} ${esc(r.prize)}</td><td>${esc(r.event || '—')}</td><td>${r.free ? '<span class="badge green">免费</span>' : '<span class="badge grey">付费</span>'}</td><td class="num ${r.net >= 0 ? 'win-text' : 'lose-text'}">${r.net >= 0 ? '+' : ''}${r.net} G</td><td>${esc(r.t)}</td></tr>`);
  const tbl = table(['奖品', '随机事件', '付费', '净收益', '时间'], rows).replace('class="table-scroll"', 'class="table-scroll" style="max-height:360px;overflow:auto"');
  $('#adminMain').innerHTML = `${head('幸运转盘管理', '设置转盘成本、免费次数、随机事件与奖池权重，查看转动统计与记录', `<button class="btn btn-outline btn-sm" data-act="go-game">🎮 前往游戏</button>`)}
    ${card('🎛️ 转盘参数', `<div class="field-row three">
      ${field('单次成本 (G)', `<input id="whCost" type="number" min="0" value="${st.wheelCost ?? 30}">`)}
      ${field('每日免费次数', `<input id="whFree" type="number" min="0" max="99" value="${st.wheelFree ?? 2}">`)}
      ${field('随机事件概率 (%)', `<input id="whEvent" type="number" min="0" max="100" value="${st.wheelEventChance ?? 20}">`, '每次转动后判定')}
      ${field('头奖倍率 (×)', `<input id="whJackpot" type="number" min="1" max="999" value="${st.wheelJackpot ?? 1}">`, '头奖奖金 = 基础值 × 倍率')}
      ${field('记录保留 (条)', `<input id="whKeep" type="number" min="10" value="${st.wheelKeep ?? 60}">`, '超出后自动裁剪')}
    </div><div class="field-row"><div class="field"><label>营业开关</label>${enabledSwitch((st.wheelEnabled ?? 1) == 1, 'wheel-enable', 'wheelEnabled')}<small class="hint">暂停后前台无法转动</small></div></div>
    <div class="form-actions"><button class="btn btn-primary" data-act="save-wheel-config">保存转盘参数</button><button class="btn btn-ghost btn-sm" data-act="wheel-clean">清理多余记录</button></div>`)}
    ${card('📊 经营数据', `<div class="kpi-grid">${kpis}</div>`)}
    ${card('🎁 奖池配置', table(['奖品', '扇区', '基础值', '数量', '权重', '启用', '操作'], prizeRows), `${prizes.length} 个扇区 · 权重越高命中率越高`)}
    ${card('🎲 随机事件一览', table(['事件', '效果', '类型'], eventRows), `${WHEEL_EVENTS.length} 种事件`)}
    ${card('📜 转动记录', tbl, `${(W.records || []).length} 条记录`)}`;
}

/* ---------- 社交与内容 ---------- */
function renderSocial() {
  const npcRows = NPCS.map(n => `<tr><td>${n.emoji} <b>${n.name}</b></td><td>${n.title}</td><td class="num">${n.cash} G</td><td class="num">${n.exp} EXP</td><td>${esc(n.motto)}</td></tr>`);
  const friendRows = S.friends.map(id => { const n = NPCS.find(x => x.id === id); return `<tr><td>${n?.emoji || '👤'} ${esc(n?.name || id)}</td><td>${S.spouse === id ? '<span class="badge red">♥ 伴侣</span>' : '<span class="badge grey">好友</span>'}</td><td><button class="mini-btn" data-act="friend-remove" data-id="${id}">移除</button></td></tr>`; });
  const msgs = S.messages[chatNpc] || [];
  const msgRows = msgs.map((m, i) => `<div class="log-row"><time>${esc(m.t)}</time><div><b>${m.from === 'me' ? S.profile.nickname : NPCS.find(n => n.id === chatNpc)?.name || '居民'}</b>：${esc(m.text)}</div><button class="mini-btn" data-act="msg-del" data-i="${i}">删</button></div>`).join('');
  const postRows = S.home.posts.map((p, i) => `<div class="log-row"><div><b>${esc(p.name)}</b>：${esc(p.text)}</div><button class="mini-btn" data-act="post-del" data-i="${i}">删</button></div>`).join('');
  $('#adminMain').innerHTML = `${head('社交与内容', '管理居民资料、好友关系、婚姻状态、私聊内容与家园留言')}
    ${card('👥 居民名录', table(['居民', '称号', '财富', '经验', '签名'], npcRows), `${NPCS.length} 位 NPC`)}
    <div class="admin-grid g2">
      ${card('🤝 好友与婚姻', table(['居民', '关系', '操作'], friendRows), `${S.friends.length} 位好友`)
        + `<div class="inline" style="margin-top:12px">${S.spouse ? `<span class="badge red">♥ 配偶：${esc(NPCS.find(n => n.id === S.spouse)?.name || S.spouse)}</span><button class="btn btn-ghost btn-sm" data-act="admin-divorce">解除婚姻</button>` : '<span class="badge grey">当前未婚</span>'}</div>`}
      ${card('✉️ 私聊内容', `<div class="field-row"><select id="chatNpcSel" onchange="window.__chatNpc=this.value;document.querySelector('[data-act=chat-switch]').click()">${NPCS.map(n => `<option value="${n.id}" ${chatNpc === n.id ? 'selected' : ''}>${n.emoji} ${n.name}</option>`).join('')}</select><button class="hidden" data-act="chat-switch"></button></div>
        <div style="max-height:230px;overflow:auto">${msgRows || '<div class="admin-empty"><span>💬</span>暂无消息</div>'}</div>
        <div class="form-actions"><button class="btn btn-ghost btn-sm" data-act="chat-clear">清空会话</button></div>`)}
    </div>
    ${card('📖 家园留言', postRows || '<div class="admin-empty"><span>📝</span>暂无留言</div>', `${S.home.posts.length} 条留言`)}`;
}
let chatNpc = 'fisher';

/* ---------- 操作日志 ---------- */
function renderLogs() {
  const q = (window.__logFilter || '').trim();
  const logs = (S.admin.logs || []).filter(l => !q || l.action.includes(q) || l.detail.includes(q));
  const rows = logs.map(l => `<div class="log-row"><time>${esc(l.t)}</time><div><b>${esc(l.action)}</b> ${esc(l.detail)}</div></div>`).join('');
  $('#adminMain').innerHTML = `${head('操作日志', '记录所有后台管理动作，便于追溯与审计', `<button class="btn btn-warm btn-sm" data-act="logs-clear">清空日志</button>`)}
    ${card('📜 审计记录', `<input id="logFilter" class="search-input" placeholder="筛选操作或详情…" oninput="window.__logFilter=this.value;document.querySelector('[data-act=log-search]').click()" style="margin-bottom:12px"><button class="hidden" data-act="log-search"></button>
      ${rows || '<div class="admin-empty"><span>🔍</span>没有匹配的日志</div>'}`, `${logs.length} 条记录`)}`;
  const el = $('#logFilter'); if (el && q) el.value = q;
}

/* ---------- 数据管理 ---------- */
function renderData() {
  const backups = Object.keys(localStorage).filter(k => k.startsWith('ninecity_backup_')).sort().reverse();
  const size = new Blob([JSON.stringify(S)]).size;
  const rows = backups.map(k => `<tr><td>${esc(k.replace('ninecity_backup_', '备份 '))}</td><td class="num">${(localStorage.getItem(k) || '').length} 字符</td><td><button class="mini-btn" data-act="backup-restore" data-key="${esc(k)}">恢复</button> <button class="mini-btn" data-act="backup-del" data-key="${esc(k)}">删除</button></td></tr>`);
  $('#adminMain').innerHTML = `${head('数据管理', '导出、导入、备份与恢复本地存档；清空存档不可撤销')}
    ${card('💾 存档概览', `<div class="inline"><span class="badge">存档版本 v${S.v || 1}</span><span class="badge green">大小约 ${(size / 1024).toFixed(1)} KB</span><span class="badge grey">角色 ${esc(S.profile.nickname)}</span><span class="badge grey">游戏第 ${S.day} 天</span></div>
      <div class="inline" style="margin-top:14px"><button class="btn btn-primary btn-sm" data-act="export">⬇ 导出 JSON</button><button class="btn btn-outline btn-sm" data-act="backup-create">📸 创建本地备份</button></div>`)}
    <div class="admin-grid g2">
      ${card('📥 导入存档', `${field('选择 JSON 文件', `<input id="importFile" type="file" accept="application/json,.json">`, '导入会覆盖当前存档，请先备份。')}
        <div class="form-actions"><button class="btn btn-warm" data-act="import">导入并覆盖</button></div>`)}
      ${card('🗂️ 本地备份', table(['备份', '大小', '操作'], rows))}
    </div>
    ${card('⚠️ 清空数据', `<div class="danger-zone"><h4>不可撤销操作</h4><p class="hint">清空后游戏会回到角色创建界面，所有成就、道具、社交关系与后台配置将丢失。</p>
      <button class="btn btn-warm btn-sm" data-act="wipe-save">清空全部存档</button></div>`)}`;
}

/* ---------- 权限安全 ---------- */
function renderSecurity() {
  const idle = parseInt(localStorage.getItem(IDLE_KEY) || '0', 10);
  $('#adminMain').innerHTML = `${head('权限安全', '管理后台 PIN、自动锁定与访问说明')}
    <div class="admin-grid g2">
      ${card('🔐 修改管理 PIN', `<div class="field-row">${field('新 PIN', `<input id="newPin" type="password" maxlength="12" placeholder="至少 4 位">`)}${field('再次输入', `<input id="newPin2" type="password" maxlength="12">`)}</div>
        <div class="form-actions"><button class="btn btn-primary" data-act="pin-save">保存 PIN</button></div>
        <p class="hint">当前 PIN 已设置，保存在本机浏览器；默认 PIN 为 1999。</p>`)}
      ${card('⏱️ 自动锁定', `${field('无操作锁定时间', `<select id="idleSel"><option value="0" ${idle === 0 ? 'selected' : ''}>永不自动锁定</option><option value="5" ${idle === 5 ? 'selected' : ''}>5 分钟</option><option value="15" ${idle === 15 ? 'selected' : ''}>15 分钟</option><option value="30" ${idle === 30 ? 'selected' : ''}>30 分钟</option></select>`)}
        <div class="form-actions"><button class="btn btn-primary" data-act="idle-save">保存</button><button class="btn btn-ghost" data-act="lock">立即锁定</button></div>`)}
    </div>
    ${card('🛡️ 安全提示', `<p class="hint">这是本地单机后台，PIN 仅用于防止他人随意打开页面，并非服务器端鉴权。若部署到公网，请为后台增加服务端登录与权限校验。所有数据保存在浏览器 localStorage，不会上传到任何服务器。</p>`)}`;
}

/* ---------- 操作集合 ---------- */
function grantItem() {
  const key = $('#grantItem')?.value, qty = parseInt($('#grantQty')?.value) || 1, to = $('#grantTarget')?.value || 'bag';
  if (!ITEMS[key]) return toast('请选择道具', 'warn');
  const arr = to === 'bag' ? S.bag : S.warehouse;
  const trial = arr.map(i => ({ ...i })), ex = trial.find(i => i.key === key);
  if (ex) ex.qty += qty; else trial.push({ key, qty });
  const cap = to === 'bag' ? 20 : S.whCap;
  if (trial.reduce((s, i) => s + Math.ceil(i.qty / (ITEMS[i.key]?.stack || 1)), 0) > cap) return toast('目标空间不足', 'warn');
  if (to === 'bag') S.bag = trial; else S.warehouse = trial;
  commit(`已发放 ${ITEMS[key].name} ×${qty}`, '发放物品', `${ITEMS[key].name} ×${qty} → ${to === 'bag' ? '背包' : '仓库'}`);
}
function reclaimItem() {
  const key = $('#reclaimItem')?.value, qty = parseInt($('#reclaimQty')?.value) || 1;
  if (!key) return toast('没有可回收的物品', 'warn');
  let left = qty;
  for (const arr of [S.bag, S.warehouse]) {
    for (let i = arr.length - 1; i >= 0 && left > 0; i--) {
      if (arr[i].key === key) { const take = Math.min(left, arr[i].qty); arr[i].qty -= take; left -= take; if (arr[i].qty <= 0) arr.splice(i, 1); }
    }
  }
  if (left > 0) return toast('库存不足', 'warn');
  commit('已回收物品', '回收物品', `${ITEMS[key]?.name || key} ×${qty}`);
}
function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `ninecity-save-${dayKey()}.json`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000); API.adminLog('导出存档', '下载 JSON 备份'); API.save(); toast('存档已导出', 'ok');
}
function wipeSave() {
  confirmDialog('清空全部存档', '此操作<strong>不可撤销</strong>，将删除角色、道具、成就、社交与后台配置。确定继续吗？', () => {
    localStorage.removeItem(API.SAVE_KEY); Object.keys(localStorage).filter(k => k.startsWith('ninecity_backup_')).forEach(k => localStorage.removeItem(k));
    sessionStorage.removeItem(SESSION_KEY); location.href = 'index.html';
  }, '确认清空');
}

const ACT = {
  'unlock': doUnlock,
  'lock': doLock,
  'close-modal': closeModal,
  'confirm-ok': () => { const fn = window.__pendingConfirm; closeModal(); if (fn) fn(); },
  'toggle-sidebar': () => $('#adminSidebar').classList.toggle('open'),
  'go-game': () => { location.href = 'index.html'; },
  'admin-go': el => navigate(el.dataset.view),
  'backup-create': () => { localStorage.setItem(`ninecity_backup_${Date.now()}`, JSON.stringify(S)); commit('本地备份已创建', '创建备份', '存档快照保存成功'); },
  'quick-cash': el => { S.cash += parseInt(el.dataset.v); commit(`已发放 ${el.dataset.v} G`, '快捷发放', `+${el.dataset.v} G`); },
  'grant-open': () => navigate('items'),
  'daily-reset': () => {
    S.castsDate = dayKey(); S.castsUsed = 0; S.eventsToday = 0; S.npcBought = {};
    confirmDialog('重置今日数据', '将重置今日甩竿次数、奇遇次数与 NPC 库存，任务进度是否也重置？', () => {
      S.tasks = { date: dayKey(), progress: {}, claimed: [] }; commit('今日数据已重置', '重置今日', '包含任务进度');
    }, '全部重置');
    commit('今日数据已重置', '重置今日', '甩竿/奇遇/库存');
  },
  'save-player': () => {
    S.profile.nickname = $('#pNick').value.trim() || '居民';
    S.profile.avatar = $('#pAvatar').value;
    const skin = $('#pSkin').value;
    if (skin && !S.home.owned.includes(skin)) S.home.owned.push(skin);
    S.home.skin = skin;
    S.cash = Math.max(0, parseInt($('#pCash').value) || 0);
    S.exp = Math.max(0, parseInt($('#pExp').value) || 0);
    S.whCap = Math.max(1, parseInt($('#pWhCap').value) || 30);
    commit('角色资料已保存', '编辑角色', `${S.profile.nickname} · ${S.cash}G · ${S.exp}EXP`);
  },
  'reset-progress': () => confirmDialog('重置玩法进度', '保留角色资料与后台配置，清空玩法数据。确定吗？', () => {
    const p = { ...S.profile }, adm = S.admin, wh = S.whCap;
    const fresh = API.newState(p); fresh.admin = adm; fresh.whCap = wh; API.setState(fresh); S = fresh;
    commit('玩法进度已重置', '重置进度', '角色与后台配置保留');
  }, '确认重置'),
  'wipe-save': wipeSave,
  'item-cat': el => { itemCat = el.dataset.cat; window.__itemSearch = ''; render(); },
  'item-search': () => render(),
  'grant-item': grantItem,
  'reclaim-item': reclaimItem,
  'inv-remove': el => {
    const arr = el.dataset.from === '背包' ? S.bag : S.warehouse;
    const i = arr.findIndex(x => x.key === el.dataset.key);
    if (i >= 0) arr.splice(i, 1);
    commit('库存物品已移除', '移除库存', `${ITEMS[el.dataset.key]?.name || el.dataset.key} · ${el.dataset.from}`);
  },
  'save-economy': () => {
    S.admin.settings.marketTax = Math.max(0, Math.min(50, parseInt($('#setTax').value) || 0));
    S.admin.settings.pairCost = Math.max(0, parseInt($('#setPair').value) || 0);
    S.admin.settings.divorceCost = Math.max(0, parseInt($('#setDivorce').value) || 0);
    commit('经济参数已保存', '经济设置', `税率 ${S.admin.settings.marketTax}%`);
  },
  'cash-adjust': el => {
    const v = (parseInt($('#cashDelta').value) || 0) * parseInt(el.dataset.sign), reason = $('#cashReason').value.trim() || '管理员调整';
    if (!v) return toast('请输入数额', 'warn');
    S.cash = Math.max(0, S.cash + v);
    commit(`余额已调整 ${v > 0 ? '+' : ''}${v} G`, '货币调整', `${v} G · ${reason}`);
  },
  'listing-del': el => {
    const l = S.market.find(x => x.id === parseInt(el.dataset.id)); if (!l) return;
    S.market = S.market.filter(x => x.id !== l.id);
    commit('挂单已下架', '下架挂单', `#${l.id} ${ITEMS[l.key]?.name || l.key} ×${l.qty}`);
  },
  'task-toggle': el => { if (!S.admin.tasks[el.dataset.key]) S.admin.tasks[el.dataset.key] = {}; S.admin.tasks[el.dataset.key].enabled = el.checked; commit('任务启用状态已更新', '任务开关', `${el.dataset.key} → ${el.checked ? '启用' : '停用'}`); },
  'task-save': el => {
    const k = el.dataset.key, cfg = S.admin.tasks[k] || (S.admin.tasks[k] = {});
    $$(`[data-cfg="${k}"]`).forEach(inp => { cfg[inp.dataset.field] = Math.max(0, parseInt(inp.value) || 0); });
    commit('任务配置已保存', '配置任务', k);
  },
  'ach-toggle': el => { if (!S.admin.achievements[el.dataset.key]) S.admin.achievements[el.dataset.key] = {}; S.admin.achievements[el.dataset.key].enabled = el.checked; commit('成就启用状态已更新', '成就开关', `${el.dataset.key} → ${el.checked ? '启用' : '停用'}`); },
  'ach-save': el => {
    const k = el.dataset.key, cfg = S.admin.achievements[k] || (S.admin.achievements[k] = {});
    $$(`[data-ach="${k}"]`).forEach(inp => { cfg[inp.dataset.field] = Math.max(0, parseInt(inp.value) || 0); });
    commit('成就配置已保存', '配置成就', k);
  },
  'save-world-env': () => {
    S.admin.settings.season = $('#wSeason').value; S.admin.settings.weather = $('#wWeather').value;
    commit('环境设置已保存', '世界环境', `季节 ${S.admin.settings.season || '自动'} / 天气 ${S.admin.settings.weather || '随机'}`);
  },
  'save-world-rules': () => {
    const st = S.admin.settings;
    st.fishRate = parseInt($('#wFishRate').value) || 0;
    st.growRate = Math.max(.05, parseFloat($('#wGrowRate').value) || 1);
    st.eventChance = Math.max(0, Math.min(100, parseInt($('#wEventChance').value) || 0));
    st.freeCasts = Math.max(0, parseInt($('#wFreeCasts').value) || 0);
    commit('玩法规则已保存', '世界规则', `钓鱼 +${st.fishRate}% / 生长 ${st.growRate}× / 奇遇 ${st.eventChance}%`);
  },
  'save-world-notice': () => { S.admin.notice = $('#wNotice').value.trim(); commit('公告已发布', '发布公告', S.admin.notice.slice(0, 30)); },
  'save-lottery-config': () => {
    const st = S.admin.settings;
    st.lotteryPrice = Math.max(1, parseInt($('#lPrice').value) || 10);
    st.lotteryInterval = Math.max(10, Math.min(86400, parseInt($('#lInterval').value) || 120));
    st.lotteryMultiplier = Math.max(1, parseInt($('#lMult').value) || 80);
    if (S.lottery) S.lottery.nextDraw = (S.lottery.lastDraw || Date.now()) + st.lotteryInterval * 1000;
    commit('乐透参数已保存', '乐透设置', `${st.lotteryPrice} G/注 · ${st.lotteryInterval} 秒 · ${st.lotteryMultiplier}×`);
  },
  'lottery-enable': el => {
    const st = S.admin.settings; st.lotteryEnabled = el.checked ? 1 : 0;
    if (S.lottery) S.lottery.nextDraw = (S.lottery.lastDraw || Date.now()) + st.lotteryInterval * 1000;
    commit(st.lotteryEnabled ? '乐透已恢复开奖' : '乐透已暂停', '乐透开关', st.lotteryEnabled ? '启用' : '暂停');
  },
  'save-lottery-clean': () => {
    const st = S.admin.settings;
    st.lotteryAutoClean = $('#lAuto').value || 'off';
    st.lotteryKeep = Math.max(1, parseInt($('#lKeep').value) || 500);
    commit('清理策略已保存', '乐透数据策略', `${st.lotteryAutoClean} · 保留 ${st.lotteryKeep} 条`);
  },
  'lottery-clean-now': el => {
    const mode = el.dataset.mode, label = mode === 'all' ? '全部购买记录' : '全部已结算记录';
    confirmDialog('清理购彩记录', `确定删除${label}吗？此操作不可撤销。`, () => {
      const n = API.cleanLottery(mode, S.admin.settings.lotteryKeep, true);
      commit(`已清理 ${n} 条记录`, '清理乐透数据', label);
    }, '确认清理');
  },
  'lottery-draw-now': () => { API.drawLottery(true); commit('已手动开奖', '乐透开奖', `开奖号 ${S.lottery?.winning || '—'}`); },
  'save-mine-config': () => {
    const st = S.admin.settings;
    st.mineCost = Math.max(0, parseInt($('#mCost').value) || 0);
    st.mineBase = Math.max(1, parseInt($('#mBase').value) || 12);
    st.goldCost = Math.max(0, parseInt($('#gCost').value) || 0);
    st.goldBase = Math.max(1, parseInt($('#gBase').value) || 18);
    st.mineEventChance = Math.max(0, Math.min(100, parseInt($('#mEvent').value) || 0));
    commit('矿区参数已保存', '矿区设置', `挖矿 ${st.mineCost}G / 淘金 ${st.goldCost}G / 事件 ${st.mineEventChance}%`);
  },
  'save-wheel-config': () => {
    const st = S.admin.settings;
    st.wheelCost = Math.max(0, parseInt($('#whCost').value) || 0);
    st.wheelFree = Math.max(0, Math.min(99, parseInt($('#whFree').value) || 0));
    st.wheelEventChance = Math.max(0, Math.min(100, parseInt($('#whEvent').value) || 0));
    st.wheelJackpot = Math.max(1, parseInt($('#whJackpot').value) || 1);
    st.wheelKeep = Math.max(10, parseInt($('#whKeep').value) || 60);
    commit('转盘参数已保存', '转盘设置', `${st.wheelCost}G/次 · 免费 ${st.wheelFree} · 事件 ${st.wheelEventChance}%`);
  },
  'wheel-enable': el => {
    S.admin.settings.wheelEnabled = el.checked ? 1 : 0;
    commit(S.admin.settings.wheelEnabled ? '转盘已开启' : '转盘已暂停', '转盘开关', el.checked ? '启用' : '暂停');
  },
  'wheel-prize-toggle': el => {
    const cfg = S.admin.settings.wheelPrizes || (S.admin.settings.wheelPrizes = {});
    (cfg[el.dataset.key] || (cfg[el.dataset.key] = {})).enabled = el.checked;
    commit('奖池扇区状态已更新', '转盘奖池', `${el.dataset.key} → ${el.checked ? '启用' : '停用'}`);
  },
  'wheel-prize-save': el => {
    const key = el.dataset.key, cfg = S.admin.settings.wheelPrizes || (S.admin.settings.wheelPrizes = {});
    const row = cfg[key] || (cfg[key] = {});
    $$(`[data-prize="${key}"]`).forEach(inp => { row[inp.dataset.field] = Math.max(0, parseInt(inp.value) || 0); });
    commit('奖池扇区已保存', '转盘奖池', key);
  },
  'wheel-clean': () => {
    const keep = Math.max(10, S.admin.settings.wheelKeep || 60);
    const n = API.cleanWheel(keep);
    commit(`已清理 ${n} 条转盘记录`, '清理转盘数据', `保留最近 ${keep} 条`);
  },
  'export-stats': () => {
    const L = S.lottery || {}, M = S.mine || {}, W = S.wheel || {};
    const lines = ['玩法,项目,数值,时间'];
    (L.purchases || []).forEach(p => lines.push(`乐透,购买 ${p.num} ${p.cost}G ${p.win ? '中奖' : ''},${p.num},${p.t}`));
    (M.records || []).forEach(r => lines.push(`矿区,${r.kind} ${r.name},${r.reward}G,${r.t}`));
    (W.records || []).forEach(r => lines.push(`转盘,${r.prize} ${r.event || ''},${r.net}G,${r.t}`));
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = `ninecity-stats-${dayKey()}.csv`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    commit('统计数据已导出', '导出统计', `${lines.length - 1} 条记录`);
  },
  'chat-switch': () => { chatNpc = window.__chatNpc || chatNpc; render(); },
  'friend-remove': el => { S.friends = S.friends.filter(x => x !== el.dataset.id); commit('好友已移除', '删除好友', el.dataset.id); },
  'admin-divorce': () => { S.spouse = null; commit('婚姻已解除', '解除婚姻', '管理员操作'); },
  'msg-del': el => { const arr = S.messages[chatNpc] || []; arr.splice(parseInt(el.dataset.i), 1); commit('消息已删除', '删除私信', chatNpc); },
  'chat-clear': () => { S.messages[chatNpc] = []; commit('会话已清空', '清空私信', chatNpc); },
  'post-del': el => { S.home.posts.splice(parseInt(el.dataset.i), 1); commit('留言已删除', '删除留言', '家园留言板'); },
  'log-search': () => render(),
  'logs-clear': () => confirmDialog('清空日志', '确定要清空全部操作日志吗？', () => { S.admin.logs = []; commit('日志已清空', '清空日志', '全部审计记录已删除'); }, '确认清空'),
  'import': () => {
    const file = $('#importFile')?.files[0]; if (!file) return toast('请先选择 JSON 文件', 'warn');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || data.v !== 1) throw new Error('存档版本不匹配');
        API.setState(data); S = data; toast('存档导入成功', 'ok'); render();
      } catch (e) { toast('导入失败：' + e.message, 'err'); }
    };
    reader.readAsText(file);
  },
  'backup-restore': el => confirmDialog('恢复备份', '恢复后会覆盖当前存档，确定吗？', () => {
    try { const data = JSON.parse(localStorage.getItem(el.dataset.key)); API.setState(data); S = data; toast('备份已恢复', 'ok'); render(); }
    catch (e) { toast('备份损坏：' + e.message, 'err'); }
  }, '确认恢复'),
  'backup-del': el => { localStorage.removeItem(el.dataset.key); commit('备份已删除', '删除备份', el.dataset.key); },
  'pin-save': () => {
    const a = $('#newPin').value.trim(), b = $('#newPin2').value.trim();
    if (a.length < 4) return toast('PIN 至少 4 位', 'warn');
    if (a !== b) return toast('两次输入不一致', 'warn');
    localStorage.setItem(PIN_KEY, a); commit('管理 PIN 已更新', '修改 PIN', 'PIN 已更换');
  },
  'idle-save': () => { localStorage.setItem(IDLE_KEY, $('#idleSel').value); commit('自动锁定已设置', '安全设置', `${$('#idleSel').value} 分钟`); }
};
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-mask')) { closeModal(); return; }
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act]; if (fn) fn(el);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !$('#lockScreen').classList.contains('hidden')) doUnlock(); });
window.addEventListener('storage', e => { if (e.key === API.SAVE_KEY && e.newValue) { ensure(); render(); } });
setInterval(() => { const el = $('#adminClock'); if (el) el.textContent = new Date().toLocaleTimeString('zh-CN'); }, 1000);

if (sessionStorage.getItem(SESSION_KEY) === '1') {
  ensure(); $('#adminApp').classList.remove('hidden'); if (window.IC_I18N) window.IC_I18N.mount(); renderNav(); render();
} else showLock();
watchIdle();
})();
