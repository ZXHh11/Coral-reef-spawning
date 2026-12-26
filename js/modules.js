/* ============================================================
   modules.js — 6 个板块（depth / moon 已下线）
   ============================================================ */

/* ---------- 小工具 ---------- */
function quizCTA(id, text) {
  return `<div class="quiz-cta">
    <div>
      <h4>🎓 <span>${text || '学完了？来答题'}</span></h4>
      <p>答对全部题目，把这组精卵束存进银行。</p>
    </div>
    <button class="btn primary" data-quiz="${id}">开始答题</button>
  </div>`;
}

function collect(key, reward, label) {
  if (!State.parts) State.parts = {};
  if (State.parts[key]) return false;
  State.parts[key] = true;
  saveState();
  addMoney(reward);
  toast(pick('＋', '+') + M(reward) + ' · ' + (langIsEn() ? tr(label) : label));
  return true;
}

function emit(container, chars, count, cls, extra) {
  if (!container) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = chars[Math.floor(Math.random() * chars.length)];
    el.style.left = (Math.random() * 96) + '%';
    el.style.top = (extra && extra.top) || (Math.random() * 30 + 8) + '%';
    el.style.animationDelay = (Math.random() * 0.9) + 's';
    el.style.setProperty('--sx', ((Math.random() - .5) * 80) + 'px');
    container.appendChild(el);
    setTimeout(() => el.remove(), 5200);
  }
}

/* ---------- 月亮图形 ---------- */
function moonSVG(dayAfterFull) {
  const d = Math.max(0, Math.min(14, dayAfterFull));
  const shadowX = 20 + 40 * (1 - d / 14);
  return `<svg viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="18" fill="#f8f2d9"/>
    <circle cx="13" cy="14" r="3.4" fill="#e7dfc2" opacity=".55"/>
    <circle cx="24" cy="26" r="4.2" fill="#e7dfc2" opacity=".4"/>
    <circle cx="26" cy="12" r="2" fill="#e7dfc2" opacity=".45"/>
    <circle cx="${shadowX}" cy="19" r="18" fill="#081a28" opacity=".92"/>
    <circle cx="20" cy="20" r="18" fill="none" stroke="rgba(255,244,210,.35)" stroke-width="1"/>
  </svg>`;
}

/* ---------- 珊瑚礁场景 ---------- */
function reefSVG() {
  return `<svg class="reef-svg" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0f4f6e"/>
        <stop offset="58%" stop-color="#08283d"/>
        <stop offset="100%" stop-color="#04131f"/>
      </linearGradient>
      <linearGradient id="rayG" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" stop-color="#c4f3ff" stop-opacity=".22"/>
        <stop offset="1" stop-color="#c4f3ff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="sandG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#173952"/>
        <stop offset="1" stop-color="#0a1c2b"/>
      </linearGradient>
    </defs>
    <rect width="640" height="420" fill="url(#seaG)"/>
    <!-- 水色层：只染水，不盖珊瑚，随「白天 / 黄昏 / 夜晚 / 深夜」变色 -->
    <rect class="time-tint" width="640" height="420" fill="transparent"/>
    <g class="sun-beam" opacity="0">
      <polygon points="70,0 126,0 226,420 142,420" fill="#d8f6ff" opacity=".28"/>
      <polygon points="292,0 332,0 392,420 316,420" fill="#d8f6ff" opacity=".22"/>
      <polygon points="470,0 508,0 606,420 520,420" fill="#d8f6ff" opacity=".24"/>
    </g>
    <g opacity=".9">
      <polygon points="70,0 126,0 226,420 142,420" fill="url(#rayG)"/>
      <polygon points="292,0 332,0 392,420 316,420" fill="url(#rayG)"/>
      <polygon points="470,0 508,0 606,420 520,420" fill="url(#rayG)"/>
    </g>
    <g fill="#a8e6f7" opacity=".35">
      <circle cx="112" cy="96" r="1.6"/><circle cx="206" cy="146" r="1.2"/>
      <circle cx="398" cy="108" r="1.4"/><circle cx="556" cy="176" r="1.2"/>
      <circle cx="452" cy="62" r="1.5"/><circle cx="298" cy="72" r="1"/>
    </g>
    <g fill="#8ee0ee" opacity=".32">
      <path d="M486 118 q13 -8 26 0 q-13 8 -26 0z"/>
      <path d="M512 118 l9 -6 v12z"/>
      <path d="M548 158 q10 -6 20 0 q-10 6 -20 0z"/>
      <path d="M568 158 l7 -5 v10z"/>
    </g>
    <path d="M0 366 Q70 342 150 360 T320 352 T500 362 T640 344 L640 420 L0 420Z" fill="url(#sandG)"/>
    <ellipse cx="596" cy="368" rx="52" ry="26" fill="#15405a" opacity=".85"/>
    <g stroke="#2c6d86" stroke-width="2" fill="none" opacity=".55">
      <path d="M556 366 q10 -10 20 0 q10 -10 20 0 q10 -10 20 0"/>
      <path d="M560 374 q12 -9 24 0 q12 -9 24 0"/>
    </g>

    <g class="coral coral-a" stroke="#ff9db1" stroke-linecap="round" fill="none">
      <g class="sway">
        <path d="M80 382 C86 344 66 326 52 302" stroke-width="13"/>
        <path d="M52 330 C40 320 30 314 22 300" stroke-width="9"/>
        <path d="M100 384 C106 348 122 332 120 298" stroke-width="12"/>
        <path d="M114 380 C126 352 148 344 160 318" stroke-width="10"/>
        <path d="M120 336 C130 328 138 326 146 322" stroke-width="7"/>
      </g>
    </g>
    <g class="coral coral-b" stroke="#b7a4ff" stroke-linecap="round" fill="none">
      <g class="sway" style="animation-delay:-1.4s">
        <path d="M330 386 C326 348 302 338 290 308" stroke-width="12"/>
        <path d="M290 340 C278 330 272 322 266 310" stroke-width="8"/>
        <path d="M346 388 C350 346 372 332 366 294" stroke-width="12"/>
        <path d="M358 386 C374 356 402 350 414 326" stroke-width="9"/>
      </g>
    </g>
    <g class="coral coral-c" stroke="#6fd6c4" stroke-linecap="round" fill="none">
      <g class="sway" style="animation-delay:-2.6s">
        <path d="M520 384 L520 330" stroke-width="11"/>
        <path d="M520 342 C500 322 488 304 480 284" stroke-width="6"/>
        <path d="M520 336 C524 312 522 292 520 272" stroke-width="6"/>
        <path d="M520 342 C540 320 552 304 562 286" stroke-width="6"/>
        <path d="M520 344 C544 338 560 330 574 320" stroke-width="5"/>
      </g>
    </g>

    <g class="polyps">
      <g class="polyp" data-polyp="1">
        <circle cx="52" cy="302" r="17" fill="transparent"/>
        <circle class="polyp-core" cx="52" cy="302" r="7.5" fill="#ffd3dd"/>
        <circle class="polyp-eye" cx="52" cy="302" r="3" fill="#ff7d96"/>
      </g>
      <g class="polyp" data-polyp="2">
        <circle cx="22" cy="300" r="15" fill="transparent"/>
        <circle class="polyp-core" cx="22" cy="300" r="6.5" fill="#ffd3dd"/>
        <circle class="polyp-eye" cx="22" cy="300" r="2.6" fill="#ff7d96"/>
      </g>
      <g class="polyp" data-polyp="3">
        <circle cx="120" cy="298" r="17" fill="transparent"/>
        <circle class="polyp-core" cx="120" cy="298" r="7.5" fill="#ffd3dd"/>
        <circle class="polyp-eye" cx="120" cy="298" r="3" fill="#ff7d96"/>
      </g>
      <g class="polyp" data-polyp="4">
        <circle cx="160" cy="318" r="16" fill="transparent"/>
        <circle class="polyp-core" cx="160" cy="318" r="7" fill="#ffd3dd"/>
        <circle class="polyp-eye" cx="160" cy="318" r="2.8" fill="#ff7d96"/>
      </g>
      <g class="polyp" data-polyp="5">
        <circle cx="290" cy="308" r="16" fill="transparent"/>
        <circle class="polyp-core" cx="290" cy="308" r="7" fill="#e6defd"/>
        <circle class="polyp-eye" cx="290" cy="308" r="2.8" fill="#9d86ef"/>
      </g>
      <g class="polyp" data-polyp="6">
        <circle cx="366" cy="294" r="16" fill="transparent"/>
        <circle class="polyp-core" cx="366" cy="294" r="7" fill="#e6defd"/>
        <circle class="polyp-eye" cx="366" cy="294" r="2.8" fill="#9d86ef"/>
      </g>
      <g class="polyp" data-polyp="7">
        <circle cx="414" cy="326" r="15" fill="transparent"/>
        <circle class="polyp-core" cx="414" cy="326" r="6.5" fill="#e6defd"/>
        <circle class="polyp-eye" cx="414" cy="326" r="2.6" fill="#9d86ef"/>
      </g>
      <g class="polyp" data-polyp="8">
        <circle cx="480" cy="284" r="15" fill="transparent"/>
        <circle class="polyp-core" cx="480" cy="284" r="6.5" fill="#c8f5ec"/>
        <circle class="polyp-eye" cx="480" cy="284" r="2.6" fill="#4fbfae"/>
      </g>
      <g class="polyp" data-polyp="9">
        <circle cx="520" cy="272" r="15" fill="transparent"/>
        <circle class="polyp-core" cx="520" cy="272" r="6.5" fill="#c8f5ec"/>
        <circle class="polyp-eye" cx="520" cy="272" r="2.6" fill="#4fbfae"/>
      </g>
      <g class="polyp" data-polyp="10">
        <circle cx="562" cy="286" r="15" fill="transparent"/>
        <circle class="polyp-core" cx="562" cy="286" r="6.5" fill="#c8f5ec"/>
        <circle class="polyp-eye" cx="562" cy="286" r="2.6" fill="#4fbfae"/>
      </g>
    </g>
  </svg>`;
}

/* ============================================================
   板块 0：四个条件实验室（线索版 · 不给答案）
   ============================================================ */
const REEF_LOG = [
  { place: '大堡礁 · 外礁', date: '11 月 19 日', moon: '第 4 晚', temp: 27.4, tide: 1.2, time: '日落后 1 小时 40 分', result: '整片产卵' },
  { place: '大堡礁 · 内礁', date: '11 月 6 日', moon: '第 2 晚', temp: 27.0, tide: 1.5, time: '日落后 1 小时 10 分', result: '少量产卵' },
  { place: '大堡礁 · 外礁', date: '10 月 29 日', moon: '满月当晚', temp: 26.9, tide: 3.1, time: '日落后 1 小时 30 分', result: '无' },
  { place: '冲绳 · 瀬底', date: '6 月 12 日', moon: '第 3 晚', temp: 28.2, tide: 1.0, time: '日落后 2 小时', result: '多种同时产卵' },
  { place: '三亚 · 鹿回头', date: '5 月 8 日', moon: '第 6 晚', temp: 26.6, tide: 1.1, time: '日落后 1 小时 20 分', result: '多种同时产卵' },
  { place: '宁加洛 · 西澳', date: '3 月 27 日', moon: '第 5 晚', temp: 26.3, tide: 0.9, time: '日落后 1 小时', result: '产卵' },
  { place: '三亚 · 西岛', date: '5 月 10 日', moon: '第 12 晚', temp: 27.5, tide: 2.8, time: '日落后 1 小时 20 分', result: '无' },
  { place: '大堡礁 · 外礁', date: '11 月 20 日', moon: '第 5 晚', temp: 27.2, tide: 1.1, time: '正午 12:00', result: '无' }
];

