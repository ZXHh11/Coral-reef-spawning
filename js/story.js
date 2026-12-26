/* ============================================================
   story.js — 2.0 第一人称潜水任务
   观察产卵 → 种珊瑚 → 清理海底垃圾 → 公益纪念证书
   ============================================================ */

const STORY_DEFAULT = {
  briefed: false,
  acts: { observe: false, plant: false, clean: false, vr: false },
  planted: 0,
  trash: 0,
  certificate: false,
  view: 'hub',
  run: { active: false, done: false, t0: 0, elapsed: 0, idx: 0 }
};

function ensureStory() {
  if (!State.story || typeof State.story !== 'object') State.story = JSON.parse(JSON.stringify(STORY_DEFAULT));
  const s = State.story;
  if (!s.acts || typeof s.acts !== 'object') s.acts = { observe: false, plant: false, clean: false, vr: false };
  ['observe', 'plant', 'clean', 'vr'].forEach(k => { if (typeof s.acts[k] !== 'boolean') s.acts[k] = false; });
  if (typeof s.planted !== 'number') s.planted = 0;
  if (typeof s.trash !== 'number') s.trash = 0;
  if (typeof s.briefed !== 'boolean') s.briefed = false;
  if (typeof s.certificate !== 'boolean') s.certificate = false;
  if (!s.view) s.view = 'hub';
  if (!s.run || typeof s.run !== 'object') s.run = { active: false, done: false, t0: 0, elapsed: 0, idx: 0 };
  const r = s.run;
  if (typeof r.active !== 'boolean') r.active = false;
  if (typeof r.done !== 'boolean') r.done = false;
  if (typeof r.t0 !== 'number') r.t0 = 0;
  if (typeof r.elapsed !== 'number') r.elapsed = 0;
  if (typeof r.idx !== 'number') r.idx = 0;
  if (typeof State.sound !== 'boolean') State.sound = true;
  // 老存档里已经守到过大产卵的，直接算完成第一项
  if (State.modules && State.modules.lab) s.acts.observe = true;
}

function storyAllDone() {
  ensureStory();
  return State.story.acts.observe && State.story.acts.plant && State.story.acts.clean && State.story.acts.vr;
}

function markStoryObserve() {
  ensureStory();
  if (!State.story.acts.observe) {
    State.story.acts.observe = true;
    if (!mainlineOn()) State.story.view = 'hub';
    saveState();
  }
}

/* 任务 01 进入实验室时的任务条：把「随便玩玩」变成一条明确的观察路线 */
function storyMissionRibbon() {
  if (!State.story || State.story.view !== 'observe') return '';
  const MAIN = typeof mainlineOn === 'function' && mainlineOn();
  const steps = [
    ['look', '下潜观察', 'Dive & look'],
    ['tune', '调四个条件', 'Set four conditions'],
    ['wait', '守候今晚', 'Wait it out']
  ];
  return `${MAIN ? diveComputerHTML('observe') : ''}<div class="mission-ribbon${MAIN ? ' mainline' : ''}" id="storyMissionRibbon">
    <div class="mr-copy">
      <span class="mr-kicker">${pick('任务 01 · 大产卵观察', 'Mission 01 · Mass-spawn watch')}</span>
      <b>${pick('先看懂，再守夜', 'Read the reef, then wait')}</b>
      <span class="mr-sub">${MAIN
        ? pick('潜伴已帮你确认季节和月相——把水温拨到 27°C、时间拨到夜晚，再按「守候今晚」。', 'Your buddy has set season and moon — bring water to 27°C and time to night, then press “Wait it out”.')
        : pick('看珊瑚状态 → 调四个条件 → 守到整片礁区产卵', 'Check the polyps → set four conditions → watch the whole reef spawn')}</span>
    </div>
    <div class="mr-right">
      ${MAIN ? `<div class="mr-conds" id="mrConds" aria-live="polite"></div>` : ''}
      <div class="mr-steps" aria-label="${pick('任务步骤', 'Mission steps')}">
        ${steps.map(([k, zh, en], i) => `<span class="mr-step${i === 0 ? ' on' : ''}" data-mr="${k}"><i>${i + 1}</i>${pick(zh, en)}</span>`).join('')}
      </div>
    </div>
  </div>`;
}

/* ============================================================
   3 分钟主线下潜：连续三步（观察 → 种珊瑚 → 清理）+ 潜水电脑条 + 水下声
   ============================================================ */
const MAIN_ORDER = ['observe', 'plant', 'clean'];
const MAIN_LIMIT = 180000;
const MAIN_PLANT = 6;
const MAIN_CLEAN = 7;
const MAIN_STEP_INFO = {
  observe: {
    no: '01', depth: 8,
    zh: '观察大产卵', en: 'Watch the spawn',
    radioZh: '小黄 · 无线电：到 8 米了。把水温拨到 27°C 左右、时间拨到夜晚，再按「守候今晚」。',
    radioEn: 'Sunny · Radio: Eight metres. Set water to around 27°C and time to night, then hit “Wait it out”.'
  },
  plant: {
    no: '02', depth: 6,
    zh: '种珊瑚苗', en: 'Plant fragments',
    radioZh: '小黄：水清了。接满 ' + MAIN_PLANT + ' 株苗，我和紫电帮你看着礁壁。',
    radioEn: 'Sunny: Water’s clear. Join ' + MAIN_PLANT + ' fragments — Volt and I will watch the reef wall.'
  },
  clean: {
    no: '03', depth: 4,
    zh: '带走海底垃圾', en: 'Clean the reef',
    radioZh: '紫电：四米了。海流有点急，捞满 ' + MAIN_CLEAN + ' 件垃圾就上浮。',
    radioEn: 'Volt: Four metres. The current is strong — net ' + MAIN_CLEAN + ' pieces and we surface.'
  },
  done: {
    no: '✓', depth: 0,
    zh: '上浮收工', en: 'Surfacing',
    radioZh: '小黄：活儿干完了，慢慢上浮。',
    radioEn: 'Sunny: All done. Surface slowly.'
  }
};

function mainRun() {
  ensureStory();
  return State.story.run;
}
function mainlineOn() {
  const r = State.story.run;
  return !!(r && r.active && !r.done);
}
function mainStepId() {
  const r = mainRun();
  return MAIN_ORDER[r.idx] || null;
}
function mainElapsed() {
  const r = mainRun();
  return Math.max(0, r.active ? (Date.now() - (r.t0 || Date.now())) : (r.elapsed || 0));
}
function mainFmt(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}
function mainSoundLabel() {
  return State.sound === false ? pick('🔇 静音', '🔇 Muted') : pick('🔊 水下声', '🔊 Ocean');
}

/* 潜水电脑条：主线下潜时贴在任务顶部（时间环 + 步骤 + 潜伴无线电 + 水下声开关） */
function diveComputerHTML(stepId) {
  if (typeof mainlineOn !== 'function' || !mainlineOn()) return '';
  const info = MAIN_STEP_INFO[stepId] || MAIN_STEP_INFO.observe;
  const r = mainRun();
  const pips = MAIN_ORDER.map((id, i) =>
    `<i class="${i < r.idx ? 'done' : i === r.idx ? 'on' : ''}"></i>`).join('');
  return `<div class="dive-comp" data-dc="${stepId}">
    <div class="dc-ring" aria-hidden="true">
      <svg viewBox="0 0 48 48"><circle class="dc-track" cx="24" cy="24" r="20"/><circle class="dc-prog" cx="24" cy="24" r="20"/></svg>
      <b data-ds-time>${mainFmt(mainElapsed())}</b>
    </div>
    <div class="dc-main">
      <div class="dc-kicker"><span>${pick('主线下潜', 'Main dive')}</span><span class="dc-pips">${pips}</span><b>${info.no} · ${pick(info.zh, info.en)} · ${info.depth} m</b></div>
      <p class="dc-radio">${pick(info.radioZh, info.radioEn)}</p>
    </div>
    <button class="dc-sound" type="button" data-sound-toggle title="${pick('水下环境音', 'Underwater ambience')}">${mainSoundLabel()}</button>
  </div>`;
}

/* 水下环境音：无素材，WebAudio 合成低频水流 + 偶发气泡 + 完成提示音 */
const DiveAudio = (() => {
  let ctx = null, master = null, filt = null, started = false, bubbleTimer = 0;
  const supported = !!(window.AudioContext || window.webkitAudioContext);
  function ensure() {
    if (ctx || !supported) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = State.sound === false ? 0 : 0.05;
      master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 3);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 2.2; }
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 430; filt.Q.value = 0.6;
      const g = ctx.createGain(); g.gain.value = 0.9;
      src.connect(filt); filt.connect(g); g.connect(master);
      src.start();
    } catch (e) { ctx = null; }
    return ctx;
  }
  function bubble() {
    if (!ctx || State.sound === false) return;
    try {
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      const f0 = 420 + Math.random() * 260;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * 1.9, t + 0.13);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.02, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.17);
    } catch (e) {}
  }
  function scheduleBubble() {
    clearTimeout(bubbleTimer);
    if (!started) return;
    bubbleTimer = setTimeout(() => { bubble(); scheduleBubble(); }, 2200 + Math.random() * 3200);
  }
  function unlock() {
    const c = ensure();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    if (!started) { started = true; scheduleBubble(); }
  }
  function setEnabled(v) {
    State.sound = !!v;
    if (typeof saveState === 'function') saveState();
    if (State.sound) ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (master && ctx) master.gain.setTargetAtTime(State.sound ? 0.05 : 0, ctx.currentTime, 0.08);
    if (State.sound && !started) { started = true; scheduleBubble(); }
  }
  function toggle() { setEnabled(State.sound === false); }
  function setStep(id) {
    if (!ctx || !filt) return;
    const hz = { observe: 460, plant: 390, clean: 320, done: 560 }[id] || 430;
    try { filt.frequency.setTargetAtTime(hz, ctx.currentTime, 0.5); } catch (e) {}
  }
  function chime() {
    const c = ensure();
    if (!c || State.sound === false) return;
    try {
      const t = c.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.13);
        g.gain.exponentialRampToValueAtTime(0.05, t + i * 0.13 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.13 + 0.6);
        o.connect(g); g.connect(c.destination);
        o.start(t + i * 0.13); o.stop(t + i * 0.13 + 0.65);
      });
    } catch (e) {}
  }
  return { unlock, toggle, setEnabled, setStep, chime };
})();

/* 下潜/上浮过场：短促的全屏气泡转场，串起主线三步 */
function playDiveTransition(nextId, cb) {
  const info = MAIN_STEP_INFO[nextId] || MAIN_STEP_INFO.observe;
  const idx = MAIN_ORDER.indexOf(nextId);
  const from = idx > 0 ? MAIN_STEP_INFO[MAIN_ORDER[idx - 1]].depth : 0;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let veil = document.getElementById('diveVeil');
  if (!veil) {
    veil = document.createElement('div');
    veil.id = 'diveVeil';
    veil.className = 'dive-veil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);
  }
  const move = from
    ? (info.depth < from ? pick('上浮到', 'Ascending to') : pick('下潜到', 'Descending to'))
    : pick('正在下潜', 'Descending');
  veil.innerHTML = `<div class="dv-bubbles">${'<i></i>'.repeat(10)}</div>
    <div class="dv-copy">
      <p class="dv-eyebrow">${pick('主线下潜 · 约 3 分钟', 'Main dive · about 3 min')} · ${info.no}</p>
      <h3>${move} <b>${from ? from + ' m → ' : ''}${info.depth} m</b></h3>
      <p class="dv-line">${pick(info.radioZh, info.radioEn)}</p>
    </div>`;
  veil.classList.remove('on');
  void veil.offsetWidth;
  veil.classList.add('on');
  DiveAudio.unlock();
  DiveAudio.setStep(nextId);
  const hold = reduce ? 240 : 1450;
  setTimeout(() => {
    veil.classList.remove('on');
    setTimeout(() => { if (typeof cb === 'function') cb(); }, reduce ? 0 : 260);
  }, hold);
}

function startMainRun(opts) {
  opts = opts || {};
  ensureStory();
  const r = mainRun();
  if (opts.restart) {
    r.active = true; r.done = false; r.t0 = Date.now(); r.elapsed = 0; r.idx = 0;
  } else if (!r.active) {
    if (r.done || !r.t0) {
      r.t0 = Date.now(); r.elapsed = 0; r.done = false; r.idx = 0;
      const first = MAIN_ORDER.findIndex(k => !State.story.acts[k]);
      if (first > 0) r.idx = first;
    } else if (Date.now() - r.t0 > 6 * 60 * 1000) {
      r.t0 = Date.now();
    }
    r.active = true;
  }
  if (r.idx >= MAIN_ORDER.length) { finishMainRun(); return; }
  const next = MAIN_ORDER[r.idx];
  if (next === 'observe' && (opts.restart || !State.story.acts.observe)) {
    State.labSt = { season: 'summer', temp: 23.5, moon: 2, time: 'dusk' };
  }
  State.story.view = next;
  saveState();
  playDiveTransition(next, () => enterMainStep(next));
}

function clearEggCards() {
  const host = document.getElementById('eggCardHost');
  if (host) host.innerHTML = '';
  const toasts = document.getElementById('toasts');
  if (toasts) toasts.innerHTML = '';
  document.querySelectorAll('.float-money').forEach(el => el.remove());
}

function enterMainStep(id) {
  ensureStory();
  State.story.view = id;
  saveState();
  closeModal();
  clearEggCards();
  if (id === 'observe') {
    openModule('lab');
  } else {
    currentModule = null;
    showScreen('dive');
    renderDive();
    renderHud();
  }
  DiveAudio.setStep(id);
  updateDiveTimerUI();
}

function mainStepDone(id) {
  ensureStory();
  const r = mainRun();
  if (!r.active || r.done) return false;
  const i = MAIN_ORDER.indexOf(id);
  r.idx = Math.max(r.idx || 0, i + 1);
  saveState();
  if (r.idx >= MAIN_ORDER.length) { finishMainRun(); return true; }
  const next = MAIN_ORDER[r.idx];
  if (next === 'observe') {
    State.labSt = { season: 'summer', temp: 23.5, moon: 2, time: 'dusk' };
    saveState();
  }
  playDiveTransition(next, () => enterMainStep(next));
  return true;
}

function finishMainRun() {
  ensureStory();
  const r = mainRun();
  r.elapsed = Math.max(0, Date.now() - (r.t0 || Date.now()));
  r.active = false; r.done = true; r.idx = MAIN_ORDER.length;
  State.story.view = 'summary';
  saveState();
  closeModal();
  clearEggCards();
  currentModule = null;
  showScreen('dive');
  renderDive();
  renderHud();
  DiveAudio.chime();
  updateDiveTimerUI();
}

