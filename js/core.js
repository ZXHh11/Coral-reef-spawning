/* ============================================================
   core.js — 状态、路由、银行、答题、弹窗、粒子
   ============================================================ */

const GOAL = 100000;                 // 100,000 亿 = 10 万亿
const SAVE_KEY = 'coral-lab-v1';

const State = {
  money: 0,
  eggs: {},
  modules: {},
  quizzes: {},
  parts: {},
  logs: [],
  finalSeen: false,
  story: null
};

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------------- 存档 ---------------- */
function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(State)); } catch (e) {}
}
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) Object.assign(State, JSON.parse(raw));
    if (!Array.isArray(State.logs)) State.logs = [];
  } catch (e) {}
  // 存档容错：老存档可能缺 parts / eggs 等字段
  if (!State.parts || typeof State.parts !== 'object') State.parts = {};
  if (!State.eggs || typeof State.eggs !== 'object') State.eggs = {};
  if (!State.modules || typeof State.modules !== 'object') State.modules = {};
  if (!State.quizzes || typeof State.quizzes !== 'object') State.quizzes = {};
  if (!State.labSt || typeof State.labSt !== 'object') State.labSt = null;
  if (!State.story || typeof State.story !== 'object') State.story = null;
}

/* ---------------- 数字 ---------------- */
function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}
function unit(n) {
  if (n >= 10000) return (n / 10000).toFixed(n % 10000 === 0 ? 0 : 1) + '万亿';
  return fmt(n) + '亿';
}

/* ---------------- HUD ---------------- */
/* ---------------- 目标说明 & 下一步提示 ---------------- */
function openBankInfo() {
  openModal(`
    <p class="kicker">${pick('这个数字是什么', 'What is this number')}</p>
    <h2>${pick('精卵束银行 · 目标 10 万亿', 'Bundle bank · goal 10 trillion')}</h2>
    <p>${pick('你每一次<b>看见珊瑚产卵</b>、每收集一份精卵束、每答对一组题，都会往银行里存一笔。它不是考试分数，是这一季里你观测到的珊瑚繁殖总量。', 'Every time you <b>witness a spawn</b>, collect a bundle, or answer a quiz, you add to this bank. It is not a test score — it is the amount of coral reproduction you have observed this season.')}</p>
    <p>${pick('存到 <b>10 万亿</b>，你就完整走完了一季：从守到产卵，到看懂精卵怎么变成新珊瑚。', 'Reach <b>10 trillion</b> and you have followed a whole season — from the spawn itself to how eggs become new corals.')}</p>
    <p class="small muted">${pick('想快一点？先守到一次大产卵（4 万亿），再去做支线板块的题和发现。', 'Want to move faster? Witness one mass spawn first (4 trillion), then do the side-section quizzes and discoveries.')}</p>
    <div class="modal-actions"><button class="btn primary" data-close>${pick('明白了', 'Got it')}</button></div>
  `);
}

function nextHintText() {
  if (!State.modules.lab) return pick('下一步：去「四个条件实验室」，守到一次大产卵。', 'Next: open the four-condition lab and witness one mass spawn.');
  const left = ['bundle', 'egg', 'map', 'journey', 'depth', 'moon', 'sunscreen'].filter(id => !State.modules[id]);
  if (!left.length) return pick('八个板块都走完了，去答题和收彩蛋，把银行填满 10 万亿。', 'All eight sections explored — take quizzes and find eggs to fill the bank to 10 trillion.');
  const remain = GOAL - State.money;
  if (remain > 0) return pick(
    '下一步：去做还没探索的板块与题目，还差 ' + M(remain) + ' 存满银行。',
    'Next: explore the remaining sections and quizzes — ' + M(remain) + ' to fill the bank.');
  return pick('银行已满，去收齐彩蛋或回看守夜日志。', 'Bank is full — collect the remaining eggs or revisit your field notes.');
}

