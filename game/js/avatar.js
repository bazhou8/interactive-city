/* 互动城市 · 新篇章 — Q版角色形象与家园场景引擎（纯 SVG 绘制） */
(function (global) {
  'use strict';

  const NATIONS = [
    { id: 'cn', name: '中国', flag: '🇨🇳', style: '唐装 / 汉服', skin: '#f6cfae', hair: '#2b2323', cloth: '#e05b56', accent: '#f6cb64' },
    { id: 'jp', name: '日本', flag: '🇯🇵', style: '和服', skin: '#f8d8bd', hair: '#332a28', cloth: '#ef8fae', accent: '#fff1d6' },
    { id: 'kr', name: '韩国', flag: '🇰🇷', style: '韩服', skin: '#f5cfac', hair: '#2c2422', cloth: '#74b4df', accent: '#ffd97a' },
    { id: 'in', name: '印度', flag: '🇮🇳', style: '纱丽 / 头巾', skin: '#cf9568', hair: '#241d19', cloth: '#eb9a37', accent: '#86d0ae' },
    { id: 'fr', name: '法国', flag: '🇫🇷', style: '贝雷帽 / 围巾', skin: '#f4cbb0', hair: '#795338', cloth: '#6276d4', accent: '#f7f3ea' },
    { id: 'us', name: '美国', flag: '🇺🇸', style: '棒球帽 / 卫衣', skin: '#e3ad88', hair: '#a37045', cloth: '#4a94cf', accent: '#f6f8fb' },
    { id: 'br', name: '巴西', flag: '🇧🇷', style: '桑巴彩装', skin: '#c4845d', hair: '#2c211c', cloth: '#42c47a', accent: '#ffd94f' },
    { id: 'eg', name: '埃及', flag: '🇪🇬', style: '沙漠长袍', skin: '#c8895d', hair: '#291f1a', cloth: '#e8cd85', accent: '#4a8cca' },
    { id: 'ru', name: '俄罗斯', flag: '🇷🇺', style: '毛皮帽 / 大衣', skin: '#f4d0b3', hair: '#bd9562', cloth: '#587ab2', accent: '#f3eadb' },
    { id: 'ng', name: '尼日利亚', flag: '🇳🇬', style: '印花长袍', skin: '#955c3c', hair: '#211a16', cloth: '#df5f4a', accent: '#f6cb64' }
  ];
  const AGES = [
    { id: 'child', name: '少年', desc: '少年 / 少女' },
    { id: 'young', name: '青年', desc: '青春正好' },
    { id: 'adult', name: '中年', desc: '沉稳大方' },
    { id: 'senior', name: '老年', desc: '银发慈祥' }
  ];
  const GENDERS = [{ id: 'm', name: '男' }, { id: 'f', name: '女' }];

  const HOME_OUTFITS = {
    courtyard: { name: '小院布衣', cloth: '#d28363', accent: '#f5dfb3' },
    seaside: { name: '海边度假装', cloth: '#36b3c3', accent: '#ffe6a7' },
    neon: { name: '霓虹机能装', cloth: '#8a5cdb', accent: '#5cf5d5' },
    night: { name: '夜宴礼服', cloth: '#40529a', accent: '#f6d27d' },
    peach: { name: '桃花汉服', cloth: '#ef9dbb', accent: '#fff3d6' },
    snow: { name: '雪国棉服', cloth: '#6a94c6', accent: '#faeada' }
  };

  const AVATAR_PRESETS = [
    'av-cn-young-f', 'av-jp-young-f', 'av-kr-adult-m', 'av-in-adult-f', 'av-fr-young-m',
    'av-us-child-m', 'av-br-young-f', 'av-eg-senior-m', 'av-ru-adult-m', 'av-ng-young-f'
  ];

  let seq = 0;
  const uid = () => 'nca' + (++seq);
  const byId = (arr, id) => arr.find(x => x.id === id) || arr[0];
  const makeId = (nation, age, gender) => `av-${nation}-${age}-${gender}`;

  function parse(id) {
    const m = /^av-([a-z]+)-(child|young|adult|senior)-([mf])$/.exec(String(id || ''));
    if (!m || !NATIONS.some(n => n.id === m[1])) return null;
    return { nation: m[1], age: m[2], gender: m[3] };
  }
  function describe(id) {
    const p = parse(id);
    if (!p) return '经典表情形象';
    const n = byId(NATIONS, p.nation), a = byId(AGES, p.age), g = byId(GENDERS, p.gender);
    return `${n.name} · ${a.name}${g.name} · ${n.style}`;
  }

  /* ---------- Q版角色立绘 ---------- */
  function avatarSVG(id, opts) {
    opts = opts || {};
    const p = parse(id) || { nation: 'cn', age: 'young', gender: 'f' };
    const n = byId(NATIONS, p.nation);
    const outfit = opts.homeSkin && HOME_OUTFITS[opts.homeSkin];
    const cloth = outfit ? outfit.cloth : n.cloth;
    const accent = outfit ? outfit.accent : n.accent;
    const skin = n.skin;
    const hair = p.age === 'senior' ? '#c3c7ce' : n.hair;
    const isChild = p.age === 'child';
    const isAdult = p.age === 'adult';
    const isSenior = p.age === 'senior';
    const isFemale = p.gender === 'f';

    // Q版比例：大头、小身体、圆脸
    const hy = isChild ? 48 : 47;
    const hr = isChild ? 31 : 29;
    const hry = isChild ? 31 : 29;
    const top = hy - hry;
    const bottom = hy + hry;
    const bw = isChild ? 40 : isAdult ? 50 : 46;
    const left = 50 - bw / 2, right = 50 + bw / 2;
    const by = bottom - 7;
    const ex = isChild ? 38 : 39, eyeY = hy + 2;
    const bg = uid(), glow = uid(), hairG = uid();
    const s = [];

    s.push(`<defs>
      <linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}" stop-opacity=".9"/><stop offset="1" stop-color="${cloth}" stop-opacity=".42"/></linearGradient>
      <radialGradient id="${glow}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${hairG}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>`);
    s.push(`<circle cx="50" cy="54" r="46" fill="url(#${bg})"/><circle cx="50" cy="42" r="40" fill="url(#${glow})" opacity=".6"/>`);
    s.push(`<path class="av-spark" d="M16 36 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6 Z" fill="#fff" opacity=".85"/>`);
    s.push(`<path class="av-spark" d="M84 58 l1.2 3.2 3.2 1.2 -3.2 1.2 -1.2 3.2 -1.2 -3.2 -3.2 -1.2 3.2 -1.2 Z" fill="#fff" opacity=".7"/>`);
    s.push(`<ellipse cx="50" cy="114" rx="25" ry="4.5" fill="rgba(35,35,60,.15)"/>`);

    // 小短腿与小鞋子
    s.push(`<rect x="40" y="102" width="9" height="12" rx="4.5" fill="#4a536d"/><rect x="51" y="102" width="9" height="12" rx="4.5" fill="#4a536d"/>`);
    s.push(`<ellipse cx="43" cy="113" rx="7" ry="4" fill="#333d57"/><ellipse cx="57" cy="113" rx="7" ry="4" fill="#333d57"/>`);
    s.push(`<path d="M38 111 h10 M52 111 h10" stroke="rgba(255,255,255,.35)" stroke-width="1.4" stroke-linecap="round"/>`);

    // 圆滚滚的身体
    s.push(`<rect x="${left}" y="${by}" width="${bw}" height="${108 - by}" rx="15" fill="${cloth}" stroke="rgba(40,30,50,.1)" stroke-width="1.2"/>`);
    s.push(`<path d="M${left + 6} ${by + 22} q${bw / 2 - 6} 10 ${bw - 12} 0" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3" stroke-linecap="round"/>`);
    s.push(`<rect x="${left - 3}" y="${by + 6}" width="10" height="22" rx="5" fill="${cloth}" stroke="rgba(40,30,50,.08)" stroke-width="1"/>`);
    s.push(`<rect x="${right - 7}" y="${by + 6}" width="10" height="22" rx="5" fill="${cloth}" stroke="rgba(40,30,50,.08)" stroke-width="1"/>`);
    s.push(`<circle cx="${left + 2}" cy="${by + 27}" r="5.5" fill="${skin}"/><circle cx="${right - 2}" cy="${by + 27}" r="5.5" fill="${skin}"/>`);
    s.push(`<rect x="45" y="${bottom - 8}" width="10" height="10" rx="4" fill="${skin}"/>`);

    // 衣领
    if (n.id === 'cn') s.push(`<path d="M${left + 6} ${by + 2} L50 ${by + 15} L${right - 6} ${by + 2}" fill="none" stroke="${accent}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`);
    else if (n.id === 'jp' || n.id === 'kr' || n.id === 'in') s.push(`<path d="M${left + 6} ${by + 2} L50 ${by + 15} M${right - 6} ${by + 2} L50 ${by + 15}" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>`);
    else s.push(`<path d="M${left + 10} ${by + 2} q${bw / 2 - 10} 12 ${bw - 20} 0" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`);
    if (isFemale) s.push(`<circle cx="50" cy="${by + 20}" r="2.4" fill="${accent}"/><circle cx="50" cy="${by + 28}" r="2.4" fill="${accent}"/>`);

    // 后发（长发）
    if (isFemale) {
      s.push(`<path d="M${50 - hr - 3} ${hy} Q${50 - hr - 7} ${hy + 30} ${50 - hr + 9} ${hy + 39} L${50 + hr - 9} ${hy + 39} Q${50 + hr + 7} ${hy + 30} ${50 + hr + 3} ${hy} Z" fill="${hair}"/>`);
      s.push(`<path d="M${50 - hr + 1} ${hy + 26} q4 8 9 10 M${50 + hr - 1} ${hy + 26} q-4 8 -9 10" stroke="rgba(255,255,255,.16)" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    }

    // 耳朵和圆脸
    s.push(`<circle cx="${50 - hr - 1}" cy="${hy + 5}" r="6" fill="${skin}"/><circle cx="${50 + hr + 1}" cy="${hy + 5}" r="6" fill="${skin}"/>`);
    s.push(`<circle cx="${50 - hr - 1}" cy="${hy + 5}" r="2.6" fill="#e9a995" opacity=".65"/><circle cx="${50 + hr + 1}" cy="${hy + 5}" r="2.6" fill="#e9a995" opacity=".65"/>`);
    s.push(`<ellipse cx="50" cy="${hy}" rx="${hr}" ry="${hry}" fill="${skin}" stroke="rgba(60,40,45,.08)" stroke-width="1.2"/>`);

    // 刘海
    if (isFemale) {
      s.push(`<path d="M${50 - hr} ${hy - 2} Q${50 - hr - 2} ${top - 5} 50 ${top - 2} Q${50 + hr + 2} ${top - 5} ${50 + hr} ${hy - 2} Q${50 + hr - 4} ${hy - 16} ${50 + hr - 13} ${hy - 15} Q50 ${hy - 5} ${50 - hr + 13} ${hy - 15} Q${50 - hr + 4} ${hy - 16} ${50 - hr} ${hy - 2} Z" fill="${hair}"/>`);
      s.push(`<path d="M${50 - hr + 5} ${top + 2} q${hr - 5} -9 ${2 * hr - 10} 0" fill="none" stroke="url(#${hairG})" stroke-width="6" stroke-linecap="round"/>`);
    } else {
      s.push(`<path d="M${50 - hr} ${hy - 3} Q${50 - hr - 2} ${top - 4} 50 ${top - 1} Q${50 + hr + 2} ${top - 4} ${50 + hr} ${hy - 3} Q${50 + hr - 7} ${hy - 15} ${50 + hr - 15} ${hy - 14} Q50 ${hy - 5} ${50 - hr + 15} ${hy - 14} Q${50 - hr + 7} ${hy - 15} ${50 - hr} ${hy - 3} Z" fill="${hair}"/>`);
      s.push(`<path d="M${50 - hr + 5} ${top + 3} q${hr - 5} -8 ${2 * hr - 10} 0" fill="none" stroke="url(#${hairG})" stroke-width="5" stroke-linecap="round"/>`);
    }

    // 腮红
    s.push(`<ellipse cx="${50 - 19}" cy="${hy + 11}" rx="6" ry="3.4" fill="#f3959d" opacity=".55"/><ellipse cx="${50 + 19}" cy="${hy + 11}" rx="6" ry="3.4" fill="#f3959d" opacity=".55"/>`);

    // 大眼睛与小嘴
    if (isSenior) {
      s.push(`<path d="M${ex - 5} ${eyeY + 1} q5 -6 10 0 M${100 - ex - 5} ${eyeY + 1} q5 -6 10 0" stroke="#3d3540" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
    } else {
      [ex, 100 - ex].forEach(x => {
        s.push(`<ellipse cx="${x}" cy="${eyeY}" rx="5.2" ry="6.2" fill="#fff" stroke="rgba(50,40,55,.12)" stroke-width=".8"/>`);
        s.push(`<ellipse cx="${x}" cy="${eyeY + .6}" rx="3.4" ry="4.4" fill="#3a3342"/>`);
        s.push(`<circle cx="${x - 1.2}" cy="${eyeY - 1.4}" r="1.7" fill="#fff"/><circle cx="${x + 1.4}" cy="${eyeY + 2.2}" r=".9" fill="#fff" opacity=".8"/>`);
      });
      s.push(`<path d="M${ex - 6} ${eyeY - 8} q6 -4 12 0 M${100 - ex - 6} ${eyeY - 8} q6 -4 12 0" stroke="${hair}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);
    }
    if (isFemale && !isSenior) s.push(`<path d="M${ex - 6} ${eyeY - 1} l-3 -2 M${100 - ex + 6} ${eyeY - 1} l3 -2" stroke="${hair}" stroke-width="1.4" stroke-linecap="round"/>`);
    s.push(`<circle cx="50" cy="${hy + 9}" r="1.2" fill="#d9a78f" opacity=".9"/>`);
    s.push(`<path d="M46 ${hy + 15} q4 5 8 0" stroke="#b35c5b" stroke-width="2" fill="none" stroke-linecap="round"/>`);

    // 国家/地区配饰
    switch (n.id) {
      case 'cn':
        s.push(`<circle cx="50" cy="${top - 9}" r="8" fill="${hair}"/><path d="M42 ${top - 11} h16" stroke="${accent}" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="${top - 11}" r="3" fill="${accent}"/>`);
        break;
      case 'jp':
        s.push(`<g transform="translate(${50 + hr - 3},${hy - 15})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="4.6" ry="2.8" transform="rotate(${a})" fill="#ffd5e2"/>`).join('')}<circle r="2.2" fill="#f6b93b"/></g>`);
        break;
      case 'kr':
        s.push(`<ellipse cx="${50 + hr - 3}" cy="${hy - 15}" rx="6.5" ry="3.4" fill="${accent}" transform="rotate(-25 ${50 + hr - 3} ${hy - 15})"/><path d="M${50 + hr - 8} ${hy - 12} l-5 11 M${50 + hr + 3} ${hy - 18} l4 10" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>`);
        break;
      case 'in':
        if (isFemale) s.push(`<circle cx="50" cy="${hy - 8}" r="2.8" fill="#d94f4f"/><path d="M50 ${hy - 20} l-9 7 h18 Z" fill="${accent}"/>`);
        else s.push(`<path d="M${50 - hr - 4} ${hy - 3} Q50 ${top - 16} ${50 + hr + 4} ${hy - 3} Q50 ${hy - 12} ${50 - hr - 4} ${hy - 3} Z" fill="${accent}"/><circle cx="50" cy="${top - 8}" r="3.4" fill="${cloth}"/>`);
        break;
      case 'fr':
        s.push(`<path d="M${50 - hr - 4} ${top + 2} Q50 ${top - 17} ${50 + hr + 2} ${top - 1} Q50 ${top + 7} ${50 - hr - 4} ${top + 2} Z" fill="${cloth}"/><circle cx="50" cy="${top - 12}" r="3.2" fill="${cloth}"/><path d="M40 ${by + 8} q10 9 20 0" stroke="${accent}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
        break;
      case 'us':
        s.push(`<path d="M${50 - hr} ${top + 3} Q50 ${top - 13} ${50 + hr} ${top + 3} Z" fill="${cloth}"/><path d="M${50 - hr - 7} ${top + 3} h${2 * hr + 8} q-5 6 -${2 * hr + 8} 0 Z" fill="${accent}"/><path d="M42 ${by + 7} v9 M58 ${by + 7} v9" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>`);
        break;
      case 'br':
        s.push(`<path d="M${50 + hr - 5} ${hy - 13} q13 -17 5 -26 q-2 15 -11 19 Z" fill="#48b96d"/><path d="M${50 + hr - 3} ${hy - 13} q10 -11 5 -18" stroke="#ffe04a" stroke-width="1.6" fill="none"/>`);
        break;
      case 'eg':
        s.push(`<path d="M${50 - hr - 4} ${hy - 2} Q${50 - hr - 5} ${top - 9} 50 ${top - 7} Q${50 + hr + 5} ${top - 9} ${50 + hr + 4} ${hy - 2} L${50 + hr} ${hy + 13} Q50 ${hy + 3} ${50 - hr} ${hy + 13} Z" fill="${accent}"/><path d="M44 ${hy + 15} h12" stroke="${accent}" stroke-width="3.4" stroke-linecap="round"/>`);
        break;
      case 'ru':
        s.push(`<path d="M${50 - hr - 5} ${top + 4} q${hr + 5} -15 ${2 * hr + 10} 0 Z" fill="${cloth}"/><rect x="${50 - hr - 5}" y="${top - 3}" width="${2 * hr + 10}" height="9" rx="4.5" fill="#f4ecdc"/><rect x="${50 - hr - 5}" y="${top + 5}" width="7" height="15" rx="3.5" fill="#f4ecdc"/><rect x="${50 + hr - 2}" y="${top + 5}" width="7" height="15" rx="3.5" fill="#f4ecdc"/>`);
        break;
      case 'ng':
        s.push(`<path d="M${50 - hr - 3} ${hy - 3} Q50 ${top - 13} ${50 + hr + 3} ${hy - 3} Q50 ${hy - 10} ${50 - hr - 3} ${hy - 3} Z" fill="${accent}"/><path d="M${50 - hr + 4} ${hy - 7} q${hr - 4} -7 ${2 * hr - 8} 0 M${50 - hr + 7} ${hy - 11} q${hr - 7} -6 ${2 * hr - 14} 0" stroke="${cloth}" stroke-width="2.2" fill="none"/>`);
        break;
    }

    // 年龄细节
    if (isSenior) {
      s.push(`<circle cx="${ex}" cy="${eyeY + 1}" r="8.2" fill="none" stroke="#5d6470" stroke-width="1.8"/><circle cx="${100 - ex}" cy="${eyeY + 1}" r="8.2" fill="none" stroke="#5d6470" stroke-width="1.8"/><path d="M${ex + 8} ${eyeY + 1} h${100 - 2 * ex - 16}" stroke="#5d6470" stroke-width="1.8"/>`);
      if (!isFemale) s.push(`<path d="M44 ${hy + 13} q6 5 12 0" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    }
    if (isChild) {
      s.push(`<circle cx="${50 - hr - 4}" cy="${hy + 9}" r="3.6" fill="#f5a8ad" opacity=".6"/><circle cx="${50 + hr + 4}" cy="${hy + 9}" r="3.6" fill="#f5a8ad" opacity=".6"/>`);
      s.push(`<path class="av-spark" d="M50 ${top - 20} l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4 Z" fill="#fff3a8"/>`);
    }

    // 居家装扮细节
    if (outfit) {
      if (opts.homeSkin === 'seaside') s.push(`<path d="M${ex - 8} ${eyeY} h${(100 - ex + 8) - (ex - 8)}" stroke="#37434f" stroke-width="4" opacity=".9" stroke-linecap="round"/><path d="M${ex - 8} ${eyeY} l-5 -4 M${100 - ex + 8} ${eyeY} l5 -4" stroke="#37434f" stroke-width="2"/>`);
      if (opts.homeSkin === 'neon') s.push(`<path d="M${left + 6} ${by + 24} L${right - 6} ${by + 24}" stroke="${accent}" stroke-width="3.4" stroke-linecap="round"/><circle cx="50" cy="${by + 15}" r="3" fill="${accent}"/>`);
      if (opts.homeSkin === 'night') s.push(`<path d="M50 ${by + 4} l-8 -5 0 10 Z M50 ${by + 4} l8 -5 0 10 Z" fill="${accent}"/><circle cx="50" cy="${by + 4}" r="2" fill="#fff"/>`);
      if (opts.homeSkin === 'peach') s.push(`<circle cx="${50 - hr + 3}" cy="${hy - 15}" r="3.4" fill="#ffd9e6"/><circle cx="${50 - hr + 8}" cy="${hy - 18}" r="2.8" fill="#ffd9e6"/><circle cx="${50 - hr + 4}" cy="${hy - 17}" r="1.4" fill="#f6b93b"/>`);
      if (opts.homeSkin === 'snow') s.push(`<path d="M${left + 2} ${by + 1} q${bw / 2 - 2} 13 ${bw - 4} 0 l-4 11 q-${bw / 2 - 8} 7 -${bw - 16} 0 Z" fill="${accent}"/><path d="M${right - 3} ${by + 8} l8 18" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>`);
      if (opts.homeSkin === 'courtyard') s.push(`<circle cx="50" cy="${by + 22}" r="2.2" fill="${accent}"/><circle cx="50" cy="${by + 30}" r="2.2" fill="${accent}"/>`);
    }

    return `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg" aria-label="${n.name}${byId(AGES, p.age).name}${byId(GENDERS, p.gender).name}" preserveAspectRatio="xMidYMid meet">${s.join('')}</svg>`;
  }

  function avatarHTML(id, opts) {
    opts = opts || {};
    const size = opts.size || 40;
    const h = Math.round(size * 1.2);
    return `<span class="avatarsvg${opts.className ? ' ' + opts.className : ''}" style="width:${size}px;height:${h}px" title="${describe(id)}">${avatarSVG(id, opts)}</span>`;
  }

  /* ---------- 家园场景 ---------- */
  function sceneSVG(skinKey) {
    const k = HOME_OUTFITS[skinKey] ? skinKey : 'courtyard';
    const g = uid(), sun = uid();
    const defs = [`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">`];
    const set = (a, b, c) => defs.push(`<stop offset="${a}" stop-color="${b}" stop-opacity="${c === undefined ? 1 : c}"/>`);
    defs.push(`</defs><radialGradient id="${sun}"><stop offset="0" stop-color="#fff7cf" stop-opacity=".95"/><stop offset="1" stop-color="#fff7cf" stop-opacity="0"/></radialGradient>`);
    let body = '';
    const vignette = `<rect width="640" height="240" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2"/>`;

    if (k === 'courtyard') {
      set(0, '#b7d2cd'); set(.55, '#e9dfc4'); set(1, '#f7ead0');
      body =
        `<circle cx="520" cy="52" r="58" fill="url(#${sun})"/><circle cx="520" cy="52" r="20" fill="#fff2c4" opacity=".85"/>` +
        `<path d="M0 96 q120 -52 230 -6 q120 -62 250 -12 q80 -34 160 -4 v54 H0 Z" fill="#9ab8a8" opacity=".42"/>` +
        `<path d="M0 112 h640 v26 H0 Z" fill="#735b48"/>` +
        Array.from({ length: 32 }, (_, i) => `<path d="M${i * 20} 112 q10 12 20 0" fill="none" stroke="#58483d" stroke-width="1.6" opacity=".75"/>`).join('') +
        `<rect y="138" width="640" height="102" fill="#d9c7a9"/>` +
        Array.from({ length: 6 }, (_, r) => Array.from({ length: 17 }, (_, c) => `<rect x="${(c * 40 + (r % 2 ? 20 : 0)) % 640}" y="${140 + r * 17}" width="38" height="15" fill="none" stroke="#bca886" stroke-width="1" opacity=".8"/>`).join('')).join('') +
        `<rect x="70" y="146" width="90" height="62" rx="3" fill="#6f5a49"/><rect x="76" y="152" width="78" height="50" fill="#e8dcc1"/>` +
        `<path d="M115 152 v50 M76 177 h78" stroke="#7d6550" stroke-width="3"/>` +
        `<path d="M286 150 v-30 M320 150 v-30" stroke="#5c483c" stroke-width="2"/><circle cx="286" cy="116" r="12" fill="#e96b62"/><circle cx="320" cy="116" r="12" fill="#e96b62"/>` +
        `<path d="M286 128 v6 M320 128 v6" stroke="#f6d27d" stroke-width="2"/>` +
        `<path d="M38 202 V140" stroke="#7d5c43" stroke-width="11" stroke-linecap="round"/><path d="M38 158 q-26 -16 -32 -34 M38 150 q24 -12 30 -32" stroke="#7d5c43" stroke-width="5" fill="none"/>` +
        `<circle cx="18" cy="142" r="24" fill="#86ad75"/><circle cx="50" cy="136" r="27" fill="#93ba7d"/><circle cx="34" cy="120" r="25" fill="#a2c88b"/>` +
        Array.from({ length: 9 }, (_, i) => `<circle cx="${8 + ((i * 29) % 52)}" cy="${120 + ((i * 19) % 34)}" r="2.6" fill="#f7c2cd"/>`).join('') +
        `<rect x="150" y="196" width="128" height="7" rx="3" fill="#8b6a4c"/><rect x="166" y="203" width="7" height="26" fill="#8b6a4c"/><rect x="256" y="203" width="7" height="26" fill="#8b6a4c"/>` +
        `<ellipse cx="214" cy="192" rx="17" ry="5" fill="#dbc49c"/><path d="M205 190 q9 -14 18 0" fill="#e8d7b1"/><circle cx="214" cy="184" r="3" fill="#8b6a4c"/>` +
        `<circle cx="202" cy="192" r="4" fill="#fff8e7"/><circle cx="226" cy="192" r="4" fill="#fff8e7"/>` +
        `<path d="M470 206 q6 -34 14 -40 M494 206 q-4 -30 -12 -38" stroke="#5f9c67" stroke-width="3" fill="none"/><rect x="458" y="202" width="48" height="18" rx="4" fill="#b87755"/>` +
        `<circle cx="474" cy="168" r="8" fill="#ef8fa4"/><circle cx="494" cy="164" r="7" fill="#f6b3c4"/>` +
        Array.from({ length: 12 }, (_, i) => `<circle class="home-petal" cx="${(i * 137 + 44) % 640}" cy="${(i * 53 + 18) % 190}" r="2.6" fill="#f7c9d5" opacity=".85" style="animation-delay:${(i * .4).toFixed(1)}s"/>`).join('') + vignette;
    } else if (k === 'seaside') {
      set(0, '#79cfe8'); set(.5, '#c9edf0'); set(1, '#ffe9c9');
      body =
        `<circle cx="530" cy="54" r="64" fill="url(#${sun})"/><circle cx="530" cy="54" r="24" fill="#fff6c9" opacity=".9"/>` +
        Array.from({ length: 5 }, (_, i) => `<g opacity=".85"><ellipse cx="${60 + i * 130}" cy="${38 + (i % 2) * 16}" rx="30" ry="10" fill="#fff"/><ellipse cx="${82 + i * 130}" cy="${34 + (i % 2) * 16}" rx="20" ry="12" fill="#fff"/></g>`).join('') +
        `<path d="M0 124 q160 -12 320 0 t320 0 v36 H0 Z" fill="#43adc2"/>` +
        `<path d="M0 142 q160 -10 320 0 t320 0 v28 H0 Z" fill="#2f9db8" opacity=".7"/>` +
        Array.from({ length: 9 }, (_, i) => `<path class="home-wave" d="M${i * 80 - 20} ${132 + (i % 3) * 10} q22 -6 44 0 t44 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".72" style="animation-delay:${(i * .3).toFixed(1)}s"/>`).join('') +
        `<path d="M420 122 l14 -30 14 30 Z" fill="#fff8e6"/><path d="M434 92 v-18" stroke="#7b6a5a" stroke-width="2"/><path d="M434 78 l18 8 -18 4 Z" fill="#e86b6b"/>` +
        `<path d="M0 170 q160 -14 320 0 t320 0 v70 H0 Z" fill="#f5dfb9"/>` +
        Array.from({ length: 7 }, (_, i) => `<ellipse cx="${30 + i * 96}" cy="${190 + (i % 3) * 12}" rx="16" ry="4" fill="#e6cb9f" opacity=".7"/>`).join('') +
        `<path d="M100 172 q4 -46 18 -64" stroke="#8a6a4a" stroke-width="9" fill="none" stroke-linecap="round"/>` +
        Array.from({ length: 7 }, (_, i) => `<path d="M118 108 q${-34 - i * 3} ${-20 - i * 4} ${-64 - i * 2} ${-8 - i * 3} M118 108 q${34 + i * 3} ${-20 - i * 4} ${64 + i * 2} ${-8 - i * 3}" stroke="#4e9d63" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('') +
        `<circle cx="110" cy="112" r="5" fill="#8a6a4a"/><circle cx="124" cy="108" r="5" fill="#8a6a4a"/>` +
        `<path d="M430 174 l34 -62 34 62 Z" fill="#ef7373"/><path d="M430 174 l34 -62 8 62 Z" fill="#fff2e0"/><path d="M464 112 v64" stroke="#8b6a4c" stroke-width="4"/>` +
        `<rect x="494" y="186" width="70" height="8" rx="4" fill="#b98f6a"/><path d="M496 194 l66 -8 M500 196 l60 -12" stroke="#e8a07e" stroke-width="5"/>` +
        `<circle cx="580" cy="204" r="12" fill="#f4c85f"/><path d="M580 192 q10 -8 18 0 M570 206 q-8 -6 -14 0" stroke="#fff" stroke-width="3" fill="none"/>` +
        `<path d="M250 54 q8 -8 16 0 q8 -8 16 0 M300 76 q6 -6 12 0 q6 -6 12 0" stroke="#fff" stroke-width="2" fill="none" opacity=".9"/>` + vignette;
    } else if (k === 'neon') {
      set(0, '#1d1647'); set(.6, '#4b2d78'); set(1, '#8a3f7e');
      const towers = Array.from({ length: 13 }, (_, i) => {
        const x = i * 50 - 6, h = 62 + ((i * 47) % 78);
        return `<rect x="${x}" y="${188 - h}" width="44" height="${h}" fill="#1d1945"/><rect x="${x + 3}" y="${188 - h}" width="38" height="3" fill="${i % 2 ? '#6a4b9c' : '#4b3c86'}"/>` +
          Array.from({ length: Math.floor(h / 18) }, (_, j) => `<rect x="${x + 6 + (j % 2) * 16}" y="${198 - h + j * 18}" width="8" height="6" rx="1" fill="${(i + j) % 3 ? '#59e7d4' : '#ff76b3'}" opacity="${(i + j) % 4 ? .85 : .45}"/>`).join('');
      }).join('');
      body =
        `<circle cx="500" cy="50" r="70" fill="url(#${sun})" opacity=".35"/>` + towers +
        `<rect y="188" width="640" height="52" fill="#151233"/>` +
        `<rect x="46" y="44" width="146" height="38" rx="9" fill="#241a52" stroke="#ff5fa2" stroke-width="3.5"/><text x="119" y="70" font-size="19" fill="#ffb0d4" text-anchor="middle" font-family="sans-serif" font-weight="bold">互动城夜市</text>` +
        `<rect x="474" y="82" width="112" height="30" rx="7" fill="#211a4c" stroke="#55f0d0" stroke-width="3"/><text x="530" y="103" font-size="14" fill="#a9ffe9" text-anchor="middle" font-family="sans-serif" letter-spacing="2">ONLINE</text>` +
        `<path d="M40 200 h560 M30 216 h580" stroke="#57f2d3" stroke-width="2" opacity=".55"/>` +
        Array.from({ length: 9 }, (_, i) => `<rect x="${i * 74 + 12}" y="${196 + (i % 3) * 8}" width="42" height="2" fill="${i % 2 ? '#ff6fae' : '#63f0dc'}" opacity=".5"/>`).join('') +
        Array.from({ length: 8 }, (_, i) => `<circle class="home-twinkle" cx="${(i * 173 + 33) % 640}" cy="${40 + (i * 61) % 130}" r="${i % 2 ? 1.6 : 2.4}" fill="#fff" opacity=".8" style="animation-delay:${(i * .35).toFixed(1)}s"/>`).join('') + vignette;
    } else if (k === 'night') {
      set(0, '#0e1a3f'); set(.62, '#2b3568'); set(1, '#db8a6a');
      const stars = Array.from({ length: 46 }, (_, i) => `<circle class="home-twinkle" cx="${(i * 89 + 23) % 640}" cy="${(i * 41 + 9) % 108}" r="${i % 4 ? 1.1 : 2}" fill="#fff" opacity="${i % 3 ? .6 : .95}" style="animation-delay:${(i * .2).toFixed(1)}s"/>`).join('');
      const sky = Array.from({ length: 15 }, (_, i) => {
        const x = i * 44 - 4, h = 52 + ((i * 31) % 86);
        return `<rect x="${x}" y="${186 - h}" width="40" height="${h}" fill="#1a2852"/>` +
          (i % 3 === 0 ? `<path d="M${x + 20} ${186 - h} l-6 -14 h12 Z" fill="#1a2852"/>` : '') +
          Array.from({ length: Math.floor(h / 18) }, (_, j) => `<rect x="${x + 6 + (j % 2) * 15}" y="${194 - h + j * 18}" width="7" height="6" rx="1" fill="#ffd98a" opacity="${(i + j) % 3 ? .8 : .35}"/>`).join('');
      }).join('');
      body =
        `<circle cx="548" cy="50" r="60" fill="url(#${sun})" opacity=".5"/><circle cx="548" cy="50" r="22" fill="#fff5cf"/><circle cx="556" cy="44" r="20" fill="#16234c" opacity=".88"/>` + stars + sky +
        `<rect y="186" width="640" height="54" fill="#192342"/>` +
        `<path d="M0 198 q160 18 320 0 t320 0" stroke="#3b4b7c" stroke-width="3" fill="none"/>` +
        Array.from({ length: 12 }, (_, i) => `<path class="home-wave" d="M${i * 58} ${216 + (i % 3) * 6} q18 -4 36 0" stroke="#f5c67c" stroke-width="1.6" fill="none" opacity=".5" style="animation-delay:${(i * .4).toFixed(1)}s"/>`).join('') +
        `<path d="M80 186 v-24 M600 186 v-24" stroke="#39456f" stroke-width="3"/><circle cx="80" cy="160" r="7" fill="#ffd98a" opacity=".9"/><circle cx="600" cy="160" r="7" fill="#ffd98a" opacity=".9"/>` +
        `<circle cx="80" cy="160" r="20" fill="#ffd98a" opacity=".08"/><circle cx="600" cy="160" r="20" fill="#ffd98a" opacity=".08"/>` + vignette;
    } else if (k === 'peach') {
      set(0, '#ffd3e2'); set(.55, '#ffe8df'); set(1, '#fff8e4');
      const blossom = (x, y, big) => {
        let out = '';
        const count = big ? 22 : 16, rr = big ? 58 : 42;
        for (let i = 0; i < count; i++) {
          const a = i * 2.399, d = Math.sqrt(i / count) * rr;
          const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d * .7;
          out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${3 + (i % 5) * 1.6}" fill="${i % 3 ? '#ffc4d7' : '#ffe0ea'}" opacity=".95"/>`;
        }
        return out;
      };
      body =
        `<circle cx="520" cy="54" r="60" fill="url(#${sun})" opacity=".7"/>` +
        `<path d="M0 158 q150 -46 300 -8 q170 -50 340 -10 v100 H0 Z" fill="#d7e5b8"/>` +
        `<path d="M0 186 q170 -30 330 0 q160 -26 310 0 v54 H0 Z" fill="#c3dca4"/>` +
        `<path d="M92 200 V132 M92 160 q-28 -14 -34 -38 M92 152 q28 -16 34 -40" stroke="#9a6c56" stroke-width="9" fill="none" stroke-linecap="round"/>` + blossom(92, 126, true) +
        `<path d="M552 198 V136 M552 162 q-24 -12 -30 -34 M552 156 q26 -12 32 -34" stroke="#9a6c56" stroke-width="8" fill="none" stroke-linecap="round"/>` + blossom(552, 130, false) +
        Array.from({ length: 5 }, (_, i) => `<ellipse cx="${250 + i * 32}" cy="${218 + (i % 2) * 8}" rx="25" ry="7" fill="#eee4cd"/>`).join('') +
        `<rect x="196" y="186" width="88" height="7" rx="3" fill="#b98a63"/><rect x="204" y="193" width="6" height="18" fill="#b98a63"/><rect x="270" y="193" width="6" height="18" fill="#b98a63"/>` +
        `<path d="M310 196 v-22 M360 196 v-22" stroke="#8a6a55" stroke-width="2"/><circle cx="310" cy="170" r="10" fill="#f2a3b8"/><circle cx="360" cy="170" r="10" fill="#f2a3b8"/>` +
        Array.from({ length: 18 }, (_, i) => `<circle class="home-petal" cx="${(i * 97 + 31) % 640}" cy="${(i * 67 + 12) % 200}" r="${2 + (i % 3)}" fill="#ffb9d0" opacity=".9" style="animation-delay:${(i * .35).toFixed(1)}s"/>`).join('') + vignette;
    } else if (k === 'snow') {
      set(0, '#bcd9ee'); set(.6, '#e2f0f8'); set(1, '#fbfdff');
      const flakes = Array.from({ length: 52 }, (_, i) => `<circle class="home-petal" cx="${(i * 71 + 17) % 640}" cy="${(i * 43 + 11) % 224}" r="${i % 5 ? 1.5 : 2.7}" fill="#fff" opacity=".95" style="animation-delay:${(i * .18).toFixed(1)}s"/>`).join('');
      const pine = (x, y) => `<path d="M${x} ${y} l-26 42 h52 Z M${x} ${y - 22} l-20 34 h40 Z M${x} ${y - 42} l-14 26 h28 Z" fill="#4f8073"/><path d="M${x} ${y - 42} l-14 26 h28 Z" fill="#f4fbff" opacity=".85"/><rect x="${x - 3}" y="${y + 40}" width="6" height="16" fill="#7a5c45"/>`;
      body =
        `<circle cx="126" cy="50" r="58" fill="url(#${sun})" opacity=".8"/><circle cx="126" cy="50" r="17" fill="#fff6d2" opacity=".8"/>` +
        `<path d="M0 176 q160 -34 320 -4 q160 -34 320 -4 v72 H0 Z" fill="#dcebf5"/>` +
        `<path d="M0 204 q170 -26 330 0 q160 -22 310 0 v36 H0 Z" fill="#f4fafe"/>` + flakes + pine(66, 124) + pine(578, 112) +
        `<rect x="410" y="144" width="132" height="70" rx="4" fill="#96735c"/><path d="M398 148 l78 -44 78 44 Z" fill="#f7fcff"/><path d="M398 148 l78 -44 78 44" stroke="#d5e6f1" stroke-width="3" fill="none"/>` +
        `<rect x="452" y="164" width="36" height="34" rx="3" fill="#ffd98a"/><path d="M470 164 v34 M452 181 h36" stroke="#a87c5e" stroke-width="2.5"/>` +
        `<rect x="500" y="106" width="12" height="24" fill="#8b6a56"/><path class="home-smoke" d="M506 104 q-12 -16 4 -28 q14 -12 0 -24" stroke="#fff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>` +
        `<path d="M236 216 h168 M250 226 h150" stroke="#b9d2e2" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M292 230 q6 -12 14 -8 q8 4 10 12 M322 232 q6 -12 14 -8 q8 4 10 12" stroke="#b9d2e2" stroke-width="3" fill="none"/>` + vignette;
    }

    return `<svg viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs.join('')}<rect width="640" height="240" fill="url(#${g})"/>${body}</svg>`;
  }

  /* ---------- 形象选择组件 ---------- */
  function selectHTML(key, label, list, current) {
    return `<label class="av-field"><span>${label}</span><select data-av="${key}">${list.map(x => `<option value="${x.id}" ${x.id === current ? 'selected' : ''}>${x.flag ? x.flag + ' ' : ''}${x.name}${x.desc ? ' · ' + x.desc : ''}</option>`).join('')}</select></label>`;
  }
  function builderHTML(currentId, rootId) {
    const p = parse(currentId) || { nation: 'cn', age: 'young', gender: 'f' };
    const id = makeId(p.nation, p.age, p.gender);
    return `<div class="av-builder" id="${rootId}">
      <div class="av-preview">${avatarHTML(id, { size: 92 })}<div class="av-preview-name" data-role="desc">${describe(id)}</div></div>
      <div class="av-controls">
        ${selectHTML('nation', '国家 / 地区', NATIONS, p.nation)}
        <div class="av-field-row">${selectHTML('age', '年龄', AGES, p.age)}${selectHTML('gender', '性别', GENDERS, p.gender)}</div>
        <div class="av-presets" data-role="presets">${AVATAR_PRESETS.map(a => `<button type="button" class="av-preset ${a === id ? 'active' : ''}" data-preset="${a}" title="${describe(a)}">${avatarHTML(a, { size: 34 })}</button>`).join('')}</div>
      </div>
    </div>`;
  }
  function initBuilder(root, onChange) {
    if (!root) return { get: () => '', set: () => {} };
    const val = k => root.querySelector(`[data-av="${k}"]`)?.value || (k === 'nation' ? 'cn' : k === 'age' ? 'young' : 'f');
    function get() { return makeId(val('nation'), val('age'), val('gender')); }
    function set(id, silent) {
      const p = parse(id) || { nation: 'cn', age: 'young', gender: 'f' };
      ['nation', 'age', 'gender'].forEach(k => { const el = root.querySelector(`[data-av="${k}"]`); if (el) el.value = p[k]; });
      const finalId = makeId(p.nation, p.age, p.gender);
      const preview = root.querySelector('.av-preview');
      if (preview) preview.innerHTML = avatarHTML(finalId, { size: 92 }) + `<div class="av-preview-name" data-role="desc">${describe(finalId)}</div>`;
      root.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('active', b.dataset.preset === finalId));
      if (!silent && onChange) onChange(finalId);
    }
    root.addEventListener('change', e => { if (e.target.dataset.av) set(get()); });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-preset]');
      if (b) set(b.dataset.preset);
    });
    return { get, set };
  }

  global.NineAvatar = {
    NATIONS, AGES, GENDERS, HOME_OUTFITS, AVATAR_PRESETS,
    parse, makeId, describe, avatarSVG, avatarHTML, sceneSVG,
    builderHTML, initBuilder,
    isNew: id => !!parse(id)
  };
})(window);
