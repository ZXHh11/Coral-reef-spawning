/* ============================================================
   i18n.js — 三语：DOM 翻译引擎
   简体原文写在 HTML/JS 里，英文靠词典 + 规则替换，香港繁體靠 s2hk 字典转换
   ============================================================ */

const LANG_KEY = 'coral-lab-lang';
let CUR_LANG = 'zh';

function langIsEn() { return CUR_LANG === 'en'; }
function langIsHK() { return CUR_LANG === 'zh-hk'; }
function pick(zh, en) {
  if (CUR_LANG === 'en') return en;
  return langIsHK() ? toHK(zh) : zh;
}

/* 亿 → 英文单位（200亿 = 20 B） */
function enMoney(n) {
  const v = Math.abs(n) * 1e8;
  const f = x => (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1));
  if (v >= 1e12) return f(v / 1e12) + ' T';
  if (v >= 1e9) return f(v / 1e9) + ' B';
  if (v >= 1e6) return f(v / 1e6) + ' M';
  return String(Math.round(v));
}
/* 统一的金额文本：中文「5,000亿」/「15 万亿」，英文「500 B」/「15 T」 */
function M(n) {
  if (langIsEn()) return enMoney(n);
  let out;
  if (Math.abs(n) >= 10000) {
    const v = n / 10000;
    out = (Math.abs(v - Math.round(v)) < 0.005 ? String(Math.round(v)) : v.toFixed(2)) + ' 万亿';
  } else {
    out = fmt(n) + '亿';
  }
  return langIsHK() ? toHK(out) : out;
}

/* ---------------- 词典 ---------------- */
const EN_MAP = new Map();
Object.keys(I18N_EN).forEach(k => EN_MAP.set(normKey(k), I18N_EN[k]));

function normKey(s) {
  // 中文不用空格分词：匹配时直接抹掉所有空白，避免模板换行导致漏译
  return String(s).replace(/\s+/g, '');
}
function hasCJK(s) {
  return /[\u4e00-\u9fa5]/.test(s);
}
function tr(s) {
  if (langIsHK()) return toHK(s);
  const k = normKey(s);
  return EN_MAP.get(k) || s;
}

/* 单位片段：把捕获组里的中文单位换成英文 */
function u(s) {
  return String(s)
    .replace(/小时/g, 'h').replace(/分钟/g, 'min').replace(/秒/g, 's')
    .replace(/分/g, 'min').replace(/天/g, ' days').replace(/米/g, 'm')
    .replace(/\s+/g, ' ').trim();
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function monthName(n) { return MONTHS[Number(n) - 1] || n; }

/* 带数字的动态文本：规则替换 */
const RULES = [
  [/^＋([\d,]+)亿 · (.+)$/, m => `+${M(+m[1].replace(/,/g, ''))} · ${tr(m[2])}`],
  [/^✅ (.+) 探索完成 · $/, m => `✅ ${tr(m[1])} complete · `],
  [/^你守到了 · \+([\d,]+)亿$/, m => `You made it · +${M(+m[1].replace(/,/g, ''))}`],
  [/^🪸 第 (\d+) 次大产卵 · $/, m => `🪸 Spawn run #${m[1]} · `],
  [/^🪸 第 (\d+) 次大产卵 · (.+)$/, m => `🪸 Spawn run #${m[1]} · ${tr(m[2])}`],
  [/^日照 (.+) · 水温 (.+)$/, m => `Daylight ${u(m[1])} · water ${u(m[2])}`],
  [/^水温计：(.+)（已持续 30 天）$/, m => `Thermometer: ${u(m[1])} (stable for 30 days)`],
  [/^潮差：(.+) m$/, m => `Tidal range: ${u(m[1])} m`],
  [/^满月后第 (\d+) 晚$/, m => `Night ${m[1]} after full moon`],
  [/^满月后第 (\d+) 天 · (.+)$/, m => `Day ${m[1]} after full moon · ${tr(m[2])}`],
  [/^(\d+) 月 (\d+) 日$/, m => `${monthName(m[1])} ${Number(m[2])}`],
  [/^第 (\d+) 晚$/, m => `Night ${m[1]}`],
  [/^日落后 (\d+) 小时(?: (\d+) 分)?$/, m => `Sunset +${m[1]}h${m[2] ? ' ' + m[2] + 'm' : ''}`],
  [/^日落后 (\d+) 小时$/, m => `Sunset +${m[1]}h`],
  [/^(\d+) 题 · 全部答对才拿奖励$/, m => `${m[1]} ${m[1] === '1' ? 'question' : 'questions'} · all correct for the reward`],
  [/^\+([\d,]+)亿$/, m => `+${M(+m[1].replace(/,/g, ''))}`],
  [/^([\d,]+)亿$/, m => M(+m[1].replace(/,/g, ''))],
  [/^第 (\d+) 天$/, m => `Day ${m[1]}`],
  [/^(\d+) 天$/, m => `${m[1]} days`],
  [/^(\d+) 人$/, m => `${m[1]} people`],
  [/^(\d+)月$/, m => monthName(m[1])],
  [/^(\d+) 月$/, m => monthName(m[1])],
  [/^第 (\d+) \/ (\d+) 题$/, m => `Question ${m[1]} / ${m[2]}`],
  [/^已发现 (\d+) 个彩蛋$/, m => `${m[1]} discoveries so far`],
  [/^还有 (\d+) 个板块没去过——它们已经解锁，随时可以回去。$/, m => `${m[1]} sections still unvisited — all unlocked, go back any time.`],
  [/^(.+) · 大产卵$/, m => `${tr(m[1])} · mass spawning`],
  [/^已探索 (\d+) \/ 8$/, m => `Explored ${m[1]} / 8`],
  [/^(\d+)–(\d+) 月$/, m => `${monthName(m[1])}–${monthName(m[2])}`],
  [/^(\d+) 月$/, m => monthName(m[1])]
];

/* ---------------- 翻译执行 ---------------- */
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CANVAS', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'NOSCRIPT']);
const INLINE_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'SPAN', 'BR', 'SMALL', 'U', 'MARK', 'SUP', 'SUB', 'A', 'CODE', 'S', 'SVG']);