function renderHud() {
  const money = $('#moneyText');
  if (money) money.textContent = M(State.money);
  const goal = $('.bank-goal');
  if (goal) goal.textContent = '/ ' + M(GOAL);
  const bar = $('#moneyBar');
  if (bar) bar.style.width = Math.min(100, State.money / GOAL * 100) + '%';
  const dex = $('#dexCount');
  if (dex) dex.textContent = Object.keys(State.eggs).length;
  const eggs = $('#eggCount');
  if (eggs) eggs.textContent = Object.keys(State.eggs).length;
  const ex = $('#exploreCount');
  if (ex) ex.textContent = Object.keys(State.modules).filter(k => State.modules[k] && k !== 'vr').length;

  $$('.module-card[data-module]').forEach(card => {
    const done = !!State.modules[card.dataset.module];
    const locked = !isUnlocked(card.dataset.module);
    card.classList.toggle('done', done);
    card.classList.toggle('locked', locked);
    const st = card.querySelector('.mc-state');
    if (st) st.textContent = locked
      ? pick('🔒 完成主实验后解锁', '🔒 Finish the main lab')
      : (done ? pick('✓ 已探索', '✓ Explored') : pick('未探索', 'Not yet'));
  });
  const nh = $('#nextHint');
  if (nh) nh.textContent = nextHintText();
}

/* ---------------- 解锁：先主实验，后其他板块 ---------------- */
function isUnlocked(id) {
  return id === 'lab' || !!State.modules.lab;
}

function floatMoney(n) {
  const anchor = $('.bank');
  if (!anchor) return;
  const r = anchor.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float-money';
  el.textContent = (n > 0 ? '+' : '') + M(n);
  el.style.left = (r.left + 12) + 'px';
  el.style.top = (r.bottom + 2) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

function addMoney(n, silent) {
  if (!n) return;
  State.money = Math.max(0, State.money + n);
  saveState();
  renderHud();
  if (!silent) floatMoney(n);
  // 大额入账时让银行条闪一下，强化“爆炸”感
  if (n >= 5000) {
    const bank = $('.bank');
    if (bank) {
      bank.classList.remove('pulse');
      void bank.offsetWidth;
      bank.classList.add('pulse');
      setTimeout(() => bank.classList.remove('pulse'), 900);
    }
  }
  if (State.money >= GOAL && !State.finalSeen) {
    State.finalSeen = true;
    saveState();
    // 首次大产卵可能正好顶到目标：等庆祝弹窗关掉再切结算页，别把它顶掉。
    // 用 MutationObserver 监听弹窗关闭，关掉立刻结算；不再每 700ms 空等 2.8 分钟。
    let settled = false;
    const finish = () => { if (!settled) { settled = true; showFinal(); } };
    const m = $('#modal');
    if (m && m.classList.contains('open')) {
      const ob = new MutationObserver(() => {
        if (!m.classList.contains('open')) { ob.disconnect(); finish(); }
      });
      ob.observe(m, { attributes: true, attributeFilter: ['class'] });
      setTimeout(() => { ob.disconnect(); finish(); }, 12000); // 兜底
    } else {
      setTimeout(finish, 3000);
    }
  }
}

/* ---------------- 提示 ---------------- */
function toast(msg, ms = 2400) {
  const box = $('#toasts');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = msg;
  box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, ms);
}

/* ---------------- 弹窗 ---------------- */
function openModal(html, opts = {}) {
  const card = $('#modalCard');
  if (!card) return;
  card.className = 'modal-card' + (opts.wide ? ' wide' : '');
  card.innerHTML = '<button class="modal-close" data-close aria-label="关闭">×</button>' + html;
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  $('#modal').classList.add('open');
  document.body.style.overflow = 'hidden';
  card.scrollTop = 0;
}
function closeModal() {
  $('#modal').classList.remove('open');
  $('#modal').removeAttribute('aria-modal');
  document.body.style.overflow = '';
}

/* ---------------- 真实影像 ----------------
   单文件版把视频转成 Blob URL（window.SPAWN_VIDEO_SRC），data URI 在部分
   浏览器里既不能播放也不能下载；联网版则回退到相对路径。 */