function updateDiveTimerUI() {
  const ms = mainElapsed();
  $$('[data-ds-time]').forEach(el => { el.textContent = mainFmt(ms); });
  $$('.dc-ring').forEach(el => el.classList.toggle('over', ms > MAIN_LIMIT));
  $$('.dc-prog').forEach(el => {
    const C = 2 * Math.PI * 20;
    el.style.strokeDasharray = String(C);
    el.style.strokeDashoffset = String(C * (1 - Math.min(1, ms / MAIN_LIMIT)));
  });
  $$('.main-banner .mb-badge[data-live="1"]').forEach(el => { el.textContent = '⏱ ' + mainFmt(ms) + ' / 3:00'; });
}

function mainBannerHTML() {
  ensureStory();
  const r = mainRun();
  if (r.active) {
    const next = MAIN_ORDER[r.idx] || 'observe';
    const info = MAIN_STEP_INFO[next];
    return `<div class="main-banner live">
      <div class="mb-badge" data-live="1">⏱ ${mainFmt(mainElapsed())} / 3:00</div>
      <div class="mb-copy">
        <b>${pick('3 分钟主线下潜进行中', '3-minute main dive in progress')}</b>
        <span>${pick('下一站：' + info.no + ' ' + info.zh, 'Next: ' + info.no + ' ' + info.en)}</span>
      </div>
      <button class="btn primary" data-main-start>${pick('继续下潜 →', 'Continue dive →')}</button>
    </div>`;
  }
  if (r.done) {
    return `<div class="main-banner done">
      <div class="mb-badge">✓ ${mainFmt(r.elapsed || 0)}</div>
      <div class="mb-copy">
        <b>${pick('3 分钟主线下潜已完成', '3-minute main dive complete')}</b>
        <span>${pick('下面几项是完整版重玩、VR 体验和研究站——随时加时。', 'Below: full-length replays, VR and the research station — stay longer whenever you like.')}</span>
      </div>
      <button class="btn ghost" data-main-restart>${pick('再潜一次', 'Dive again')}</button>
    </div>`;
  }
  return `<div class="main-banner">
    <div class="mb-badge">⏱ ${pick('约 3 分钟', 'About 3 min')}</div>
    <div class="mb-copy">
      <b>${pick('3 分钟主线下潜：一次把三件事做完', '3-minute main dive: three stops in one')}</b>
      <span>${pick('观察大产卵 → 种下 ' + MAIN_PLANT + ' 株珊瑚苗 → 带走 ' + MAIN_CLEAN + ' 件海底垃圾，潜伴一路带着你走完。', 'Witness the spawn → plant ' + MAIN_PLANT + ' fragments → remove ' + MAIN_CLEAN + ' pieces of litter, with your buddy guiding all the way.')}</span>
    </div>
    <button class="btn primary" data-main-start>${pick('开始下潜 →', 'Start the dive →')}</button>
  </div>`;
}

function renderMainSummary(host) {
  ensureStory();
  const r = mainRun();
  const ms = r.elapsed || 0;
  const under = ms <= MAIN_LIMIT;
  const total = Math.round(ms / 1000);
  const mm = Math.floor(total / 60), ss = total % 60;
  host.innerHTML = `
    <div class="main-summary">
      <p class="eyebrow">${pick('主线下潜完成 · 正在上浮', 'Main dive complete · surfacing')}</p>
      <div class="ms-head">
        <div class="ms-time ${under ? 'ok' : 'over'}">
          <b>${mm}:${String(ss).padStart(2, '0')}</b>
          <span>${under ? pick('3 分钟内完成', 'Done within 3 minutes') : pick('超过 3 分钟，也算完成', 'Over 3 minutes — still done')}</span>
        </div>
        <div class="ms-copy">
          <h2>${pick('一次下潜，把三件事都做了', 'One dive, three things done')}</h2>
          <p>${pick('你守到了一次大产卵，种下 ' + MAIN_PLANT + ' 株珊瑚苗，还带走了 ' + MAIN_CLEAN + ' 件海底垃圾。水面就在头顶，气泡慢慢变大。', 'You witnessed a mass spawn, planted ' + MAIN_PLANT + ' fragments and took out ' + MAIN_CLEAN + ' pieces of litter. The surface is just overhead, bubbles growing as they rise.')}</p>
        </div>
      </div>
      <div class="ms-steps">
        <span class="done"><i>01</i><b>${pick('观察大产卵', 'Witness spawn')}</b><em>${pick('守到整片礁区同夜产卵', 'Whole reef spawned')}</em></span>
        <span class="done"><i>02</i><b>${pick('种下珊瑚苗', 'Plant coral')}</b><em>${pick(MAIN_PLANT + ' 株安安稳稳', MAIN_PLANT + ' fragments settled')}</em></span>
        <span class="done"><i>03</i><b>${pick('带走海底垃圾', 'Clean the reef')}</b><em>${pick(MAIN_CLEAN + ' 件带上了水面', MAIN_CLEAN + ' pieces removed')}</em></span>
      </div>
      <div class="ms-actions">
        <button class="btn primary" id="msHub">${pick('回到潜点 · 继续加时探索 →', 'Back to dive site · keep exploring →')}</button>
        <button class="btn ghost" id="msAgain">${pick('再潜一次（约 3 分钟）', 'Dive again (about 3 min)')}</button>
      </div>
      <p class="ms-note">${pick('VR 体验（用摄像头在房间海底种珊瑚）和研究站 8 个板块还开着——想多待一会儿，随时回去。', 'VR (plant coral in your room with the camera) and the 8 research sections are still open whenever you want to stay longer.')}</p>
    </div>`;
  $('#msHub', host).addEventListener('click', () => {
    State.story.view = 'hub';
    saveState();
    renderDive();
    showScreen('dive');
    renderHud();
  });
  $('#msAgain', host).addEventListener('click', () => startMainRun({ restart: true }));
}

/* 初始化：计时器与水下声开关（全局委托） */
(function initDiveLayer() {
  if (State && typeof State.sound !== 'boolean') State.sound = true;
  setInterval(updateDiveTimerUI, 400);
  document.addEventListener('click', e => {
    const t = e.target && e.target.closest ? e.target.closest('[data-sound-toggle]') : null;
    if (!t) return;
    DiveAudio.unlock();
    DiveAudio.toggle();
    $$('[data-sound-toggle]').forEach(b => { b.textContent = mainSoundLabel(); });
  });
})();

/* ---------------- 潜点主页 ---------------- */
function renderDive() {
  const host = $('#diveBody');
  if (!host) return;
  // 切换视图前先停掉还在跑的小游戏，避免旧循环操作已被替换的节点
  if (host.__cpStop) { host.__cpStop(); host.__cpStop = null; }
  if (host.__rnStop) { host.__rnStop(); host.__rnStop = null; }
  ensureStory();
  if (State.story.view === 'plant') return renderPlantGame(host);
  if (State.story.view === 'clean') return renderCleanGame(host);
  if (State.story.view === 'vr') return renderVRGame(host);
  if (State.story.view === 'summary') return renderMainSummary(host);

  const acts = State.story.acts;
  const doneCount = ['observe', 'plant', 'clean', 'vr'].filter(k => acts[k]).length;
  const depth = doneCount * 6;
  const missions = [
    {
      id: 'observe',
      no: '01',
      img: 'var(--img-acropora)',
      title: pick('观察一次大产卵', 'Witness a mass spawn'),
      desc: pick('调四个条件，守到整片礁区在同一晚产卵。先看懂，再动手。', 'Set the four conditions and wait for the whole reef to spawn on one night. Understand first, then act.'),
      cta: acts.observe ? pick('再观察一次', 'Observe again') : pick('下潜观察', 'Dive and observe')
    },
    {
      id: 'plant',
      no: '02',
      img: 'var(--img-fish)',
      title: pick('和潜伴一起种珊瑚苗', 'Plant coral with your buddies'),
      desc: pick('三位潜水员在同一块礁面上各接各的枝条：吃苗、绕开礁壁和藻丛、别绕回自己。接满 10 株就算成片，每局 3 次机会，断一次还能接着种。', 'Three divers build branches on the same patch — eat fragments, steer clear of reef and algae, and don’t curl into yourself. Ten joined fragments and the patch is covered; you get three tries per run, and a broken chain keeps what you already joined.'),
      cta: acts.plant ? pick('再种一次', 'Plant again') : pick('去种珊瑚', 'Plant coral')
    },
    {
      id: 'clean',
      no: '03',
      img: 'var(--img-hero)',
      title: pick('带走海底垃圾', 'Take the trash out'),
      desc: pick('顺着海流漂一段：切泳道、捞垃圾、躲珊瑚和水母，绕开喷发的热泉火口。捞满 12 件后，深渊之灯会挡住去路——钻进它留出的缺口。', 'Drift with the current: switch lanes, net litter, dodge coral and jellyfish, and stay clear of erupting vent fires. At 12 pieces the Abyss Lantern blocks the way — take the gap it leaves open.'),
      cta: acts.clean ? pick('再漂一次', 'Drift again') : pick('去漂流清理', 'Drift & clean')
    },
    {
      id: 'vr',
      no: '04',
      img: 'linear-gradient(180deg,rgba(6,46,78,.34),rgba(2,14,26,.62)),var(--img-acropora)',
      title: pick('VR 体验：海底种珊瑚', 'VR dive: plant coral'),
      desc: pick('打开摄像头，把房间变成海底：在任意位置点一下，就能亲手种下 4 株珊瑚苗。', 'Open your camera and turn your room into the seafloor: tap anywhere to plant four coral fragments by hand.'),
      cta: acts.vr ? pick('再潜一次', 'Dive again') : pick('打开摄像头潜一次', 'Open camera & dive')
    }
  ];

  const cards = missions.map((m, i) => {
    const done = acts[m.id];
    const prev = i > 0 ? missions[i - 1].id : null;
    const unlocked = !prev || !!acts[prev];
    return `
      <article class="mission-card ${done ? 'done' : ''} ${unlocked ? '' : 'locked'}" data-mission="${m.id}">
        <div class="mission-photo" style="background-image:${m.img}"></div>
        <div class="mission-shade"></div>
        <div class="mission-body">
          <span class="mission-no">${m.no}</span>
          <h3>${m.title}</h3>
          <p>${m.desc}</p>
          <span class="mission-state">${done ? pick('✓ 已完成', '✓ Done') : unlocked ? pick('待下潜', 'Ready') : pick('完成上一项后解锁', 'Finish the step above')}</span>
          <button class="btn primary" data-mission-go="${m.id}" ${unlocked ? '' : 'disabled'}>${m.cta}</button>
        </div>
      </article>`;
  }).join('');

  const researchCard = `
    <article class="mission-card research">
      <div class="mission-photo" style="background-image:var(--img-research)"></div>
      <div class="mission-shade"></div>
      <div class="mission-body">
        <span class="mission-no">05 · ${pick('研究站', 'Research station')}</span>
        <h3>${pick('研究站 · 8 个板块', 'Research station · 8 sections')}</h3>
        <p>${pick('更细的珊瑚生物学与实验：结构、卵细胞、地图、旅程、浅水与深水、满月之后、防晒霜——随时可以进去。', 'Deeper coral biology and experiments: structure, eggs, map, journey, shallow vs deep, after full moon, sunscreen — open anytime.')}</p>
        <span class="mission-state">${pick('随时可进', 'Open anytime')}</span>
        <button class="btn primary" data-dive-nav="research">${pick('进入研究站 →', 'Enter research station →')}</button>
      </div>
    </article>`;

  host.innerHTML = `
    <div class="dive-head">
      <div>
        <p class="eyebrow">${pick('下潜日志 · 大鹏湾', 'Dive log · Dapeng Bay')}</p>
        <h2>${pick('今天的水下任务', 'Today’s underwater missions')}</h2>
        <div class="dive-intro">
          <img class="dive-pal" src="assets/img/diver.png" alt="">
          <p class="dive-sub">${pick('你是今天的珊瑚礁监测潜水员。先观察，再动手。', 'You are today’s reef survey diver. Observe first, then act.')}</p>
        </div>
      </div>
      <div class="depth-box">
        <span>${pick('当前深度', 'Depth')}</span>
        <b>${depth} m</b>
        <div class="depth-track"><i style="width:${Math.max(3, depth / 24 * 100)}%"></i></div>
        <em>0 — 24 m</em>
      </div>
    </div>

    ${mainBannerHTML()}
    <div class="mission-grid">${cards}${researchCard}</div>

    ${storyAllDone() ? `
      <div class="story-complete">
        <div>
          <p class="eyebrow">${pick('四项任务完成', 'All four missions complete')}</p>
          <h3>${pick('你成了一位珊瑚礁守护者', 'You are now a reef guardian')}</h3>
          <p>${pick('观察、种植、清理、VR 体验，你都做过了。把这张纪念证书带走。', 'You observed, planted, cleaned and dived in VR. Take this keepsake certificate with you.')}</p>
        </div>
        <button class="btn primary" data-cert>${pick('领取公益潜水员证书', 'Get your dive certificate')}</button>
      </div>` : ''}`;

  if (typeof renderFieldNote === 'function') renderFieldNote();
  bindDive();
}

function bindDive() {
  $$('[data-dive-nav="research"]').forEach(b => b.addEventListener('click', () => {
    renderHome();
    showScreen('home');
    renderHud();
  }));
  $$('[data-mission-go]').forEach(b => b.addEventListener('click', () => startMission(b.dataset.missionGo)));
  $$('[data-main-start]').forEach(b => b.addEventListener('click', () => { DiveAudio.unlock(); startMainRun(); }));
  $$('[data-main-restart]').forEach(b => b.addEventListener('click', () => { DiveAudio.unlock(); startMainRun({ restart: true }); }));
  const cert = $('[data-cert]');
  if (cert) cert.addEventListener('click', openCertificate);
}

function startMission(id) {
  ensureStory();
  if (id === 'observe') {
    State.story.view = 'observe';
    saveState();
    openModule('lab');
  } else if (id === 'plant') {
    State.story.view = 'plant';
    renderDive();
  } else if (id === 'clean') {
    State.story.view = 'clean';
    renderDive();
  } else if (id === 'vr') {
    State.story.view = 'vr';
    saveState();
    renderDive();
  }
}

function markVRDone() {
  ensureStory();
  if (!State.story.acts.vr) {
    State.story.acts.vr = true;
    saveState();
  }
}