const LAB = {
  icon: '🧪',
  kicker: '主实验 · 线索推理',
  title: '四个条件实验室',
  desc: '调条件、下水看、守一夜，从几次结果里找出产卵的规律。',

  render() {
    return `
    ${typeof storyMissionRibbon === 'function' ? storyMissionRibbon() : ''}
    <div class="lab-grid">
      <div class="scene-card">
        <div class="scene t-day" id="labScene">
          ${reefSVG()}
          <div class="bundle-overlay" id="bundleOverlay"></div>
          <div class="slick" id="slick"></div>
          <div class="scene-badge" id="sceneBadge">☀️ 白天 · 24°C</div>
          <button class="scene-tool" id="btnArchive">📓 礁区档案</button>
          <button class="scene-tool tool-sub" id="btnZox">🦠 虫黄藻</button>
        </div>
        <div class="scene-note" id="labNote">
          <div class="sn-head">
            <span class="sn-badge" id="labNoteBadge">第 1 步</span>
            <span class="sn-lead" id="labNoteLead">先看看珊瑚</span>
          </div>
          <p class="sn-text" id="labNoteText">海面很平静。按面板底部的「🔦 下潜观察」，先看看珊瑚现在是什么样子。</p>
        </div>
      </div>

      <div class="panel lab-panel">
        <div class="ctrl">
          <div class="ctrl-head"><label>① 季节</label><span id="seasonVal">春</span></div>
          <div class="seg" id="seasonSeg">
            <button data-v="spring">春</button>
            <button data-v="summer">夏</button>
            <button data-v="autumn">秋</button>
            <button data-v="winter">冬</button>
          </div>
          <p class="readout" id="seasonRead">日照 12 小时 10 分</p>
        </div>

        <div class="ctrl">
          <div class="ctrl-head"><label>② 水温</label><span id="tempVal">24°C</span></div>
          <input type="range" id="tempRange" min="18" max="34" step="0.5" value="24">
          <div class="temp-zones" aria-hidden="true">
            <i class="z-cold" style="flex:6"></i>
            <i class="z-young" style="flex:2"></i>
            <i class="z-good" style="flex:3"></i>
            <i class="z-hot" style="flex:5"></i>
          </div>
          <div class="zone-labels">
            <span style="left:0">18</span>
            <span style="left:37.5%">24</span>
            <span style="left:50%">26</span>
            <span style="left:68.75%">29</span>
            <span style="left:100%">34</span>
          </div>
          <p class="zone-hint">26–29°C 最合适 · 30°C 以上开始白化</p>
          <p class="readout" id="tempRead">水温计：24.0°C</p>
          <button class="why-link" id="btnTempWhy">为什么只能在这个范围？›</button>
        </div>

        <div class="ctrl">
          <div class="ctrl-head"><label>③ 月相</label><span id="moonVal">满月当天</span></div>
          <div class="moon-line">
            <div class="moon-face" id="moonFace"></div>
            <input type="range" id="moonRange" min="0" max="12" step="1" value="0">
          </div>
          <div class="range-ends"><span>满月</span><span>2–6 晚</span><span>第 12 晚</span></div>
          <button class="tide-chip" id="moonRead">潮差 3.1 m · 看潮汐 ›</button>
        </div>

        <div class="ctrl">
          <div class="ctrl-head"><label>④ 时间</label><span id="timeVal">白天</span></div>
          <div class="seg" id="timeSeg">
            <button data-v="day">☀️ 白天</button>
            <button data-v="dusk">🌅 黄昏</button>
            <button data-v="night">🌙 夜晚</button>
            <button data-v="deep">🌌 深夜</button>
          </div>
          <p class="readout" id="timeRead">能见度约 25 米，鱼群穿梭</p>
        </div>

        <div class="lab-actions">
          <button class="btn" id="btnObserve">🔦 下潜观察</button>
          <button class="btn primary" id="btnSpawn">🌙 守候今晚</button>
          <button class="btn ghost" id="btnLog">📔 我的守夜日志</button>
        </div>
      </div>
    </div>
    ${quizCTA('lab')}`;
  },

  init(root) {
    const scene = $('#labScene', root);
    const note = $('#labNote', root);
    const noteText = $('#labNoteText', root);
    const noteBadge = $('#labNoteBadge', root);
    const noteLead = $('#labNoteLead', root);
    const badge = $('#sceneBadge', root);
    const overlay = $('#bundleOverlay', root);
    const slick = $('#slick', root);

    /* ---- 引导：每一步都明确告诉玩家现在该按什么 ---- */
    function setNote(html, step, lead) {
      noteText.innerHTML = html;
      if (step) {
        noteBadge.hidden = false;
        noteBadge.textContent = pick('第 ' + step + ' 步', 'Step ' + step);
        note.classList.remove('is-done');
      } else {
        noteBadge.hidden = true;
      }
      noteLead.textContent = lead || '';
      noteLead.hidden = !lead;
      note.classList.remove('flash');
      void note.offsetWidth;
      note.classList.add('flash');
    }
    function attn(which) {
      ['btnObserve', 'btnSpawn'].forEach(k => {
        const b = $('#' + k, root);
        if (b) b.classList.toggle('attention', k === which);
      });
    }

    const names = {
      spring: ['春', 'Spring'], summer: ['夏', 'Summer'],
      autumn: ['秋', 'Autumn'], winter: ['冬', 'Winter']
    };
    const timeNames = {
      day: ['白天', 'Daytime'], dusk: ['黄昏', 'Dusk'],
      night: ['夜晚', 'Night'], deep: ['深夜', 'Late night']
    };
    const nm = k => pick(names[k][0], names[k][1]);
    const nmT = k => pick(timeNames[k][0], timeNames[k][1]);
    const logTimeLabel = k => pick(timeNames[k][0], ({ day: 'daytime', dusk: 'dusk', night: 'after dark', deep: 'late at night' })[k] || timeNames[k][1]);

    const seasonPool = ['spring', 'summer', 'autumn', 'winter'];
    if (!State.labSt || typeof State.labSt !== 'object') {
      State.labSt = {
        season: seasonPool[Math.floor(Math.random() * 4)],
        temp: 22 + Math.round(Math.random() * 14) / 2,
        moon: Math.floor(Math.random() * 13),
        time: ['day', 'dusk', 'night', 'deep'][Math.floor(Math.random() * 4)]
      };
    }
    const st = State.labSt;
    let spawnLock = false;
    let attemptCount = 0;
    let archiveSeen = false;
    const storyMode = !!(State.story && State.story.view === 'observe');
    const MAIN = typeof mainlineOn === 'function' && mainlineOn() && typeof mainStepId === 'function' && mainStepId() === 'observe';
    const storyTouched = new Set();
    let storyObserved = false;

    /* 主线模式：任务条上的四条件信号灯，实时提示还差哪一项 */
    function syncMainConds() {
      if (!MAIN) return;
      const box = $('#mrConds', root);
      if (!box) return;
      const items = [
        [{ zh: '季节', en: 'Season' }, okSeason()],
        [{ zh: '水温', en: 'Water' }, okTemp()],
        [{ zh: '月相', en: 'Moon' }, okMoon()],
        [{ zh: '时间', en: 'Time' }, okTime()]
      ];
      const left = items.filter(x => !x[1]).map(x => pick(x[0].zh, x[0].en));
      box.innerHTML = items.map(it =>
        `<span class="${it[1] ? 'ok' : 'off'}"><i></i>${pick(it[0].zh, it[0].en)}</span>`).join('') +
        `<em>${left.length
          ? pick('还差：' + left.join('、'), 'Still need: ' + left.join(', '))
          : pick('四项都对了 → 守候今晚', 'All four set → wait it out')}</em>`;
    }

    function storyStep(step) {
      if (!storyMode) return;
      const bar = $('#storyMissionRibbon', root);
      if (!bar) return;
      const order = ['look', 'tune', 'wait', 'done'];
      const active = order.indexOf(step);
      $$('.mr-step', bar).forEach(el => {
        const i = order.indexOf(el.dataset.mr);
        el.classList.toggle('on', i === active);
        el.classList.toggle('done', step === 'done' || i < active);
      });
      bar.classList.toggle('is-done', step === 'done');
    }
    function touchStory(key) {
      if (!storyMode) return;
      storyTouched.add(key);
      if (storyObserved && storyTouched.size >= 4) storyStep('wait');
    }
    storyStep('look');

    if (new URLSearchParams(location.search).get('spawn')) {
      st.season = 'summer'; st.temp = 27; st.moon = 3; st.time = 'night';
      saveState();
    }

    /* ---- 判定（内部用，界面上不出现） ---- */
    const okSeason = () => st.season === 'summer';
    const okTemp = () => st.temp >= 26 && st.temp <= 29;
    const okMoon = () => st.moon >= 2 && st.moon <= 6;
    const okTime = () => st.time === 'night';
    const ripe = () => okSeason() && okTemp() && okMoon();

    /* ---- 可观测数据 ---- */
    const SEASON_DATA = {
      spring: { sun: '12 小时 10 分', trend: '+0.4°C / 30 天' },
      summer: { sun: '13 小时 20 分', trend: '+2.3°C / 30 天' },
      autumn: { sun: '11 小时 55 分', trend: '−0.9°C / 30 天' },
      winter: { sun: '10 小时 30 分', trend: '−2.1°C / 30 天' }
    };
    const TIDE = [3.1, 2.6, 2.0, 1.5, 1.2, 1.1, 1.3, 1.7, 2.2, 2.7, 3.0, 3.2, 3.3];
    const timeRead = {
      day: '正午，水下 8 米，能见度约 25 米',
      dusk: '太阳刚落下（日落后 0–0.5 小时），光在几分钟里暗下来',
      night: '日落后约 1.5 小时，只剩月光',
      deep: '日落后 3 小时以上，月亮偏西'
    };

    function moonLabel() {
      return st.moon === 0 ? '满月当天' : '满月后第 ' + st.moon + ' 晚';
    }

    function tideType() {
      const v = TIDE[st.moon];
      if (v >= 2.6) return pick('大潮', 'spring tide');
      if (v >= 1.6) return pick('中潮', 'mid tide');
      return pick('小潮', 'neap tide');
    }

    function tideLine() {
      const cm = Math.round(TIDE[st.moon] * 100);
      return pick(`潮差 ${cm} cm · ${tideType()}`, `Range ${cm} cm · ${tideType()}`) +
        ' <span class="tc-go">' + pick('明细 ›', 'details ›') + '</span>';
    }

    function tempLine() {
      const t = st.temp.toFixed(1);
      const zone = st.temp >= 33 ? pick('远超耐受上限', 'far past the limit')
        : st.temp >= 30 ? pick('再持续就白化', 'bleaching if it lasts')
        : st.temp >= 29 ? pick('偏高', 'warm side')
        : st.temp >= 26 ? pick('成熟最快', 'ripening fast')
        : st.temp >= 24 ? pick('还在升温', 'still warming')
        : pick('偏冷，几乎不发育', 'too cold to develop');
      return pick(`水温计：${t}°C（已持续 30 天）· ${zone}`,
        `Thermometer: ${t}°C (30 days) · ${zone}`);
    }

    function paint() {
      $$('#seasonSeg button', root).forEach(b => b.classList.toggle('on', b.dataset.v === st.season));
      $$('#timeSeg button', root).forEach(b => b.classList.toggle('on', b.dataset.v === st.time));
      $('#seasonVal', root).textContent = nm(st.season);
      $('#timeVal', root).textContent = nmT(st.time);
      $('#tempVal', root).textContent = st.temp.toFixed(1).replace('.0', '') + '°C';
      $('#moonVal', root).textContent = moonLabel();
      $('#moonFace', root).innerHTML = moonSVG(st.moon);
      $('#tempRange', root).value = st.temp;
      $('#moonRange', root).value = st.moon;

      $('#seasonRead', root).textContent =
        `日照 ${SEASON_DATA[st.season].sun} · 水温 ${SEASON_DATA[st.season].trend}`;
      $('#tempRead', root).textContent = tempLine();
      $('#moonRead', root).innerHTML = tideLine();
      $('#timeRead', root).textContent = timeRead[st.time];

      scene.className = 'scene t-' + st.time;
      if (st.season === 'winter') scene.classList.add('season-winter');
      if (st.temp >= 30) scene.classList.add('hot', 'bleached');
      else if (st.temp < 24) scene.classList.add('cold');

      badge.textContent =
        (st.season === 'summer' ? '☀️ ' : st.season === 'winter' ? '❄️ ' : '🌤 ') +
        nm(st.season) + ' · ' + nmT(st.time) + ' · ' + st.temp.toFixed(1).replace('.0', '') + '°C';

      if (st.temp >= 30) triggerBleach();
      syncMainConds();
    }

    /* ---- 下潜观察：只说看到什么，不判对错 ----
       规则：季节只讲触手/组织状态；颗粒（配子成熟）只由水温讲，避免「夏季有颗粒 + 低温无颗粒」自相矛盾。
       每个分支准备多条措辞，随机取一条，反复观察也不会每次都同一句。 */
    /* 每条分支多备几套说法，并记住上一次用过的措辞：
       同一个分支不会连着两次说同一句，整段也不会和前一次一模一样。 */
    const lastOne = new Map();
    const one = (arr, key) => {
      if (arr.length < 2) return arr[0];
      const k = key || String(arr.length);
      let i = Math.floor(Math.random() * arr.length);
      if (lastOne.get(k) === i) i = (i + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length;
      lastOne.set(k, i);
      return arr[i];
    };
    let lastObserve = '';
    function observeText(depth) {
      const parts = [];
      if (st.season === 'winter') parts.push(one([
        pick('珊瑚虫缩在骨骼杯里，触手几乎不伸出来。', 'The polyps are pulled into their skeletal cups, tentacles barely showing.'),
        pick('水温低，珊瑚虫把触手收得很紧，礁面看着有点空。', 'In the cold water the polyps keep their tentacles tucked in; the reef looks sparse.'),
        pick('礁面安安静静的，珊瑚虫一个个都缩回去了。', 'The reef is quiet — every polyp has withdrawn.')
      ], 'season-winter'));
      else if (st.season === 'spring') parts.push(one([
        pick('珊瑚虫醒着，但动作很慢，组织还是薄薄一层。', 'The polyps are awake but slow, tissue still thin.'),
        pick('触手伸出来一点，动作懒洋洋的，组织还没长厚。', 'Tentacles come out a little, movements sluggish, the tissue has not thickened yet.'),
        pick('有几只先探出触手，其余的还在慢慢醒。', 'A few have put their tentacles out; the rest are still waking up.')
      ], 'season-spring'));
      else if (st.season === 'summer') parts.push(one([
        pick('珊瑚虫全都伸出了触手，体壁鼓起，看着饱满。', 'Every polyp has its tentacles out; the body wall looks swollen and full.'),
        pick('触手张得很开，一只只珊瑚虫把身体撑得圆鼓鼓的。', 'Tentacles spread wide and each polyp is plump and rounded.'),
        pick('礁面热闹，触手几乎全都探出来，随水轻轻摆。', 'The reef is busy — nearly every tentacle is out, swaying in the current.'),
        pick('整片礁区舒展开来，水一晃，触手就跟着轻轻摆。', 'The whole patch is open; every swirl sets the tentacles swaying.')
      ], 'season-summer'));
      else if (st.season === 'autumn') parts.push(one([
        pick('珊瑚虫还在伸展，但组织比上个月薄了些。', 'Polyps are still extended, but the tissue is thinner than last month.'),
        pick('触手还张着，只是看着没盛夏那么鼓。', 'Tentacles are still open, though not as plump as in high summer.'),
        pick('触手还在，只是收得比夏天早，组织也有点发紧。', 'Tentacles are still there, but they retract earlier than in summer and the tissue feels tighter.'),
        pick('礁面看着依旧茂密，凑近才发现组织薄了。', 'The patch still looks dense; up close the tissue is thin.')
      ], 'season-autumn'));

      // 颗粒/配子一律由水温描述；冬季低温时组织未成熟，单独说明
      if (st.season === 'winter' && st.temp < 30) { /* 组织未成熟，不描述颗粒 */ }
      else if (st.temp >= 33) parts.push(one([
        pick('整片礁区几乎全白，只剩骨架。珊瑚虫已经死了——这个温度不是「偏高」，是致死。', 'The patch is bone-white and dead. Not "warm" — lethal.'),
        pick('白得刺眼，触手全缩了回去，这个温度已经要了珊瑚的命。', 'Blindingly white, tentacles withdrawn — this temperature is killing the coral.'),
        pick('整片白得像刚下过雪，没有一只珊瑚虫还活着。', 'White as fresh snow — not a single polyp is still alive.')
      ], 'temp-33'));
      else if (st.temp >= 30) parts.push(one([
        pick('颜色明显发淡，像被漂白过，体壁薄得能看见骨骼的纹路。', 'The colour has washed out as if bleached; the body wall is thin enough to show skeletal ridges.'),
        pick('礁区褪了一层色，隔着体壁能隐约看到下面的骨骼。', 'The reef has lost its colour; the skeleton shows faintly through the body wall.'),
        pick('颜色在退，白的地方已经露出骨架，像被水冲淡了一层。', 'The colour is draining away; where it has gone white the skeleton shows through.')
      ], 'temp-30'));
      else if (st.temp >= 26) parts.push(one([
        pick('口道下面的组织鼓起来了，隔着半透明的组织能看到密密的小颗粒，一团一团挤在一起。', 'Tissue below the mouth swells — through the translucent tissue you can see dense granules clumped together.'),
        pick('组织饱满，半透明的组织里挤着一粒粒小颗粒，已经成团。', 'The tissue is full, and through it you can see granules packed into little clumps.'),
        pick('体壁透亮，里面成团的颗粒看得清清楚楚。', 'The body wall is translucent; the clumps of granules inside are easy to see.'),
        pick('颗粒挤得满满当当，隔着组织几乎能数出它们的轮廓。', 'The granules are packed so tight you can almost trace each one through the tissue.')
      ], 'temp-26'));
      else if (st.temp >= 24) parts.push(one([
        pick('组织里只有零星几粒淡色的东西，聚不成团。', 'Only a few pale specks in the tissue, not yet clumped.'),
        pick('组织里散着几粒浅色小点，还没成团。', 'A few pale dots scattered in the tissue, still no clumps.'),
        pick('零星几粒，颜色很淡，还看不出要成团的样子。', 'A few faint specks — nothing that looks like a clump yet.')
      ], 'temp-24'));
      else parts.push(one([
        pick('体壁很薄，什么颗粒都看不到。', 'The body wall is thin; no granules at all.'),
        pick('组织清透得几乎没有内容，看不到任何颗粒。', 'The tissue is almost clear, with no granules to be seen.'),
        pick('组织薄得能透光，里面什么也藏不住。', 'The tissue is thin enough to let light through; nothing is hidden inside.'),
        pick('几乎是空壳，颗粒一点影子都没有。', 'Almost an empty shell — not a hint of granules.')
      ], 'temp-cold'));

      if (st.moon === 0) parts.push(one([
        pick('海面被满月照得发亮，水里的影子很清楚。', 'The full moon lights the surface; shadows in the water are sharp.'),
        pick('头顶一轮满月，水面银亮，连礁缝都看得清。', 'A full moon overhead, the surface silver-bright, even the crevices are clear.'),
        pick('满月把海面照成一片银，浅处的礁石都看得见。', 'The full moon turns the surface silver; even the shallow rocks are visible.')
      ], 'moon-full'));
      else if (st.moon <= 6) parts.push(one([
        pick('月亮已经缺了一角，夜里比前几天暗。', 'The moon has lost a corner; nights are darker than a few days ago.'),
        pick('月牙瘦了一圈，海面上少了些光。', 'The moon has thinned; there is less light on the water.'),
        pick('月亮缺了一角，海面暗下去一档，手电得开着了。', 'The moon is chipped; the water is a notch darker — time for the torch.'),
        pick('月升起得晚，缺的那边没光，礁区比前几晚沉。', 'The moon rises late and its missing edge gives no light; the reef feels heavier than the past few nights.')
      ], 'moon-wane'));
      else parts.push(one([
        pick('月亮缺了大半，海面看不出多少光。', 'The moon is more than half gone; little light reaches the surface.'),
        pick('只剩一弯残月，夜里基本靠手电。', 'Only a sliver of moon left — the torch does most of the work at night.'),
        pick('月亮只剩一小弯，海面几乎全黑，只能靠手电照路。', 'A thin crescent is all that is left; the surface is nearly black and the torch lights the way.')
      ], 'moon-dark'));

      if (st.time === 'day') parts.push(one([
        pick('阳光穿过八米海水照下来，珊瑚虫都缩着，鱼在头顶成群地转。', 'Sunlight filters through eight metres of water; polyps stay closed and fish circle overhead.'),
        pick('水柱里有亮晃晃的光带，鱼群在上方穿梭，珊瑚虫闭着。', 'Bright shafts of light in the water, fish darting above, polyps closed.'),
        pick('白天的水下很亮，光斑在礁面上晃动，珊瑚虫都收着。', 'Daylight floods the reef; light dapples the surface and every polyp stays closed.')
      ], 'time-day'));
      if (st.time === 'dusk') parts.push(one([
        pick('光正在退，几条鱼开始往礁缝里钻。', 'Light is fading; a few fish slip into crevices.'),
        pick('天色暗下来，礁区边缘的鱼游回了缝里。', 'The sky darkens and fish at the reef edge head back into the cracks.'),
        pick('最后一层光沉下去，礁石的颜色一点点变灰。', 'The last of the light sinks away and the reef fades to grey.')
      ], 'time-dusk'));
      if (st.time === 'night') parts.push(one([
        pick('手电一关就全黑了，浮游小虫在光柱里乱撞。', 'Switch the torch off and it is pitch black; tiny plankton bump through the beam.'),
        pick('黑透了，只有手电光柱里能看见小虫子撞来撞去。', 'Pitch dark; only in the torch beam can you see little creatures bumping about.'),
        pick('夜里礁区静得很，光柱扫过去，小虫一群群散开。', 'At night the reef is still; sweep the beam and clouds of tiny creatures scatter.')
      ], 'time-night'));
      if (st.time === 'deep') parts.push(one([
        pick('水下很冷，能见度变差，礁区安静得反常。', 'The water is cold, visibility poor, the reef unnaturally quiet.'),
        pick('越往下越凉，水有点浑，四周安静得让人发毛。', 'It gets colder and murkier as you go down; the silence is unsettling.'),
        pick('深处的水压顶着耳朵，能见度只剩两三米。', 'The pressure squeezes your ears; visibility is down to two or three metres.'),
        pick('越往下光越少，只剩一片灰蓝，耳边全是自己的呼吸。', 'Deeper down there is less light — just grey-blue, and your own breathing in your ears.')
      ], 'time-deep'));

      const out = parts.join(langIsEn() ? ' ' : '');
      if (out === lastObserve && (depth || 0) < 3) return observeText((depth || 0) + 1);
      lastObserve = out;
      return out;
    }

    function observe() {
      setNote(observeText() + '<span class="sn-next">' +
        pick('看清楚了吗？现在调左边四个条件，调好按「🌙 守候今晚」。',
          'Now adjust the four conditions, then press "Wait out the night".') + '</span>', 2,
        pick('调条件 · 守一夜', 'Set the dials · wait it out'));
      attn('btnSpawn');
      storyObserved = true;
      storyStep(storyTouched.size >= 4 ? 'wait' : 'tune');
      const rect = scene.getBoundingClientRect();
      FX.burst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.55, 10);
      if (st.temp >= 30) discover('bleach', '白化警报', '水温超过 30°C，共生藻离开珊瑚，珊瑚失去颜色。', 50);
    }

    /* ---- 守候今晚 ---- */
    function attempt() {
      attemptCount++;
      setNote(pick('你关掉手电，坐在礁石边等。', 'You switch off the torch and wait by the rock.'), 3,
        pick('守一夜', 'Wait it out'));
      attn(null);
      storyStep('wait');
      setTimeout(() => {
        if (ripe() && okTime() && st.time !== 'deep') {
          logNight('ok');
          spawn();
          return;
        }
        logNight('fail');
        const hint = attemptCount >= 2
          ? '<span class="sn-next">' + pick('还是不对。点右上角的「📓 礁区档案」，看别的礁区是怎么记录的。',
            'Still nothing. Open "Reef log" in the top-right corner and see how other reefs recorded it.') + '</span>'
          : '<span class="sn-next">' + pick('没等到。换个条件再试一次——先「下潜观察」看珊瑚的状态。',
            'Nothing. Change a condition and try again — dive and look first.') + '</span>';
        setNote(failText() + hint, 3, pick('换个条件再守', 'Change one thing, wait again'));
        if (!archiveSeen) {
          attn('btnObserve');
          $('#btnArchive', root).classList.add('ping');
        }
        if (st.season === 'winter' && okTemp() && okMoon() && okTime()) {
          triggerWinter();
        } else if (okSeason() && okTemp() && okMoon() && st.time === 'deep') {
          triggerLate();
        } else if (attemptCount >= 3 && !archiveSeen) {
          toast('📓 右上角有别的礁区的记录', 3600);
        }
      }, 1200);
    }

    function failText() {
      const why = [];
      const T = st.temp.toFixed(1);
      if (st.season === 'winter') why.push(pick('珊瑚虫整夜缩在杯里，口道没张开过。', 'Polyps stayed in their cups all night; mouths never opened.'));
      else if (st.season === 'spring') why.push(pick('珊瑚组织还薄，触手伸得慢。', 'Tissue still thin; tentacles slow to emerge.'));
      else if (st.season === 'autumn') why.push(pick('组织比上个月薄了，颗粒也少了。', 'Thinner tissue and fewer granules than last month.'));
      if (st.temp >= 33) why.push(pick(`水温 ${T}°C，礁区已经白得只剩骨架。`, `Water ${T}°C — the reef is down to bare skeleton.`));
      else if (st.temp >= 30) why.push(pick(`水温 ${T}°C，颜色还在继续变淡。`, `Water ${T}°C and the colour is still fading.`));
      else if (st.temp < 24) why.push(pick(`水温 ${T}°C，体壁薄，看不到颗粒。`, `Water ${T}°C; no granules visible in the thin tissue.`));
      else if (st.temp < 26) why.push(pick(`水温 ${T}°C，颗粒只有零星几粒。`, `Water ${T}°C; only a few scattered granules.`));
      else if (st.temp <= 29) why.push(pick(`水温 ${T}°C，隔着体壁能看到成团的颗粒。`, `Water ${T}°C; clumps of granules show through.`));
      else why.push(pick(`水温 ${T}°C，颜色比上个月淡了。`, `Water ${T}°C and the colour is paler than last month.`));
      const cm = Math.round(TIDE[st.moon] * 100);
      if (st.moon === 0) why.push(pick(`满月当晚，潮差 ${cm} cm，水流偏急。`, `Full-moon night, range ${cm} cm — the current runs strong.`));
      else if (st.moon <= 6) why.push(pick(`满月后第 ${st.moon} 晚，潮差 ${cm} cm，水比前几天安静。`, `Night ${st.moon} after full moon, range ${cm} cm — calmer water.`));
      else why.push(pick(`满月后第 ${st.moon} 晚，潮差 ${cm} cm，水流又起来了。`, `Night ${st.moon} after full moon, range ${cm} cm — the current is back.`));
      if (st.time === 'day') why.push(pick('太阳还在头顶，珊瑚虫都缩着。', 'The sun is still up and the polyps stay closed.'));
      else if (st.time === 'dusk') why.push(pick('天刚擦黑，你守到完全暗下来。', 'Dusk turned to full dark while you waited.'));
      else if (st.time === 'deep') why.push(pick('到深夜才来，月亮已经偏西。', 'You arrived in the late night, moon already westward.'));
      else why.push(pick('日落后一个多小时，四周是黑的。', 'An hour after sunset, all around you is dark.'));
      return pick('守了一夜，海面没有动静。你记下看到的情况：', 'A quiet night. You write down what you saw: ') +
        why.map(x => '· ' + x).join(langIsEn() ? ' ' : '<br>');
    }

    function spawn() {
      if (spawnLock) return;
      spawnLock = true;
      const storyOn = storyMode;
      storyStep('done');
      const first = !State.modules.lab;
      const n = 34;
      for (let i = 0; i < n; i++) {
        const b = document.createElement('div');
        b.className = 'bundle';
        b.style.left = (6 + Math.random() * 88) + '%';
        b.style.bottom = (8 + Math.random() * 26) + '%';
        b.style.setProperty('--rise', -(190 + Math.random() * 300) + 'px');
        b.style.setProperty('--dx', ((Math.random() - .5) * 80) + 'px');
        b.style.setProperty('--dur', (2.4 + Math.random() * 2.6) + 's');
        b.style.animationDelay = (Math.random() * 0.9) + 's';
        overlay.appendChild(b);
        setTimeout(() => b.remove(), 6200);
      }
      slick.classList.add('on');
      setTimeout(() => slick.classList.remove('on'), 6000);
      const r = scene.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, 40);

      const runs = State.spawnRuns || 0;
      State.spawnRuns = runs + 1;
      saveState();
      // 大产卵奖励递减：4 万亿 → 2 万亿 → 1 万亿 → 练习（1,200 亿），把玩家推向其他板块
      const capped = runs >= 3;
      const reward = capped ? 1200 : [40000, 20000, 10000][runs];
      const spawnMsg = pick(
        `整片礁区在同一分钟里松开。精卵束向上升，像一场倒着下的雪。＋${M(reward)}` +
          (capped ? '（这片礁区的产卵已经记录满了，别的板块还有更多）' : `（记录进度 ${runs + 1}/3）`),
        `The whole reef lets go in the same minute. Bundles rise like snow falling upwards. +${M(reward)}` +
          (capped ? ' (this reef\'s spawn is fully recorded — other sections have more)' : ` (log ${runs + 1}/3)`)
      );
      setNote(spawnMsg, 0, pick('守到了', 'You got it'));

      addMoney(reward);
      if (runs > 0) {
        toast((langIsEn() ? '🪸 Spawn run #' : '🪸 第 ') + (runs + 1) + pick(' 次大产卵 · ', ' · ') +
          '<b style="color:#ffd166">+' + M(reward) + '</b>' +
          (capped ? pick(' · 记录已满', ' · record full') : ''), 3200);
      }

      const mainline = typeof mainlineOn === 'function' && mainlineOn() && typeof mainStepId === 'function' && mainStepId() === 'observe';
      const openMainNext = () => {
        openModal(`
          <p class="kicker">🎉 ${pick('大产卵成功', 'Mass spawning success')}</p>
          <h2>${pick('整片礁区，同一夜', 'The whole reef, one night')}</h2>
          <p>${pick('四个条件都对上了：整片礁区在同一分钟松开，精卵束像倒着下的雪一路升到海面。', 'All four conditions lined up: the whole reef lets go in the same minute and bundles rise like snow falling upwards.')}</p>
          <p class="spawn-congrats">${pick('这是奖励给你的 ' + M(reward) + '。', 'Here is your reward of ' + M(reward) + '.')}</p>
          <p class="small muted">${first ? pick('任务 01 完成 · 潜伴在水下等你，接着去种珊瑚。', 'Mission 01 complete · your buddy is waiting below to plant coral.') : pick('又守到一次 · 接着去种珊瑚。', 'Another spawn · on to plant coral.')}</p>
          <div class="modal-actions">
            <button class="btn primary" id="btnStoryNext">${pick('继续下潜 · 去种珊瑚 →', 'Keep diving · plant coral →')}</button>
            <button class="btn ghost" data-close>${pick('先停一下', 'Pause here')}</button>
          </div>
        `);
        const storyNext = $('#btnStoryNext');
        if (storyNext) storyNext.addEventListener('click', () => {
          closeModal();
          if (typeof mainStepDone === 'function') mainStepDone('observe');
        });
      };
      if (first || mainline) {
        if (first) markDone('lab');
        setTimeout(() => {
          if (mainline) { openMainNext(); return; }
          openModal(`
            <p class="kicker">🎉 ${pick('大产卵成功', 'Mass spawning success')}</p>
            <h2>整片礁区，同一夜</h2>
            <p class="spawn-congrats">${pick(
              `恭喜你成功守到了珊瑚礁产卵，这是奖励给你的 ${M(reward)}。`,
              `Congratulations — you stayed up and witnessed the coral spawn. Here is your reward of ${M(reward)}.`
            )}</p>
            <p>成千上万个珊瑚虫在同一时刻释放精卵束。它们向上升，像一场倒着下的雪。</p>
            <p>到海面后束膜破裂，精卵混合，形成一条粉褐色的<b>卵带</b>，可以长达几公里——卫星都拍得到。</p>
            <p class="small muted" style="margin-top:12px">你刚才选的那四个数，不是标准答案。换个海区、换个物种，数字都会变一点。</p>
            <p style="margin-top:12px;color:#ffd166">${pick('🔓 另外 7 个板块已解锁——结构、卵细胞、地图、旅程、浅水与深水、满月之后和防晒霜都在等着。', '🔓 The other 7 sections are open — structure, eggs, map, journey, shallow vs deep, why after full moon, and sunscreen — all waiting.')}</p>
            <p class="small muted">${pick('想接着刚才的发现？推荐先看「精卵束剖面」——你看到的卵带，就是由无数个这样的精卵束组成的。', 'Want to follow up on what you just saw? Start with the bundle cross-section — the slick you witnessed is made of countless bundles like this one.')}</p>
            ${storyOn ? `<p class="story-next">${pick('任务 01 完成 · 回潜点种珊瑚，把观察变成行动。', 'Mission 01 complete · head back to the dive site and turn observation into action.')}</p>` : ''}
            ${videoFigureHTML()}
            <div class="modal-actions">
              ${storyOn
                ? `<button class="btn primary" id="btnStoryNext">回潜点 · 种珊瑚 →</button>
                   <button class="btn" id="btnUnlocked">去看看解锁的板块</button>`
                : `<button class="btn primary" id="btnUnlocked">去看看解锁的板块</button>`}
              <button class="btn ghost" data-close>留在实验室继续守</button>
            </div>
          `);
          const storyNext = $('#btnStoryNext');
          if (storyNext) storyNext.addEventListener('click', () => {
            closeModal();
            State.story.view = 'hub';
            currentModule = null;
            renderDive();
            showScreen('dive');
            renderHud();
          });
          const unlocked = $('#btnUnlocked');
          if (unlocked) unlocked.addEventListener('click', () => {
            closeModal();
            currentModule = null;
            renderHome();
            showScreen('home');
            renderHud();
          });
        }, first ? (mainline ? 1200 : 2400) : 800);
        if (first) discover('lab-spawn', '大产卵现场', '整片珊瑚礁在同一晚释放精卵束，海面形成卵带。', 100);
        else discover('lab-spawn-again', '又一次守到', '条件对了，礁区就会再来一次——规模会比上一晚更大。', 50);
      } else {
        discover('lab-spawn-again', '又一次守到', '条件对了，礁区就会再来一次——规模会比上一晚更大。', 50);
      }

      if (st.temp === 27 && st.moon === 3 && st.time === 'night' && st.season === 'summer') {
        for (let i = 0; i < 14; i++) {
          const s = document.createElement('div');
          s.className = 'star';
          s.textContent = '✨';
          s.style.left = (5 + Math.random() * 90) + '%';
          s.style.top = (Math.random() * 40) + '%';
          s.style.animationDelay = (Math.random() * 0.8) + 's';
          scene.appendChild(s);
          setTimeout(() => s.remove(), 4200);
        }
        discover('perfect', '黄金时刻', '夏天 27°C、满月后第 3 晚、日落后一个多小时——教科书式的组合。', 100);
      }

      setTimeout(() => { spawnLock = false; }, 4000);
    }

    function triggerBleach() {
      discover('bleach', '白化警报', '水温超过 30°C，共生藻离开珊瑚，珊瑚失去颜色。', 50);
    }
    function triggerWinter() {
      discover('winter', '冬天的珊瑚', '水温不够，精卵束还没成熟，珊瑚只能继续等。', 50);
    }
    function triggerLate() {
      discover('late', '关上的窗', '产卵窗口只有日落后那一小段，错过就要等下一次。', 50);
    }

    /* ---- 礁区档案 ---- */
    function openArchive() {
      $('#btnArchive', root).classList.remove('ping');
      const cells = (label, value, cls = '') => `<td data-label="${label}"${cls ? ' class="' + cls + '"' : ''}>${value}</td>`;
      const rows = REEF_LOG.map(r => `
        <tr>
          ${cells(pick('礁区', 'Reef'), r.place)}
          ${cells(pick('日期', 'Date'), r.date)}
          ${cells(pick('满月后', 'After full moon'), r.moon)}
          ${cells(pick('水温', 'Water'), r.temp.toFixed(1) + '°C')}
          ${cells(pick('潮差', 'Range'), Math.round(r.tide * 100) + ' cm')}
          ${cells(pick('开始时间', 'Start'), r.time)}
          ${cells(pick('结果', 'Result'), r.result, r.result === '无' || r.result.startsWith('无') ? 'neg' : 'pos')}
        </tr>`).join('');
      openModal(`
        <p class="kicker">观测记录</p>
        <h2>别人守过的夜</h2>
        <p style="margin-bottom:14px">这些是各地观测员留下的记录，不是规则。规律要你自己找。</p>
        <p class="small muted" style="margin:-8px 0 12px">${pick('手机上按记录逐条显示，点开一条查看那晚的条件。', 'On phones each record appears as a card — tap one to see that night.')}</p>
        <div class="log-wrap">
          <table class="log-table">
            <thead><tr><th>礁区</th><th>日期</th><th>满月后</th><th>水温</th><th>潮差（cm）</th><th>开始时间</th><th>结果</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div class="modal-actions"><button class="btn primary" data-close>回去试一晚</button></div>
      `, { wide: true });
      if (!archiveSeen) {
        archiveSeen = true;
        discover('archive', '观测员的手记', '八条来自不同礁区的记录，比任何一条规则都好用。', 50);
      }
    }

    /* ---- 温度范围解释 ---- */
    function tempModal() {
      const rows = [
        [pick('低于 18°C', 'below 18°C'), pick('多数造礁珊瑚停止生长，持续低温直接冻死', 'Most reef-building corals stop growing; prolonged cold kills them')],
        [pick('18–24°C', '18–24°C'), pick('活着，但精卵发育很慢，组织薄，攒不起精卵束', 'Alive but slow — gonads barely develop')],
        [pick('26–29°C', '26–29°C'), pick('精卵成熟最快，产卵多发生在这个区间', 'Gonads ripen fastest; most spawning happens here')],
        [pick('30°C 以上', 'above 30°C'), pick('共生藻离开，珊瑚白化；持续两周以上会饿死', 'Symbionts leave — bleaching; two weeks of it can starve the coral')],
        [pick('34°C 以上', 'above 34°C'), pick('蛋白质变性，几小时内死亡。这时已经不是「偏高」，是致死', 'Proteins denature, death within hours — lethal, not just warm')]
      ];
      openModal(`
        <p class="kicker">${pick('范围 · 依据', 'Range · why')}</p>
        <h2>${pick('18–34°C：珊瑚礁真实会遇到的温度', '18–34°C: what a reef really experiences')}</h2>
        <p>${pick('造礁珊瑚只分布在热带、亚热带的浅海，全年水温大致就在这个区间里。再往外，研究对象就不是珊瑚礁了。',
          'Reef-building corals live only in warm shallow seas, and this is roughly the range they see all year. Go further out and it is no longer a reef.')}</p>
        <div class="temp-table">
          ${rows.map(r => `<div><b>${r[0]}</b><span>${r[1]}</span></div>`).join('')}
        </div>
        <p class="small muted" style="margin-top:12px">${pick('想验证一下？把滑杆拉到 33°C 以上，再「下潜观察」看看海底变成了什么颜色。',
          'Want proof? Drag past 33°C and dive again — look at what colour the reef turns.')}</p>
        <div class="modal-actions"><button class="btn primary" data-close>${pick('明白了', 'Got it')}</button></div>
      `, { wide: true });
    }

    /* ---- 虫黄藻：整套系统的根 ---- */
    function zoxModal() {
      openModal(`
        <p class="kicker">${pick('共生 · 基础', 'Symbiosis · the basics')}</p>
        <h2>${pick('虫黄藻：住在珊瑚里的太阳能板', 'Zooxanthellae: the solar panels inside a coral')}</h2>
        <p>${pick('珊瑚是动物，自己不会光合作用。但它体内住着成千上万个单细胞藻类——<b>虫黄藻</b>。珊瑚的颜色、口粮，甚至造礁的本事，全建立在这一点上。',
          'A coral is an animal: it cannot photosynthesise, but it houses thousands of single-celled algae — <b>zooxanthellae</b>. Its colour, food and reef-building all rest on this.')}</p>
        <div class="tide-facts zox-facts">
          <div><b>${pick('上百万', 'millions')}</b><span>${pick('每平方厘米珊瑚组织里的虫黄藻', 'per square centimetre of coral tissue')}</span></div>
          <div><b>60–95%</b><span>${pick('珊瑚的能量来自它们的光合作用', 'of a coral’s energy comes from its algae’s photosynthesis')}</span></div>
          <div><b>0–50 m</b><span>${pick('靠光吃饭，只能待在透光带浅海', 'they need light, so reefs stay in the photic zone')}</span></div>
        </div>
        <h3 style="margin-top:14px">${pick('一笔双赢的交易', 'A trade that works both ways')}</h3>
        <p>${pick('珊瑚给虫黄藻提供住处、二氧化碳，还有自己代谢出来的氮和磷——对藻来说正好是肥料；虫黄藻把光合作用产出的糖、甘油和氨基酸交给珊瑚，顺手送上氧气。珊瑚拿这些能量去修补碳酸钙骨骼、长组织、攒精卵。这种关系叫<b>互惠共生</b>。',
          'The coral gives them shelter, CO₂ and its own nitrogen and phosphorus waste — fertiliser, from the algae’s point of view. The algae hand back sugars, glycerol, amino acids and oxygen. The coral spends that energy on its calcium carbonate skeleton, tissue and gonads. This is <b>mutualistic symbiosis</b>.')}</p>
        <h3 style="margin-top:14px">${pick('为什么水温一高就白化', 'Why a little heat bleaches the reef')}</h3>
        <p>${pick('虫黄藻的光合效率在 26–29°C 最高。超过 30°C，光合系统受损，会产出大量活性氧——对珊瑚是毒。珊瑚的应对办法是把虫黄藻排出去，颜色就跟着藻一起消失，露出白色的碳酸钙骨骼，这就是<b>白化</b>。白化不等于当场死亡：几周内藻回得来，珊瑚还能恢复；回不来，它就是慢慢饿死。',
          'Their photosynthesis peaks at 26–29°C. Above 30°C the photosynthetic machinery is damaged and starts producing reactive oxygen species — poison to the coral. So the coral evicts them; the colour leaves with the algae, and the white calcium carbonate skeleton shows through — that is <b>bleaching</b>. It is not instant death — if the algae return within weeks the coral recovers; if not, it slowly starves.')}</p>
        <h3 style="margin-top:14px">${pick('它同时解释了「浅水」和「产卵」', 'It also explains “shallow” and “spawning”')}</h3>
        <p>${pick('光在水里衰减得很快。虫黄藻必须待在透光带，所以造礁珊瑚只在 0–50 米的浅海成礁，10–20 米最繁盛——主实验的场景设在 8 米，正是这个道理。产卵又是一次极耗能量的动作，用的还是虫黄藻平时攒下的家底；条件不对，珊瑚宁可整晚不开工。',
          'Light fades fast in water, so the algae must stay in the photic zone: reefs grow only in shallow water down to 50 m, thriving at 10–20 m — hence this scene at 8 m. Spawning is costly too, paid from what the algae banked, so wrong conditions mean no spawn.')}</p>
        <p class="small muted" style="margin-top:12px">${pick('想亲眼看看？把水温拉到 30°C 以上再「下潜观察」，你看到的就是虫黄藻离开之后的礁。',
          'Want to see it? Drag the temperature above 30°C and dive — that is the reef after the algae leave.')}</p>
        <div class="modal-actions"><button class="btn primary" data-close>${pick('明白了', 'Got it')}</button></div>
      `, { wide: true });
      discover('zox', pick('虫黄藻', 'Zooxanthellae'),
        pick('珊瑚的太阳能板：给它糖和颜色，也决定它什么时候白化。',
          'The coral’s solar panel: it supplies sugar and colour — and decides when the reef bleaches.'), 50);
    }

    /* ---- 我的守夜日志：勾选两次并排比较 ---- */
    function moonLabelFor(m) {
      return m === 0 ? pick('满月当天', 'Full-moon night') : pick('满月后第 ' + m + ' 晚', 'Night ' + m + ' after full moon');
    }
    function logNight(result) {
      if (!Array.isArray(State.logs)) State.logs = [];
      State.logs.push({
        n: State.logs.length + 1,
        season: st.season, temp: st.temp, moon: st.moon, time: st.time,
        result
      });
      if (State.logs.length > 12) State.logs.shift();
      State.logs.forEach((l, i) => { l.n = i + 1; });
      saveState();
    }
    function openLog() {
      const logs = State.logs || [];
      const rows = logs.length
        ? logs.map((l, i) => `
            <label class="log-row">
              <input type="checkbox" data-log="${i}">
              <b>#${l.n}</b>
              <span>${nm(l.season)} · ${l.temp.toFixed(1)}°C · ${moonLabelFor(l.moon)} · ${logTimeLabel(l.time)}</span>
              <em class="${l.result === 'ok' ? 'pos' : 'neg'}">${l.result === 'ok' ? pick('产卵', 'spawned') : pick('无', 'none')}</em>
            </label>`).join('')
        : `<p class="small muted">${pick('还没有记录。去守一夜，回来就能比较。', 'No nights logged yet. Wait one out, then compare.')}</p>`;
      openModal(`
        <p class="kicker">${pick('观测记录', 'Field notes')}</p>
        <h2>${pick('我的守夜日志', 'My nights at the reef')}</h2>
        <p class="small muted">${pick('勾选两次，看看差在哪里。', 'Tick two nights to see what changed.')}</p>
        <div class="log-list">${rows}</div>
        <div class="log-compare" id="logCompare"></div>
        <div class="modal-actions"><button class="btn primary" data-close>${pick('回去继续守', 'Back to the reef')}</button></div>
      `, { wide: true });
      const boxes = $$('[data-log]', $('#modalCard'));
      const compare = () => {
        const picked = boxes.filter(b => b.checked).map(b => logs[Number(b.dataset.log)]);
        const out = $('#logCompare');
        if (picked.length === 1) { out.innerHTML = '<p class="small muted">' + pick('再勾一次，才能并排比较。', 'Tick one more night to compare.') + '</p>'; return; }
        if (picked.length !== 2) { out.innerHTML = ''; return; }
        if (picked.length > 2) return;
        const keys = [
          [pick('季节', 'Season'), a => nm(a.season)],
          [pick('水温', 'Water'), a => a.temp.toFixed(1) + '°C'],
          [pick('月相', 'Moon'), a => moonLabelFor(a.moon)],
          [pick('潮差', 'Range'), a => Math.round(TIDE[a.moon] * 100) + ' cm'],
          [pick('时间', 'Time'), a => logTimeLabel(a.time)]
        ];
        out.innerHTML = keys.map(([name, get]) => {
          const a = get(picked[0]), b = get(picked[1]);
          return `<div class="log-cmp${a === b ? '' : ' diff'}"><span>${name}</span><b>${a}</b><b>${b}</b></div>`;
        }).join('');
      };
      boxes.forEach(b => b.addEventListener('change', () => {
        const on = boxes.filter(x => x.checked);
        if (on.length > 2) {
          b.checked = false;
          toast(pick('最多只能勾选两条记录哦。', 'You can tick up to two nights.'));
          return;
        }
        compare();
      }));
    }

    /* ---- 潮差明细 ---- */
    function tideModal() {
      const v = TIDE[st.moon];
      const flow = Math.round(v * 8);
      const bars = TIDE.map((x, i) =>
        `<div class="tide-col${i === st.moon ? ' on' : ''}"><i style="height:${Math.round(16 + (x / 3.3) * 88)}px"></i><span>${i}</span></div>`
      ).join('');
      openModal(`
        <p class="kicker">${pick('潮汐 · 读数', 'Tides · readout')}</p>
        <h2>${pick('满月后第 ' + st.moon + ' 晚：潮差 ' + Math.round(v * 100) + ' cm',
          'Night ' + st.moon + ' after full moon: range ' + Math.round(v * 100) + ' cm')}</h2>
        <div class="tide-facts">
          <div><b>${Math.round(v * 100)} cm</b><span>${pick('高潮与低潮的水位差', 'high water minus low water')}</span></div>
          <div><b>${flow} cm/s</b><span>${pick('表层流速（估算）', 'surface flow (est.)')}</span></div>
          <div><b>${tideType()}</b><span>${pick('今天的潮型', 'tide type today')}</span></div>
        </div>
        <div class="tide-chart">${bars}</div>
        <p class="small muted" style="text-align:center;margin:-4px 0 0">${pick('横轴：满月后第几晚，柱高＝当晚潮差', 'x: nights after full moon; bar height = range')}</p>
        <p style="margin-top:14px">${pick('潮差每天都不一样。满月和新月时，太阳、月亮和地球排成一条线，两股引力叠加，涨落最大，叫<b>大潮</b>；到了上弦、下弦，两者互相抵消，涨落最小，叫<b>小潮</b>——大约在满月后第 7 晚。',
          'The range changes daily. At full and new moon the sun and moon pull in line, adding up to the biggest <b>spring tides</b>. At the quarters they partly cancel — the smallest <b>neap tides</b>, about 7 nights after full moon.')}</p>
        <p>${pick('产卵偏偏挑小潮：水流慢，精卵束能在海面停留几十分钟，而不是一升上去就被冲散。卵带能连成一片，受精率才高。所以「满月后」不是看月亮好看，是等潮水安静下来。',
          'Spawning waits for neap tides: slow water lets bundles linger on the surface for tens of minutes instead of being swept apart at once — that is how a slick forms and fertilisation succeeds.')}</p>
        <div class="modal-actions"><button class="btn primary" data-close>${pick('知道了', 'Got it')}</button></div>
      `, { wide: true });
      discover('tide-cycle', pick('潮汐的节奏', 'The tidal rhythm'),
        pick('满月后第 2–6 晚是产卵窗口；第 7 晚潮差最小，但窗口已经过去。',
          'Nights 2–6 after full moon are the spawning window; night 7 has the smallest range, but the window has passed.'), 50);
    }

    /* ---- 事件 ---- */
    $$('#seasonSeg button', root).forEach(b => b.addEventListener('click', () => {
      st.season = b.dataset.v; saveState(); paint(); touchStory('season');
    }));
    $$('#timeSeg button', root).forEach(b => b.addEventListener('click', () => {
      st.time = b.dataset.v; saveState(); paint(); touchStory('time');
    }));
    $('#tempRange', root).addEventListener('input', e => {
      st.temp = Number(e.target.value); saveState(); paint(); touchStory('temp');
    });
    $('#moonRange', root).addEventListener('input', e => {
      st.moon = Number(e.target.value); saveState(); paint(); touchStory('moon');
    });
    $('#btnObserve', root).addEventListener('click', observe);
    $('#btnSpawn', root).addEventListener('click', attempt);
    $('#btnArchive', root).addEventListener('click', openArchive);
    $('#btnZox', root).addEventListener('click', zoxModal);
    $('#btnLog', root).addEventListener('click', openLog);
    $('#btnTempWhy', root).addEventListener('click', tempModal);
    $('#moonRead', root).addEventListener('click', tideModal);

    $$('.polyp', scene).forEach(p => {
      p.addEventListener('click', e => {
        e.stopPropagation();
        const got = discover('inside', '珊瑚虫的产房',
          '精卵束在珊瑚虫体内要准备约半年，卵巢和精囊长在不同的隔膜上。', 50);
        if (!got) return;
        openModal(`
          <p class="kicker">透视模式</p>
          <h2>身体里的半年工程</h2>
          <p>精卵束不是一天做好的。珊瑚虫会在体内慢慢攒上大约半年：</p>
          <ul style="margin:14px 0 0 18px;font-size:13px;line-height:2;color:#8fb3c4">
            <li>卵巢和精囊长在<b style="color:#fff">不同的隔膜</b>上，所以要把精子和卵子打包在一起。</li>
            <li>卵子里囤卵黄和脂滴，脂滴提供浮力。</li>
            <li>一整个冬天低温打底、春夏升温催熟，最后才轮到月光和天黑发令。</li>
          </ul>
          <div class="modal-actions"><button class="btn primary" data-close>原来如此</button></div>
        `);
      });
    });

    function resetHint() {
      if (MAIN) {
        setNote(pick('潜伴已经帮你定好季节和月相。把水温拨到 27°C 左右、时间拨到夜晚，再按「🌙 守候今晚」。',
          'Your buddy has set season and moon. Bring water to about 27°C and time to night, then press “Wait it out”.'), 1,
          pick('只差两个条件', 'Two dials to set'));
        attn('btnSpawn');
        return;
      }
      setNote(pick('海面很平静。按面板底部的「🔦 下潜观察」，先看看珊瑚现在是什么样子。',
        'The surface is calm. Press "Dive and look" at the bottom of the panel first.'), 1,
        pick('先看看珊瑚', 'Look first'));
      attn('btnObserve');
    }

    resetHint();
    paint();
    root.__labSpawn = spawn; // 调试用：直接触发大产卵结算

    document.addEventListener('lang:change', () => {
      paint();
      if (!attemptCount) resetHint();
    });
  }
};