const SPAWN_VIDEO_FALLBACK = 'assets/video/coral-spawn-web.mp4';
function videoSrcURL() {
  return (typeof window !== 'undefined' && window.SPAWN_VIDEO_SRC) || SPAWN_VIDEO_FALLBACK;
}
function videoFigureHTML() {
  const src = videoSrcURL();
  return `<figure class="spawn-video">
    <video controls playsinline preload="metadata" poster="assets/video/poster.jpg" src="${src}">
      ${pick('你的浏览器暂不支持内嵌视频，可点下方链接下载。', 'Your browser cannot play this video inline; use the download link below.')}
    </video>
    <figcaption>${pick('真实影像 · 广东卫视《野性广东》：大鹏湾珊瑚产卵', 'Real footage · “Wild Guangdong”, Guangdong TV: coral spawning in Dapeng Bay')} · <a href="${src}" download="大鹏湾珊瑚产卵.mp4">${pick('下载视频', 'Download MP4')}</a></figcaption>
  </figure>`;
}
function openVideoReview() {
  openModal(`
    <p class="kicker">${pick('真实影像 · 可反复回看', 'Real footage · rewatch anytime')}</p>
    <h2>${pick('大鹏湾，珊瑚产卵的那一夜', 'Dapeng Bay, the night the corals spawned')}</h2>
    <p class="small muted">${pick('广东卫视《野性广东》记录的真实产卵现场。没看清就再看一遍——精卵束是从珊瑚口部一颗颗升起来的。', 'Real spawning footage from “Wild Guangdong”, Guangdong TV. Watch it again — bundles rise one by one from the coral polyps.')}</p>
    ${videoFigureHTML()}
    <div class="modal-actions">
      <button class="btn primary" data-close>${pick('已看完，回到潜点 →', 'Done watching — back to the dive site →')}</button>
    </div>
  `, { wide: true });
}

/* ---------------- 发现 / 彩蛋 ---------------- */
function discover(id, name, desc, reward = 100) {
  if (State.eggs[id]) return false;
  State.eggs[id] = { name, desc };
  saveState();
  addMoney(reward);
  renderHud();
  showEggCard(name, desc, reward);
  return true;
}

/* 彩蛋卡：触发即弹到屏幕上，不藏进档案 */
function showEggCard(name, desc, reward, tries) {
  // 主线下潜中不弹彩蛋卡：记录和奖励照常入库，但不打断 3 分钟节奏
  if (typeof mainlineOn === 'function' && mainlineOn()) return;
  // 有弹窗挡着就先排队，等弹窗关掉再冒出来，免得压在正文上
  const m = document.getElementById('modal');
  if (m && m.classList.contains('open')) {
    tries = (tries || 0) + 1;
    if (tries < 25) return setTimeout(() => showEggCard(name, desc, reward, tries), 700);
  }
  let host = document.getElementById('eggCardHost');
  if (!host) {
    host = document.createElement('div');
    host.id = 'eggCardHost';
    host.className = 'egg-card-host';
    document.body.appendChild(host);
  }
  const card = document.createElement('div');
  card.className = 'egg-card';
  if (window.matchMedia && matchMedia('(max-width:620px)').matches) {
    setTimeout(() => { card.classList.remove('in'); setTimeout(() => card.remove(), 320); }, 4800);
  }
  card.innerHTML = `
    <div class="egg-card-head">
      <span class="egg-tag">🏅 新发现</span>
      <span class="egg-reward">+${M(reward)}</span>
    </div>
    <h4>${name}</h4>
    <p>${desc}</p>
    <div class="egg-card-foot">
      <button class="egg-ok">收下</button>
      <button class="egg-dex">放进档案</button>
    </div>`;
  host.appendChild(card);
  requestAnimationFrame(() => card.classList.add('in'));
  setTimeout(() => card.classList.add('in'), 40);

  const close = () => {
    card.classList.remove('in');
    card.classList.add('out');
    setTimeout(() => card.remove(), 380);
  };
  card.querySelector('.egg-ok').addEventListener('click', close);
  card.querySelector('.egg-dex').addEventListener('click', () => { close(); openDex(); });
  const timer = setTimeout(close, 9000);
  card.addEventListener('mouseenter', () => clearTimeout(timer));
  while (host.children.length > 3) host.firstChild.remove();
}

