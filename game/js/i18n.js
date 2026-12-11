/* 互动城市 · 多语言界面层（中文 / 日本語 / 한국어 / English） */
(function () {
  'use strict';

  const LANG_KEY = 'interactive_city_lang';
  const SUPPORTED = ['zh', 'ja', 'ko', 'en'];
  const HTML_LANG = { zh: 'zh-CN', ja: 'ja', ko: 'ko', en: 'en' };
  const LABELS = { zh: '中文', ja: '日本語', ko: '한국어', en: 'English' };
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];

  // 关键术语统一译法，覆盖机器翻译结果
  const OVERRIDES = {
    ja: {
      '互动城市': 'インタラクティブシティ', '互动币': 'インタラクティブコイン', '新篇章': '新章',
      '中心城区': '中心街', '渔场': '釣り場', '种植园': '庭園', '背包仓库': 'バッグ・倉庫',
      '交易市场': 'マーケット', '我的家园': 'マイホーム', '寻人启事': '人探し', '婚姻殿堂': '結婚ホール',
      '好友私聊': 'フレンドチャット', '任务成就': 'クエスト・実績', '骰子馆': 'サイコロ館',
      '时时乐透': '宝くじ', '矿区淘金': '鉱山・淘金', '幸运转盘': 'ラッキーホイール',
      '商店': 'ショップ', '风云榜': 'ランキング', '管理控制台': '管理コンソール',
      '甩竿': 'キャスト', '拉竿': '釣り上げる', '出城': '街へ出る', '今日出城': '今日街へ出る',
      '居民': '住民', '好感度': '好感度', '互动': 'インタラクション'
    },
    ko: {
      '互动城市': '인터랙티브 시티', '互动币': '인터랙티브 코인', '新篇章': '새로운 장',
      '中心城区': '중심 구역', '渔场': '낚시터', '种植园': '정원', '背包仓库': '가방·창고',
      '交易市场': '거래 시장', '我的家园': '내 집', '寻人启事': '사람 찾기', '婚姻殿堂': '결혼 홀',
      '好友私聊': '친구 채팅', '任务成就': '퀘스트·업적', '骰子馆': '주사위관',
      '时时乐透': '복권', '矿区淘金': '광산·사금 채취', '幸运转盘': '럭키 휠',
      '商店': '상점', '风云榜': '랭킹', '管理控制台': '관리 콘솔',
      '甩竿': '캐스팅', '拉竿': '낚아올리기', '出城': '외출', '今日出城': '오늘 외출',
      '居民': '주민', '好感度': '호감도', '互动': '상호작용'
    },
    en: {
      '互动城市': 'Interactive City', '互动币': 'City Coins', '新篇章': 'New Chapter',
      '中心城区': 'Downtown', '渔场': 'Fishing Spot', '种植园': 'Garden', '背包仓库': 'Bag & Storage',
      '交易市场': 'Marketplace', '我的家园': 'My Home', '寻人启事': 'Find Someone', '婚姻殿堂': 'Marriage Hall',
      '好友私聊': 'Friends & Chat', '任务成就': 'Quests & Achievements', '骰子馆': 'Dice House',
      '时时乐透': 'Daily Lottery', '矿区淘金': 'Mine & Panning', '幸运转盘': 'Lucky Wheel',
      '商店': 'Shop', '风云榜': 'Leaderboard', '管理控制台': 'Admin Console',
      '甩竿': 'Cast', '拉竿': 'Reel In', '出城': 'Go Out', '今日出城': "Today's Outing",
      '居民': 'Resident', '好感度': 'Affinity', '互动': 'Interaction'
    }
  };
  Object.assign(OVERRIDES, window.IC_I18N_OVERRIDES || {});

  let lang = localStorage.getItem(LANG_KEY) || 'zh';
  const urlLang = new URLSearchParams(location.search).get('lang');
  if (SUPPORTED.includes(urlLang)) { lang = urlLang; localStorage.setItem(LANG_KEY, lang); }
  if (!SUPPORTED.includes(lang)) lang = 'zh';
  const dict = window.IC_I18N_DICT || {};
  const textOrig = new WeakMap();
  const attrOrig = new WeakMap();
  const selfText = new WeakMap();
  const selfAttr = new WeakMap();
  let locked = false;
  let originalTitle = document.title;

  // 把本模块自己写入 DOM 的值记录下来，监听器据此忽略自身改动
  function setNodeText(node, value) {
    locked = true;
    node.nodeValue = value;
    selfText.set(node, value);
    locked = false;
  }
  function setNodeAttr(node, name, value) {
    locked = true;
    node.setAttribute(name, value);
    let store = selfAttr.get(node);
    if (!store) { store = {}; selfAttr.set(node, store); }
    store[name] = value;
    locked = false;
  }

  function lookup(text) {
    if (!text) return text;
    const over = OVERRIDES[lang];
    if (over && Object.prototype.hasOwnProperty.call(over, text)) return over[text];
    const d = dict[lang];
    return (d && Object.prototype.hasOwnProperty.call(d, text)) ? d[text] : text;
  }

  function t(text) {
    if (lang === 'zh' || !text || !/[\u4e00-\u9fff]/.test(text)) return text;
    const trimmed = text.trim();
    const exact = lookup(trimmed);
    if (exact !== trimmed) return text.replace(trimmed, exact);
    return text.replace(/[\u4e00-\u9fff]+/g, run => lookup(run));
  }

  function translateTextNode(node) {
    const v = node.nodeValue;
    if (!v || !/[\u4e00-\u9fff]/.test(v)) return;
    if (!textOrig.has(node)) textOrig.set(node, v);
    const nv = t(textOrig.get(node));
    if (nv !== v) setNodeText(node, nv);
  }

  function translateElement(el) {
    let store = attrOrig.get(el);
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (!v || !/[\u4e00-\u9fff]/.test(v)) continue;
      if (!store) { store = {}; attrOrig.set(el, store); }
      if (store[a] === undefined) store[a] = v;
      const nv = t(store[a]);
      if (nv !== v) setNodeAttr(el, a, nv);
    }
  }

  function walk(root) {
    if (!root || root.nodeType === 9 && !document.body) return;
    const filter = {
      acceptNode(n) {
        if (n.nodeType === 1) {
          if (n.closest('.lang-switch') || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    };
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, filter);
    let n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) translateTextNode(n);
      else translateElement(n);
    }
    if (root.nodeType === 1) translateElement(root);
  }

  function setTitle() {
    locked = true;
    document.title = lang === 'zh' ? originalTitle : t(originalTitle);
    locked = false;
  }

  function applyAll() {
    locked = true;
    for (const el of [document.body, document.head]) {
      if (!el) continue;
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
        acceptNode(n) {
          if (n.nodeType === 1 && (n.closest('.lang-switch') || n.tagName === 'SCRIPT' || n.tagName === 'STYLE')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      let n;
      while ((n = tw.nextNode())) {
        if (n.nodeType === 3 && textOrig.has(n)) setNodeText(n, textOrig.get(n));
      }
    }
    for (const el of document.querySelectorAll('*')) {
      const store = attrOrig.get(el);
      if (!store) continue;
      for (const a of ATTRS) if (store[a] !== undefined) setNodeAttr(el, a, store[a]);
    }
    locked = false;
    walk(document.body);
    setTitle();
    document.documentElement.lang = HTML_LANG[lang];
    document.querySelectorAll('.lang-switch select').forEach(s => { s.value = lang; });
  }

  function setLang(next) {
    if (!SUPPORTED.includes(next)) return;
    lang = next;
    localStorage.setItem(LANG_KEY, lang);
    applyAll();
    window.dispatchEvent(new CustomEvent('city-languagechange', { detail: { lang } }));
  }

  function switcherHost() {
    const visible = id => { const el = document.getElementById(id); return el && !el.classList.contains('hidden'); };
    if (visible('app') || visible('adminApp')) return document.querySelector('.top-actions');
    if (visible('startScreen')) return document.querySelector('.start-inner');
    if (visible('lockScreen')) return document.querySelector('.lock-card');
    return document.querySelector('.top-actions') || document.querySelector('.start-inner') || document.querySelector('.lock-card') || document.body;
  }

  function mountSwitcher() {
    let wrap = document.querySelector('.lang-switch');
    if (!wrap) {
      wrap = document.createElement('label');
      wrap.className = 'lang-switch';
      wrap.setAttribute('aria-label', 'Language');
      const globe = document.createElement('span');
      globe.className = 'lang-globe';
      globe.textContent = '🌐';
      const sel = document.createElement('select');
      sel.className = 'lang-select';
      SUPPORTED.forEach(code => {
        const o = document.createElement('option');
        o.value = code;
        o.textContent = LABELS[code];
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => setLang(sel.value));
      wrap.appendChild(globe);
      wrap.appendChild(sel);
    }
    const host = switcherHost();
    if (host && wrap.parentNode !== host) host.insertBefore(wrap, host.firstChild);
    wrap.querySelector('select').value = lang;
  }

  function boot() {
    mountSwitcher();
    applyAll();
    const observer = new MutationObserver(muts => {
      if (locked) return;
      // 一次回调里可能包含多次连续写入（还原原文 → 写入译文），先整批判定哪些节点是自己的改动
      const ownNodes = new Set(), ownEls = new Set();
      for (const m of muts) {
        if (m.type === 'characterData' && selfText.get(m.target) === m.target.nodeValue) ownNodes.add(m.target);
        else if (m.type === 'attributes') {
          const own = selfAttr.get(m.target);
          if (own && own[m.attributeName] === m.target.getAttribute(m.attributeName)) ownEls.add(m.target);
        }
      }
      ownNodes.forEach(n => selfText.delete(n));
      ownEls.forEach(el => {
        const own = selfAttr.get(el);
        if (own) for (const a of ATTRS) if (own[a] === el.getAttribute(a)) delete own[a];
      });
      for (const m of muts) {
        if (ownNodes.has(m.target) || ownEls.has(m.target)) continue;
        if (m.type === 'childList') {
          m.addedNodes.forEach(n => walk(n));
        } else if (m.type === 'characterData') {
          textOrig.delete(m.target);
          translateTextNode(m.target);
        } else if (m.type === 'attributes') {
          const store = attrOrig.get(m.target);
          if (store) delete store[m.attributeName];
          translateElement(m.target);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  window.IC_I18N = { t, setLang, getLang: () => lang, mount: mountSwitcher, supported: SUPPORTED.slice() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