/* ============================================================
   板块 1：精卵束剖面
   ============================================================ */
const BUNDLE = {
  icon: '📦',
  kicker: '板块 1 · 微观结构',
  title: '精卵束剖面探索',
  desc: '切开一个精卵束，看看精子、卵子和黏液怎么打包。',

  render() {
    return `
    <div class="scene-note" id="bundleNoteGuide">
      <div class="sn-head">
        <span class="sn-badge" id="bundleGuideBadge">${pick('第 1 步', 'Step 1')}</span>
        <span class="sn-lead" id="bundleGuideLead">${pick('先切开精卵束', 'Cut the bundle open first')}</span>
      </div>
      <p class="sn-text" id="bundleGuideText">${pick('海面漂着一个小粉球。<b>点「切开看看」</b>，瞧瞧里面有什么。', 'A small pink ball drifts at the surface. <b>Tap "Cut it open"</b> to see what is inside.')}</p>
    </div>

    <div class="bundle-wrap">
      <div class="stage-box" id="bundleStage">
        <div class="cover" id="bundleCover">
          <div class="float-bundle">
            ${bundleOrbSVG()}
          </div>
          <p class="small muted" style="margin-top:8px">海面漂着一个粉红色的小球，直径约 1 毫米。</p>
          <button class="btn primary" id="btnCut">✂️ 切开看看</button>
        </div>
        <svg class="bundle-svg hidden" id="bundleSvg" viewBox="0 0 360 360">
          <defs>
            <radialGradient id="eggG" cx="35%" cy="30%">
              <stop offset="0" stop-color="#fff6e2"/>
              <stop offset="60%" stop-color="#ffd9a8"/>
              <stop offset="100%" stop-color="#e5a86a"/>
            </radialGradient>
            <radialGradient id="massG" cx="40%" cy="35%">
              <stop offset="0" stop-color="#ffd3dd"/>
              <stop offset="100%" stop-color="#ff8fa3"/>
            </radialGradient>
          </defs>
          <circle cx="180" cy="180" r="150" fill="rgba(139,224,212,.06)"/>
          <g id="eggRing"></g>
          <circle cx="180" cy="180" r="54" fill="url(#massG)" opacity=".55"/>
          <g id="spermDots"></g>
          <g class="hotspot" data-part="sperm">
            <circle class="hs-ring" cx="180" cy="180" r="54" fill="rgba(255,143,163,.001)" stroke="rgba(255,255,255,.15)" stroke-width="1"/>
          </g>
          <g class="hotspot" data-part="mucus">
            <circle class="hs-ring" cx="180" cy="180" r="150" fill="none" stroke="rgba(139,224,212,.55)" stroke-width="16" pointer-events="stroke"/>
          </g>
          <text x="180" y="18" text-anchor="middle" class="sperm-label">黏液外膜</text>
          <text x="180" y="352" text-anchor="middle" class="sperm-label">卵细胞在外围 · 精子团在中央</text>
        </svg>
        <div class="legend">
          <span><i style="background:#8be0d4"></i>黏液外膜</span>
          <span><i style="background:#ffcf9a"></i>卵细胞</span>
          <span><i style="background:#ff9db1"></i>精子团</span>
        </div>
      </div>

      <div class="part-info" id="bundleInfo">
        <p class="kicker">先切开</p>
        <h3>一个漂在海面的小球</h3>
        <p>它叫精卵束。珊瑚把精子和卵子打包在一起，一次送到海面。</p>
        <p class="small muted" style="margin-top:12px">点击左边的「切开看看」，然后逐层点开它。</p>
      </div>
    </div>
    ${quizCTA('bundle', '结构看懂了？来答题')}`;
  },

  init(root) {
    const stage = $('#bundleStage', root);
    const svg = $('#bundleSvg', root);
    const cover = $('#bundleCover', root);
    const info = $('#bundleInfo', root);
    const opened = new Set();
    let cut = false;
    let raceTimer = null;
    const guideNote = $('#bundleNoteGuide', root);

    /* ---- 引导：切开 → 逐层点开 → 答题 ---- */
    function setGuide(step, lead, html, attn) {
      $('#bundleGuideBadge', root).textContent = pick('第 ' + step + ' 步', 'Step ' + step);
      $('#bundleGuideLead', root).textContent = lead;
      $('#bundleGuideText', root).innerHTML = html;
      const b = $('#btnCut', root);
      if (b) b.classList.toggle('attention', attn === 'btnCut');
      guideNote.classList.remove('flash'); void guideNote.offsetWidth; guideNote.classList.add('flash');
    }
    function allParts() {
      const need = ['bundle-mucus', 'bundle-egg', 'bundle-sperm',
        'sperm-head', 'sperm-mid', 'sperm-tail', 'sperm-acrosome'];
      return need.every(k => State.parts && State.parts[k]);
    }
    function guide() {
      if (allParts()) {
        setGuide(3,
          pick('看完了，去答题', 'All seen — take the quiz'),
          pick('三层结构和精子的四个部位都看过了。想巩固，就点下面的<b>「结构看懂了？来答题」</b>。', 'You have seen all three layers and all four sperm parts. To consolidate, tap <b>"take the quiz"</b> below.'),
          null);
      } else if (cut) {
        setGuide(2,
          pick('逐层点开', 'Explore layer by layer'),
          pick('从外到内<b>点黏液膜、卵细胞、中央精子团</b>；再点<b>「放大看一个精子」</b>，观察<b>头、中段、鞭毛、顶体和囊泡</b>。', 'From outside in, <b>tap the mucus coat, the egg and the central sperm mass</b>. Then tap <b>"Zoom in on one sperm"</b> and observe its <b>head, midpiece, flagellum, acrosome and vesicles</b>.'),
          null);
      } else {
        setGuide(1,
          pick('先切开精卵束', 'Cut the bundle open first'),
          pick('海面漂着一个小粉球。<b>点「切开看看」</b>，瞧瞧里面有什么。', 'A small pink ball drifts at the surface. <b>Tap "Cut it open"</b> to see what is inside.'),
          'btnCut');
      }
    }

    // 生成卵环
    const ring = $('#eggRing', root);
    const R = 104;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const cx = 180 + Math.cos(a) * R;
      const cy = 180 + Math.sin(a) * R;
      ring.insertAdjacentHTML('beforeend', `
        <g class="hotspot" data-part="egg">
          <circle class="hs-ring" cx="${cx}" cy="${cy}" r="22" fill="url(#eggG)" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/>
          <circle cx="${cx - 6}" cy="${cy - 6}" r="4" fill="#fff" opacity=".45"/>
        </g>`);
    }

    // 精子小点
    const dots = $('#spermDots', root);
    let html = '';
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 46;
      html += `<circle cx="${180 + Math.cos(a) * r}" cy="${180 + Math.sin(a) * r}" r="1.6" fill="#fff" opacity="${.35 + Math.random() * .5}"/>`;
    }
    dots.innerHTML = html;

    function cutOpen() {
      if (cut) return;
      cut = true;
      cover.classList.add('gone');
      svg.classList.remove('hidden');
      setTimeout(() => { cover.style.display = 'none'; }, 400);
      collect('bundle-cut', 300, '切开精卵束');
      info.innerHTML = `
        <p class="kicker">剖面图</p>
        <h3>三层结构</h3>
        <p>从外到内：黏液外膜、卵细胞、精子团。点一点每一层。</p>
        <div class="detail-grid" style="margin-top:16px">
          <button data-jump="mucus">黏液外膜</button>
          <button data-jump="egg">卵细胞</button>
          <button data-jump="sperm">精子团</button>
        </div>`;
      $$('[data-jump]', info).forEach(b => b.addEventListener('click', () => showPart(b.dataset.jump)));
      guide();
    }

    function showPart(part) {
      $$('.hotspot', svg).forEach(h => h.classList.toggle('active', h.dataset.part === part));
      if (part === 'mucus') {
        info.innerHTML = `
          <p class="kicker">第 1 层</p>
          <h3>黏液外膜</h3>
          <p>珊瑚虫分泌的糖蛋白黏液，把精子和卵子粘成一束。它在上升途中保护配子，到了海面才破裂。</p>
          <ul>
            <li>厚度只有几微米</li>
            <li>破裂后，精子才被海水稀释、激活</li>
            <li>浮力主要来自卵里的蜡酯，不是黏液</li>
          </ul>
          <div class="part-actions">
            <button class="btn" data-jump="egg">下一层：卵细胞 →</button>
            <button class="btn ghost" data-jump="sperm">看精子团</button>
          </div>`;
        collect('bundle-mucus', 300, '黏液外膜');
      }
      if (part === 'egg') {
        info.innerHTML = `
          <p class="kicker">第 2 层</p>
          <h3>卵细胞</h3>
          <p>卵细胞排在外围，一个束里有几枚到十几枚。每颗直径约 0.2–1 毫米，里面塞满卵黄和脂滴。</p>
          <ul>
            <li>卵黄 = 胚胎的口粮</li>
            <li>脂滴 = 浮力，也是后期幼虫的燃料</li>
            <li>颜色因种而异：橙、粉、浅褐</li>
          </ul>
          <div class="part-actions">
            <button class="btn primary" data-module="egg">看卵细胞的装备 →</button>
            <button class="btn ghost" data-jump="sperm">看精子团</button>
          </div>`;
        collect('bundle-egg', 300, '卵细胞');
      }
      if (part === 'sperm') {
        info.innerHTML = `
          <p class="kicker">第 3 层</p>
          <h3>精子团</h3>
          <p>精子被挤在正中央，成百上千个。它们在这里是静止的，要等海水稀释、靠近同种卵子才会被激活。</p>
          <div class="part-actions">
            <button class="btn primary" id="btnSpermZoom">🔬 放大看一个精子</button>
            <button class="btn" id="btnCount">🔢 数一数</button>
            <button class="btn" id="btnSize">📏 大小对比</button>
            <button class="btn" id="btnRace">🏊 游泳比赛</button>
          </div>`;
        collect('bundle-sperm', 300, '精子团');
        $('#btnSpermZoom', info).addEventListener('click', showSperm);
        $('#btnCount', info).addEventListener('click', countEgg);
        $('#btnSize', info).addEventListener('click', sizeEgg);
        $('#btnRace', info).addEventListener('click', raceEgg);
        checkDone();
      }
      guide();
    }

    function showSperm() {
      info.innerHTML = `
        <p class="kicker">精子特写 · 全长 10–15 微米</p>
        <div class="sperm-stage">
          <svg class="sperm-svg" viewBox="0 0 360 200">
            <defs>
              <linearGradient id="headG" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#eafcff"/><stop offset="100%" stop-color="#9fd8ea"/>
              </linearGradient>
            </defs>
            <path d="M118 100 C140 84 158 116 178 100 C198 84 216 116 236 100 C256 84 274 116 294 100"
              stroke="#bfe9ff" stroke-width="3" fill="none" stroke-linecap="round"/>
            <ellipse cx="86" cy="100" rx="30" ry="21" fill="url(#headG)"/>
            <ellipse cx="86" cy="100" rx="17" ry="13" fill="#7fb8cc" opacity=".55"/>
            <rect x="112" y="92" width="26" height="16" rx="7" fill="#8fe0d0"/>
            <circle cx="120" cy="96" r="2.4" fill="#0b2637"/>
            <circle cx="128" cy="96" r="2.4" fill="#0b2637"/>
            <circle cx="54" cy="92" r="3.4" fill="#ffd166"/>
            <circle cx="50" cy="103" r="2.6" fill="#ffd166"/>
            <circle cx="55" cy="110" r="2" fill="#ffd166"/>
            <text x="86" y="150" text-anchor="middle" class="sperm-label">头部（核）</text>
            <text x="125" y="80" text-anchor="middle" class="sperm-label">中段</text>
            <text x="230" y="130" text-anchor="middle" class="sperm-label">鞭毛</text>
            <text x="54" y="130" text-anchor="middle" class="sperm-label">顶体囊泡</text>
          </svg>
        </div>
        <p class="small muted">点下面的部位，看看它做什么。</p>
        <div class="detail-grid" id="spermParts">
          <button data-p="head">头部</button>
          <button data-p="mid">中段</button>
          <button data-p="tail">鞭毛</button>
          <button data-p="acrosome">顶体囊泡</button>
        </div>
        <div id="spermInfo" style="margin-top:14px"></div>
        <div class="part-actions"><button class="btn ghost" id="backBundle">← 回到精卵束</button></div>`;
      $('#backBundle', info).addEventListener('click', () => showPart('sperm'));
      $$('#spermParts button', info).forEach(b => b.addEventListener('click', () => {
        const key = b.dataset.p;
        b.classList.add('done');
        $('#spermInfo', info).innerHTML = SPERM_PARTS[key].html;
        collect('sperm-' + key, 300, SPERM_PARTS[key].name);
        checkDone();
        guide();
      }));
    }

    function countEgg() {
      openModal(`
        <p class="kicker">彩蛋 · 数量</p>
        <h2>一束里有多少精子？</h2>
        <p style="font-size:40px;font-weight:700;color:#ff9db1;margin:14px 0">500 – 1,000+</p>
        <p>精子做得便宜：结构简单、数量巨大、寿命只有几小时。珊瑚的策略是用数量堆出受精率。</p>
        <div class="modal-actions"><button class="btn primary" data-close>哇</button></div>
      `);
      discover('bundle-count', '精子数量', '一个精卵束里可以有成百上千个精子。', 50);
    }

    function sizeEgg() {
      const rows = [
        ['精子', '0.012 毫米', 10],
        ['卵细胞', '0.5 毫米', 46],
        ['精卵束', '1 毫米', 92],
        ['一粒米', '6 毫米', 180],
        ['小朋友的手指', '15 毫米', 260]
      ];
      openModal(`
        <p class="kicker">彩蛋 · 尺度</p>
        <h2>到底有多小？</h2>
        <div class="compare-row">
          ${rows.map(r => `<div class="compare-item">
            <div class="bar" style="width:54px;height:${r[2]}px"></div>
            <div style="color:#e9f6fb;font-size:12px">${r[0]}</div>
            <div>${r[1]}</div>
          </div>`).join('')}
        </div>
        <p class="small muted">按比例夸张示意。真实的精卵束只有一粒芝麻那么大。</p>
        <div class="modal-actions"><button class="btn primary" data-close>继续</button></div>
      `, { wide: true });
      discover('bundle-size', '尺度对比', '精子约 0.012 毫米，精卵束约 1 毫米。', 50);
    }

    function raceEgg() {
      stopRace();
      openModal(`
        <p class="kicker">彩蛋 · 趋化</p>
        <h2>精子游泳比赛</h2>
        <p>卵子会往水里释放化学引诱物，浓度从卵向四周递减。<br>精子一开始只是乱转，闻到味道后才会调头，顺着浓度梯度直线冲刺。</p>
        <div class="race-track" id="raceTrack">
          <div class="race-grad" aria-hidden="true"></div>
          <span class="race-flag">起点 · 浓度低</span>
          <span class="race-flag right">卵子 · 浓度最高</span>
          <div class="race-egg" id="raceEgg"></div>
        </div>
        <div class="race-result" id="raceResult">准备……</div>
        <div class="modal-actions"><button class="btn primary" id="raceGo">开始比赛</button></div>
      `);
      const track = $('#raceTrack');
      const eggEl = $('#raceEgg');
      const go = $('#raceGo');
      const out = $('#raceResult');
      if (!track || !go || !out) return;

      const spermers = [];
      for (let i = 0; i < 5; i++) {
        const el = document.createElement('div');
        el.className = 'race-sperm';
        el.style.top = (26 + i * 34) + 'px';
        el.innerHTML = `<svg viewBox="0 0 44 18" aria-hidden="true">
          <path class="tail" d="M1 9 q6 -8 11 0 q5 8 11 0"/>
          <ellipse class="head" cx="30" cy="9" rx="6.4" ry="5"/>
        </svg>`;
        track.appendChild(el);
        spermers.push({
          el,
          phase: Math.random() * Math.PI * 2,
          wob: 12 + Math.random() * 10,
          delay: -(Math.random() * 0.4)
        });
        el.querySelector('.tail').style.animationDelay = (-Math.random() * 0.4) + 's';
      }

      let ended = false;
      let running = false;

      go.addEventListener('click', () => {
        if (running) return;                // 正在比赛中（计时器结束后仍在摆动，不能只看 timer）
        if (ended) { raceEgg(); return; }   // 已结束 → 重开一局
        running = true;
        go.disabled = true;
        go.textContent = '比赛中……';
        out.textContent = '它们先原地绕圈，试着找方向……';

        const W = track.clientWidth;
        const targetX = Math.max(120, W - 104);
        const winner = Math.floor(Math.random() * spermers.length);
        const finish = 3400 + Math.random() * 500;
        const fins = spermers.map((_, i) =>
          i === winner ? finish : finish * (1.14 + Math.random() * 0.3)
        );
        const start = performance.now();
        let arrived = false;

        raceTimer = setInterval(() => {
          const modal = document.getElementById('modal');
          if (!modal || !modal.classList.contains('open') || !document.body.contains(track)) {
            stopRace();
            return;
          }
          const t = performance.now() - start;

          spermers.forEach((s, i) => {
            const ratio = Math.min(1, t / fins[i]);
            // 先慢后快：前期绕圈探路，后期直线冲刺
            const p = Math.pow(ratio, 2.3);
            const x = arrived ? (s.lastX || 0) : p * targetX;
            s.lastX = x;
            // 到达后其余精子仍在原地小幅摆动，表示“还在找方向”
            const amp = arrived ? 5 : s.wob * (1 - p);
            const y = Math.sin(t / 240 + s.phase) * amp;
            s.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          });

          if (!arrived) {
            if (t > 900 && t < 1700) out.textContent = '有一条闻到了味道，正在调头……';
            else if (t >= 1700) out.textContent = '它锁定方向，开始直线冲刺——';
          }

          if (!arrived && t >= finish) {
            arrived = true;
            ended = true;
            running = false;
            const w = spermers[winner];
            w.el.classList.add('win');
            if (eggEl) eggEl.classList.add('hit');
            out.innerHTML = langIsEn()
              ? `🏁 <b>Sperm #${winner + 1}</b> arrives first (${(finish / 1000).toFixed(1)} s) — the others are still circling, no scent.<br>
              <span style="color:#8fb3c4">On a real reef it is not one sperm but thousands, all at once.</span>`
              : `🏁 <b>第 ${winner + 1} 条</b>先抵达（${(finish / 1000).toFixed(1)} 秒）——其余的还在原地打转，没闻到。<br>
              <span style="color:#8fb3c4">真实海面里不是一条，是成千上万条一起冲。</span>`;
            discover('bundle-race', '精子比赛', '精子靠化学趋化找到卵子，不是随机乱游。', 100);
            if (document.body.contains(go)) {
              go.disabled = false;
              go.textContent = '再赛一次';
            }
          }
        }, 33);
      });
    }

    function stopRace() {
      if (raceTimer) { clearInterval(raceTimer); raceTimer = null; }
    }

    function checkDone() {
      const need = ['bundle-mucus', 'bundle-egg', 'bundle-sperm',
        'sperm-head', 'sperm-mid', 'sperm-tail', 'sperm-acrosome'];
      if (need.every(k => State.parts && State.parts[k])) {
        if (!State.parts['bundle-all']) {
          State.parts['bundle-all'] = true;
          saveState();
          addMoney(500);
          markDone('bundle');
        }
      }
    }

    if ($('#btnCut', root)) $('#btnCut', root).addEventListener('click', cutOpen);
    $$('.hotspot', svg).forEach(h => h.addEventListener('click', () => {
      if (!cut) return cutOpen();
      showPart(h.dataset.part);
    }));
    guide();
  }
};