function openDex() {
  const all = Object.values(State.eggs);
  const list = all.length
    ? all.map(e => `<div class="card" style="padding:14px 16px">
        <h4 style="font-size:13px;margin-bottom:4px">🏅 ${tr(e.name)}</h4>
        <p style="font-size:12px;line-height:1.7">${tr(e.desc)}</p>
      </div>`).join('')
    : '<p class="muted small">还没有发现彩蛋。多点点、多调调，实验室里藏着不少惊喜。</p>';
  openModal(`
    <p class="kicker">探索档案</p>
    <h2>已发现 ${all.length} 个彩蛋</h2>
    <p style="margin-bottom:18px">每个板块都有隐藏彩蛋，找到就会自动记录。</p>
    <div style="display:grid;gap:8px">${list}</div>
    <div class="modal-actions"><button class="btn primary" data-close>继续探索</button></div>
  `);
}

/* ---------------- 路由 ---------------- */
let currentModule = null;

function showScreen(name) {
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
  const hud = $('#hud');
  if (hud) hud.classList.toggle('hidden', name === 'intro' || name === 'final');
  const back = $('#btnHome');
  if (back) back.style.visibility = name === 'dive' ? 'hidden' : '';
  // 潜点页没有「返回」，让银行条在移动端补上文字标签
  if (hud) hud.classList.toggle('no-back', name === 'dive');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function goHome() {
  closeModal();
  currentModule = null;
  // 2.0：顶部「← 潜点」总是回到潜点任务页（是否看过简报只影响首次弹窗，不拦返回）
  if (typeof renderDive === 'function' && typeof ensureStory === 'function') {
    ensureStory();
    State.story.view = 'hub';
    saveState();
    renderDive();
    showScreen('dive');
  } else {
    renderHome();
    showScreen('home');
  }
  renderHud();
}

function openModule(id) {
  const mod = MODULES[id];
  if (!mod) return;
  closeModal();
  if (typeof closeAssistant === 'function') closeAssistant();
  currentModule = id;
  State.lastModule = id;
  saveState();
  $('#modKicker').textContent = langIsEn() ? tr(mod.kicker || '') : (mod.kicker || '');
  $('#modTitle').textContent = langIsEn() ? tr(mod.title || '') : (mod.title || '');
  const body = $('#moduleBody');
  body.innerHTML = mod.render();
  showScreen('module');
  renderHud();
  if (typeof injectKnowMore === 'function') injectKnowMore(id);
  if (typeof mod.init === 'function') mod.init(body);
}

function renderHome() {
  const grid = $('#homeGrid');
  if (!grid) return;
  const order = ['lab', 'bundle', 'egg', 'map', 'journey', 'depth', 'moon', 'sunscreen'];
  const suggest = ['bundle', 'egg', 'map', 'journey', 'depth', 'moon', 'sunscreen'].find(id => !State.modules[id]);
  grid.innerHTML = order.map((id, i) => {
    const m = MODULES[id];
    const done = !!State.modules[id];
    const locked = !isUnlocked(id);
    const next = id === suggest && State.modules.lab;
    return `<button class="module-card ${id === 'lab' ? 'main' : ''} ${done ? 'done' : ''} ${locked ? 'locked' : ''} ${next ? 'suggest' : ''}" data-module="${id}">
      <span class="mc-icon">${m.icon}</span>
      <h3>${m.title}</h3>
      <p>${m.desc}</p>
      <span class="mc-tag">${id === 'lab' ? pick('主实验', 'Core lab') : (next ? pick('建议先来', 'Start here') : pick('板块 ' + i, 'Module ' + i))}</span>
      <span class="mc-state">${locked ? pick('🔒 完成主实验后解锁', '🔒 Locked · finish the core lab') : (done ? pick('✓ 已探索', '✓ Explored') : (next ? pick('下一步', 'Next up') : pick('未探索', 'Not explored')))}</span>
    </button>`;
  }).join('');
}

/* 2.0：真实礁区记录（深圳大鹏鹿角珊瑚产卵） */
function renderFieldNote() {
  const host = $('#fieldNote');
  if (!host) return;
  host.innerHTML = `
    <a class="field-note" href="https://hqtime.huanqiu.com/article/4N35mUeP0kj" target="_blank" rel="noopener">
      <div class="fn-photo">
        <div class="fn-photo-img" style="background-image:var(--img-acropora)" role="img" aria-label="${pick('鹿角珊瑚礁', 'Acropora reef')}"></div>
        <span class="fn-credit">${pick('实景照片：Unsplash（示意）', 'Photo: Unsplash (illustrative)')}</span>
      </div>
      <div class="fn-copy">
        <p class="fn-kicker">${pick('真实记录 · 深圳大鹏', 'Field record · Dapeng, Shenzhen')}</p>
        <h3>${pick('2025 年 6 月，鹿角珊瑚在大鹏湾产卵', 'June 2025: Acropora spawned in Dapeng Bay')}</h3>
        <p>${pick('蓝蹼生态与深圳市水域搜救志愿者协会连续监测 34 天，125 人次参与，在 6 月 10 日晚记录到当年首次鹿角珊瑚大规模产卵。产卵只持续十几分钟，珊瑚虫同步释放粉红色或橙色生殖细胞，像一场“海底繁星”。', 'Local conservation groups and volunteer divers monitored for 34 days, with 125 volunteer visits. On the night of 10 June they recorded the year’s first mass Acropora spawning. It lasts only about ten minutes, as polyps release pink or orange gametes — a “starry seafloor”.')}</p>
        <div class="fn-stats">
          <span><b>34</b>${pick(' 天连续监测', ' days of monitoring')}</span>
          <span><b>125</b>${pick(' 人次参与', ' volunteer visits')}</span>
          <span><b>60</b>${pick(' 种珊瑚', ' coral species')}</span>
        </div>
        <span class="fn-link">${pick('读报道原文 →', 'Read the original report →')}</span>
      </div>
    </a>`;
}

function lockedHint() {
  openModal(`
    <p class="kicker">还没解锁</p>
    <h2>先守到一次大产卵</h2>
    <p>主实验是这条线的起点：先弄清楚四个条件、守到整片礁区产卵。那之后，另外 7 个板块才会打开。</p>
    <p class="small muted" style="margin-top:10px">主线顺序：主实验 → 精卵束结构 → 卵细胞 → 全球地图 → 漂流旅程 → 浅水与深水 → 满月之后 → 防晒霜。</p>
    <div class="modal-actions">
      <button class="btn primary" data-module="lab">去主实验</button>
      <button class="btn ghost" data-close>再看看</button>
    </div>
  `);
}

function markDone(id) {
  if (State.modules[id]) return;
  State.modules[id] = true;
  if (id === 'lab' && typeof markStoryObserve === 'function') markStoryObserve();
  saveState();
  const bonus = id === 'lab' ? 5000 : 2000;
  addMoney(bonus);
  renderHud();
  const title = langIsEn() ? tr(MODULES[id].title) : MODULES[id].title;
  toast('✅ ' + title + pick(' 探索完成 · ', ' complete · ') +
    '<b style="color:#ffd166">+' + M(bonus) + '</b>', 3400);
  if (id === 'lab' && !State.unlockNotice) {
    State.unlockNotice = true;
    saveState();
    setTimeout(() => toast('🔓 主实验完成 · 另外 7 个板块已解锁', 4600), 1100);
  }
}

/* ---------------- 答题引擎 ---------------- */
function openQuiz(modId) {
  const data = QUIZZES[modId];
  if (!data) return;
  const rewards = QUIZ_REWARDS[modId];
  const meta = [
    ['easy', '🟢', '简单', data.easy.length],
    ['medium', '🟡', '中等', data.medium.length],
    ['hard', '🔴', '困难', data.hard.length]
  ];
  const rows = meta.map(([k, ico, name, n]) => {
    const done = !!State.quizzes[modId + ':' + k];
    return `<button class="level ${done ? 'done' : ''}" data-level="${k}">
      <span class="lv-ico">${ico}</span>
      <span class="lv-main"><b>${name}</b><span>${n} 题 · 全部答对才拿奖励</span></span>
      <span class="lv-reward">${fmt(rewards[k])}亿</span>
    </button>`;
  }).join('');

  openModal(`
    <p class="kicker">${MODULES[modId].title}</p>
    <h2>选择难度</h2>
    <p>答对全部题目就能把精卵束存进银行。答错可以重来，但奖励只发一次。</p>
    <div class="level-list">${rows}</div>
    <div class="modal-actions"><button class="btn ghost" data-close>下次再说</button></div>
  `);

  $$('.level', $('#modalCard')).forEach(btn => {
    btn.addEventListener('click', () => startQuiz(modId, btn.dataset.level));
  });
}

function startQuiz(modId, level) {
  const list = QUIZZES[modId][level];
  const reward = QUIZ_REWARDS[modId][level];
  const storeKey = modId + ':' + level;
  const already = !!State.quizzes[storeKey];
  const picks = list.map(() => []);
  let i = 0;
  let perfect = true;
  let phase = 'answer';

  function draw() {
    phase = 'answer';
    const q = list[i];
    const opts = q.options.map((o, k) =>
      `<button class="opt" data-k="${k}"><span class="opt-mark"></span><span>${o}</span></button>`
    ).join('');
    openModal(`
      <div class="quiz${q.multi ? ' multi' : ''}">
        <div class="quiz-top">
          <span>${q.multi ? '多选题' : '单选题'}</span>
          <span>第 ${i + 1} / ${list.length} 题</span>
        </div>
        <h3 class="quiz-q">${q.q}</h3>
        <div class="opts">${opts}</div>
        <div class="quiz-foot">
          <span class="quiz-hint">${q.multi ? '选出所有正确选项' : '选一个答案'}</span>
          <button class="btn primary" id="qSubmit" disabled>提交</button>
        </div>
        <div class="quiz-fb" id="qFb"></div>
      </div>
    `);

    const optEls = $$('.opt', $('#modalCard'));
    optEls.forEach(btn => {
      btn.addEventListener('click', () => {
        if (phase !== 'answer') return;
        const k = Number(btn.dataset.k);
        if (q.multi) {
          btn.classList.toggle('sel');
          const at = picks[i].indexOf(k);
          if (at >= 0) picks[i].splice(at, 1); else picks[i].push(k);
        } else {
          optEls.forEach(b => b.classList.remove('sel'));
          btn.classList.add('sel');
          picks[i] = [k];
        }
        $('#qSubmit').disabled = picks[i].length === 0;
      });
    });
    $('#qSubmit').addEventListener('click', submit);
  }

  function submit() {
    if (phase !== 'answer') return;
    const q = list[i];
    const chosen = picks[i].slice().sort((a, b) => a - b);
    const right = q.answer.slice().sort((a, b) => a - b);
    const ok = chosen.join(',') === right.join(',');
    if (!ok) perfect = false;
    phase = 'next';

    $$('.opt', $('#modalCard')).forEach(b => {
      const k = Number(b.dataset.k);
      b.classList.add('locked');
      if (right.includes(k)) b.classList.add('correct');
      else if (chosen.includes(k)) b.classList.add('wrong');
      if (k === q.answer[0] && !q.multi) b.classList.add('correct');
    });

    const fb = $('#qFb');
    fb.className = 'quiz-fb show ' + (ok ? 'ok' : 'no');
    fb.innerHTML = `<b>${ok ? '答对了！' : '再看一眼'}</b> · ${q.why}`;

    const btn = $('#qSubmit');
    btn.disabled = false;
    btn.textContent = i < list.length - 1 ? '下一题 →' : '看结果 →';
    btn.addEventListener('click', () => {
      if (phase !== 'next') return;
      if (i < list.length - 1) { i++; draw(); }
      else finish();
    }, { once: true });
  }

  function finish() {
    const got = perfect && !already;
    if (got) {
      State.quizzes[storeKey] = true;
      saveState();
      addMoney(reward);
    }
    openModal(`
      <div style="text-align:center;padding:8px 0">
        <div style="font-size:46px;margin-bottom:12px">${perfect ? '🎉' : '📘'}</div>
        <h2>${perfect ? '全部答对！' : '答完了'}</h2>
        <p style="max-width:38ch;margin:8px auto 0">
          ${perfect
            ? (got ? `这组题的精卵束已存入银行：<b style="color:#ffd166">+${fmt(reward)}亿</b>` : '这组题你已经拿过奖励了，再练一遍也很棒。')
            : '有几道题没答对，可以再挑战一次。'}
        </p>
        <div class="modal-actions" style="justify-content:center">
          <button class="btn primary" data-close>继续探索</button>
          ${perfect ? '' : `<button class="btn" id="retry">再挑战</button>`}
        </div>
      </div>
    `);
    const retry = $('#retry');
    if (retry) retry.addEventListener('click', () => startQuiz(modId, level));
  }

  draw();
}

/* ---------------- 粒子 ---------------- */
const FX = (() => {
  const canvas = $('#fx');
  const ctx = canvas.getContext('2d');
  let parts = [];
  let raf = null;
  let stormEnd = 0;
  let lastEmit = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function tick(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    if (t < stormEnd && t - lastEmit > 18) {
      lastEmit = t;
      for (let k = 0; k < 4; k++) {
        parts.push({
          x: Math.random() * innerWidth,
          y: innerHeight + 10,
          r: 1.5 + Math.random() * 3.6,
          vy: -(0.9 + Math.random() * 2.4),
          vx: (Math.random() - .5) * 0.55,
          a: 0.25 + Math.random() * 0.7,
          hue: Math.random() < .82 ? 'pink' : 'gold',
          sway: Math.random() * Math.PI * 2
        });
      }
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx + Math.sin((t / 900) + p.sway) * 0.35;
      p.y += p.vy;
      p.a *= 0.997;
      if (p.y < -20) { parts.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.globalAlpha = Math.max(0, p.a);
      ctx.fillStyle = p.hue === 'gold' ? '#ffd166' : '#ff9db1';
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (parts.length || t < stormEnd) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = null;
    }
  }

  function start() {
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function burst(x, y, n = 24, color = 'pink') {
    for (let i = 0; i < n; i++) {
      parts.push({
        x, y,
        r: 1.5 + Math.random() * 3,
        vy: -(1 + Math.random() * 3),
        vx: (Math.random() - .5) * 2.6,
        a: .9,
        hue: color,
        sway: Math.random() * 6
      });
    }
    start();
  }

  function storm(ms = 9000) {
    stormEnd = performance.now() + ms;
    start();
  }

  return { burst, storm, resize };
})();

/* ---------------- 全局事件 ---------------- */
function bindGlobal() {
  $('#btnHome').addEventListener('click', goHome);
  $('#btnDex').addEventListener('click', openDex);
  if ($('#btnBankInfo')) $('#btnBankInfo').addEventListener('click', openBankInfo);
  $('#btnReset').addEventListener('click', () => {
    openModal(`
      <h2>重置进度？</h2>
      <p>已收集的精卵束、彩蛋和答题记录都会被清空，这个操作不能撤销。</p>
      <p class="small muted">📔 你的守夜日志会保留，重置后仍能在主实验里找到历史记录。</p>
      <div class="modal-actions">
        <button class="btn" data-close>算了</button>
        <button class="btn primary" id="doReset">确认重置</button>
      </div>
    `);
    $('#doReset').addEventListener('click', () => {
      // 软重置：清空进度，但保留守夜日志（历史记录）
      const keepLogs = Array.isArray(State.logs) ? State.logs : [];
      localStorage.removeItem(SAVE_KEY);
      if (keepLogs.length) {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify({ logs: keepLogs })); } catch (e) {}
      }
      location.reload();
    });
  });

  document.addEventListener('click', e => {
    const mod = e.target.closest('[data-module]');
    if (mod) {
      if (mod.classList.contains('locked')) { lockedHint(); return; }
      openModule(mod.dataset.module);
      return;
    }
    const videoChip = e.target.closest('#btnVideoChip');
    if (videoChip) { openVideoReview(); return; }
    const quiz = e.target.closest('[data-quiz]');
    if (quiz) { openQuiz(quiz.dataset.quiz); return; }
    const home = e.target.closest('[data-home]');
    if (home) { goHome(); return; }
    const close = e.target.closest('[data-close]');
    if (close) { closeModal(); return; }
    if (e.target.id === 'modal') closeModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

/* ---------------- 背景气泡 ---------------- */
function initBubbles() {
  const box = $('#bubbles');
  if (!box) return;
  let html = '';
  for (let i = 0; i < 20; i++) {
    const size = 3 + Math.random() * 9;
    html += `<i style="left:${Math.random() * 100}%;width:${size}px;height:${size}px;
      animation-duration:${14 + Math.random() * 20}s;animation-delay:${-Math.random() * 30}s;
      --dx:${(Math.random() - .5) * 90}px"></i>`;
  }
  box.innerHTML = html;
}