/* 任务 04 · VR 体验：复用 vr.js 的第一人称种珊瑚 */
function renderVRGame(host) {
  host.innerHTML = `
    <div class="game-head">
      <button class="btn ghost" id="storyBack">${pick('← 返回潜点', '← Back to dive')}</button>
      <div class="game-copy">
        <p class="eyebrow">${pick('任务 04 · VR 体验', 'Mission 04 · VR dive')}</p>
        <h2>${pick('海底种珊瑚：浅水区或深水区', 'Plant coral on the seafloor: shallow or deep')}</h2>
        <p>${pick('先听一段下潜叙事，再打开摄像头把你的房间变成海底：找对礁面、清掉藻泥、种下 4 株珊瑚苗，还要赶走长棘海星、捞走塑料袋。点左边「认一认」，每个部件都有一张知识卡。', 'Listen to the descent, then open your camera and turn your room into the seafloor: read the reef, clear algae or silt, plant four fragments, and hold off starfish and plastic. Tap “Parts” on the left — every part has a knowledge card.')}</p>
      </div>
    </div>
    ${VR.render()}`;
  VR.init(host);
  const backBtn = $('#storyBack', host);
  if (backBtn) backBtn.addEventListener('click', () => {
    State.story.view = 'hub';
    saveState();
    renderDive();
  });
}

/* ---------------- 种珊瑚 ---------------- */
let coralUid = 0;
function coralSVG(i, variant = 0) {
  const palettes = [
    ['#ff9fb1', '#ffd166'], ['#c6a4ff', '#8fe3ff'], ['#7ef0dc', '#ffd166'],
    ['#ffb37a', '#ffe6a8'], ['#ff8fa3', '#c6a4ff']
  ];
  const [main, tip] = palettes[Math.abs(i) % palettes.length];
  /* 每个 SVG 用独立渐变 id：移除某个节点后，其余珊瑚的描边不会失效 */
  const gid = 'cg' + (coralUid++);
  const v = variant % 3;
  if (v === 1) {
    /* 丛生型：多枝从基部散开 */
    return `<svg class="coral-svg" viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="${main}" stop-opacity=".55"/>
      <stop offset="1" stop-color="${main}"/>
    </linearGradient></defs>
    <path d="M50 96 V72 M50 86 C44 82 34 72 30 56 M50 86 C56 82 66 72 70 56 M30 66 C24 58 21 44 25 32 M30 66 C36 60 42 52 43 42 M70 66 C76 58 79 44 75 32 M70 66 C64 60 58 52 57 42"
      fill="none" stroke="url(#${gid})" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="25" cy="32" r="4" fill="${tip}"/><circle cx="75" cy="32" r="4" fill="${tip}"/>
    <circle cx="43" cy="42" r="3.4" fill="${tip}"/><circle cx="57" cy="42" r="3.4" fill="${tip}"/>
    <circle cx="30" cy="56" r="3" fill="${tip}" opacity=".85"/><circle cx="70" cy="56" r="3" fill="${tip}" opacity=".85"/>
    <circle cx="50" cy="72" r="2.8" fill="${tip}" opacity=".75"/>
  </svg>`;
  }
  if (v === 2) {
    /* 块状型：圆隆的礁体，表面有沟纹 */
    return `<svg class="coral-svg" viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="${main}" stop-opacity=".6"/>
      <stop offset="1" stop-color="${main}"/>
    </linearGradient></defs>
    <path d="M23 92 C13 72 24 50 38 44 C38 28 58 18 68 34 C84 36 92 62 82 80 C80 90 72 94 64 92 Z"
      fill="url(#${gid})" opacity=".9"/>
    <path d="M31 68 C39 54 52 54 59 64 C65 54 75 58 78 68 M28 80 C38 78 45 72 50 76 C57 81 67 78 74 80"
      fill="none" stroke="${tip}" stroke-width="4.2" stroke-linecap="round" opacity=".62"/>
    <circle cx="44" cy="58" r="3.6" fill="${tip}"/><circle cx="63" cy="45" r="3.2" fill="${tip}"/>
    <circle cx="70" cy="70" r="3.4" fill="${tip}"/><circle cx="38" cy="74" r="2.8" fill="${tip}" opacity=".85"/>
  </svg>`;
  }
  return `<svg class="coral-svg" viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="${main}" stop-opacity=".55"/>
      <stop offset="1" stop-color="${main}"/>
    </linearGradient></defs>
    <path d="M50 96 V62 M50 76 C39 72 31 58 28 38 M50 68 C62 64 71 50 74 30 M50 82 C40 78 34 70 31 60 M50 78 C60 74 68 65 71 54"
      fill="none" stroke="url(#${gid})" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="28" cy="38" r="4.5" fill="${tip}"/><circle cx="74" cy="30" r="4.5" fill="${tip}"/>
    <circle cx="31" cy="60" r="3.5" fill="${tip}"/><circle cx="71" cy="54" r="3.5" fill="${tip}"/>
    <circle cx="50" cy="62" r="3" fill="${tip}" opacity=".8"/>
  </svg>`;
}