function bundleOrbSVG() {
  return `<svg viewBox="0 0 200 200" width="150" height="150">
    <defs>
      <radialGradient id="orbG" cx="35%" cy="30%">
        <stop offset="0" stop-color="#ffe6ec"/>
        <stop offset="55%" stop-color="#ff9db1"/>
        <stop offset="100%" stop-color="#e8607f"/>
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="62" fill="url(#orbG)" opacity=".28"/>
    <circle cx="100" cy="100" r="52" fill="url(#orbG)"/>
    <circle cx="84" cy="82" r="10" fill="#fff" opacity=".28"/>
    <circle cx="118" cy="116" r="6" fill="#ffd9e1" opacity=".5"/>
    <circle cx="110" cy="78" r="4" fill="#ffd9e1" opacity=".55"/>
  </svg>`;
}

const SPERM_PARTS = {
  head: {
    name: '头部',
    html: `<h4 style="font-size:13px;margin-bottom:6px">头部</h4>
      <p style="font-size:12.5px;line-height:1.85;color:#8fb3c4">几乎只是一个高度浓缩的细胞核。DNA 被压得很紧，为的是减小体积、降低游动阻力。</p>`
  },
  mid: {
    name: '中段',
    html: `<h4 style="font-size:13px;margin-bottom:6px">中段</h4>
      <p style="font-size:12.5px;line-height:1.85;color:#8fb3c4">只有 5–6 个线粒体，负责给鞭毛供能。任务只是短距离冲刺，不需要像哺乳动物精子那样囤几十个。</p>`
  },
  tail: {
    name: '鞭毛',
    html: `<h4 style="font-size:13px;margin-bottom:6px">鞭毛</h4>
      <p style="font-size:12.5px;line-height:1.85;color:#8fb3c4">一根标准的 9+2 微管轴丝，长约 9–10 微米。靠它摆动前进。</p>`
  },
  acrosome: {
    name: '顶体囊泡',
    html: `<h4 style="font-size:13px;margin-bottom:6px">顶体囊泡</h4>
      <p style="font-size:12.5px;line-height:1.85;color:#8fb3c4">珊瑚精子没有典型顶体，只有几个高尔基体来源的小囊泡。它不靠"打洞"受精，而是靠分子识别。</p>`
  }
};