let swapped = [];
let applying = false;

function isInlineOnly(el) {
  return Array.from(el.childNodes).every(n =>
    n.nodeType === 3 || (n.nodeType === 1 && INLINE_TAGS.has((n.tagName || '').toUpperCase())));
}

function remember(node, original, applied) {
  swapped.push({ node, original, applied });
}

function keepSpace(raw, out) {
  const lead = /^\s/.test(raw) ? ' ' : '';
  const tail = /\s$/.test(raw) ? ' ' : '';
  return lead + out + tail;
}

function trTextNode(node) {
  const raw = node.nodeValue;
  if (!raw || !hasCJK(raw)) return;

  // 香港繁体：直接把简体文本节点转成繁体，走同一套 remember/restore 机制
  if (langIsHK()) {
    const out = toHK(raw);
    if (out !== raw) {
      remember(node, raw, out);
      node.nodeValue = out;
    }
    return;
  }

  const key = normKey(raw);

  if (EN_MAP.has(key)) {
    const out = keepSpace(raw, EN_MAP.get(key));
    remember(node, raw, out);
    node.nodeValue = out;
    return;
  }
  const trimmed = raw.trim();

  // 「· 句子」「—— 句子」这类带装饰前缀的片段：拆出前缀再查词典
  const pre = trimmed.match(/^([·•\-–—:：,，]+)\s*(.+)$/);
  if (pre && EN_MAP.has(normKey(pre[2]))) {
    const out = keepSpace(raw, pre[1] + ' ' + EN_MAP.get(normKey(pre[2])));
    remember(node, raw, out);
    node.nodeValue = out;
    return;
  }

  for (let i = 0; i < RULES.length; i++) {
    const [re, rep] = RULES[i];
    const m = trimmed.match(re);
    if (m) {
      const out = keepSpace(raw, typeof rep === 'function' ? rep(m) : trimmed.replace(re, rep));
      remember(node, raw, out);
      node.nodeValue = out;
      return;
    }
  }
}

function trElement(el) {
  const tag = (el.tagName || '').toUpperCase();

  if (tag === 'SVG') {
    el.querySelectorAll('text').forEach(t => {
      Array.from(t.childNodes).forEach(n => { if (n.nodeType === 3) trTextNode(n); });
    });
    return;
  }
  if (SKIP_TAGS.has(tag)) return;
  if (el.hasAttribute && el.hasAttribute('data-no-i18n')) return;

  if (isInlineOnly(el) && langIsEn()) {
    const txt = normKey(el.textContent || '');
    if (txt && hasCJK(txt) && EN_MAP.has(txt)) {
      const original = el.innerHTML;
      el.innerHTML = EN_MAP.get(txt);
      swapped.push({ el, original, applied: el.innerHTML });
      return;
    }
  }
  Array.from(el.childNodes).forEach(n => {
    if (n.nodeType === 1) trElement(n);
    else if (n.nodeType === 3) trTextNode(n);
  });
}

function restoreAll() {
  for (let i = swapped.length - 1; i >= 0; i--) {
    const s = swapped[i];
    if (s.el) {
      // 内容在英文态被脚本改写过就不还原，避免把旧内容盖回去
      if (s.el.isConnected !== false && s.el.innerHTML === s.applied) s.el.innerHTML = s.original;
    } else if (s.node && s.node.nodeValue === s.applied) {
      s.node.nodeValue = s.original;
    }
  }
  swapped = [];
}