function renderPlantGame(host) {
  if (host.__cpStop) { host.__cpStop(); host.__cpStop = null; }

  const MAIN = typeof mainlineOn === 'function' && mainlineOn() && mainStepId() === 'plant';
  const NARROW = window.matchMedia('(max-width: 720px)').matches;
  const CELL = 30;
  const COLS = NARROW ? 21 : 32;
  const ROWS = NARROW ? 16 : 20;
  const W = COLS * CELL, H = ROWS * CELL;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const TOTAL = MAIN ? MAIN_PLANT : 10;   // 主线 6 株、完整版 10 株
  const FOOD_KEEP = 5;     // 场上同时漂着 5 株苗
  const BOT_GOAL = MAIN ? 3 : 4; // 潜伴先回礁面的株数
  const LIVES = 3;         // 每局 3 次机会：断枝后保留已接株数
  const HAZ_START = MAIN ? 2 : (NARROW ? 3 : 5);
  const HAZ_MAX = MAIN ? 4 : (NARROW ? 6 : 9);

  let planted = 0, health = 0, coins = 0, finishing = false, lives = LIVES;

  const PLAYER_TONES = [['#ffe0b0', '#e8a06a'], ['#b8f4ea', '#4fc9b5'], ['#ffc7dd', '#e78bab']];
  const RIVAL_DEFS = [
    {
      id: 'sun', name: pick('小黄', 'Sunny'), shape: 'helmet',
      ring: 'rgba(255,209,102,.55)', head: '#ffd166', trail: 'rgba(255,209,102,.26)',
      tones: [['#fff3c4', '#dfa93f'], ['#ffe7a3', '#d0922f'], ['#fff8da', '#e8c86a']]
    },
    {
      id: 'vio', name: pick('紫电', 'Volt'), shape: 'dome',
      ring: 'rgba(198,164,255,.55)', head: '#c6a4ff', trail: 'rgba(198,164,255,.26)',
      tones: [['#efe4ff', '#9a6cf0'], ['#ded0ff', '#8757e0'], ['#f6efff', '#ad86f7']]
    }
  ];

  const chip = (id, name, color, you) => `<span class="cp-pl${you ? ' you' : ''}" data-pl="${id}">
      <i style="background:${color}"></i><b>${name}</b><em data-count>0</em><small data-state>${pick('在场', 'in')}</small></span>`;

  host.innerHTML = `
    ${MAIN ? diveComputerHTML('plant') : ''}
    <div class="game-head">
      <button class="btn ghost" id="storyBack">${pick('← 返回潜点', '← Back to dive')}</button>
      <div class="game-copy">
        <p class="eyebrow">${pick('任务 02 · 珊瑚种植', 'Mission 02 · Coral planting')}</p>
        <h2>${pick('和两位潜伴并肩，接满 ' + TOTAL + ' 株', 'Plant ' + TOTAL + ' fragments alongside your buddies')}</h2>
        <p>${MAIN
          ? pick('接满 ' + TOTAL + ' 株就算成片。吃掉漂过来的苗就长一节；撞上枝条、礁壁、藻丛，这一串会断，但已接的保留，有 3 次机会。', 'Join ' + TOTAL + ' fragments to cover the patch. Eat drifting fragments to grow; touch a branch, the reef wall or algae and the chain breaks — you keep what you joined, with three tries.')
          : pick('场上同时漂着 5 株苗。你带着一株，身后拖着已经接好的枝条，吃掉苗就往前长一节。小黄和紫电在同一块礁面上各接各的枝条——撞上枝条、礁壁、藻丛、塑料，或者绕回自己身上，这一串会断，但已接的株数保留，每局有 3 次机会。沿途还有金币、加速鞋和护罩。', 'Five fragments drift at once. You carry one, with the joined pieces trailing behind; eat a fragment and the branch grows. Sunny and Volt are building their own branches on the same patch — touch a branch, the reef wall, algae, plastic, or curl into yourself and the chain breaks, but you keep what you already joined. Three tries per run. Coins, sprint fins and a shield are scattered along the way.')}</p>
      </div>
      <div class="plant-score">
        <div class="ps-count"><b id="plantLeft">${TOTAL}</b><span>${pick('株待接', 'to go')}</span></div>
        <div class="ps-health"><span>${pick('礁区健康', 'Reef health')}</span><b id="plantHealth">0%</b></div>
        <div class="ps-bar"><i id="plantHealthBar"></i></div>
        <div class="ps-line"><span>${pick('机会', 'Lives')}</span><b id="cpLives">${LIVES}</b></div>
        <div class="ps-line"><span>${pick('金币', 'Coins')}</span><b id="cpCoins">0</b></div>
        <div class="cp-buffs" id="cpBuffs">
          <i data-buff="boost">${pick('加速', 'Sprint')}</i>
          <i data-buff="shield">${pick('护罩', 'Shield')}</i>
        </div>
      </div>
    </div>

    <div class="plant-steps" aria-hidden="true">
      <span class="on" data-ps="look"><i>1</i>${pick('下礁', 'Descend')}</span>
      <span data-ps="plant"><i>2</i>${pick('接满 ' + TOTAL + ' 株', 'Join ' + TOTAL)}</span>
      <span data-ps="done"><i>3</i>${pick('鱼群回归', 'Fish return')}</span>
    </div>

    <div class="plant-stage cp-stage">
      <canvas id="cpCanvas" width="${W * DPR}" height="${H * DPR}" aria-label="${pick('珊瑚种植小游戏', 'Coral planting mini game')}"></canvas>
      <button class="cp-fs" id="cpFs" type="button"><b>⛶</b><span>${pick('全屏', 'Fullscreen')}</span></button>
      <div class="cp-over on" id="cpOver">
        <div class="cp-msg" id="cpMsg">${pick('一株苗，一串枝条。', 'One fragment, one chain.')}</div>
        <div class="cp-sub" id="cpSub">${MAIN
          ? pick('接满 ' + TOTAL + ' 株。小黄和紫电也在同一片礁面上接枝条，撞上会断一串，但已接的保留，有 3 次机会。', 'Join ' + TOTAL + ' fragments. Sunny and Volt are on the same patch too — contact breaks a chain, but you keep what you joined. Three tries.')
          : pick('场上有 5 株苗，小黄和紫电也在同一片礁面上接枝条。撞上枝条会断一串，但已接的株数保留，每局 3 次机会，护罩还能替你挡一次。', 'Five fragments on the board, and Sunny and Volt are joining branches on the same patch. Contact breaks the chain, but your joined fragments stay — three tries per run, and a shield absorbs one hit.')}</div>
        <button class="btn primary" id="cpStart">${pick('下礁种第一株', 'Descend and plant')}</button>
      </div>
    </div>

    <div class="cp-players" id="cpPlayers">
      ${chip('you', pick('你', 'You'), '#8fe3ff', true)}
      ${RIVAL_DEFS.map(d => chip(d.id, d.name, d.head, false)).join('')}
    </div>

    <div class="cp-pad" id="cpPad">
      <button data-dir="up" aria-label="up">↑</button>
      <button data-dir="left" aria-label="left">←</button>
      <button data-dir="down" aria-label="down">↓</button>
      <button data-dir="right" aria-label="right">→</button>
    </div>

    <p class="game-tip plant-tip" id="plantTip" aria-live="polite">${pick('提示：↑↓←→ 或 WASD 转向，手机可滑动屏幕或点下方的方向键。', 'Hint: arrow keys or WASD to turn — on mobile, swipe or use the pad below.')}</p>
    <div class="game-legend">
      <span><i class="lg-rock"></i>${pick('礁壁 · 撞上就断', 'Reef wall · breaks')}</span>
      <span><i class="lg-algae"></i>${pick('藻丛 · 抢空间', 'Algae · competes')}</span>
      <span><i class="lg-sand"></i>${pick('塑料 · 缠住枝条', 'Plastic · snags')}</span>
      <span><i class="lg-slope"></i>${pick('珊瑚苗 · 吃掉接上', 'Fragment · eat to join')}</span>
      <span><i class="lg-buddy"></i>${pick('潜伴 · 撞上就断', 'Buddy · contact kills')}</span>
      <span><i class="lg-coin"></i>${pick('金币 · 存进银行', 'Coin · banked')}</span>
      <span><i class="lg-boot"></i>${pick('加速鞋 · 快游 7 秒', 'Fins · sprint 7s')}</span>
      <span><i class="lg-shield"></i>${pick('护罩 · 挡一次撞击', 'Shield · absorbs one')}</span>
    </div>`;

  const cvs = $('#cpCanvas');
  const ctx = cvs.getContext('2d');
  const stage = $('.cp-stage');
  const overlay = $('#cpOver');
  const tip = $('#plantTip');
  const leftEl = $('#plantLeft');
  const healthEl = $('#plantHealth');
  const healthBar = $('#plantHealthBar');
  const coinsEl = $('#cpCoins');
  const livesEl = $('#cpLives');
  const buffsEl = $('#cpBuffs');
  const diverImg = new Image();
  diverImg.onload = () => { if (!running) draw(performance.now()); };
  diverImg.src = 'assets/img/diver-cartoon.png';

  const DIRS = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

  const mkSnake = (cfg) => Object.assign({
    body: [], dir: { x: 1, y: 0 }, nextDir: { x: 1, y: 0 },
    alive: false, eaten: 0, nextAt: 0, respawnAt: 0, deaths: 0
  }, cfg);

  const player = mkSnake({
    id: 'you', name: pick('你', 'You'), isPlayer: true, shape: 'diver',
    tones: PLAYER_TONES, ring: 'rgba(143,227,255,.55)', trail: 'rgba(120,226,208,.30)'
  });
  const rivals = RIVAL_DEFS.map(d => mkSnake(d));
  const snakes = [player, ...rivals];

  let foods = [], coinDots = [], powers = [], hazards = [], wrecks = [], floaters = [];
  let running = false, over = false, won = false;
  let raf = 0, last = 0, nextCoinAt = 0, nextPowerAt = 0;
  let shieldOn = false, boostUntil = 0, invulnUntil = 0, shieldPulse = 0, startSafeUntil = 0;

  const keyOf = (x, y) => x + ',' + y;
  const inBoard = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;

  // 静态海床装饰（不参与碰撞，只负责让礁面不空）
  const DECOR = [];
  (function buildDecor() {
    let seed = 20261210;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const n = NARROW ? 16 : 36;
    for (let i = 0; i < n; i++) {
      DECOR.push({
        x: rnd() * W, y: H * (0.06 + rnd() * 0.9),
        r: 4 + rnd() * 10,
        k: rnd() < 0.5 ? 'rock' : (rnd() < 0.55 ? 'weed' : 'shell'),
        a: 0.05 + rnd() * 0.06,
        s: 0.7 + rnd() * 0.6
      });
    }
  })();

  function setTips(text) { if (tip) tip.textContent = text; }

  function setStep(step) {
    const order = ['look', 'plant', 'done'];
    $$('.plant-steps [data-ps]', host).forEach(el => {
      const i = order.indexOf(el.dataset.ps);
      const active = order.indexOf(step);
      el.classList.toggle('on', i === active);
      el.classList.toggle('done', i < active);
    });
  }

  function updateHealth(points) {
    health = Math.min(100, health + points);
    healthEl.textContent = health + '%';
    healthBar.style.width = health + '%';
  }

  function syncBoard() {
    const rows = [{ id: 'you', snake: player }].concat(rivals.map(r => ({ id: r.id, snake: r })));
    rows.forEach(({ id, snake }) => {
      const el = $(`.cp-pl[data-pl="${id}"]`, host);
      if (!el) return;
      const c = $('[data-count]', el), st = $('[data-state]', el);
      c.textContent = String(snake.eaten);
      el.classList.toggle('off', !snake.alive);
      st.textContent = snake.alive
        ? pick('在场', 'in')
        : (snake.isPlayer ? pick('出局', 'out') : pick('重生中', 'back soon'));
    });
  }

  let hudSig = '';
  function syncHud() {
    const sig = coins + '|' + (performance.now() < boostUntil) + '|' + shieldOn;
    if (sig === hudSig) return;
    hudSig = sig;
    coinsEl.textContent = String(coins);
    buffsEl.classList.toggle('boost', performance.now() < boostUntil);
    buffsEl.classList.toggle('shield', shieldOn);
  }

  /* ---------- 占格与生成 ---------- */
  function bodyAt(x, y, self) {
    for (const s of snakes) {
      if (!s.alive) continue;
      for (let i = 0; i < s.body.length; i++) {
        const b = s.body[i];
        if (b.x === x && b.y === y) {
          if (s === self && i === s.body.length - 1 && s.body.length > 1) continue;
          return { snake: s, index: i };
        }
      }
    }
    return null;
  }

  function blockedFor(x, y, self) {
    if (!inBoard(x, y)) return true;
    if (hazards.some(h => h.x === x && h.y === y)) return true;
    if (bodyAt(x, y, self)) return true;
    return snakes.some(s => s !== self && s.alive && s.body[0] && s.body[0].x === x && s.body[0].y === y);
  }

  function occupied(x, y) {
    return snakes.some(s => s.alive && s.body.some(b => b.x === x && b.y === y))
      || foods.some(f => f.x === x && f.y === y)
      || coinDots.some(f => f.x === x && f.y === y)
      || powers.some(f => f.x === x && f.y === y)
      || hazards.some(h => h.x === x && h.y === y)
      || wrecks.some(w => w.x === x && w.y === y);
  }

  function freeCell(minDist) {
    for (let i = 0; i < 600; i++) {
      const x = 1 + ((Math.random() * (COLS - 2)) | 0);
      const y = 1 + ((Math.random() * (ROWS - 2)) | 0);
      if (occupied(x, y)) continue;
      if (snakes.some(s => s.alive && s.body[0] && (Math.abs(s.body[0].x - x) + Math.abs(s.body[0].y - y)) < (minDist || 0))) continue;
      return { x, y };
    }
    return { x: COLS >> 1, y: ROWS >> 1 };
  }

  function spawnFood() {
    if (foods.length >= FOOD_KEEP) return;
    const c = freeCell(4);
    foods.push({ x: c.x, y: c.y, born: performance.now(), tone: (Math.random() * 3) | 0 });
  }

  function spawnHazard() {
    if (hazards.length >= HAZ_MAX) return;
    const c = freeCell(6);
    // 开局头几秒：不在玩家正前方摆障碍，先让人看清节奏
    const ph = player.body[0];
    if (ph && performance.now() < startSafeUntil
      && c.y === ph.y && c.x > ph.x && c.x < ph.x + 10) return;
    if (hazards.some(h => Math.abs(h.x - c.x) + Math.abs(h.y - c.y) < 3)) return;
    hazards.push({ x: c.x, y: c.y, kind: Math.random() < .55 ? 'algae' : 'plastic' });
  }

  function spawnPower() {
    if (powers.length >= 2) return;
    const c = freeCell(4);
    powers.push({ x: c.x, y: c.y, kind: Math.random() < .5 ? 'boost' : 'shield', born: performance.now(), ttl: 13000 });
  }

  function spawnCoin(n) {
    for (let i = 0; i < n; i++) {
      if (coinDots.length >= 6) return;
      const c = freeCell(3);
      coinDots.push({ x: c.x, y: c.y, born: performance.now() });
    }
  }

  /* ---------- 布阵 ---------- */
  function placeSnake(sn, len, side) {
    const dir = side === 'right' ? { x: -1, y: 0 } : { x: 1, y: 0 };
    for (let t = 0; t < 180; t++) {
      const y = 2 + ((Math.random() * (ROWS - 4)) | 0);
      const hx = side === 'right' ? COLS - 5 : 4;
      const cells = [];
      let ok = true;
      for (let i = 0; i < len; i++) {
        const c = { x: hx - dir.x * i, y };
        if (!inBoard(c.x, c.y) || c.x < 1 || c.x > COLS - 2) { ok = false; break; }
        if (occupied(c.x, c.y)) { ok = false; break; }
        cells.push(c);
      }
      if (ok && snakes.some(o => o !== sn && o.alive && o.body[0]
        && Math.abs(o.body[0].x - hx) < 8 && Math.abs(o.body[0].y - y) < 4)) ok = false;
      if (ok) {
        sn.body = cells;
        sn.dir = { ...dir }; sn.nextDir = { ...dir };
        sn.alive = true;
        return true;
      }
    }
    const y = ROWS >> 1, hx = side === 'right' ? COLS - 5 : 4;
    sn.body = [0, 1, 2].map(i => ({ x: hx - dir.x * i, y }));
    sn.dir = { ...dir }; sn.nextDir = { ...dir };
    sn.alive = true;
    return false;
  }

  function reset() {
    foods = []; coinDots = []; powers = []; hazards = []; wrecks = []; floaters = [];
    snakes.forEach(s => {
      s.body = []; s.alive = false; s.eaten = 0; s.nextAt = 0; s.respawnAt = 0; s.deaths = 0;
    });
    player.dir = { x: 1, y: 0 }; player.nextDir = { x: 1, y: 0 };
    placeSnake(player, 3, 'left');
    startSafeUntil = performance.now() + 5000;
    rivals.forEach(r => placeSnake(r, 3, 'right'));
    for (let i = 0; i < HAZ_START; i++) spawnHazard();
    for (let i = 0; i < 2; i++) spawnCoin(2);
    while (foods.length < FOOD_KEEP) spawnFood();

    planted = 0; health = 0; coins = 0; finishing = false; lives = LIVES;
    shieldOn = false; boostUntil = 0; invulnUntil = 0; hudSig = '';
    leftEl.textContent = String(TOTAL);
    healthEl.textContent = '0%';
    healthBar.style.width = '0%';
    livesEl.textContent = String(lives);
    syncHud(); syncBoard();
    overlay.classList.remove('on');
    setStep('plant');
    setTips(pick('先挑离你最近的一株，看清礁壁和藻丛的位置。', 'Take the fragment nearest to you, and read where the reef and algae sit.'));
    running = true; over = false; won = false;
    const now = performance.now();
    last = now;
    player.nextAt = now + 600;
    rivals.forEach((r, i) => { r.nextAt = now + 760 + i * 220; });
    nextCoinAt = now + 5000;
    nextPowerAt = now + 7000;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  /* ---------- 道具 ---------- */
  function floatText(x, y, text, color) {
    floaters.push({ x, y, text, color: color || '#ffe6a8', t0: performance.now() });
  }

  function pickup(sn, nx, ny) {
    if (!sn.isPlayer) return;
    const ci = coinDots.findIndex(c => c.x === nx && c.y === ny);
    if (ci >= 0) {
      coinDots.splice(ci, 1);
      const n = 2 + ((Math.random() * 3) | 0);
      coins += n;
      floatText(nx, ny, '+' + n, '#ffd166');
      syncHud();
    }
    const pi = powers.findIndex(p => p.x === nx && p.y === ny);
    if (pi >= 0) {
      const kind = powers[pi].kind;
      powers.splice(pi, 1);
      if (kind === 'boost') {
        boostUntil = performance.now() + 7000;
        floatText(nx, ny, pick('加速', 'Sprint'), '#8fe3ff');
        setTips(pick('加速鞋：这 7 秒你比潜伴快一截，顺手把金币扫一圈。', 'Sprint fins: for 7 seconds you outrun your buddies — sweep the coins while you can.'));
      } else {
        shieldOn = true;
        floatText(nx, ny, pick('护罩', 'Shield'), '#9ef2ff');
        setTips(pick('护罩充能：下一次撞击会替你挡下来。', 'Shield charged: the next collision is absorbed.'));
      }
      syncHud();
    }
  }

  /* ---------- 死亡 ---------- */
  function reasonText(reason, by) {
    const who = by ? (by.isPlayer ? pick('你', 'your') : by.name) : '';
    if (reason === 'wall') return pick('撞上了礁壁', 'hit the reef wall');
    if (reason === 'hazard') return pick('撞进了藻丛和塑料', 'ran into algae and plastic');
    if (reason === 'self') return pick('绕回自己的枝条', 'curled back into your own branch');
    if (reason === 'clash') return pick('和' + who + '的苗头正面撞上', 'crashed head-on with ' + who + (by && by.isPlayer ? '' : '’s head'));
    return pick('撞上了' + who + '的枝条', 'hit ' + (by && by.isPlayer ? 'your' : who + '’s') + ' branch');
  }

  function scatter(sn) {
    const tones = sn.tones || PLAYER_TONES;
    sn.body.forEach((b, i) => {
      wrecks.push({ x: b.x, y: b.y, t0: performance.now() + i * 18, tone: tones[i % tones.length] });
    });
    sn.body = [];
  }

  function crash(sn, reason, by) {
    if (over) return;
    const now = performance.now();
    if (sn.isPlayer) {
      if (now < invulnUntil) return;
      if (shieldOn) {
        shieldOn = false;
        invulnUntil = now + 1000;
        shieldPulse = now;
        floatText(sn.body[0].x, sn.body[0].y, pick('护罩挡下', 'Blocked'), '#9ef2ff');
        syncHud();
        setTips(pick('护罩碎了一次。枝条还在，接着走。', 'The shield broke instead of you. Keep going.'));
        return;
      }
      if (lives > 1) {
        lives -= 1;
        const hx = sn.body[0].x, hy = sn.body[0].y;
        scatter(sn);
        floatText(hx, hy, pick('还剩 ' + lives + ' 次机会', lives + ' ' + (lives === 1 ? 'life' : 'lives') + ' left'), '#9ef2ff');
        placeSnake(sn, 3, 'left');
        invulnUntil = now + 1800;
        sn.nextAt = now + 1100;
        livesEl.textContent = String(lives);
        syncBoard();
        setTips(pick(
          planted > 0
            ? reasonText(reason, by) + '。已接的 ' + planted + ' 株还算数，还有 ' + lives + ' 次机会。'
            : reasonText(reason, by) + '。还有 ' + lives + ' 次机会。',
          planted > 0
            ? 'You ' + reasonText(reason, by) + '. Your ' + planted + ' joined still count — ' + lives + ' ' + (lives === 1 ? 'life' : 'lives') + ' left.'
            : 'You ' + reasonText(reason, by) + '. ' + lives + ' ' + (lives === 1 ? 'life' : 'lives') + ' left.'
        ));
        return;
      }
      scatter(sn);
      sn.alive = false;
      lives = 0;
      livesEl.textContent = '0';
      syncBoard();
      finishRun(false, reason, by);
      return;
    }
    scatter(sn);
    sn.alive = false;
    sn.deaths++;
    sn.respawnAt = now + 2600;
    sn.eaten = 0;
    syncBoard();
    setTips(pick(
      by && by.isPlayer
        ? '你和' + sn.name + '的枝条缠在一起，两边都断了，它得重新下去接。'
        : sn.name + '的枝条缠住了，正在重新下礁。',
      by && by.isPlayer
        ? 'Your branch tangled with ' + sn.name + '’s — both broke, and it has to start over.'
        : sn.name + '’s branch tangled and it is re-descending.'
    ));
  }

  function moveOne(sn) {
    if (!sn.alive || over) return;
    if (!(sn.nextDir.x === -sn.dir.x && sn.nextDir.y === -sn.dir.y)) sn.dir = { ...sn.nextDir };
    const head = sn.body[0];
    const nx = head.x + sn.dir.x, ny = head.y + sn.dir.y;

    if (!inBoard(nx, ny)) return crash(sn, 'wall', null);
    if (hazards.some(h => h.x === nx && h.y === ny)) return crash(sn, 'hazard', null);

    const hit = bodyAt(nx, ny, sn);
    if (hit) return crash(sn, hit.snake === sn ? 'self' : 'body', hit.snake);

    const rivalHead = snakes.find(s => s !== sn && s.alive && s.body[0] && s.body[0].x === nx && s.body[0].y === ny);
    if (rivalHead) {
      crash(rivalHead, 'clash', sn);
      if (over) return;
      return crash(sn, 'clash', rivalHead);
    }

    const fi = foods.findIndex(f => f.x === nx && f.y === ny);
    sn.body.unshift({ x: nx, y: ny });
    if (fi >= 0) {
      foods.splice(fi, 1);
      sn.eaten++;
      if (sn.isPlayer) {
        planted = sn.eaten;
        leftEl.textContent = String(Math.max(0, TOTAL - planted));
        updateHealth(10);
        syncBoard();
        if (planted >= TOTAL) { sn.alive = true; return finishRun(true); }
        spawnFood(); spawnFood();
        if (planted % 3 === 0) spawnHazard();
        setTips(pick('接上 ' + planted + ' 株。枝条变长，转身的空间就少了。', planted + ' joined. The branch is longer — less room to turn.'));
      } else {
        syncBoard();
        if (sn.eaten >= BOT_GOAL) {
          scatter(sn);
          sn.alive = false;
          sn.eaten = 0;
          sn.respawnAt = performance.now() + 3200;
          syncBoard();
          setTips(pick(sn.name + '接满 ' + BOT_GOAL + ' 株，先回礁面了。新的潜伴马上下来。', sn.name + ' finished ' + BOT_GOAL + ' and headed up — a fresh buddy is on the way.'));
          return;
        }
      }
    } else {
      sn.body.pop();
    }

    pickup(sn, nx, ny);
  }

  /* ---------- 潜伴 AI ---------- */
  function nearestFood(head) {
    let best = null, bd = 1e9;
    for (const f of foods) {
      const d = Math.abs(f.x - head.x) + Math.abs(f.y - head.y);
      if (d < bd) { bd = d; best = f; }
    }
    return best;
  }

  function freedom(x, y, sn) {
    let n = 0;
    for (const d of DIRS) if (!blockedFor(x + d.x, y + d.y, sn)) n++;
    return n;
  }

  function aiDir(sn) {
    const head = sn.body[0];
    const opts = DIRS.filter(d => !(d.x === -sn.dir.x && d.y === -sn.dir.y));
    const food = nearestFood(head);
    let best = opts[0], bestScore = -1e9;
    for (const d of opts) {
      const nx = head.x + d.x, ny = head.y + d.y;
      let sc = 0;
      if (blockedFor(nx, ny, sn)) sc -= 3000;
      const dist = food ? Math.abs(food.x - nx) + Math.abs(food.y - ny) : 10;
      sc += 70 - dist * 3.4;
      sc += freedom(nx, ny, sn) * 6;
      sc += Math.random() * 8;
      if (sc > bestScore) { bestScore = sc; best = d; }
    }
    if (Math.random() < 0.13) {
      const safe = opts.filter(d => !blockedFor(head.x + d.x, head.y + d.y, sn));
      if (safe.length) return safe[(Math.random() * safe.length) | 0];
    }
    return best;
  }

  function playerStep() {
    let ms = 190;
    if (performance.now() < boostUntil) ms *= 0.62;
    return ms;
  }

  function rivalStep() {
    return 268 + Math.random() * 60;
  }

  /* ---------- 绘制 ---------- */
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  const CORAL_TONES = PLAYER_TONES;

  function drawFood(f, now) {
    const cx = f.x * CELL + CELL / 2, cy = f.y * CELL + CELL / 2;
    const p = (Math.sin(now / 300 + f.tone) + 1) / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(255,214,140,.85)'; ctx.shadowBlur = 12 + p * 10;
    ctx.strokeStyle = '#ffe6b0'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 9);
    ctx.lineTo(cx, cy + 1);
    ctx.moveTo(cx, cy + 2);
    ctx.lineTo(cx - 6, cy - 7);
    ctx.moveTo(cx, cy + 2);
    ctx.lineTo(cx + 6, cy - 7);
    ctx.stroke();
    ctx.fillStyle = '#fff6dd';
    [[0, -1], [-6, -7], [6, -7]].forEach(([dx, dy], i) => {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 2.6 + (i === 0 ? .6 : 0) + p * .5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawHazard(h) {
    const cx = h.x * CELL + CELL / 2, cy = h.y * CELL + CELL / 2;
    ctx.save();
    if (h.kind === 'algae') {
      ctx.fillStyle = 'rgba(74,162,96,.85)';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2;
        ctx.arc(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 7, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.fillStyle = 'rgba(178,238,170,.75)';
      ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 2.5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,138,160,.95)';
      rr(cx - 6, cy - 10, 12, 20, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      rr(cx - 3, cy - 10, 6, 5, 1.4); ctx.fill();
    }
    ctx.restore();
  }

  function drawCoin(c, now) {
    const cx = c.x * CELL + CELL / 2, cy = c.y * CELL + CELL / 2;
    const spin = Math.abs(Math.sin(now / 420));
    ctx.save();
    ctx.shadowColor = 'rgba(255,206,94,.9)'; ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 8 * (0.45 + spin * 0.55), 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,250,215,.95)';
    ctx.beginPath();
    ctx.ellipse(cx - 1, cy - 2, 3.4 * (0.45 + spin * 0.55), 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,168,.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, 9 * (0.45 + spin * 0.55), 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawPower(p, now) {
    const cx = p.x * CELL + CELL / 2, cy = p.y * CELL + CELL / 2;
    const left = Math.max(0, 1 - (now - p.born) / p.ttl);
    const p2 = (Math.sin(now / 320) + 1) / 2;
    ctx.save();
    ctx.globalAlpha = 0.45 + left * 0.55;
    ctx.shadowColor = p.kind === 'boost' ? 'rgba(143,227,255,.85)' : 'rgba(158,242,255,.85)';
    ctx.shadowBlur = 12 + p2 * 8;
    ctx.fillStyle = p.kind === 'boost' ? 'rgba(24,62,84,.92)' : 'rgba(24,52,72,.92)';
    rr(cx - 10, cy - 10, 20, 20, 6); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = p.kind === 'boost' ? '#8fe3ff' : '#9ef2ff'; ctx.lineWidth = 1.6;
    rr(cx - 10, cy - 10, 20, 20, 6); ctx.stroke();
    if (p.kind === 'boost') {
      ctx.strokeStyle = '#bff0ff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy + 4); ctx.lineTo(cx + 4, cy + 4);
      ctx.moveTo(cx - 3, cy); ctx.lineTo(cx + 6, cy);
      ctx.moveTo(cx - 6, cy - 4); ctx.lineTo(cx + 2, cy - 4);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#bff4ff';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 7); ctx.lineTo(cx + 6, cy - 4); ctx.lineTo(cx + 6, cy + 1);
      ctx.quadraticCurveTo(cx + 5, cy + 6, cx, cy + 8);
      ctx.quadraticCurveTo(cx - 5, cy + 6, cx - 6, cy + 1);
      ctx.lineTo(cx - 6, cy - 4);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawTag(sn, x, y) {
    const label = sn.isPlayer ? pick('你', 'YOU') : sn.name;
    ctx.save();
    ctx.font = '600 10px ui-sans-serif, -apple-system, "PingFang SC", sans-serif';
    const tw = ctx.measureText(label).width + 12;
    const ty = Math.max(10, y);
    ctx.fillStyle = sn.isPlayer ? 'rgba(143,227,255,.92)' : 'rgba(6,24,32,.74)';
    rr(x - tw / 2, ty - 8, tw, 15, 7.5); ctx.fill();
    ctx.fillStyle = sn.isPlayer ? '#04222b' : 'rgba(233,247,251,.92)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x, ty + 0.6);
    ctx.restore();
  }

  function drawPlayerHead(sn, now) {
    const hd = sn.body[0];
    const hx = hd.x * CELL + CELL / 2, hy = hd.y * CELL + CELL / 2;
    const bob = Math.sin(now / 300) * 1.4;
    if (performance.now() < boostUntil) {
      ctx.save();
      ctx.strokeStyle = 'rgba(143,227,255,.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const off = 16 + i * 7;
        ctx.beginPath();
        ctx.moveTo(hx - sn.dir.x * off - 6, hy - sn.dir.y * off - 6);
        ctx.lineTo(hx - sn.dir.x * (off + 9) - 6, hy - sn.dir.y * (off + 9) - 6);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save();
    if (performance.now() < invulnUntil) ctx.globalAlpha = 0.45 + 0.3 * Math.sin(now / 70);
    ctx.translate(hx, hy + bob);
    if (sn.dir.x < 0) ctx.scale(-1, 1);
    if (diverImg.complete && diverImg.naturalWidth) {
      const dw = 43, dh = Math.round(dw * diverImg.naturalHeight / diverImg.naturalWidth);
      ctx.shadowColor = 'rgba(160,240,255,.5)'; ctx.shadowBlur = 12;
      ctx.drawImage(diverImg, -dw / 2, -dh / 2 - 2, dw, dh);
    } else {
      ctx.strokeStyle = '#ffe9c4'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 10); ctx.lineTo(0, 1);
      ctx.moveTo(0, 3); ctx.lineTo(-6, -5);
      ctx.moveTo(0, 3); ctx.lineTo(6, -5);
      ctx.stroke();
    }
    ctx.restore();
    if (shieldOn) {
      const a = .45 + .2 * Math.sin(now / 260);
      ctx.save();
      ctx.strokeStyle = `rgba(158,242,255,${a})`; ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(158,242,255,.7)'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(hx, hy, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    drawTag(sn, hx, hy - CELL * 1.05);
  }

  function drawBotHead(sn, now) {
    const hd = sn.body[0];
    const hx = hd.x * CELL + CELL / 2, hy = hd.y * CELL + CELL / 2;
    const bob = Math.sin(now / 320 + (sn.id === 'vio' ? 1.6 : 0)) * 1.2;
    ctx.save();
    ctx.translate(hx, hy + bob);
    ctx.shadowColor = sn.ring; ctx.shadowBlur = 13;
    if (sn.shape === 'helmet') {
      ctx.fillStyle = '#f7c94a';
      rr(-13, -12, 26, 24, 8); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0d2a35';
      rr(-8, -7, 16, 9, 4); ctx.fill();
      ctx.fillStyle = '#9ef2ff';
      ctx.beginPath(); ctx.arc(4, -2.5, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -17); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(0, -18.5, 2.3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#bda1ff';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#131a3a';
      rr(-9.5, -5, 19, 8.4, 4.2); ctx.fill();
      ctx.fillStyle = '#e6d7ff';
      ctx.beginPath(); ctx.arc(-3.4, -0.8, 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(3.4, -0.8, 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8f68e8';
      ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-18, 6); ctx.lineTo(-12, 9); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, 1); ctx.lineTo(18, 6); ctx.lineTo(12, 9); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    drawTag(sn, hx, hy - CELL * 1.05);
  }

  function drawSnake(sn, now) {
    if (!sn.body.length) return;
    const tones = sn.tones || CORAL_TONES;
    if (sn.body.length > 2) {
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = sn.trail || 'rgba(120,226,208,.3)'; ctx.lineWidth = 19;
      ctx.beginPath();
      for (let i = sn.body.length - 1; i >= 1; i--) {
        const s = sn.body[i];
        const cx = s.x * CELL + CELL / 2, cy = s.y * CELL + CELL / 2;
        i === sn.body.length - 1 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy);
      }
      ctx.stroke();
      ctx.restore();
    }
    for (let i = sn.body.length - 1; i >= 1; i--) {
      const s = sn.body[i];
      const cx = s.x * CELL + CELL / 2, cy = s.y * CELL + CELL / 2;
      const tone = tones[i % tones.length];
      ctx.save();
      ctx.globalAlpha = Math.max(.5, 1 - i * .018);
      const lg = ctx.createRadialGradient(cx - 4, cy - 5, 1, cx, cy, 11);
      lg.addColorStop(0, tone[0]); lg.addColorStop(1, tone[1]);
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(cx, cy, 8.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(4,26,30,.4)';
      ctx.beginPath(); ctx.arc(cx, cy, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (sn.isPlayer) drawPlayerHead(sn, now); else drawBotHead(sn, now);
  }

  function drawWreck(w, now) {
    const t = (now - w.t0) / 2800;
    if (t < 0 || t > 1) return;
    const cx = w.x * CELL + CELL / 2, cy = w.y * CELL + CELL / 2;
    ctx.save();
    ctx.globalAlpha = (1 - t) * 0.85;
    ctx.fillStyle = 'rgba(150,170,178,.85)';
    ctx.beginPath(); ctx.arc(cx, cy, 7.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(60,80,90,.6)';
    ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw(now) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, W * .25, H);
    g.addColorStop(0, '#0b3f52'); g.addColorStop(.5, '#082c3d'); g.addColorStop(1, '#04151f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = .06;
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 210 + Math.sin(now / 2600 + i) * 18;
      ctx.fillStyle = 'rgba(180,240,255,.9)';
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 46, 0); ctx.lineTo(x + 12, H); ctx.lineTo(x - 36, H);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(255,236,196,.05)';
    ctx.fillRect(0, H - 28, W, 28);
    ctx.fillStyle = 'rgba(255,236,196,.09)';
    for (let i = 0; i < 9; i++) {
      const y = H - 24 + (i % 3) * 7;
      ctx.fillRect((i * 97 + 30) % W, y, 60 + (i % 4) * 24, 1.4);
    }

    // 海床装饰
    DECOR.forEach(d => {
      ctx.save();
      ctx.globalAlpha = d.a;
      if (d.k === 'rock') {
        ctx.fillStyle = 'rgba(190,215,225,.9)';
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.r, d.r * 0.66, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.k === 'weed') {
        ctx.strokeStyle = 'rgba(120,220,190,.95)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.x, d.y + d.r);
        ctx.quadraticCurveTo(d.x - 5 * d.s, d.y, d.x, d.y - d.r);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(d.x + 4, d.y + d.r);
        ctx.quadraticCurveTo(d.x + 9 * d.s, d.y + 2, d.x + 6, d.y - d.r * 0.7);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(255,230,190,.95)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 0.5, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    });

    ctx.strokeStyle = 'rgba(95,224,208,.05)'; ctx.lineWidth = 1;
    for (let x = 1; x < COLS; x++) { ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, H); ctx.stroke(); }
    for (let y = 1; y < ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(W, y * CELL); ctx.stroke(); }

    const wallGrad = ctx.createLinearGradient(0, 0, 0, H);
    wallGrad.addColorStop(0, 'rgba(255,132,96,.22)');
    wallGrad.addColorStop(1, 'rgba(255,132,96,.08)');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, 6, H); ctx.fillRect(W - 6, 0, 6, H);
    ctx.fillRect(0, 0, W, 6); ctx.fillRect(0, H - 6, W, 6);

    wrecks.forEach(w => drawWreck(w, now));
    hazards.forEach(drawHazard);
    foods.forEach(f => drawFood(f, now));
    coinDots.forEach(c => drawCoin(c, now));
    powers.forEach(p => drawPower(p, now));
    rivals.forEach(r => { if (r.alive) drawSnake(r, now); });
    if (player.alive) drawSnake(player, now);

    floaters.forEach(f => {
      const t = (now - f.t0) / 900;
      if (t < 0 || t > 1) return;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = f.color;
      ctx.font = '700 12px ui-sans-serif, -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x * CELL + CELL / 2, f.y * CELL + CELL / 2 - 10 - t * 16);
      ctx.restore();
    });
  }

  function drawBurst() {
    const now = performance.now();
    ctx.save();
    ctx.globalAlpha = .9;
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2;
      ctx.fillStyle = i % 3 ? 'rgba(255,225,170,.9)' : 'rgba(160,240,230,.9)';
      ctx.beginPath();
      ctx.arc(W / 2 + Math.cos(a) * (30 + (i % 5) * 14), H / 2 + Math.sin(a) * (26 + (i % 4) * 12), 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- 主循环 ---------- */
  function loop(now) {
    if (!running) return;
    last = now;

    if (now >= nextCoinAt) {
      spawnCoin(1 + ((Math.random() * 2) | 0));
      nextCoinAt = now + 3200 + Math.random() * 2200;
    }
    if (now >= nextPowerAt) {
      spawnPower();
      nextPowerAt = now + 9000 + Math.random() * 5000;
    }
    if (coinDots.length < 3) spawnCoin(2);
    if (foods.length < FOOD_KEEP) spawnFood();

    powers = powers.filter(p => now - p.born < p.ttl);
    wrecks = wrecks.filter(w => now - w.t0 < 2800);
    floaters = floaters.filter(f => now - f.t0 < 900);

    if (player.alive && now >= player.nextAt) {
      moveOne(player);
      player.nextAt = now + playerStep();
    }
    rivals.forEach((r, i) => {
      if (!r.alive) {
        if (r.respawnAt && now >= r.respawnAt) {
          r.respawnAt = 0;
          if (!placeSnake(r, 3, 'right')) r.respawnAt = now + 500;
          syncBoard();
        }
        return;
      }
      if (now >= r.nextAt) {
        r.nextDir = aiDir(r);
        moveOne(r);
        r.nextAt = now + rivalStep();
      }
    });

    if (!running) return;
    syncHud();
    draw(now);
    raf = requestAnimationFrame(loop);
  }

  function finishRun(win, reason, by) {
    running = false; over = true; won = win;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (!overlay.isConnected) return;
    if (win) {
      finishing = true;
      setStep('done');
      setTips(pick(TOTAL + ' 株都接上了，枝条把礁面连成一片。', 'All ' + TOTAL + ' are joined — the branch now spans the patch.'));
      drawBurst();
      setTimeout(finishPlant, 900);
    } else {
      overlay.classList.add('on');
      draw(performance.now());
      $('#cpMsg').textContent = pick(LIVES + ' 次机会用完了', 'Out of tries');
      $('#cpSub').textContent = pick(reasonText(reason, by) + '。这一局接上 ' + planted + ' 株，还差 ' + (TOTAL - planted) + ' 株。再来一次。',
        'You ' + reasonText(reason, by) + '. ' + planted + ' joined this run, ' + (TOTAL - planted) + ' to go. Give it another go.');
      $('#cpStart').textContent = pick('再种一次', 'Plant again');
    }
  }

  /* ---------- 输入 ---------- */
  const dirs = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  function turn(name) {
    const d = dirs[name];
    if (!d || !running || !player.alive) return;
    if (d.x === -player.dir.x && d.y === -player.dir.y) return;
    player.nextDir = d;
  }

  const backBtn = $('#storyBack', host);
  if (backBtn) backBtn.addEventListener('click', () => {
    if (host.__cpStop) host.__cpStop();
    State.story.view = 'hub';
    saveState();
    renderDive();
  });

  const fsBtn = $('#cpFs', host);
  const onFsChange = () => {
    const on = document.fullscreenElement === stage;
    fsBtn.classList.toggle('on', on);
    const label = $('span', fsBtn);
    if (label) label.textContent = on ? pick('退出全屏', 'Exit') : pick('全屏', 'Fullscreen');
    setTimeout(() => draw(performance.now()), 60);
  };
  fsBtn.addEventListener('click', () => {
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
  });
  document.addEventListener('fullscreenchange', onFsChange);

  $('#cpStart').addEventListener('click', reset);
  $$('#cpPad button').forEach(b => b.addEventListener('click', () => turn(b.dataset.dir)));

  if (!host.__cpKeys) {
    host.__cpKeys = true;
    document.addEventListener('keydown', e => {
      if (!cvs.isConnected) return;
      if (!running) return;
      const map = {
        ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
        w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right'
      };
      const k = map[e.key];
      if (!k) return;
      e.preventDefault();
      turn(k);
    }, { passive: false });
  }

  let tx = 0, ty = 0;
  cvs.addEventListener('touchstart', e => { const t = e.changedTouches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
  cvs.addEventListener('touchend', e => {
    const t = e.changedTouches[0];
    const dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  }, { passive: true });

  host.__cpStop = () => {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    document.removeEventListener('fullscreenchange', onFsChange);
    if (document.fullscreenElement === stage) document.exitFullscreen().catch(() => {});
    host.__cpStop = null;
  };

  cvs.__cpDebug = () => ({
    planted, coins, health, lives,
    len: player.body.length,
    body: player.body.map(b => ({ x: b.x, y: b.y })),
    head: player.body[0] ? { ...player.body[0] } : null,
    foods: foods.map(f => ({ x: f.x, y: f.y })),
    hazards: hazards.map(h => ({ x: h.x, y: h.y })),
    powers: powers.map(p => ({ x: p.x, y: p.y, kind: p.kind })),
    rivals: rivals.map(r => ({ id: r.id, len: r.body.length, alive: r.alive, eaten: r.eaten, body: r.body.map(b => ({ x: b.x, y: b.y })) })),
    cols: COLS, rows: ROWS,
    running, over, won
  });
  cvs.__cpForceWin = () => { planted = TOTAL; player.eaten = TOTAL; finishRun(true); };
  cvs.__cpKill = () => { if (player.alive) crash(player, 'body', rivals[0]); };

  // 静态首帧
  placeSnake(player, 3, 'left');
  rivals.forEach(r => placeSnake(r, 3, 'right'));
  for (let i = 0; i < HAZ_START; i++) spawnHazard();
  while (foods.length < FOOD_KEEP) spawnFood();
  spawnCoin(2);
  draw(performance.now());

  function finishPlant() {
    const MAIN = typeof mainlineOn === 'function' && mainlineOn() && mainStepId() === 'plant';
    const first = !State.story.acts.plant;
    State.story.acts.plant = true;
    State.story.planted = TOTAL;
    if (!MAIN) State.story.view = 'hub';
    saveState();
    if (first) addMoney(1200);
    if (coins > 0) addMoney(coins * 30);
    const all = storyAllDone();
    const r = host.getBoundingClientRect();
    if (typeof FX !== 'undefined') FX.burst(r.left + r.width / 2, r.top + 220, 28);
    host.innerHTML = `
      <div class="game-result plant-result">
        <p class="eyebrow">${pick('任务完成', 'Mission complete')}</p>
        <div class="plant-result-coral" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => coralSVG(i)).join('')}</div>
        <h2>${pick(TOTAL + ' 株珊瑚苗安家', TOTAL + ' coral fragments settled')}</h2>
        <p>${pick('枝条沿着礁面接成一串，抢在两位潜伴前面把这一片接满。珊瑚长起来后，鱼群会重新回到这块礁石。', 'The branch runs along the patch, and you filled it before your buddies did. As the coral grows, fish will return to this rock.')}</p>
        <div class="result-stats">
          <span><b>${TOTAL}</b>${pick(' 株存活', ' fragments')}</span>
          <span><b>${health}%</b>${pick(' 礁区健康', ' reef health')}</span>
          <span><b>${coins}</b>${pick(' 金币', ' coins')}</span>
        </div>
        ${coins > 0 ? `<p class="rn-reward">${pick(coins + ' 枚金币 ×30 · 已存入精卵束银行 +' + (coins * 30) + ' 亿', coins + ' coins ×30 · banked +' + (coins * 30) + ' M')}</p>` : ''}
        <div class="rn-actions">
          <button class="btn primary" id="plantBack">${MAIN ? pick('继续下潜 · 去带走垃圾 →', 'Keep diving · clean the reef →') : pick('回到潜点 →', 'Back to dive →')}</button>
          <button class="btn ghost" id="plantAgain">${pick('再玩一次', 'Play again')}</button>
        </div>
      </div>`;
    $('#plantBack').addEventListener('click', () => {
      if (MAIN) { mainStepDone('plant'); return; }
      renderDive();
      if (all) setTimeout(openCertificate, 250);
    });
    $('#plantAgain').addEventListener('click', () => {
      State.story.view = 'plant';
      renderDive();
    });
  }
}

/* ---------------- 任务 03 · 漂流清理（跑酷） ---------------- */
const RUNNER_LITTER = [
  { e: '🥤', fact: ['塑料杯要几百年才分解，还会碎成微塑料。', 'A plastic cup takes centuries to break down and sheds microplastics.'] },
  { e: '🛍️', fact: ['塑料袋容易被珊瑚误当成食物。', 'Plastic bags are easily mistaken for food by coral.'] },
  { e: '🥫', fact: ['金属罐会生锈，碎片会割伤珊瑚组织。', 'Metal cans rust, and sharp edges can cut coral tissue.'] },
  { e: '🧴', fact: ['防晒霜瓶子留在海里，会继续释放化学物质。', 'A sunscreen bottle left in the sea keeps leaching chemicals.'] },
  { e: '🪢', fact: ['一段绳子也可能缠住小鱼和甲壳类。', 'Even a short rope can entangle small fish and crustaceans.'] },
  { e: '🎣', fact: ['幽灵渔具是海洋里最难清理的垃圾之一。', 'Ghost fishing gear is some of the hardest marine litter to remove.'] },
  { e: '🥡', fact: ['外卖盒会碎成小块，被珊瑚虫吞进去。', 'Takeaway boxes break into bits that polyps can swallow.'] },
  { e: '🧃', fact: ['饮料盒里的塑料膜，回收时很难分开。', 'The plastic lining in drink cartons is hard to separate for recycling.'] }
];

const RUNNER_HAZARD = [
  { e: '🪸', fact: ['撞断的珊瑚枝要长好几年。绕开它，别硬穿。', 'A broken coral branch takes years to regrow. Swim around it.'] },
  { e: '🪼', fact: ['水母的刺细胞会蜇人。看见它，提前换道。', 'Jellyfish sting. Change lanes early when you see one.'] },
  { e: '🐢', fact: ['海龟会误把塑料袋当水母吃。别惊扰它，让它先过。', 'Turtles mistake bags for jellyfish. Give it room to pass.'] }
];

const RUNNER_FIRE = { fact: ['热泉火口喷出的水超过 300°C，靠太近会烫伤，只能绕开。', 'Vent jets can exceed 300°C — you can only swim around them.'] };

const RUNNER_COIN = { e: '🪙' };

const RUNNER_POWER = [
  {
    kind: 'shield', e: '🛡️', label: ['护罩', 'Shield'],
    fact: ['护罩顶得住一次撞击：珊瑚、水母、火口都算。用完就没了。', 'The shield absorbs one hit — coral, jellyfish or a vent fire. One use only.']
  },
  {
    kind: 'magnet', e: '🧲', label: ['磁铁', 'Magnet'],
    fact: ['磁铁把附近几秒内的金币都吸过来，不用专门换道去捡。', 'The magnet pulls in nearby coins for a few seconds — no need to switch lanes.']
  },
  {
    kind: 'slow', e: '🫧', label: ['缓流', 'Slack tide'],
    fact: ['缓流把海流压慢几秒，障碍来得慢一点，够你把呼吸调匀。', 'Slack tide slows the current for a moment — hazards arrive later and you can breathe.']
  }
];

function renderCleanGame(host) {
  if (host.__rnStop) { host.__rnStop(); host.__rnStop = null; }

  const MAIN = typeof mainlineOn === 'function' && mainlineOn() && mainStepId() === 'clean';
  const GOAL = MAIN ? MAIN_CLEAN : 12;
  const TOTAL = MAIN ? 24 : 30;
  const AIR_MAX = 100;
  const HIT_COST = 12;
  const FIRE_COST = 20;
  const BOSS_COST = 28;
  const BOSS_PASS = MAIN ? 1 : 2;
  const LANE_POS = [0.27, 0.5, 0.73];

  let w = 0, h = 0, diverX = 0;
  let laneY = [0, 0, 0];
  let lane = 1;
  let air = AIR_MAX, got = 0, coins = 0, combo = 0, bestCombo = 0, dist = 0;
  let spawned = 0, missed = 0;
  let elapsed = 0, spawnTimer = 0, lastT = 0, raf = 0;
  let hitR = 0, hitL = 0;
  let started = false, over = false, invuln = 0, hintOn = true;
  let phase = 'run', bossEl = null, bossX = 0, bossGap = 2, bossPass = 0;
  let bossEval = false, bossWait = 0, bossSpeed = 400, bossHits = 0;
  let buffShield = false, buffMagnet = 0, buffSlow = 0;
  const items = [];

  host.innerHTML = `
    ${MAIN ? diveComputerHTML('clean') : ''}
    <div class="rn-head">
      <button class="btn ghost" id="rnBackTop">${pick('← 返回潜点', '← Back to dive')}</button>
      <div class="rn-copy">
        <p class="eyebrow">${pick('任务 03 · 漂流清理', 'Mission 03 · Drift clean-up')}</p>
        <h2>${pick('顺着海流，把垃圾捞回来', 'Ride the current, catch the litter')}</h2>
        <p>${MAIN
          ? pick('海流推着你往前。三条泳道：碰到垃圾就捞，珊瑚、水母、海龟、火口要上下换道躲开。捞满 ' + GOAL + ' 件，再从深渊之灯的缺口钻过去。', 'The current carries you forward. Three lanes: swim into litter, switch lanes to dodge coral, jellyfish, turtles and vent fires. At ' + GOAL + ' pieces, slip through the Abyss Lantern’s gap.')
          : pick('海流会一直把你往前推。三条泳道上下切换，用网兜接住垃圾，躲开珊瑚、水母和海龟，绕开喷发的热泉火口。捞满 12 件后，深渊之灯会挡住去路——钻进它没占的那一侧。', 'The current keeps pushing you forward. Switch lanes, net the litter, dodge coral, jellyfish and turtles, and stay clear of erupting vent fires. At 12 pieces the Abyss Lantern blocks the way — slip into the side it leaves open.')}</p>
      </div>
    </div>
    <div class="rn-hud">
      <div class="rn-chip" id="rnAirWrap">
        <span class="rn-k">${pick('氧气', 'Air')}</span>
        <div class="rn-air"><i id="rnAirBar"></i></div>
        <b id="rnAir">100</b>
      </div>
      <div class="rn-chip"><span class="rn-k">${pick('已捞', 'Bagged')}</span><b id="rnGot">0</b><span class="rn-goal">/${GOAL}</span></div>
      <div class="rn-chip rn-coin"><span class="rn-k">${pick('金币', 'Coins')}</span><b id="rnCoins">0</b></div>
      <div class="rn-chip rn-combo" id="rnComboWrap"><span class="rn-k">${pick('连击', 'Combo')}</span><b id="rnCombo">0</b></div>
      <div class="rn-chip"><span class="rn-k">${pick('漂流', 'Drift')}</span><b id="rnDist">0</b><span class="rn-goal">m</span></div>
    </div>
    <div class="rn-scene" id="rnScene">
      <div class="rn-bg" aria-hidden="true"></div>
      <div class="rn-stream" aria-hidden="true"></div>
      <div class="rn-stream slow" aria-hidden="true"></div>
      <div class="rn-reef" aria-hidden="true"></div>
      <div class="rn-reef far" aria-hidden="true"></div>
      <div class="rn-lane-focus" id="rnLaneFocus" aria-hidden="true"></div>
      <div class="rn-lanes" aria-hidden="true"><i></i><i></i></div>
      <div class="rn-items" id="rnItems"></div>
      <div class="rn-boss" id="rnBoss" aria-hidden="true"></div>
      <div class="rn-diver" id="rnDiver" aria-hidden="true"><img class="rn-diver-img" src="assets/img/diver-cartoon.png" alt=""></div>
      <div class="rn-buffs" id="rnBuffs">
        <span data-b="shield">🛡️ ${pick('护罩', 'Shield')}</span>
        <span data-b="magnet">🧲 <b>0</b>s</span>
        <span data-b="slow">🫧 <b>0</b>s</span>
      </div>
      <div class="rn-bossbar" id="rnBossBar"><span class="rn-boss-dot"></span><b>${pick('深渊之灯', 'Abyss Lantern')}</b><em id="rnBossPips">0 / ${BOSS_PASS}</em></div>
      <div class="rn-flash" id="rnFlash"></div>
      <div class="rn-hint" id="rnHint"><span>↑</span><span>↓</span>${pick('滑动，或点屏幕上下切换泳道', 'Swipe, or tap upper / lower half')}</div>
      <div class="rn-start" id="rnStart">
        <div class="rn-start-card">
          <img class="rn-start-pal" src="assets/img/diver-cartoon.png" alt="">
          <p class="eyebrow">${pick('任务 03 · 漂流清理', 'Mission 03 · Drift clean-up')}</p>
          <h3>${pick('垃圾要捞，障碍要躲', 'Net the litter, dodge the rest')}</h3>
          <div class="rn-rules">
            <span class="ok"><i>🗑️</i><b>${pick('垃圾', 'Litter')}</b><em>${pick('游上去碰到就捞（' + GOAL + ' 件）', 'swim into it to net it — ' + GOAL + ' pieces')}</em></span>
            <span class="no"><i>⚠️</i><b>${pick('珊瑚 / 水母 / 海龟 / 火口', 'Coral / jellyfish / turtle / vent')}</b><em>${pick('上下换道躲开，撞上掉氧气', 'switch lanes to dodge — hits cost air')}</em></span>
            <span class="gold"><i>🪙</i><b>${pick('金币', 'Coins')}</b><em>${pick('顺手收', 'grab for extra')}</em></span>
          </div>
          <p class="rn-small">${pick('↑ ↓ 换道（手机上下滑动或点上下半屏）· 捞满 ' + GOAL + ' 件，钻进深渊之灯留出的缺口', '↑ ↓ to switch lanes (swipe or tap upper / lower half on mobile) · at ' + GOAL + ' pieces, slip through the Abyss Lantern’s gap')}</p>
          <button class="btn primary" id="rnGo">${pick('开始漂流 →', 'Start the drift →')}</button>
        </div>
      </div>
    </div>
    <div class="rn-key" id="rnKey">
      <span class="ok"><i>🗑️</i>${pick('垃圾 · 碰到就捞', 'Litter · swim into it')}</span>
      <span class="no"><i>⚠️</i>${pick('珊瑚 / 水母 / 海龟 / 火口 · 躲开', 'Coral / jelly / turtle / vent · dodge')}</span>
      <span class="gold"><i>🪙</i>${pick('金币 · 顺手收', 'Coins · grab')}</span>
    </div>
    <p class="game-tip" id="rnTip">${pick('三条泳道：垃圾要碰到才捞得到；珊瑚、水母、海龟、热泉火口要上下换道躲开；金币顺手捡。捞满 ' + GOAL + ' 件后躲开深渊之灯。', 'Three lanes: swim into litter to net it; switch lanes to dodge coral, jellyfish, turtles and vent fires; scoop coins on the way. At ' + GOAL + ' pieces, dodge the Abyss Lantern.')}</p>`;

  const scene = $('#rnScene');
  const itemsEl = $('#rnItems');
  const diver = $('#rnDiver');
  const laneFocus = $('#rnLaneFocus');
  const overlay = $('#rnStart');
  const hint = $('#rnHint');
  const flash = $('#rnFlash');
  const tip = $('#rnTip');
  const keyEl = $('#rnKey');
  const hideKey = () => { if (keyEl) keyEl.classList.add('hide'); };
  const airEl = $('#rnAir');
  const airBar = $('#rnAirBar');
  const airWrap = $('#rnAirWrap');
  const gotEl = $('#rnGot');
  const coinEl = $('#rnCoins');
  const comboEl = $('#rnCombo');
  const comboWrap = $('#rnComboWrap');
  const distEl = $('#rnDist');
  const bossBar = $('#rnBossBar');
  const buffsEl = $('#rnBuffs');
  const bossPips = $('#rnBossPips');
  bossEl = $('#rnBoss');
  bossEl.innerHTML = `
    <div class="rn-boss-wall"></div>
    <div class="rn-boss-fish">${bossSVG()}</div>
    <div class="rn-boss-gap"><b>${pick('缺口 · 钻这里', 'GAP')}</b></div>`;

  function measure() {
    const r = scene.getBoundingClientRect();
    w = Math.round(r.width);
    h = Math.round(r.height);
    // 直链进入时场景可能还没显示（宽 0），等下一帧再量，否则物品会卡在屏幕外
    if (!w || !h) { requestAnimationFrame(measure); return; }
    laneY = LANE_POS.map(p => Math.round(h * p));
    diverX = Math.round(Math.max(58, w * 0.17));
    const dw = diver.offsetWidth || 176;
    const netC = diverX + Math.round(dw * 0.3);
    hitR = netC + 26;
    hitL = netC - 30;
    laneFocus.style.height = Math.round(h * 0.2) + 'px';
    paintDiver();
    items.forEach(it => { it.el.style.top = laneY[it.ln] + 'px'; });
  }

  function paintDiver() {
    diver.style.transform = `translate3d(${diverX}px, ${laneY[lane]}px, 0) translate(-50%, -46%)`;
    const fh = laneFocus.offsetHeight || Math.round(h * 0.2);
    laneFocus.style.transform = `translate3d(0, ${laneY[lane] - fh / 2}px, 0)`;
  }

  function paintHud() {
    const a = Math.max(0, Math.round(air));
    airEl.textContent = String(a);
    airBar.style.width = Math.max(0, (air / AIR_MAX) * 100).toFixed(1) + '%';
    airWrap.classList.toggle('low', a <= 35);
    gotEl.textContent = String(got);
    coinEl.textContent = String(coins);
    comboEl.textContent = String(combo);
    comboWrap.classList.toggle('on', combo >= 2);
    distEl.textContent = String(Math.round(dist));
    if (buffsEl) {
      const sh = $('[data-b="shield"]', buffsEl);
      const mg = $('[data-b="magnet"]', buffsEl);
      const sl = $('[data-b="slow"]', buffsEl);
      if (sh) sh.classList.toggle('on', buffShield);
      if (mg) {
        mg.classList.toggle('on', buffMagnet > 0);
        const b = $('b', mg); if (b) b.textContent = Math.ceil(buffMagnet);
      }
      if (sl) {
        sl.classList.toggle('on', buffSlow > 0);
        const b = $('b', sl); if (b) b.textContent = Math.ceil(buffSlow);
      }
    }
  }

  function pop(text, cls) {
    const el = document.createElement('div');
    el.className = 'rn-pop' + (cls ? ' ' + cls : '');
    el.textContent = text;
    el.style.left = (diverX + Math.round((diver.offsetWidth || 176) * 0.34)) + 'px';
    el.style.top = laneY[lane] + 'px';
    itemsEl.appendChild(el);
    setTimeout(() => el.remove(), 720);
  }

  function addItem(type, ln, off, sub) {
    let data;
    if (type === 'litter') data = RUNNER_LITTER[(Math.random() * RUNNER_LITTER.length) | 0];
    else if (type === 'coin') data = RUNNER_COIN;
    else if (type === 'fire') data = RUNNER_FIRE;
    else if (type === 'power') data = sub || RUNNER_POWER[0];
    else if (type === 'chest') data = { e: '🎁' };
    else data = RUNNER_HAZARD[(Math.random() * RUNNER_HAZARD.length) | 0];
    const el = document.createElement('div');
    el.className = 'rn-item ' + type;
    el.innerHTML = type === 'coin'
      ? `<span class="rn-ico"><i class="rn-coinArt" aria-hidden="true"></i></span>`
      : type === 'fire'
        ? `<span class="rn-heat"></span><span class="rn-firewall"></span><span class="rn-firecore"></span><span class="rn-ember"></span><span class="rn-ember b"></span>`
        : `<span class="rn-ico">${data.e}</span>`;
    el.style.top = laneY[ln] + 'px';
    const x = w + 80 + (off || 0);
    const yPct = '-50%';
    el.style.top = laneY[ln] + 'px';
    el.style.transform = `translate3d(${x}px, ${yPct}, 0)`;
    itemsEl.appendChild(el);
    items.push({ el, x, ln, type, data, done: false, yPct });
  }

  function spawnWave() {
    let ln;
    if (spawned === 0) ln = lane;
    else if (spawned === 1) ln = lane === 0 ? 1 : 0;
    else ln = (Math.random() * 3) | 0;
    addItem('litter', ln);
    spawned++;
    let hzLane = -1;
    if (spawned > 2) {
      const chance = Math.min(0.78, 0.3 + elapsed * 0.018);
      if (Math.random() < chance) {
        let hl = (Math.random() * 3) | 0;
        let off = 0;
        if (hl === ln) off = -(130 + Math.random() * 130);
        else if (Math.random() < 0.35) off = 90 + Math.random() * 170;
        addItem('hazard', hl, off);
        hzLane = hl;
      }
    }
    if (spawned > 3 && Math.random() < Math.min(0.44, 0.12 + elapsed * 0.006)) {
      let fl = (Math.random() * 3) | 0;
      if (fl === ln) fl = (fl + 1 + ((Math.random() * 2) | 0)) % 3;
      addItem('fire', fl, 40 + Math.random() * 160);
    }
    if (spawned > 1 && Math.random() < 0.6) {
      let cl = (Math.random() * 3) | 0;
      if (cl === hzLane) cl = (cl + 1) % 3;
      const n = 3 + ((Math.random() * 2) | 0);
      for (let i = 0; i < n; i++) addItem('coin', cl, i * 56);
    }
    // 随机小道具：不是每波都有，看到就值得为它换道
    if (spawned > 3 && Math.random() < 0.2) {
      let pl = (Math.random() * 3) | 0;
      if (pl === ln) pl = (pl + 1) % 3;
      addItem('power', pl, 120 + Math.random() * 160, RUNNER_POWER[(Math.random() * RUNNER_POWER.length) | 0]);
    }
    // 偶尔飘来一只漂流宝箱
    if (spawned > 6 && Math.random() < 0.12) {
      addItem('chest', (Math.random() * 3) | 0, 140 + Math.random() * 180);
    }
    // 垃圾带：同一泳道连着三件，接得顺可以连击 +3
    if (spawned > 5 && Math.random() < 0.14) {
      for (let i = 0; i < 2; i++) addItem('litter', ln, 150 + i * 70);
    }
  }

  function collect(it) {
    got++;
    combo++;
    air = Math.min(AIR_MAX, air + 3);
    if (combo > bestCombo) bestCombo = combo;
    it.el.classList.add('collected');
    setTimeout(() => it.el.remove(), 320);
    tip.textContent = pick(it.data.fact[0], it.data.fact[1]);
    pop('+1 垃圾', 'teal');
    if (got === 1) hideKey();
    paintHud();
    if (got >= GOAL && phase === 'run') startBoss();
  }

  function takeCoin(it) {
    coins++;
    it.el.classList.add('collected');
    setTimeout(() => it.el.remove(), 300);
    pop('+1', 'gold');
    paintHud();
  }

  function takePower(it) {
    const kind = it.data.kind;
    if (kind === 'shield') buffShield = true;
    else if (kind === 'magnet') buffMagnet = 9;
    else buffSlow = 6;
    it.el.classList.add('collected');
    setTimeout(() => it.el.remove(), 300);
    pop(pick(it.data.label[0], it.data.label[1]), 'teal');
    tip.textContent = pick(it.data.fact[0], it.data.fact[1]);
    paintHud();
  }

  function takeChest(it) {
    const n = 5 + ((Math.random() * 5) | 0);
    coins += n;
    it.el.classList.add('collected');
    setTimeout(() => it.el.remove(), 320);
    pop('+' + n + ' ' + pick('金币', 'coins'), 'gold');
    tip.textContent = pick('漂流宝箱：是上次潜水员掉的零钱袋，正好收回。', 'A drifting chest — some diver\'s lost coin pouch, back in circulation.');
    paintHud();
  }

  function crash(it) {
    it.el.classList.add('passed');
    setTimeout(() => it.el.remove(), 220);
    if (invuln > 0) return;
    if (buffShield) {
      buffShield = false;
      invuln = 0.9;
      it.el.classList.add('passed');
      setTimeout(() => it.el.remove(), 220);
      pop(pick('护罩挡下', 'Shield held'), 'teal');
      tip.textContent = pick('护罩替你挨了这一下，碎片散了。', 'The shield took that hit and shattered.');
      paintHud();
      return;
    }
    invuln = 1;
    const cost = it.type === 'fire' ? FIRE_COST : HIT_COST;
    air = Math.max(0, air - cost);
    combo = 0;
    tip.textContent = pick(it.data.fact[0], it.data.fact[1]);
    scene.classList.add('shake');
    flash.classList.add('on');
    diver.classList.add('hit');
    pop('-' + cost + '% 氧气', 'bad');
    paintHud();
    setTimeout(() => {
      scene.classList.remove('shake');
      diver.classList.remove('hit');
      flash.classList.remove('on');
    }, 360);
    if (air <= 0) end(false, 'air');
  }

  function frame(now) {
    if (!scene.isConnected) { stopAll(); return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, ((now - lastT) / 1000) || 0.016);
    lastT = now;
    if (!started || over) return;

    elapsed += dt;
    if (invuln > 0) invuln -= dt;

    if (buffMagnet > 0) buffMagnet = Math.max(0, buffMagnet - dt);
    if (buffSlow > 0) buffSlow = Math.max(0, buffSlow - dt);
    const speed = (w / Math.max(1.12, 2.45 - Math.min(1.1, elapsed * 0.016))) * (buffSlow > 0 ? 0.62 : 1);
    air = Math.max(0, air - dt * 0.62);
    dist += (speed * dt) / 42;

    if (spawned < TOTAL) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnWave();
        spawnTimer = Math.max(0.72, 1.3 - elapsed * 0.008);
      }
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.x -= speed * dt;
      it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${it.yPct}, 0)`;
      const magnetPick = it.type === 'coin' && buffMagnet > 0
        && it.x <= hitR + 60 && it.x >= hitL - 30 && it.ln !== lane;
      if (!it.done && it.x <= hitR && it.x >= hitL && (it.ln === lane || magnetPick)) {
        it.done = true;
        if (it.type === 'litter') collect(it);
        else if (it.type === 'coin') takeCoin(it);
        else if (it.type === 'power') takePower(it);
        else if (it.type === 'chest') takeChest(it);
        else crash(it);
        if (over) return;
      }
      if (it.x < -90) {
        it.el.remove();
        items.splice(i, 1);
        if (it.type === 'litter' && !it.done) {
          missed++;
          combo = 0;
          paintHud();
          tip.textContent = pick('漏掉一件，连击归零。稳住节奏。', 'Missed one — combo reset. Find your rhythm.');
        }
      }
    }

    if (phase === 'boss') { updateBoss(dt); if (over) return; }

    paintHud();
    if (over) return;
    if (air <= 0) { end(false, 'air'); return; }
    if (spawned >= TOTAL && items.length === 0 && got < GOAL) { end(false, 'missed'); }
  }

  function bossSVG() {
    return `<svg viewBox="0 0 260 220" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <radialGradient id="rnBossBody" cx="38%" cy="28%" r="82%">
          <stop offset="0" stop-color="#4c396c"/><stop offset="1" stop-color="#150e26"/>
        </radialGradient>
        <radialGradient id="rnLureGlow">
          <stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/>
          <stop offset="1" stop-color="#ffcf5c" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <path d="M226 112c20-34 36-44 42-26-9 14-9 50 0 64-6 18-22 8-42-26z" fill="#1b1330" stroke="rgba(168,140,240,.25)"/>
      <ellipse cx="164" cy="112" rx="86" ry="78" fill="url(#rnBossBody)" stroke="rgba(168,140,240,.42)" stroke-width="2"/>
      <path d="M84 116c8-27 34-45 66-49 10-1 16 6 14 16-4 22-20 46-42 58-8 4-16 2-20-6-6-8-8-14-18-19z" fill="#0a0614" stroke="rgba(150,120,220,.3)"/>
      <g fill="#f4eeff" opacity=".95">
        <path d="M118 84l7 13-13 1z"/><path d="M132 78l6 13-12 1z"/><path d="M146 74l6 13-12 1z"/>
        <path d="M106 104l-2 14 11-6z"/><path d="M122 116l-2 14 11-6z"/><path d="M138 124l-3 13 11-6z"/>
      </g>
      <circle cx="188" cy="86" r="15" fill="#f8f4ff"/>
      <circle cx="191" cy="87" r="8" fill="#1c1229"/>
      <circle cx="194" cy="84" r="2.6" fill="#fff"/>
      <path d="M128 62c-16 4-28 10-36 18" stroke="#3a2a58" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="88" cy="84" r="24" fill="url(#rnLureGlow)"/>
      <circle cx="88" cy="84" r="10" fill="#ffe9a8"/>
      <circle cx="88" cy="84" r="5" fill="#fffdf0"/>
    </svg>`;
  }

  function layoutBoss() {
    if (!bossEl) return;
    const band = Math.round(h * 0.2);
    const gapY = laneY[bossGap];
    const gapTop = Math.max(6, gapY - Math.round(band / 2));
    const gapEl = bossEl.querySelector('.rn-boss-gap');
    const wallEl = bossEl.querySelector('.rn-boss-wall');
    const fishEl = bossEl.querySelector('.rn-boss-fish');
    if (!gapEl || !wallEl || !fishEl) return;
    gapEl.style.top = gapTop + 'px';
    gapEl.style.height = band + 'px';
    const wallTop = bossGap === 0 ? gapTop + band : 0;
    const wallH = bossGap === 0 ? Math.max(40, h - (gapTop + band)) : gapTop;
    wallEl.style.top = wallTop + 'px';
    wallEl.style.height = wallH + 'px';
    fishEl.style.top = wallTop + 'px';
    fishEl.style.height = Math.max(110, wallH) + 'px';
    bossEl.style.transform = `translate3d(${bossX.toFixed(1)}px, 0, 0)`;
  }

  function startBoss() {
    phase = 'boss';
    spawned = TOTAL;
    bossPass = 0;
    bossHits = 0;
    bossGap = Math.random() < 0.5 ? 0 : 2;
    bossX = w + 60;
    bossEval = false;
    bossWait = 0;
    bossSpeed = (w + 640) / 3.0;
    bossEl.classList.add('on');
    bossBar.classList.add('on');
    bossPips.textContent = '0 / ' + BOSS_PASS;
    layoutBoss();
    scene.classList.add('boss-mode');
    tip.textContent = pick('深渊之灯压过来了：躲进它没占的那条泳道。', 'The Abyss Lantern is coming — get into the lane it leaves open.');
    pop('BOSS · ' + pick('深渊之灯', 'Abyss Lantern'), 'bad');
  }

  function hitBoss() {
    bossHits++;
    air = Math.max(0, air - BOSS_COST);
    combo = 0;
    scene.classList.add('shake');
    flash.classList.add('on');
    diver.classList.add('hit');
    pop('-' + BOSS_COST + '% 氧气', 'bad');
    tip.textContent = pick('被触须扫到了。下一轮它在另一侧留缺口。', 'Clipped by a tentacle. It opens the gap on the other side next round.');
    paintHud();
    setTimeout(() => {
      scene.classList.remove('shake');
      diver.classList.remove('hit');
      flash.classList.remove('on');
    }, 400);
    if (air <= 0) end(false, 'air');
  }

  function updateBoss(dt) {
    if (bossWait > 0) { bossWait -= dt; return; }
    bossX -= bossSpeed * dt;
    bossEl.style.transform = `translate3d(${bossX.toFixed(1)}px, 0, 0)`;
    if (!bossEval && bossX <= diverX + 24) {
      bossEval = true;
      if (lane === bossGap) {
        bossPass++;
        bossPips.textContent = bossPass + ' / ' + BOSS_PASS;
        pop('穿过缺口', 'teal');
        tip.textContent = pick('从缺口钻过去了。它还留着一道。', 'Through the gap. One more opening to go.');
      } else {
        hitBoss();
        if (over) return;
      }
    }
    if (bossX < -w - 40) {
      if (bossPass >= BOSS_PASS) { end(true, 'boss'); return; }
      bossGap = bossGap === 0 ? 2 : 0;
      bossX = w + 60;
      bossEval = false;
      bossWait = 0.45;
      layoutBoss();
      tip.textContent = pick('它折回来，缺口换到了' + (bossGap === 0 ? '上面' : '下面') + '。', 'It circles back — now the gap is ' + (bossGap === 0 ? 'on top.' : 'at the bottom.'));
    }
  }

  function stopAll() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    host.__rnStop = null;
  }

  function end(success, reason) {
    if (over) return;
    over = true;
    started = false;
    stopAll();

    const MAIN = typeof mainlineOn === 'function' && mainlineOn() && mainStepId() === 'clean';
    const first = !State.story.acts.clean;
    if (success) {
      State.story.acts.clean = true;
      State.story.trash = GOAL;
      if (!MAIN) State.story.view = 'hub';
      saveState();
      if (first) addMoney(1000);
      if (coins > 0) addMoney(coins * 30);
    }
    const all = storyAllDone();
    if (success && typeof FX !== 'undefined') {
      const r = scene.getBoundingClientRect();
      FX.burst(r.left + r.width * 0.3, r.top + r.height * 0.5, 30);
    }
    if (success && MAIN) { finishMainRun(); return; }

    if (success) {
      host.innerHTML = `
        <div class="game-result rn-result">
          <p class="eyebrow">${pick('任务完成', 'Mission complete')}</p>
          <h2>${pick('冲出了深渊之灯', 'You broke past the Abyss Lantern')}</h2>
          <p>${pick('你捞起 ' + GOAL + ' 件垃圾，绕开热泉火口，最后从深渊之灯的缺口钻了出去。对整片海来说只是一小袋，但这一段礁脊真的少了几处缠绕。', 'You netted ' + GOAL + ' pieces, skirted the vent fires, and slipped through the Abyss Lantern\'s gap. One small bag for the ocean — but real relief for this stretch of reef.')}</p>
          <div class="result-stats">
            <span><b>${got}</b>${pick(' 件垃圾', ' pieces')}</span>
            <span><b>${Math.max(0, Math.round(air))}%</b>${pick(' 剩余氧气', ' air left')}</span>
            <span><b>${coins}</b>${pick(' 金币', ' coins')}</span>
            <span><b>x${bestCombo}</b>${pick(' 最高连击', ' best combo')}</span>
          </div>
          ${coins > 0 ? `<p class="rn-reward">${pick(coins + ' 枚金币 ×30 · 已存入精卵束银行 +' + (coins * 30) + ' 亿', coins + ' coins ×30 · banked +' + (coins * 30) + ' M')}</p>` : ''}
          <div class="rn-actions">
            <button class="btn primary" id="rnBack">${pick('回到潜点 →', 'Back to dive →')}</button>
            <button class="btn ghost" id="rnAgain">${pick('再玩一次', 'Play again')}</button>
          </div>
        </div>`;
      $('#rnBack').addEventListener('click', () => {
        renderDive();
        if (all) setTimeout(openCertificate, 250);
      });
      $('#rnAgain').addEventListener('click', () => {
        State.story.view = 'clean';
        renderDive();
      });
    } else {
      host.innerHTML = `
        <div class="game-result rn-result">
          <p class="eyebrow">${pick('先上浮', 'Time to surface')}</p>
          <h2>${reason === 'air' ? pick('氧气见底了', 'Out of air') : pick('垃圾都漂走了', 'The litter drifted past')}</h2>
          <p>${reason === 'air'
            ? pick('你捞到 ' + got + ' 件，还差 ' + (GOAL - got) + ' 件。撞障碍少 12% 氧气、火口少 20%，看到就提前换道。', 'You netted ' + got + ' pieces, ' + (GOAL - got) + ' short. A hit costs 12% air, a vent fire 20% — switch lanes early.')
            : pick('你捞到 ' + got + ' 件，还差 ' + (GOAL - got) + ' 件。海流里的垃圾已经漂完，再潜一次。', 'You netted ' + got + ' pieces, ' + (GOAL - got) + ' short. The drift is empty — dive again.')}</p>
          <div class="result-stats">
            <span><b>${got}</b>${pick(' 件垃圾', ' pieces')}</span>
            <span><b>${coins}</b>${pick(' 金币', ' coins')}</span>
            <span><b>${Math.round(dist)}</b>${pick(' 米漂流', ' m drift')}</span>
            <span><b>x${bestCombo}</b>${pick(' 最高连击', ' best combo')}</span>
          </div>
          <button class="btn primary" id="rnRetry">${pick('再冲一次 →', 'Dive again →')}</button>
          <button class="btn ghost" id="rnQuit">${pick('回到潜点', 'Back to dive')}</button>
        </div>`;
      $('#rnRetry').addEventListener('click', () => { State.story.view = 'clean'; renderDive(); });
      $('#rnQuit').addEventListener('click', () => { State.story.view = 'hub'; renderDive(); });
    }
  }

  function go(dir) {
    if (!started || over) return;
    const nl = Math.max(0, Math.min(2, lane + dir));
    if (nl === lane) return;
    lane = nl;
    paintDiver();
    if (hintOn) { hintOn = false; hint.classList.add('hide'); }
  }

  function start() {
    if (started || over) return;
    started = true;
    lastT = performance.now();
    spawnTimer = 0.9;
    buffShield = false; buffMagnet = 0; buffSlow = 0;
    overlay.classList.add('hide');
    tip.textContent = pick('第一件垃圾就在正前方，碰到就收下。看到障碍提前上下换道。', 'The first piece is straight ahead — swim right into it. Switch lanes early for hazards.');
    paintHud();
    setTimeout(() => { if (started) hint.classList.add('hide'); }, 7000);
    setTimeout(hideKey, 10000);
  }

  function onKey(e) {
    if (!scene.isConnected) { stopAll(); return; }
    const k = e.key;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') {
      e.preventDefault();
      if (!started) start(); else go(-1);
    } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
      e.preventDefault();
      if (!started) start(); else go(1);
    } else if ((k === 'Enter' || k === ' ') && !started) {
      e.preventDefault();
      start();
    }
  }

  function onResize() { measure(); }

  let press = null;
  scene.addEventListener('pointerdown', e => { press = { y: e.clientY, t: Date.now() }; });
  scene.addEventListener('pointerup', e => {
    if (!press) return;
    const dy = e.clientY - press.y;
    const held = Date.now() - press.t;
    press = null;
    if (!started || over) return;
    if (Math.abs(dy) > 24) { go(dy > 0 ? 1 : -1); return; }
    if (held > 520) return;
    const r = scene.getBoundingClientRect();
    go(e.clientY < r.top + r.height / 2 ? -1 : 1);
  });
  scene.addEventListener('pointercancel', () => { press = null; });

  overlay.addEventListener('click', start);
  $('#rnGo').addEventListener('click', start);
  $('#rnBackTop').addEventListener('click', () => {
    stopAll();
    State.story.view = 'hub';
    renderDive();
  });

  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  host.__rnStop = stopAll;
  host.__rnDebug = () => ({ phase, lane, bossGap, bossPass, bossHits, got, coins, air, over, bossX });
  host.__rnBoss = startBoss;
  host.__rnFire = ln => addItem('fire', ln, 0);
  host.__rnWin = (n) => { coins = n || coins; end(true, 'boss'); }; // 调试用：直接看成功结算

  measure();
  paintHud();
  raf = requestAnimationFrame(frame);
}

/* ---------------- 证书 ---------------- */
function openCertificate() {
  ensureStory();
  if (!storyAllDone()) return;
  const first = !State.story.certificate;
  State.story.certificate = true;
  saveState();
  if (first) addMoney(5000);
  openModal(`
    <div class="story-cert">
      <p class="kicker">${pick('公益潜水员纪念证书', 'Volunteer diver certificate')}</p>
      <h2>${pick('珊瑚礁守护者', 'Reef Guardian')}</h2>
      <p>${pick('你完成了今天的四项水下任务：', 'You completed all four underwater missions:')}</p>
      <ul class="cert-list">
        <li>${pick('观察一次珊瑚大产卵', 'Witnessed a mass coral spawn')}</li>
        <li>${pick('种下 5 株珊瑚苗', 'Planted 5 coral fragments')}</li>
        <li>${pick('带走 12 件海底垃圾', 'Removed 12 pieces of marine litter')}</li>
        <li>${pick('在 VR 体验里亲手种下 4 株珊瑚苗', 'Planted 4 fragments by hand in the VR dive')}</li>
      </ul>
      <div class="cert-medal"><img src="assets/img/diver.png" alt=""><span>🪸</span></div>
      <p class="small muted">${pick('大鹏湾 · 珊瑚礁产卵实验室 2.0', 'Dapeng Bay · Coral Spawning Lab 2.0')}</p>
      <div class="modal-actions"><button class="btn primary" data-close>${pick('收下证书', 'Keep it')}</button></div>
    </div>
  `);
  toast(pick('公益潜水员证书已收进档案。', 'Your volunteer diver certificate is saved.'), 3200);
}
