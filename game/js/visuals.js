/* 互动城市 · 新篇章 — 卡通视觉组件（物品 / 骰子 / 市集） */
(function (global) {
  let seq = 0;
  const uid = p => `${p}${++seq}`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shadow = '<ellipse cx="40" cy="70" rx="25" ry="5" fill="#26345c" opacity=".11"/>';
  const star = (x, y, r, c, delay) => `<path class="viz-spark" style="animation-delay:${delay || 0}s" d="M${x} ${y-r} L${x+r*.32} ${y-r*.32} L${x+r} ${y} L${x+r*.32} ${y+r*.32} L${x} ${y+r} L${x-r*.32} ${y+r*.32} L${x-r} ${y} L${x-r*.32} ${y-r*.32} Z" fill="${c}" opacity=".8"/>`;
  const eyes = (x, y, r) => `<circle cx="${x-r}" cy="${y}" r="2.5" fill="#39435f"/><circle cx="${x+r}" cy="${y}" r="2.5" fill="#39435f"/><circle cx="${x-r-.7}" cy="${y-1}" r=".9" fill="#fff"/><circle cx="${x+r-.7}" cy="${y-1}" r=".9" fill="#fff"/><path d="M${x-3} ${y+5} q3 3 6 0" stroke="#39435f" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.2" fill="#ff9fb0" opacity=".45"/><ellipse cx="${x+18}" cy="${y}" rx="3.6" ry="2.2" fill="#ff9fb0" opacity=".45"/>`;
  function flower(cx, cy, r, petal, core, n) {
    let p = '';
    for (let i = 0; i < (n || 6); i++) {
      const a = i * 360 / (n || 6);
      p += `<ellipse cx="${cx}" cy="${cy-r*.72}" rx="${r*.42}" ry="${r*.6}" fill="${petal}" transform="rotate(${a} ${cx} ${cy})"/>`;
    }
    return p + `<circle cx="${cx}" cy="${cy}" r="${r*.45}" fill="${core}"/><circle cx="${cx-r*.12}" cy="${cy-r*.12}" r="${r*.12}" fill="#fff" opacity=".65"/>`;
  }
  function svg(body, extra) {
    return `<svg class="viz-svg" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ${extra || ''}>${body}</svg>`;
  }
  function backing(gid, tint) {
    return `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint || '#ffffff'}"/><stop offset="1" stop-color="#e9f0ff"/></linearGradient></defs><circle cx="40" cy="40" r="32" fill="url(#${gid})" opacity=".85"/>`;
  }

  function rodArt(kind) {
    const c = kind === 'rod_gold' ? '#f6c959' : kind === 'rod_carbon' ? '#505d76' : '#b8824f';
    const dark = kind === 'rod_gold' ? '#c89425' : kind === 'rod_carbon' ? '#333c52' : '#8a5e35';
    return shadow + `<path d="M14 69 Q34 32 67 13" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M15 68 Q35 32 66 14" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M67 14 q4 20 -2 48" stroke="#8fa6c7" stroke-width="1.6" fill="none"/><path d="M65 62 q-4 7 3 8 q5 0 4 -5" stroke="#8fa6c7" stroke-width="1.6" fill="none"/><circle cx="36" cy="43" r="11" fill="#fff" stroke="${dark}" stroke-width="2.5"/><circle cx="36" cy="43" r="6" fill="${c}"/><circle cx="34" cy="41" r="1.8" fill="#fff" opacity=".9"/>${eyes(36,44,5)}${kind === 'rod_gold' ? star(62, 15, 5, '#ffd76a', .2) + star(20, 30, 4, '#ffd76a', .9) : star(58, 23, 3.5, '#cfe0ff', .4)}`;
  }
  function baitArt(key) {
    if (key === 'bait_lucky') return shadow + `<path d="M40 65 q-2 -19 -12 -26" stroke="#4c9d68" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M28 39 q-9 -14 -18 -3 q-4 14 11 15 q-16 7 -6 19 q12 4 15 -11 q5 16 18 6 q6 -12 -8 -16 q12 -13 1 -20 q-11 -3 -13 10Z" fill="#5fc487" stroke="#3e9b68" stroke-width="1.5"/>${eyes(38, 43, 6)}${blush(30, 49)}${star(62, 20, 4, '#d9f7c9', .3)}`;
    if (key === 'bait_bread') return shadow + `<path d="M16 48 q1 -24 24 -24 q23 0 24 24 q0 12 -24 12 q-24 0 -24 -12Z" fill="#e8b26c" stroke="#b97d3d" stroke-width="2"/><path d="M21 45 q2 -18 19 -18 q17 0 19 18 q-18 8 -38 0Z" fill="#ffe1ab"/>${eyes(40, 42, 7)}${blush(27, 47)}<circle cx="30" cy="53" r="1.5" fill="#c78b4a"/><circle cx="52" cy="55" r="1.5" fill="#c78b4a"/>`;
    const red = key === 'bait_red';
    const c = red ? '#f4707f' : '#f19c86';
    return shadow + `<path d="M16 53 q10 -17 20 -4 q10 13 20 -2 q6 -9 10 -4" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M19 51 q9 -13 17 -2" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/><circle cx="27" cy="45" r="2.6" fill="#fff"/><circle cx="27" cy="45" r="1.3" fill="#39435f"/><circle cx="58" cy="41" r="2.6" fill="#fff"/><circle cx="58" cy="41" r="1.3" fill="#39435f"/><path d="M33 53 q4 4 8 0 M48 53 q4 4 8 0" stroke="#c44e64" stroke-width="1.5" fill="none" stroke-linecap="round"/>${star(65, 22, 4, red ? '#ffd3da' : '#ffe6b8', .5)}`;
  }
  const seedInfo = {
    seed_sunflower: ['#ffcf5c', '#e39b34', 'sunflower'], seed_rose: ['#ff9fb6', '#d86085', 'rose'],
    seed_tulip: ['#c8a7f5', '#8f6fd0', 'tulip'], seed_moon: ['#a8d8ff', '#6f9ddb', 'moon']
  };
  function seedArt(key) {
    const [c, dark, kind] = seedInfo[key] || seedInfo.seed_sunflower;
    const bloom = kind === 'moon' ? `<path d="M40 26 a10 10 0 1 0 7 17 a12 12 0 1 1 -7 -17Z" fill="#fff0b5" stroke="#e2c77e" stroke-width="1"/>` : flower(40, 28, 10, c, '#fff3b0', kind === 'rose' ? 7 : 6);
    return shadow + `<path d="M19 25 q21 -8 42 0 l4 38 q-25 8 -50 0Z" fill="#fffaf0" stroke="${dark}" stroke-width="2"/><path d="M19 25 q21 -8 42 0 l-3 8 q-18 -6 -36 0Z" fill="${c}" opacity=".75"/><circle cx="40" cy="47" r="14" fill="#fff" stroke="${dark}" stroke-width="1.2"/>${bloom}<path d="M40 57 v7" stroke="#5aa870" stroke-width="2"/><text x="40" y="64" font-size="7" text-anchor="middle" fill="#6b7690" font-family="sans-serif">SEEDS</text>${star(66, 22, 4, c, .6)}`;
  }
  function foodArt(key) {
    if (key === 'food_noodle') return shadow + `<path d="M14 43 q2 24 26 24 q24 0 26 -24Z" fill="#f6f8ff" stroke="#6678a0" stroke-width="2"/><path d="M17 43 q23 -8 46 0" stroke="#6678a0" stroke-width="2" fill="none"/><path d="M22 36 q8 -8 16 0 q8 8 16 0" stroke="#f2c35e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 41 q6 -6 12 0 q7 6 14 0" stroke="#f2c35e" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="48" y="18" width="3" height="22" rx="1.5" fill="#b98356" transform="rotate(18 49 29)"/><rect x="54" y="18" width="3" height="22" rx="1.5" fill="#b98356" transform="rotate(-14 55 29)"/>${eyes(40, 52, 7)}${blush(28, 55)}`;
    if (key === 'food_cake') return shadow + `<path d="M17 61 v-20 q23 -8 46 0 v20Z" fill="#ffe3ec" stroke="#e69fb8" stroke-width="2"/><path d="M17 43 q23 -8 46 0 q-6 8 -23 8 q-17 0 -23 -8Z" fill="#fff" stroke="#e69fb8" stroke-width="1.5"/><path d="M24 62 q5 -8 10 0 q6 -8 12 0 q5 -8 10 0" fill="#ffb7cd"/><rect x="38" y="17" width="4" height="15" rx="2" fill="#ffd36b"/><path d="M40 17 q-5 -7 0 -11 q5 4 0 11Z" fill="#ff9d45"/>${eyes(35, 53, 6)}${star(62, 24, 4, '#ffd6e7', .4)}`;
    return shadow + `<path d="M14 49 q1 -23 26 -23 q25 0 26 23 q0 11 -26 11 q-26 0 -26 -11Z" fill="#e9b76f" stroke="#b77d3e" stroke-width="2"/><path d="M20 46 q3 -16 20 -16 q17 0 20 16 q-20 9 -40 0Z" fill="#ffe1ad"/><path d="M26 37 l5 4 M42 33 l-4 6 M54 39 l5 -4" stroke="#c58c4b" stroke-width="2" stroke-linecap="round"/>${eyes(40, 48, 7)}${blush(27, 52)}`;
  }
  function toolArt(key) {
    if (key === 'tool_scissors') return shadow + `<circle cx="24" cy="58" r="9" fill="none" stroke="#6c8ac0" stroke-width="5"/><circle cx="48" cy="58" r="9" fill="none" stroke="#6c8ac0" stroke-width="5"/><path d="M28 51 L55 16 M44 51 L17 16" stroke="#b8c8e2" stroke-width="5" stroke-linecap="round"/><circle cx="37" cy="35" r="4" fill="#ffd36b" stroke="#d3a13d" stroke-width="1.5"/>${star(59, 20, 4, '#dbe8ff', .5)}`;
    if (key === 'tool_auto') return shadow + `<rect x="18" y="22" width="44" height="40" rx="12" fill="#b9cde9" stroke="#6f86ae" stroke-width="2"/><rect x="25" y="29" width="30" height="20" rx="7" fill="#e8f3ff"/><circle cx="33" cy="38" r="3.5" fill="#5574ad"/><circle cx="47" cy="38" r="3.5" fill="#5574ad"/><path d="M35 45 q5 4 10 0" stroke="#5574ad" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M40 22 v-9" stroke="#6f86ae" stroke-width="3"/><circle cx="40" cy="11" r="3" fill="#ffd36b"/><path d="M18 44 h-8 M62 44 h8" stroke="#6f86ae" stroke-width="4" stroke-linecap="round"/>${star(63, 25, 4, '#ffe9a8', .3)}`;
    return shadow + `<path d="M20 31 h27 q7 0 7 7 v18 q0 7 -7 7 H25 q-7 0 -7 -7Z" fill="#8fc5d4" stroke="#4e8fa2" stroke-width="2"/><path d="M27 31 q0 -10 12 -10 q11 0 11 10" fill="none" stroke="#4e8fa2" stroke-width="4"/><path d="M53 38 q13 -5 14 7 l-14 3" fill="#8fc5d4" stroke="#4e8fa2" stroke-width="2"/><path d="M26 60 q-4 6 3 7 q6 0 5 -7" fill="#8fc5d4" stroke="#4e8fa2" stroke-width="2"/>${eyes(36, 44, 6)}<path d="M25 39 q-5 -7 -1 -11" stroke="#9ed8e8" stroke-width="2" fill="none" opacity=".8"/>`;
  }
  function decorArt(key) {
    if (key === 'decor_neon') return shadow + `<rect x="12" y="24" width="56" height="34" rx="7" fill="#27305a"/><rect x="16" y="28" width="48" height="26" rx="5" fill="none" stroke="#61e8f0" stroke-width="2"/><text x="40" y="46" font-size="13" text-anchor="middle" fill="#ffb4e6" font-family="sans-serif" font-weight="bold">互动城</text>${star(18, 20, 4, '#78f0f5', .2)}${star(64, 55, 4, '#ffb4e6', .8)}`;
    if (key === 'decor_clock') return shadow + `<circle cx="40" cy="41" r="24" fill="#fff3d6" stroke="#b9864b" stroke-width="3"/><circle cx="40" cy="41" r="19" fill="#fffdf6" stroke="#e6c79a" stroke-width="1.5"/><path d="M40 41 V29 M40 41 l9 7" stroke="#8a5f3a" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="41" r="2.5" fill="#8a5f3a"/><path d="M28 20 q12 -8 24 0" stroke="#b9864b" stroke-width="4" fill="none" stroke-linecap="round"/>${star(63, 26, 4, '#ffd98a', .5)}`;
    return shadow + `<path d="M31 27 h18 l-3 10 q10 7 10 19 q0 12 -16 12 q-16 0 -16 -12 q0 -12 10 -19Z" fill="#a9d5e8" stroke="#5c93ac" stroke-width="2"/><path d="M31 30 q9 5 18 0" stroke="#5c93ac" stroke-width="1.5" fill="none"/><path d="M40 37 v-15 M40 27 q-8 -9 -13 -2 q7 7 13 2 M40 27 q8 -9 13 -2 q-7 7 -13 2" stroke="#5ba86e" stroke-width="2" fill="none"/>${flower(27, 23, 6, '#ff9fb6', '#ffe08a', 5)}${flower(53, 25, 6, '#c4a3f2', '#ffe08a', 5)}`;
  }
  function specialArt(key) {
    if (key === 'special_dice') return shadow + `<g transform="rotate(-8 40 42)"><rect x="18" y="20" width="44" height="44" rx="12" fill="#ffe6a2" stroke="#d7a64b" stroke-width="2.5"/><rect x="23" y="25" width="34" height="34" rx="9" fill="#fff8e0"/><circle cx="32" cy="34" r="4" fill="#e39b45"/><circle cx="48" cy="34" r="4" fill="#e39b45"/><circle cx="40" cy="50" r="4" fill="#e39b45"/></g>${star(63, 22, 5, '#ffe08a', .2)}${star(17, 55, 4, '#ffe08a', .9)}`;
    if (key === 'special_expand_big') return shadow + `<rect x="14" y="27" width="52" height="36" rx="7" fill="#c9a3f2" stroke="#8c65b8" stroke-width="2"/><path d="M14 39 h52" stroke="#8c65b8" stroke-width="2"/><rect x="34" y="24" width="12" height="8" rx="3" fill="#e5cdf9" stroke="#8c65b8" stroke-width="1.5"/><text x="40" y="56" font-size="15" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="bold">+30</text>${star(63, 24, 4, '#ead7ff', .4)}`;
    return shadow + `<path d="M15 30 q25 -8 50 0 l-3 33 q-22 6 -44 0Z" fill="#f0c98f" stroke="#b98b50" stroke-width="2"/><path d="M15 30 q25 -8 50 0 l-5 8 q-20 -6 -40 0Z" fill="#ffdfae"/><path d="M36 24 h8 v24 h-8Z M28 32 h24 v8 h-24Z" fill="#8bbf91"/><text x="40" y="59" font-size="10" text-anchor="middle" fill="#a46f3c" font-family="sans-serif" font-weight="bold">+10</text>${star(64, 25, 4, '#ffe3ae', .6)}`;
  }
  const fishInfo = {
    fish_crucian: ['#9fd4e8', '#5e9fbf', ''], fish_carp: ['#f2a46c', '#cf6d3d', ''],
    fish_gold: ['#ffd767', '#e5a12e', ''], fish_koi: ['#fff3ea', '#e8796f', 'koi'],
    fish_dragon: ['#f9c74f', '#c98b1d', 'dragon'], fish_boot: ['#9b7357', '#6e4c34', 'boot'], fish_can: ['#c6d0dc', '#8795a8', 'can']
  };
  function fishArt(key) {
    const [c, dark, kind] = fishInfo[key] || fishInfo.fish_crucian;
    if (kind === 'boot') return shadow + `<path d="M26 18 h20 v31 q0 8 15 9 q8 1 8 8 H22 q-6 -12 -2 -25Z" fill="${c}" stroke="${dark}" stroke-width="2"/><path d="M20 57 h49" stroke="${dark}" stroke-width="5" stroke-linecap="round"/><path d="M30 23 h11 M30 31 h11" stroke="#d9b795" stroke-width="2"/>${star(62, 20, 4, '#dbe6f0', .5)}`;
    if (kind === 'can') return shadow + `<rect x="23" y="20" width="34" height="43" rx="6" fill="${c}" stroke="${dark}" stroke-width="2"/><ellipse cx="40" cy="21" rx="17" ry="5" fill="#e7edf4" stroke="${dark}" stroke-width="2"/><path d="M26 37 h28 M26 46 h28" stroke="${dark}" stroke-width="2" opacity=".5"/><path d="M34 32 q6 -5 12 0" stroke="${dark}" stroke-width="2" fill="none"/>${eyes(40, 42, 6)}`;
    const extra = kind === 'dragon' ? `<path d="M25 33 q-8 -13 3 -20 q-2 12 8 13" fill="#f9c74f" stroke="#c98b1d" stroke-width="1.5"/><path d="M54 28 q6 -10 12 -8 q-4 6 -2 11" fill="#f9c74f" stroke="#c98b1d" stroke-width="1.5"/>` : '';
    const spots = kind === 'koi' ? `<ellipse cx="34" cy="34" rx="6" ry="4" fill="#e8796f" opacity=".8"/><ellipse cx="50" cy="48" rx="5" ry="3.5" fill="#e8796f" opacity=".8"/>` : kind === 'dragon' ? `<path d="M30 37 l6 -5 l5 6 l6 -5 l5 6" stroke="#c98b1d" stroke-width="2" fill="none"/>` : `<path d="M28 46 q10 -5 20 -2" stroke="${dark}" stroke-width="1.5" fill="none" opacity=".6"/>`;
    return shadow + extra + `<path d="M17 43 q13 -20 34 -11 q10 4 11 10 q-1 7 -11 11 q-21 9 -34 -10Z" fill="${c}" stroke="${dark}" stroke-width="2"/><path d="M58 41 l14 -11 q-4 12 -3 14 q-1 3 3 14Z" fill="${dark}" opacity=".9"/><path d="M34 52 q4 9 11 5" fill="${dark}" opacity=".65"/>${spots}<circle cx="29" cy="40" r="4.5" fill="#fff"/><circle cx="30" cy="40" r="2.3" fill="#39435f"/><circle cx="29.2" cy="39.2" r=".9" fill="#fff"/><path d="M22 43 q3 3 6 0" stroke="${dark}" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="67" cy="25" r="3" fill="#e9f6ff" opacity=".8"/><circle cx="72" cy="18" r="2" fill="#e9f6ff" opacity=".6"/>${kind === 'dragon' ? star(64, 20, 5, '#ffe8a0', .3) : ''}`;
  }
  const cropInfo = {
    crop_sunflower: ['#ffcf5c', '#a96d2b', 8], crop_rose: ['#ff8fae', '#cf5a7e', 8],
    crop_tulip: ['#c49cf0', '#8a63bd', 6], crop_moon: ['#d9edff', '#8fb9e6', 6]
  };
  function cropArt(key) {
    const [petal, core, n] = cropInfo[key] || cropInfo.crop_sunflower;
    const moon = key === 'crop_moon';
    return shadow + `<path d="M40 66 V42" stroke="#5eaa72" stroke-width="3.5" stroke-linecap="round"/><path d="M40 58 q-15 -8 -18 2 q9 8 18 -2 M40 53 q14 -8 18 1 q-9 8 -18 -1" fill="#7cc48a" stroke="#54a26a" stroke-width="1"/>` +
      (moon ? `<path d="M40 18 a15 15 0 1 0 10 26 a17 17 0 1 1 -10 -26Z" fill="#fff4c2" stroke="#a9cdea" stroke-width="1.5"/>${star(61, 24, 5, '#fff2b8', .3)}${star(20, 31, 4, '#e9f6ff', .8)}` : flower(40, 31, 16, petal, core, n) + `<circle cx="35" cy="27" r="3" fill="#fff" opacity=".25"/>`);
  }

  function itemArt(key, opts) {
    const it = typeof ITEMS !== 'undefined' ? ITEMS[key] : null;
    const cat = it ? it.cat : 'special';
    const gid = uid('vi');
    let body = backing(gid, (opts && opts.tint) || '#ffffff');
    switch (cat) {
      case 'rod': body += rodArt(key); break;
      case 'bait': body += baitArt(key); break;
      case 'seed': body += seedArt(key); break;
      case 'food': body += foodArt(key); break;
      case 'tool': body += toolArt(key); break;
      case 'decor': body += decorArt(key); break;
      case 'special': body += specialArt(key); break;
      case 'fish': body += fishArt(key); break;
      case 'crop': body += cropArt(key); break;
      default: body += specialArt(key);
    }
    const size = opts && opts.size;
    return `<span class="viz-item" ${size ? `style="width:${size}px;height:${size}px"` : ''}>${svg(body)}</span>`;
  }

  const pipPos = {
    1: [[40, 40]], 2: [[27, 27], [53, 53]], 3: [[26, 26], [40, 40], [54, 54]],
    4: [[27, 27], [53, 27], [27, 53], [53, 53]], 5: [[27, 27], [53, 27], [40, 40], [27, 53], [53, 53]],
    6: [[27, 23], [53, 23], [27, 40], [53, 40], [27, 57], [53, 57]]
  };
  function dieFace(value, side) {
    const v = Math.max(1, Math.min(6, parseInt(value) || 1));
    const gid = uid('die');
    const warm = side === 'op';
    const fill = warm ? '#ffd9c1' : '#d6e5ff';
    const edge = warm ? '#e99b72' : '#7d9edb';
    const pip = warm ? '#dd7652' : '#5678bb';
    const pips = (pipPos[v] || pipPos[1]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${pip}"/><circle cx="${x-2}" cy="${y-2}" r="2" fill="#fff" opacity=".5"/>`).join('');
    return `<div class="die viz-die ${warm ? 'house' : 'mine'}">${svg(`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${fill}"/></linearGradient></defs><g transform="rotate(${warm ? 7 : -7} 40 40)"><rect x="10" y="10" width="60" height="60" rx="16" fill="url(#${gid})" stroke="${edge}" stroke-width="3"/><rect x="16" y="14" width="48" height="18" rx="9" fill="#fff" opacity=".45"/>${pips}<path d="M22 18 q12 -6 26 -2" stroke="#fff" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/></g>${star(68, 13, 4, warm ? '#ffd9b0' : '#cfe2ff', .4)}`)}</div>`;
  }

  function storageArt(kind) {
    const gid = uid('st');
    if (kind === 'warehouse') return `<svg class="viz-banner-svg" viewBox="0 0 480 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e8"/><stop offset="1" stop-color="#f1e4cd"/></linearGradient></defs><rect width="480" height="120" rx="18" fill="url(#${gid})"/><path d="M20 104 h440" stroke="#c9ad82" stroke-width="6" stroke-linecap="round"/><rect x="36" y="28" width="126" height="76" rx="5" fill="#d2ac78" stroke="#9c7849" stroke-width="3"/><path d="M36 55 h126 M36 80 h126 M99 28 v76" stroke="#9c7849" stroke-width="3"/><rect x="46" y="33" width="30" height="19" rx="3" fill="#f4c98d"/><rect x="106" y="33" width="26" height="19" rx="3" fill="#a9d4c3"/><rect x="46" y="60" width="24" height="17" rx="3" fill="#b9c9e8"/><circle cx="116" cy="69" r="9" fill="#f6d98f"/><rect x="184" y="48" width="78" height="56" rx="7" fill="#e8bd83" stroke="#a97a46" stroke-width="3"/><path d="M184 66 h78" stroke="#a97a46" stroke-width="3"/><rect x="284" y="35" width="70" height="69" rx="6" fill="#f2d6a2" stroke="#b68a54" stroke-width="3"/><path d="M284 58 h70" stroke="#b68a54" stroke-width="3"/><circle cx="319" cy="74" r="13" fill="#fff" stroke="#b68a54" stroke-width="2"/>${eyes(319, 75, 6)}<path d="M382 96 q4 -34 28 -34 q24 0 28 34Z" fill="#9ec8a8" stroke="#6e9c7c" stroke-width="2"/><ellipse cx="410" cy="62" rx="10" ry="13" fill="#c9e6c9" stroke="#6e9c7c" stroke-width="2"/>${star(176, 28, 6, '#fff0bc', .3)}${star(454, 40, 5, '#fff0bc', .9)}</svg>`;
    return `<svg class="viz-banner-svg" viewBox="0 0 480 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3ff"/><stop offset="1" stop-color="#dfe8ff"/></linearGradient></defs><rect width="480" height="120" rx="18" fill="url(#${gid})"/><path d="M20 104 h440" stroke="#c6d1ea" stroke-width="6" stroke-linecap="round"/><path d="M152 34 q88 -22 176 0 v70 q-88 22 -176 0Z" fill="#7994cf" stroke="#4f6ba8" stroke-width="3"/><path d="M164 38 q76 -16 152 0 v22 q-76 -16 -152 0Z" fill="#9db5e6"/><path d="M240 32 v77" stroke="#4f6ba8" stroke-width="3"/><rect x="204" y="62" width="72" height="40" rx="8" fill="#dce8ff" stroke="#4f6ba8" stroke-width="2.5"/><circle cx="240" cy="80" r="10" fill="#ffd36b" stroke="#b98a2e" stroke-width="2"/><path d="M240 74 v6 l4 3" stroke="#b98a2e" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M168 48 q20 -8 34 0 M278 48 q20 -8 34 0" stroke="#e9f0ff" stroke-width="3" fill="none" opacity=".7"/><rect x="70" y="56" width="54" height="46" rx="6" fill="#ffd1a4" stroke="#d39a6a" stroke-width="2.5"/><path d="M70 72 h54" stroke="#d39a6a" stroke-width="2"/><rect x="352" y="58" width="54" height="44" rx="6" fill="#b9e5cf" stroke="#74b99c" stroke-width="2.5"/><path d="M352 74 h54" stroke="#74b99c" stroke-width="2"/>${star(58, 32, 7, '#fff6c9', .2)}${star(424, 30, 6, '#fff6c9', .8)}</svg>`;
  }

  function marketBanner() {
    const gid = uid('mk');
    const flags = ['#ff9fb6', '#ffd36b', '#8fd8b8', '#a9bdf0', '#c9a7f5'].map((c, i) => `<path d="M${62 + i * 104} 26 l34 0 l-17 24Z" fill="${c}" stroke="#fff" stroke-width="1.5"/>`).join('');
    const stall = (x, awning, body) => `<g transform="translate(${x} 0)"><rect x="0" y="60" width="118" height="70" rx="6" fill="${body}" stroke="#a9825c" stroke-width="2.5"/><path d="M-8 60 h134 l-12 -22 H4Z" fill="${awning}" stroke="#a9825c" stroke-width="2"/><path d="M16 38 v-16 M102 38 v-16" stroke="#a9825c" stroke-width="3"/><rect x="16" y="76" width="86" height="12" rx="4" fill="#fff6df"/><path d="M30 88 v42 M88 88 v42" stroke="#a9825c" stroke-width="3"/></g>`;
    return `<svg class="market-banner-svg" viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f7ff"/><stop offset="1" stop-color="#fff5e6"/></linearGradient></defs><rect width="640" height="160" rx="20" fill="url(#${gid})"/><circle cx="548" cy="34" r="22" fill="#ffe08a" opacity=".9"/><path d="M0 132 q160 -16 320 0 q160 -16 320 0 v28 H0Z" fill="#f6e6c8"/><path d="M22 20 H618" stroke="#b58e65" stroke-width="2.5"/>${flags}${stall(72, '#ff9fb6', '#f9e3cf')}${stall(264, '#8fd8b8', '#e4f2e5')}${stall(456, '#a9bdf0', '#e5ecff')}<g transform="translate(118 68)"><circle cx="0" cy="0" r="14" fill="#ffd9b0"/><circle cx="-5" cy="-2" r="2" fill="#4a4a4a"/><circle cx="5" cy="-2" r="2" fill="#4a4a4a"/><path d="M-4 6 q4 4 8 0" stroke="#4a4a4a" stroke-width="1.5" fill="none"/></g><g transform="translate(316 68)"><circle cx="0" cy="0" r="14" fill="#bfe3d0"/><circle cx="-5" cy="-2" r="2" fill="#4a4a4a"/><circle cx="5" cy="-2" r="2" fill="#4a4a4a"/><path d="M-4 6 q4 4 8 0" stroke="#4a4a4a" stroke-width="1.5" fill="none"/></g><g transform="translate(510 68)"><circle cx="0" cy="0" r="14" fill="#c9d8ff"/><circle cx="-5" cy="-2" r="2" fill="#4a4a4a"/><circle cx="5" cy="-2" r="2" fill="#4a4a4a"/><path d="M-4 6 q4 4 8 0" stroke="#4a4a4a" stroke-width="1.5" fill="none"/></g><rect x="244" y="132" width="152" height="24" rx="12" fill="#fff8e8" stroke="#c9a97e" stroke-width="2"/><text x="320" y="149" text-anchor="middle" font-size="14" font-weight="900" fill="#9a7047" font-family="sans-serif" letter-spacing="4">互动城集市</text>${star(46, 96, 7, '#fff4c2', .3)}${star(598, 100, 6, '#fff4c2', .9)}</svg>`;
  }

  function lotteryBanner() {
    const gid = uid('lot');
    const balls = ['7', '0', '8'].map((d, i) => `<g transform="translate(${188 + i * 132} 80)"><circle r="43" fill="#fff" stroke="#f0c86a" stroke-width="5"/><circle r="36" fill="#fff8e4"/><text y="13" text-anchor="middle" font-size="44" font-weight="900" fill="#7a5bbf" font-family="sans-serif">${d}</text><path d="M-22 -22 q14 -10 28 -5" stroke="#fff" stroke-width="5" fill="none" opacity=".9" stroke-linecap="round"/></g>`).join('');
    const coins = [48, 92, 560, 602].map((x, i) => `<circle cx="${x}" cy="${112 + (i % 2) * 18}" r="13" fill="#ffd36b" stroke="#d8a33d" stroke-width="2"/><text x="${x}" y="${117 + (i % 2) * 18}" text-anchor="middle" font-size="12" font-weight="900" fill="#a97822" font-family="sans-serif">G</text>`).join('');
    return `<svg class="viz-banner-svg" viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe4ff"/><stop offset="1" stop-color="#dfe8ff"/></linearGradient></defs><rect width="640" height="160" rx="18" fill="url(#${gid})"/><circle cx="320" cy="80" r="70" fill="#fff" opacity=".35"/>${coins}${balls}<text x="320" y="150" text-anchor="middle" font-size="12" font-weight="900" fill="#8a72bb" font-family="sans-serif" letter-spacing="5">LUCKY 3D LOTTERY</text>${star(118, 36, 9, '#ffe9a8', .2)}${star(522, 40, 10, '#fff2c4', .8)}${star(586, 25, 6, '#e6d7ff', .5)}</svg>`;
  }
  function mineBanner() {
    const gid = uid('mn');
    const spark = (x, y, c, d) => star(x, y, 6, c, d);
    return `<svg class="viz-banner-svg" viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0d8"/><stop offset="1" stop-color="#e4f1ec"/></linearGradient></defs><rect width="640" height="160" rx="18" fill="url(#${gid})"/><path d="M0 126 L130 34 L226 118 L330 22 L470 126 L640 40 V160 H0Z" fill="#c6d8c4"/><path d="M0 140 L150 70 L260 136 L390 62 L520 138 L640 84 V160 H0Z" fill="#9dbd9f"/><path d="M116 160 v-52 a56 56 0 0 1 112 0 v52Z" fill="#7b624e" stroke="#5e4938" stroke-width="4"/><path d="M128 160 v-50 a44 44 0 0 1 88 0 v50Z" fill="#2f2b2b"/><path d="M136 155 v-46 a36 36 0 0 1 72 0 v46Z" fill="#191c21"/><rect x="374" y="108" width="112" height="40" rx="6" fill="#a97a52" stroke="#77533a" stroke-width="3"/><circle cx="394" cy="150" r="10" fill="#5b4636"/><circle cx="466" cy="150" r="10" fill="#5b4636"/><path d="M386 108 q16 -20 34 0 q16 -20 34 0 q16 -20 34 0" fill="#e9c98e" stroke="#b78d55" stroke-width="2"/><path d="M0 146 q160 -16 320 0 q160 -16 320 0 v14 H0Z" fill="#b9dce4"/><path d="M500 160 q16 -26 40 -26 q24 0 40 26Z" fill="#d8c69a" stroke="#9f8d64" stroke-width="2"/><ellipse cx="540" cy="150" rx="26" ry="7" fill="#f0e2b8"/><circle cx="536" cy="145" r="5" fill="#ffd36b"/>${spark(152, 86, '#ffe9a8', .2)}${spark(420, 102, '#c9f2ff', .7)}${spark(566, 128, '#fff0a8', 1.2)}</svg>`;
  }
  function wheelBanner() {
    const gid = uid('wh');
    const cols = ['#ff9fb6', '#ffd36b', '#8fd8b8', '#a9bdf0', '#c9a7f5', '#ffb48a'];
    const wedges = cols.map((c, i) => {
      const a1 = -90 + i * 60, a2 = a1 + 60, r = 62;
      const rad = d => d * Math.PI / 180;
      const x1 = 320 + r * Math.cos(rad(a1)), y1 = 84 + r * Math.sin(rad(a1));
      const x2 = 320 + r * Math.cos(rad(a2)), y2 = 84 + r * Math.sin(rad(a2));
      return `<path d="M320 84 L${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z" fill="${c}" stroke="#fff" stroke-width="2.5"/>`;
    }).join('');
    return `<svg class="viz-banner-svg" viewBox="0 0 640 168" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0f6"/><stop offset="1" stop-color="#eaf0ff"/></linearGradient></defs><rect width="640" height="168" rx="18" fill="url(#${gid})"/><g transform="translate(0 4)">${wedges}<circle cx="320" cy="84" r="20" fill="#fff" stroke="#e3b06a" stroke-width="4"/><text x="320" y="90" text-anchor="middle" font-size="17" font-weight="900" fill="#d9904f" font-family="sans-serif">G</text><path d="M320 10 l11 20 h-22Z" fill="#e35d6a" stroke="#fff" stroke-width="2"/></g><g transform="translate(72 96)"><circle r="25" fill="#fff8e0" stroke="#e5c98a" stroke-width="3"/><text y="8" text-anchor="middle" font-size="22" font-family="sans-serif">🎁</text></g><g transform="translate(568 96)"><circle r="25" fill="#fff8e0" stroke="#e5c98a" stroke-width="3"/><text y="8" text-anchor="middle" font-size="22" font-family="sans-serif">🌟</text></g>${star(510, 26, 8, '#ffe9a8', .2)}${star(126, 32, 7, '#ffd6e5', .7)}${star(596, 42, 6, '#d9e6ff', 1.1)}</svg>`;
  }
  function weddingBanner() {
    const gid = uid('wd');
    const petals = Array.from({ length: 16 }, (_, i) => {
      const x = 40 + ((i * 73) % 560), y = 20 + ((i * 47) % 120), c = ['#ffc9d8', '#ffe3a8', '#fff', '#f7b7c9'][i % 4];
      return `<g transform="translate(${x} ${y}) rotate(${i * 37})"><ellipse rx="5" ry="8" fill="${c}" opacity=".85"/></g>`;
    }).join('');
    return `<svg class="viz-banner-svg" viewBox="0 0 640 168" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2f7"/><stop offset="1" stop-color="#eef3ff"/></linearGradient></defs><rect width="640" height="168" rx="18" fill="url(#${gid})"/>${petals}
      <path d="M250 152 V70 a70 70 0 0 1 140 0 V152" fill="none" stroke="#e8b7c6" stroke-width="7"/>
      <path d="M250 152 V70 a70 70 0 0 1 140 0 V152" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>
      <g transform="translate(320 78)"><path d="M0 -22 C-14 -38 -38 -22 0 4 C38 -22 14 -38 0 -22Z" fill="#e8607f" stroke="#fff" stroke-width="3"/><circle cx="0" cy="-6" r="6" fill="#fff4b8"/></g>
      <g transform="translate(320 128)"><circle r="15" fill="#fff" stroke="#e8b7c6" stroke-width="3"/><text y="6" text-anchor="middle" font-size="17" font-family="sans-serif">💍</text></g>
      <text x="320" y="30" text-anchor="middle" font-size="15" font-weight="900" fill="#c47a92" font-family="sans-serif" letter-spacing="3">♥ FOREVER ♥</text>
      ${star(96, 40, 9, '#ffe9a8', .2)}${star(548, 38, 8, '#ffd6e5', .7)}${star(584, 108, 6, '#d9e6ff', 1.1)}${star(60, 118, 7, '#ffe3a8', 1.4)}</svg>`;
  }
  function sellerAvatar(name, size) {
    const nations = NineAvatar ? NineAvatar.NATIONS.map(n => n.id) : ['cn'];
    const ages = NineAvatar ? NineAvatar.AGES.map(a => a.id) : ['young'];
    let h = 0;
    for (let i = 0; i < String(name).length; i++) h = (h * 31 + String(name).charCodeAt(i)) >>> 0;
    const id = NineAvatar ? NineAvatar.makeId(nations[h % nations.length], ages[(h >> 3) % ages.length], (h >> 5) % 2 ? 'm' : 'f') : '';
    return NineAvatar ? NineAvatar.avatarHTML(id, { size: size || 34 }) : `<span class="npc-avatar">🧑</span>`;
  }

  global.NineVisuals = { itemArt, dieFace, storageArt, marketBanner, lotteryBanner, mineBanner, wheelBanner, weddingBanner, sellerAvatar, flower, star, esc };
})(window);