function applyLang() {
  if (applying) return;
  applying = true;
  restoreAll();
  if (langIsEn() || langIsHK()) {
    Array.from(document.body.childNodes).forEach(n => {
      if (n.nodeType === 1) trElement(n);
      else if (n.nodeType === 3 && n.parentNode && n.parentNode.tagName !== 'SCRIPT') trTextNode(n);
    });
    if (langIsEn()) {
      document.title = 'Coral Spawning · Interactive Lab';
      $$('[aria-label]').forEach(el => {
        const v = el.getAttribute('aria-label');
        if (v && hasCJK(v) && EN_MAP.has(normKey(v))) el.setAttribute('aria-label', EN_MAP.get(normKey(v)));
      });
    } else {
      document.title = toHK('珊瑚礁产卵 · 交互实验室');
      $$('[aria-label]').forEach(el => {
        const v = el.getAttribute('aria-label');
        if (v && hasCJK(v)) el.setAttribute('aria-label', toHK(v));
      });
    }
  } else {
    document.title = '珊瑚礁产卵 · 交互实验室';
  }
  applying = false;
}

/* 动态内容：EN 模式下自动翻译新插入的节点 */
let observer = null;
function watch() {
  if (observer) observer.disconnect();
  observer = new MutationObserver(muts => {
    if ((!langIsEn() && !langIsHK()) || applying) return;
    applying = true;
    muts.forEach(mu => {
      if (mu.type === 'characterData') {
        trTextNode(mu.target);
      } else if (mu.target && mu.target.nodeType === 1) {
        // 整块 innerHTML 被重写时，要按「整块」重新匹配，而不是只看新增的碎片
        trElement(mu.target);
      } else {
        mu.addedNodes.forEach(n => {
          if (n.nodeType === 1) trElement(n);
          else if (n.nodeType === 3) trTextNode(n);
        });
      }
    });
    applying = false;
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}

/* ---------------- 切换 ---------------- */
/* 三个并列按钮，各自对应一种语言；当前语言高亮，点击直接切换 */
const LANGS = ['zh', 'en', 'zh-hk'];
function syncLangButtons() {
  document.querySelectorAll('.lang-switch [data-lang]').forEach(btn => {
    const on = btn.getAttribute('data-lang') === CUR_LANG;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function normalizeLang(v) {
  if (v === 'en' || v === 'zh-hk' || v === 'hk' || v === 'zh-tw' || v === 'zh-TW') {
    return v === 'hk' || v === 'zh-tw' || v === 'zh-TW' ? 'zh-hk' : v;
  }
  return 'zh';
}

function setLang(lang) {
  const next = normalizeLang(lang);
  try { localStorage.setItem(LANG_KEY, next); } catch (e) {}
  // 三语切换走重载：动态内容（pick/M 生成的英文与繁体）无法逐个还原，
  // 重载能让整页按目标语言重新渲染，杜绝中英混杂的残留。
  // 带上当前模块，重载后回到同一个板块，不打断浏览。
  if (next !== CUR_LANG) {
    const m = (typeof currentModule !== 'undefined' && currentModule && MODULES[currentModule]) ? currentModule : '';
    // 用完整当前 URL 只改 query，保留协议/host/路径前缀（file:// 与预览服务器都安全）。
    // 不能只拼 location.pathname：那样会丢掉 host/前缀，跳到错误路径 → 403 Forbidden。
    const u = new URL(location.href);
    u.searchParams.set('lang', next);
    if (m) u.searchParams.set('m', m);
    location.replace(u.href);
    return;
  }
  CUR_LANG = next;
  document.documentElement.lang = CUR_LANG === 'en' ? 'en' : (CUR_LANG === 'zh-hk' ? 'zh-HK' : 'zh-CN');
  document.body.classList.toggle('lang-en', CUR_LANG === 'en');
  document.body.classList.toggle('lang-hk', CUR_LANG === 'zh-hk');
  applyLang();
  syncLangButtons();
  if (CUR_LANG !== 'zh') watch();
}

function initLang() {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}
  const param = new URLSearchParams(location.search).get('lang');
  CUR_LANG = param ? normalizeLang(param) : normalizeLang(saved);
  document.documentElement.lang = CUR_LANG === 'en' ? 'en' : (CUR_LANG === 'zh-hk' ? 'zh-HK' : 'zh-CN');
  document.body.classList.toggle('lang-en', CUR_LANG === 'en');
  document.body.classList.toggle('lang-hk', CUR_LANG === 'zh-hk');
  document.querySelectorAll('.lang-switch [data-lang]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-lang');
      if (target !== CUR_LANG) setLang(target);
    });
  });
  syncLangButtons();
  if (CUR_LANG !== 'zh') { applyLang(); watch(); }
}
