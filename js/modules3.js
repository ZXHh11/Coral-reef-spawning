/* ============================================================
   modules3.js — 深浅水 / 满月 / 防晒霜 / 题库 / 模块表
   ============================================================ */

/* ============================================================
   板块 5：浅水 vs 深水
   ============================================================ */
const DEPTH = {
  icon: '☀️',
  kicker: '板块 5 · 小实验',
  title: '浅水 vs 深水：防晒大作战',
  desc: '同样受紫外线照射，为什么浅水的卵活得更久？',

  render() {
    return `
    <div class="scene-note" id="depthNote">
      <div class="sn-head">
        <span class="sn-badge" id="depthNoteBadge">${pick('第 1 步', 'Step 1')}</span>
        <span class="sn-lead" id="depthNoteLead">${pick('先跑对照组', 'Run the control first')}</span>
      </div>
      <p class="sn-text" id="depthNoteText">${pick('先别开紫外线。点「开始实验」，看关灯时两批卵是不是都活着，作为对照。', 'Leave UV off. Tap "Run experiment" to see whether both batches survive in the dark — that is your control.')}</p>
    </div>

    <div class="depth-layout">
      <div class="depth-stage">
        <div class="tank" id="tankShallow">
          <div class="uv"></div>
          <div class="tank-label"><b>浅水 · 3 米</b><span>MAA 高</span></div>
          <div class="eggs-field" id="eggsShallow"></div>
          <div class="maa">防晒物质 MAA<b>高</b>
            <div class="maa-bar"><i style="width:95%"></i></div>
          </div>
        </div>
        <div class="tank deep" id="tankDeep">
          <div class="uv"></div>
          <div class="tank-label"><b>深水 · 24 米</b><span>MAA 低</span></div>
          <div class="eggs-field" id="eggsDeep"></div>
          <div class="maa">防晒物质 MAA<b>低</b>
            <div class="maa-bar"><i style="width:32%"></i></div>
          </div>
        </div>
      </div>

      <div class="panel result-panel">
        <h3>紫外线实验</h3>
        <p>把两批卵同时放到海面，接受同样的紫外线。看看谁撑得住。</p>
        <div class="result-row"><span>紫外线</span><b id="uvState">关闭</b></div>
        <div class="result-row"><span>浅水卵存活</span><b id="resShallow">—</b></div>
        <div class="result-row"><span>深水卵存活</span><b id="resDeep">—</b></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
          <button class="btn" id="btnUV">打开紫外线</button>
          <button class="btn primary" id="btnRun">开始实验</button>
        </div>
        <p class="small muted" style="margin-top:4px">简化模拟，比例参考 MAA 深度差异研究。</p>
        <button class="btn ghost" id="btnResetTank" style="align-self:flex-start">重置卵</button>
      </div>
    </div>

    <div class="note">
      <b>结论：</b>浅水母体的卵，MAA 更多，在强紫外下存活率更高。
      这也意味着——<b>礁区补充的新个体，多半来自浅水母体</b>。
      而浅水，恰恰是最容易受变暖冲击的地方。
    </div>
    ${quizCTA('depth', '实验结果记住了？来答题')}`;
  },

  init(root) {
    const shallowField = $('#eggsShallow', root);
    const deepField = $('#eggsDeep', root);
    const tankS = $('#tankShallow', root);
    const tankD = $('#tankDeep', root);
    const note = $('#depthNote', root);
    let uvOn = false;
    let ranUV = false;
    let ranDark = false;
    let busy = false;

    /* ---- 引导：三步走，当前该按的按钮会呼吸高亮 ---- */
    function setGuide(step, lead, html, attn) {
      $('#depthNoteBadge', root).textContent = pick('第 ' + step + ' 步', 'Step ' + step);
      $('#depthNoteLead', root).textContent = lead;
      $('#depthNoteText', root).innerHTML = html;
      ['btnUV', 'btnRun'].forEach(k => {
        const b = $('#' + k, root);
        if (b) b.classList.toggle('attention', k === attn);
      });
      note.classList.remove('flash'); void note.offsetWidth; note.classList.add('flash');
    }
    function guide() {
      if (ranUV) {
        setGuide(3,
          pick('对比完成 · 去答题', 'Compared — take the quiz'),
          pick('你已经看过开灯和关灯两组。想巩固，就点下面的<b>「实验结果记住了？来答题」</b>。', 'You have both runs, with and without UV. To consolidate, tap <b>"take the quiz"</b> below.'),
          null);
      } else if (ranDark) {
        setGuide(2,
          pick('再开紫外线跑一次', 'Now run it with UV'),
          pick('对照组完成：关灯时两批卵几乎都活。接着<b>点「打开紫外线」</b>，再点「开始实验」，比较差距。', 'Control done: in the dark both batches nearly all survive. Now <b>tap "Turn on UV"</b> and run again to compare.'),
          'btnUV');
      } else {
        setGuide(1,
          pick('先跑对照组', 'Run the control first'),
          pick('先别开紫外线。<b>点「开始实验」</b>，看关灯时两批卵是不是都活着，作为对照。', 'Leave UV off. <b>Tap "Run experiment"</b> to see whether both batches survive in the dark — that is your control.'),
          'btnRun');
      }
    }

    function fill(field, n) {
      field.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const d = document.createElement('div');
        d.className = 'egg-dot';
        field.appendChild(d);
      }
      return Array.from(field.children);
    }

    function reset() {
      if (busy) return;
      fill(shallowField, 48);
      fill(deepField, 48);
      $('#resShallow', root).textContent = '—';
      $('#resDeep', root).textContent = '—';
      tankS.classList.remove('uv-on');
      tankD.classList.remove('uv-on');
      uvOn = false;
      $('#uvState', root).textContent = pick('关闭', 'Off');
      $('#btnUV', root).textContent = pick('打开紫外线', 'Turn on UV');
    }

    function run() {
      if (busy) return;
      const shallowEggs = $$('.egg-dot', shallowField);
      const deepEggs = $$('.egg-dot', deepField);
      shallowEggs.forEach(e => e.classList.remove('dead'));
      deepEggs.forEach(e => e.classList.remove('dead'));

      const sRate = uvOn ? 0.88 : 0.98;
      const dRate = uvOn ? 0.44 : 0.97;
      busy = true;

      shallowEggs.forEach((e, i) => {
        if (Math.random() > sRate) setTimeout(() => e.classList.add('dead'), 300 + i * 18);
      });
      deepEggs.forEach((e, i) => {
        if (Math.random() > dRate) setTimeout(() => e.classList.add('dead'), 300 + i * 18);
      });

      setTimeout(() => {
        const sAlive = shallowEggs.filter(e => !e.classList.contains('dead')).length;
        const dAlive = deepEggs.filter(e => !e.classList.contains('dead')).length;
        $('#resShallow', root).textContent = sAlive + ' / 48 · ' + Math.round(sAlive / 48 * 100) + '%';
        $('#resDeep', root).textContent = dAlive + ' / 48 · ' + Math.round(dAlive / 48 * 100) + '%';
        busy = false;

        if (uvOn) {
          if (!ranUV) {
            ranUV = true;
            collect('depth-first', 200, '第一次紫外线实验');
          }
          if (!State.parts['depth-uv']) {
            State.parts['depth-uv'] = true;
            saveState();
            addMoney(100);
            toast('☀️ 紫外线开着：深水卵死得明显更多');
          }
          if (ranDark && !State.parts['depth-all']) {
            State.parts['depth-all'] = true;
            saveState();
            addMoney(500);
            markDone('depth');
          }
        } else {
          if (!ranDark) {
            ranDark = true;
            collect('depth-dark', 200, '关灯对照组');
            toast('🌑 没有紫外线，两批卵几乎都活着');
          }
          if (ranUV && !State.parts['depth-all']) {
            State.parts['depth-all'] = true;
            saveState();
            addMoney(500);
            markDone('depth');
          }
        }

        if (uvOn && dAlive < sAlive - 10) {
          discover('depth-gap', '防晒的差距', '同样强紫外下，浅水卵的存活率明显高于深水卵。', 100);
        }
        guide();
      }, 1500);
    }

    $('#btnUV', root).addEventListener('click', () => {
      uvOn = !uvOn;
      tankS.classList.toggle('uv-on', uvOn);
      tankD.classList.toggle('uv-on', uvOn);
      $('#uvState', root).textContent = uvOn ? pick('开', 'On') : pick('关闭', 'Off');
      $('#btnUV', root).textContent = uvOn ? pick('关闭紫外线', 'Turn off UV') : pick('打开紫外线', 'Turn on UV');
    });

    $('#btnRun', root).addEventListener('click', run);
    $('#btnResetTank', root).addEventListener('click', reset);

    fill(shallowField, 48);
    fill(deepField, 48);
    guide();
  }
};

/* ============================================================
   板块 6：为什么是满月
   ============================================================ */
const MOON = {
  icon: '🌕',
  kicker: '板块 6 · 月相',
  title: '为什么是满月之后？',
  desc: '月亮不只是照亮海面，它还是珊瑚的同步时钟。',

  render() {
    return `
    <div class="scene-note" id="moonNoteGuide">
      <div class="sn-head">
        <span class="sn-badge" id="moonGuideBadge">${pick('第 1 步', 'Step 1')}</span>
        <span class="sn-lead" id="moonGuideLead">${pick('拖动滑杆找窗口', 'Drag to find the window')}</span>
      </div>
      <p class="sn-text" id="moonGuideText">${pick('拖动「满月之后第几晚」的滑杆，看看月光和潮差怎么变。找出<b>产卵窗口是哪几晚</b>（答案和主实验一致：第 2–6 晚）。然后<b>点日历上的 3、7、9</b>，那里藏着线索。', 'Drag the "nights after full moon" slider and watch the moonlight and tide. Find <b>which nights are the spawning window</b> — same as the main lab: nights 2–6. Then <b>tap 3, 7 and 9</b> on the calendar for clues.')}</p>
    </div>

    <div class="moon-layout">
      <div class="moon-hero">
        <div class="big-moon" id="bigMoon"></div>
        <div class="moon-caption" id="moonCap">${pick('满月当天 · 潮差最大', 'Full moon · largest tidal range')}</div>
        <div class="tide-box" style="width:100%">
          <div class="tide-track"><i id="tideBar"></i></div>
          <div class="tide-labels"><span>潮差小 · 水流缓</span><span>潮差大</span></div>
        </div>
      </div>

      <div class="panel">
        <h3>满月不是开关，是时钟</h3>
        <p>满月前，月光一夜夜变亮，珊瑚用体内的光敏蛋白"对表"。等到满月之后，月光开始变弱，产卵的窗口打开。</p>
        <div class="ctrl" style="margin-top:14px">
          <div class="ctrl-head"><label>满月之后第几晚</label><span id="moonDay">${pick('满月当晚', 'Full-moon night')}</span></div>
          <input type="range" id="moonSlider" min="0" max="14" step="1" value="0">
        </div>
        <div class="cal-strip" id="calStrip"></div>
        <div class="note" id="moonNote">${pick('满月当天潮差最大、水流最急。精卵束容易被冲散，所以珊瑚会再等几晚。', 'On full moon the tidal range is largest and the current strongest. Bundles get torn apart, so corals wait a few more nights.')}</div>
      </div>
    </div>

    <div class="two-col" style="margin-top:20px">
      <div class="card">
        <p class="kicker">两个作用</p>
        <h3>光对表，潮水选日子</h3>
        <ul style="margin:12px 0 0 18px;font-size:13px;line-height:2;color:#8fb3c4">
          <li><b style="color:#fff">月光</b>：满月前逐渐增强，作为同步信号，让整片礁区对到同一晚。</li>
          <li><b style="color:#fff">潮汐</b>：满月后进入小潮期，潮差变小、水流变缓，精卵才能在海面停留、混合。</li>
        </ul>
      </div>
      <div class="card">
        <p class="kicker">一个反例</p>
        <h3>新月也会产卵，但不是大爆发</h3>
        <p>少数种类会在新月前后产卵。但规模最大的"大产卵"，通常锚定在满月之后的 2–6 晚。</p>
        <button class="btn" style="margin-top:12px" id="btnNewMoon">如果改成新月会怎样？</button>
      </div>
    </div>
    ${quizCTA('moon', '月相搞懂了？来答题')}`;
  },

  init(root) {
    let day = 0;
    const guideNote = $('#moonNoteGuide', root);

    /* ---- 引导：拖动看变化 → 点 3/7/9 收线索 → 答题 ---- */
    function setGuide(step, lead, html) {
      $('#moonGuideBadge', root).textContent = pick('第 ' + step + ' 步', 'Step ' + step);
      $('#moonGuideLead', root).textContent = lead;
      $('#moonGuideText', root).innerHTML = html;
      guideNote.classList.remove('flash'); void guideNote.offsetWidth; guideNote.classList.add('flash');
    }
    const clueKeys = ['moon-delay', 'moon-neap', 'moon-edge'];
    const clueDay = { 3: 'moon-delay', 7: 'moon-neap', 9: 'moon-edge' };
    function refreshClues() {
      $$('#calStrip .cal-day.clue', root).forEach(el =>
        el.classList.toggle('got', !!State.eggs[clueDay[Number(el.dataset.d)]]));
    }
    function guide() {
      refreshClues();
      const got = clueKeys.filter(k => State.eggs[k]).length;
      if (got >= clueKeys.length) {
        setGuide(3,
          pick('线索齐了 · 去答题', 'All clues found — take the quiz'),
          pick('三条线索都收齐了。想巩固，就点下面的<b>「月相搞懂了？来答题」</b>。', 'All three clues found. To consolidate, tap <b>"take the quiz"</b> below.'));
      } else if (day > 0) {
        setGuide(2,
          pick('点日历上的 3、7、9', 'Tap days 3, 7 and 9'),
          pick('滑杆已经动了。现在<b>点日历上的 3、7、9</b> 三晚，各有线索；把三条都收齐，这个板块就完成了。', 'You have moved the slider. Now <b>tap nights 3, 7 and 9</b> on the calendar — each hides a clue. Collect all three to finish.'));
      } else {
        setGuide(1,
          pick('拖动滑杆找窗口', 'Drag to find the window'),
          pick('把「满月之后第几晚」的滑杆，从第 0 晚拖到第 9 晚，看月光和潮差怎么变。接着<b>点日历上的 3、7、9</b>，那里藏着线索。', 'Drag the "nights after full moon" slider from night 0 to 9 and watch the moonlight and tide. Then <b>tap nights 3, 7 and 9</b> on the calendar — the clues are there.'));
      }
    }

    function tideValue(d) {
      return Math.abs(Math.cos(Math.PI * d / 14.8));
    }

    function label(d) {
      if (d === 0) return pick('满月当晚 · 潮差最大', 'Full-moon night · largest tidal range');
      if (d === 1) return pick('满月后第 1 晚 · 窗口还没开', 'Night 1 after full moon · window not open yet');
      if (d >= 2 && d <= 6) return pick('满月后第 ' + d + ' 晚 · 产卵窗口内', 'Night ' + d + ' after full moon · in the spawning window');
      if (d === 7) return pick('满月后第 7 晚 · 下弦，潮差最小', 'Night 7 after full moon · last quarter, smallest tidal range');
      return pick('满月后第 ' + d + ' 晚 · 窗口已过', 'Night ' + d + ' after full moon · window passed');
    }

    function paint() {
      $('#bigMoon', root).innerHTML = moonSVG(day);
      $('#moonDay', root).textContent = day === 0 ? pick('满月当晚', 'Full-moon night') : pick('第 ' + day + ' 晚', 'Night ' + day + ' after full moon');
      $('#tideBar', root).style.width = Math.round(tideValue(day) * 100) + '%';
      let cap = label(day);
      if (day === 7) cap = pick('满月后第 7 晚 · 下弦 · 潮差最小，窗口已过', 'Night 7 after full moon · last quarter · smallest range, window passed');
      $('#moonCap', root).textContent = cap;

      const clueDay = { 3: 'moon-delay', 7: 'moon-neap', 9: 'moon-edge' };
      $$('#calStrip .cal-day', root).forEach(el => {
        const d = Number(el.dataset.d);
        el.classList.toggle('sel', d === day);
        el.classList.toggle('full', d === 0);
        el.classList.toggle('win', d >= 1 && d <= 9 && d !== day && !clueDay[d]);
        if (clueDay[d]) el.classList.add('clue');
      });

      const note = $('#moonNote', root);
      if (day === 0) {
        note.innerHTML = pick('满月当天潮差最大、水流最急。精卵束容易被冲散，所以珊瑚会再等几晚。', 'On full moon the tidal range is largest and the current strongest. Bundles get torn apart, so corals wait a few more nights.');
      } else if (day >= 1 && day <= 6) {
        note.innerHTML = pick('第 <b>' + day + '</b> 晚：月光还够亮，潮差在变小。这是产卵窗口的前半段。', 'Night <b>' + day + '</b>: moonlight still bright, the range shrinking. First half of the spawning window.');
      } else if (day === 7) {
        note.innerHTML = pick('第 <b>7</b> 晚：下弦，潮差最小、水流最缓。精卵束最容易在海面停留、混合。', 'Night <b>7</b>: last quarter, smallest range and slowest current. Bundles linger and mix at the surface.');
      } else {
        note.innerHTML = pick('第 <b>' + day + '</b> 晚：产卵窗口已经过去（窗口是第 2–6 晚）。即使潮水更安静，大多数珊瑚也不会再产卵，下一次要等下一个满月。', 'Night <b>' + day + '</b>: the spawning window has passed (it is nights 2–6). Even if the water calms, most corals will not spawn again — wait for the next full moon.');
      }

      if (day === 3) discover('moon-delay', '为什么不选满月当天', '满月当天潮差最大、水流最急，精卵束容易被冲散。', 50);
      if (day === 7) discover('moon-neap', '小潮', '满月后约一周是下弦，潮差最小、水流最缓。', 50);
      if (day === 9) discover('moon-edge', '窗口已过', '满月后第 9 晚，产卵窗口（第 2–6 晚）早已关闭。', 50);
      if (clueKeys.every(k => State.eggs[k]) && !State.parts['moon-all']) {
        State.parts['moon-all'] = true;
        saveState();
        addMoney(500);
        markDone('moon');
      }
      guide(); // guide 内部会刷新线索日的收集状态
    }

    $('#calStrip', root).innerHTML = Array.from({ length: 15 }, (_, d) =>
      `<button class="cal-day" data-d="${d}">${d}</button>`).join('');

    $$('#calStrip .cal-day', root).forEach(el => el.addEventListener('click', () => {
      day = Number(el.dataset.d);
      $('#moonSlider', root).value = day;
      paint();
    }));

    $('#moonSlider', root).addEventListener('input', e => {
      day = Number(e.target.value);
      paint();
    });

    $('#btnNewMoon', root).addEventListener('click', () => {
      openModal(`
        <p class="kicker">反例</p>
        <h2>新月也能产卵，但规模不同</h2>
        <p>新月同样有大潮。少数珊瑚会在新月前后产卵，但那种"整片礁区同一夜"的大爆发，通常发生在满月之后。</p>
        <p>原因之一是：满月前那段逐渐变亮的月光，是更稳定的同步信号。所有珊瑚都能"看见"它。</p>
        <div class="modal-actions"><button class="btn primary" data-close>明白了</button></div>
      `);
      discover('moon-new', '新月的例外', '少数珊瑚在新月产卵，但大爆发通常在满月后。', 50);
    });

    paint();
  }
};

/* ============================================================
   板块 7：防晒霜与珊瑚 —— 压力模拟（不是答题）
   ============================================================ */
const PREPS = {
  shirt:    { zh: '穿防晒衣', en: 'Rash guard',  sun: 0 },
  mineral:  { zh: '矿物防晒', en: 'Mineral SPF', sun: 0.45 },
  chemical: { zh: '化学防晒', en: 'Chemical SPF', sun: 1 },
  none:     { zh: '不涂',     en: 'Nothing',     sun: 0 }
};

function sunReefSVG() {
  return `<svg class="sun-reef" viewBox="0 0 420 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="sunSea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d4a68"/>
        <stop offset="100%" stop-color="#04121e"/>
      </linearGradient>
    </defs>
    <rect width="420" height="260" fill="url(#sunSea)"/>
    <g class="sun-rays" stroke="#bfe9ff" stroke-width="10" opacity=".06">
      <line x1="70" y1="0" x2="110" y2="260"/>
      <line x1="190" y1="0" x2="214" y2="260"/>
      <line x1="300" y1="0" x2="330" y2="260"/>
    </g>
    <path d="M0 218 Q60 200 122 212 T244 204 T420 214 L420 260 L0 260Z" fill="#0a2131"/>
    <g class="sun-coral c-a" stroke-linecap="round" fill="none">
      <path d="M98 216 C94 178 72 166 62 138" stroke-width="12"/>
      <path d="M68 170 C58 160 50 154 42 144" stroke-width="8"/>
      <path d="M114 218 C120 180 138 168 136 136" stroke-width="11"/>
      <path d="M130 216 C142 190 160 182 170 160" stroke-width="9"/>
      <path d="M138 176 C148 170 156 168 164 166" stroke-width="6"/>
    </g>
    <g class="sun-coral c-b" stroke-linecap="round" fill="none">
      <path d="M236 220 C232 182 210 172 200 146" stroke-width="11"/>
      <path d="M202 178 C192 168 186 162 180 152" stroke-width="7"/>
      <path d="M252 220 C258 184 276 172 274 142" stroke-width="10"/>
      <path d="M266 218 C278 194 296 186 306 166" stroke-width="8"/>
    </g>
    <g class="sun-coral c-c" stroke-linecap="round" fill="none">
      <path d="M344 220 L344 176" stroke-width="10"/>
      <path d="M344 186 C330 172 322 162 316 148" stroke-width="6"/>
      <path d="M344 182 C346 164 344 150 342 138" stroke-width="6"/>
      <path d="M344 186 C358 172 366 162 372 148" stroke-width="6"/>
    </g>
    <g class="sun-fish" fill="#8ee0ee" opacity=".5">
      <path d="M64 78 q11 -7 22 0 q-11 7 -22 0z"/>
      <path d="M86 78 l8 -5 v10z"/>
      <path d="M330 96 q9 -6 18 0 q-9 6 -18 0z"/>
      <path d="M348 96 l7 -4 v8z"/>
    </g>
  </svg>`;
}

const SUNSCREEN = {
  icon: '🧴',
  kicker: '板块 7 · 压力实验',
  title: '防晒霜与珊瑚：真相还是误会？',
  desc: '动手给礁区加压，看看哪些因素会让珊瑚白化。',

  render() {
    return `
    <div class="sun-layout">
      <div class="sun-stage">
        <div class="sun-scene healthy" id="sunScene">
          <div class="sun-people" id="sunPeople"></div>
          ${sunReefSVG()}
          <div class="sun-gauge">
            <b id="sunHealth">100</b><span>%</span>
            <i>珊瑚健康度</i>
          </div>
          <div class="sun-state" id="sunState">礁区状态良好</div>
        </div>

        <div class="sun-meters">
          <div class="sun-meter warm"><span>海水升温</span><div class="sun-meter-bar"><i id="mWarm"></i></div><b id="vWarm">0</b></div>
          <div class="sun-meter vis"><span>游客压力</span><div class="sun-meter-bar"><i id="mVis"></i></div><b id="vVis">0</b></div>
          <div class="sun-meter sun"><span>防晒霜</span><div class="sun-meter-bar"><i id="mSun"></i></div><b id="vSun">0</b></div>
        </div>
        <p class="sun-tip">三条加起来就是总压力值（0–100，示意）。</p>
      </div>

      <div class="panel sun-panel">
        <h3>你来安排这一年</h3>
        <p>同一片礁区，只调三个变量。松开手，看看珊瑚还剩多少。</p>

        <div class="ctrl">
          <div class="ctrl-head"><label>① 海水升温</label><span id="sunTempVal">+0.0°C</span></div>
          <input type="range" id="sunTemp" min="0" max="4" step="0.5" value="0">
          <div class="range-ends"><span>+0°C</span><span>+4°C</span></div>
        </div>

        <div class="ctrl">
          <div class="ctrl-head"><label>② 每天下水的游客</label><span id="sunVisVal">0 人</span></div>
          <input type="range" id="sunVis" min="0" max="1200" step="50" value="0">
          <div class="range-ends"><span>0 人</span><span>1200 人</span></div>
        </div>

        <div class="ctrl">
          <div class="ctrl-head"><label>③ 他们用什么防晒</label><span id="sunPrepVal">穿防晒衣</span></div>
          <div class="sun-prep" id="sunPrep">
            ${Object.keys(PREPS).map(k =>
              `<button data-p="${k}" class="${k === 'shirt' ? 'on' : ''}">${PREPS[k].zh}</button>`).join('')}
          </div>
        </div>

        <button class="btn primary" id="btnSim" style="width:100%;margin-top:6px">模拟这一年 →</button>

        <div class="sun-verdict" id="sunVerdict">
          <b>还没有数据。</b>把温度、游客数拨一拨，再点「模拟这一年」。
        </div>
      </div>
    </div>

    <div class="sun-recap">
      <div class="sun-recap-head">
        <p class="kicker">结论卡</p>
        <h3>三句话带走</h3>
      </div>
      <div class="sun-recap-grid">
        <div class="sun-card">
          <span class="sun-num">1</span>
          <h4>全球尺度：热水才是主犯</h4>
          <p>珊瑚白化的主因是海水变暖。把责任全推给防晒霜，反而会让真正的问题被放过。</p>
        </div>
        <div class="sun-card">
          <span class="sun-num">2</span>
          <h4>局部尺度：它确实是帮凶</h4>
          <p>在半封闭的旅游海湾，游客太多、水换得慢，防晒成分会累积。氧苯酮等化学滤光剂与珊瑚幼虫畸形、白化有关。</p>
        </div>
        <div class="sun-card">
          <span class="sun-num">3</span>
          <h4>所以：不是不涂，是涂对</h4>
          <p>穿防晒衣、选非纳米矿物防晒、别踩珊瑚。帕劳、夏威夷部分地区已限制含氧苯酮的防晒霜。</p>
        </div>
        <div class="sun-card ask">
          <span class="sun-num">?</span>
          <h4>还有想不通的？</h4>
          <p>比如「为什么稀释了还会有影响」「矿物防晒真的更好吗」——直接问助教。</p>
          <button class="btn" id="btnAskSun">💬 问问助教</button>
        </div>
      </div>
    </div>`;
  },

  init(root) {
    const scene = $('#sunScene', root);
    const healthEl = $('#sunHealth', root);
    const stateEl = $('#sunState', root);
    const verdictEl = $('#sunVerdict', root);
    const peopleEl = $('#sunPeople', root);
    const btn = $('#btnSim', root);
    const st = { temp: 0, vis: 0, prep: 'shirt' };
    let shown = 100;
    let anim = null;

    const bars = { warm: $('#mWarm', root), vis: $('#mVis', root), sun: $('#mSun', root) };
    const vals = { warm: $('#vWarm', root), vis: $('#vVis', root), sun: $('#vSun', root) };

    function stress() {
      const warm = st.temp * 17;
      const vis = (st.vis / 1200) * 18;
      const sun = (st.vis / 1200) * 14 * PREPS[st.prep].sun;
      return { warm, vis, sun, total: warm + vis + sun };
    }

    function paintBars() {
      const s = stress();
      Object.keys(bars).forEach(k => {
        bars[k].style.width = Math.min(100, s[k]) + '%';
        vals[k].textContent = Math.round(s[k]);
      });
      const n = st.vis === 0 ? 0 : Math.min(10, Math.max(1, Math.round(st.vis / 120)));
      peopleEl.innerHTML = Array.from({ length: n }, (_, i) =>
        `<i style="left:${8 + (i % 5) * 19 + (i > 4 ? 7 : 0)}%;top:${i > 4 ? 20 : 9}%;animation-delay:${-i * 0.4}s">🤿</i>`).join('');
    }

    function paintHealth(v) {
      shown = v;
      healthEl.textContent = Math.round(v);
      scene.classList.toggle('pale', v < 78 && v >= 48);
      scene.classList.toggle('bleached', v < 48);
      scene.classList.toggle('healthy', v >= 78);
      stateEl.textContent = v < 48
        ? pick('大面积白化', 'Widespread bleaching')
        : v < 78
          ? pick('颜色变淡，压力累积', 'Paling — pressure building')
          : pick('礁区状态良好', 'Reef in good shape');
    }

    function animateTo(target) {
      if (anim) cancelAnimationFrame(anim);
      const from = shown;
      const t0 = performance.now();
      const dur = 1200;
      (function step(t) {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        paintHealth(from + (target - from) * e);
        if (p < 1) anim = requestAnimationFrame(step);
      })(performance.now());
    }

    function verdict(s) {
      const h = Math.round(100 - s.total);
      const prepZh = PREPS[st.prep].zh;
      const prepEn = PREPS[st.prep].en;
      const T = Math.round(s.total), W = Math.round(s.warm), V = Math.round(s.vis), S = Math.round(s.sun);

      if (s.total < 8) {
        verdictEl.className = 'sun-verdict';
        verdictEl.innerHTML = `<b>风平浪静的一年。</b>` + pick(
          '三个变量都太低了，珊瑚一点压力都没有。把温度或游客数拨高，再来一次。',
          'All three variables are too low — zero pressure. Raise the temperature or the visitor count and run it again.');
        return;
      }

      let cls = 'sun-verdict';
      let title = '', body = '';

      if (st.temp >= 3) {
        cls += ' hot';
        title = pick('主犯很明确：热水', 'The main suspect is clear: hot water');
        if (st.prep === 'chemical' && st.vis >= 500) {
          body = pick(
            `总压力 ${T} 里，海水升温占 ${W}，防晒霜只有 ${S}。可防晒霜是唯一看得见、摸得着的东西——这就是误会从哪来的。`,
            `Of ${T} pressure points, warming accounts for ${W} and sunscreen for just ${S}. But sunscreen is the only one you can see and touch — that is exactly where the misunderstanding comes from.`);
        } else {
          body = pick(
            `总压力 ${T}，其中 ${W} 来自 +${st.temp.toFixed(1)}°C 的海水。这一轮不管游客用什么防晒，珊瑚都会白。`,
            `${T} pressure points, ${W} of them from +${st.temp.toFixed(1)}°C water. Whatever the visitors use, the coral bleaches anyway.`);
        }
      } else if (st.temp <= 1 && st.vis >= 600 && st.prep === 'chemical') {
        cls += ' local';
        title = pick('没升温，也会受伤——但只伤这一小片', 'No warming, still hurt — but only right here');
        body = pick(
          `总压力 ${T}：游客 ${V}，防晒霜 ${S}，海水几乎没有升温。海湾水换得慢，${st.vis} 人/天的防晒成分被浓缩在浅水里，局部确实会伤到幼虫。放回整个海洋，这点量很快被稀释——所以它不是全球白化的主因。`,
          `${T} points: visitors ${V}, sunscreen ${S}, warming almost zero. A semi-enclosed bay flushes slowly, so sunscreen from ${st.vis} people a day concentrates in the shallows and does harm larvae — locally. Spread through the whole ocean, it dilutes fast, so it is not the global cause.`);
      } else if (st.prep === 'shirt' || st.prep === 'mineral') {
        cls += ' good';
        title = pick('对珊瑚礁友好，防晒压力归零，你真棒😊', 'Reef-friendly, sunscreen pressure at zero — great job 😊');
        body = pick(
          `用的是${prepZh}，防晒霜这一项是 0。总压力 ${T}，健康度 ${h}%。物理遮挡是唯一“完全不往水里加东西”的方案。`,
          `With a ${prepEn.toLowerCase()}, the sunscreen term is 0. ${T} pressure points, health ${h}%. Covering up is the only option that adds nothing to the water.`);
      } else if (st.prep === 'none') {
        cls += ' warn';
        title = pick('不涂，也不等于保护珊瑚', 'No sunscreen is not coral protection');
        body = pick(
          `总压力 ${T}，珊瑚这一侧确实没增加。可你会晒伤——晒伤之后，人往往更不想穿紧身防晒衣，反而更容易踩到珊瑚。`,
          `${T} pressure points — nothing added for the coral. But you get burned, and burned skin makes a rash guard feel unbearable, which makes stepping on coral more likely.`);
      } else {
        title = pick('压力在叠加', 'Pressures stack');
        body = pick(
          `总压力 ${T}：升温 ${W}，游客 ${V}，防晒霜 ${S}，健康度 ${h}%。每一样单看都不致命，叠在一起就不一样了。`,
          `${T} points: warming ${W}, visitors ${V}, sunscreen ${S}; health ${h}%. None is fatal alone — together they are.`);
      }

      verdictEl.className = cls;
      verdictEl.innerHTML = `<b>${title}</b><p>${body}</p>`;
    }

    function simulate() {
      const s = stress();
      lastStress = s;
      if (s.total < 1) { verdict(s); return; }
      animateTo(Math.max(0, 100 - s.total));
      verdict(s);

      if (s.total >= 8) {
        collect('sun-run1', 200, pick('第一次压力模拟', 'First pressure run'));
        State.parts['sun-runs'] = (State.parts['sun-runs'] || 0) + 1;
        saveState();
      }
      if (st.temp >= 3) {
        discover('sun-warming', pick('主犯是热水', 'Hot water is the main cause'),
          pick('+3°C 以上的海水足以让珊瑚白化，与防晒霜无关。',
            'Water 3°C above normal bleaches coral with or without sunscreen.'), 100);
      }
      if (st.temp <= 1 && st.vis >= 600 && st.prep === 'chemical') {
        discover('sun-local', pick('局部放大', 'A local amplifier'),
          pick('半封闭海湾里，防晒成分会累积到伤到幼虫的浓度。',
            'In a semi-enclosed bay, sunscreen ingredients build up to levels that harm larvae.'), 100);
      }
      if (s.total >= 8 && (st.prep === 'shirt' || st.prep === 'mineral') && !State.parts['sun-good']) {
        State.parts['sun-good'] = true;
        saveState();
        discover('sun-ready', pick('不下水的防晒', 'Sun protection that stays out of the water'),
          pick('物理遮挡不给海水增加任何东西，是礁区最友好的方案。',
            'Covering up adds nothing to the water — the reef-friendliest option.'), 100);
      }
      if ((State.parts['sun-runs'] || 0) >= 2 && !State.modules.sunscreen) markDone('sunscreen');
    }

    const temp = $('#sunTemp', root);
    const vis = $('#sunVis', root);
    const prepVal = $('#sunPrepVal', root);

    function sync() {
      $('#sunTempVal', root).textContent = '+' + st.temp.toFixed(1) + '°C';
      $('#sunVisVal', root).textContent = st.vis + pick(' 人', ' people');
      prepVal.textContent = pick(PREPS[st.prep].zh, PREPS[st.prep].en);
      $$('#sunPrep button', root).forEach(b => b.classList.toggle('on', b.dataset.p === st.prep));
      paintBars();
    }

    temp.addEventListener('input', e => { st.temp = Number(e.target.value); sync(); });
    vis.addEventListener('input', e => { st.vis = Number(e.target.value); sync(); });
    $$('#sunPrep button', root).forEach(b => b.addEventListener('click', () => {
      st.prep = b.dataset.p;
      sync();
    }));
    btn.addEventListener('click', simulate);

    let lastStress = null;
    document.addEventListener('lang:change', () => {
      if (!document.body.contains(scene)) return;
      sync();
      paintHealth(shown);
      if (lastStress) {
        verdict(lastStress);
      } else {
        verdictEl.className = 'sun-verdict';
        verdictEl.innerHTML = '<b>' + pick('还没有数据。', 'No data yet.') + '</b>' +
          pick('把温度、游客数拨一拨，再点「模拟这一年」。', 'Move the temperature and visitor sliders, then hit "Simulate the year".');
      }
    });

    const ask = $('#btnAskSun', root);
    if (ask) ask.addEventListener('click', () => {
      if (typeof openAssistant === 'function') openAssistant('sunscreen');
    });

    paintHealth(100);
    sync();
  }
};


/* ============================================================
   题库
   ============================================================ */
const QUIZZES = {
  lab: {
    easy: [{
      q: '珊瑚产卵需要几个条件同时满足？',
      options: ['1 个', '2 个', '4 个', '10 个'],
      answer: [2],
      why: '日照、水温、月相、时间，四个条件缺一不可。'
    }],
    medium: [{
      q: '下面哪些是珊瑚产卵的必要条件？',
      multi: true,
      options: ['日照变长', '下大雨', '水温回升到 26–29°C', '刮台风'],
      answer: [0, 2],
      why: '日照变长代表进入繁殖季；水温回升是精卵成熟的信号。下雨和台风都不是条件。'
    }, {
      q: '下面哪些属于"对的时间"？',
      multi: true,
      options: ['新月', '满月后 2–6 晚', '日落后 1–2 小时', '中午时分'],
      answer: [1, 2],
      why: '大产卵发生在满月之后的几个夜晚，具体时刻是日落后 1–2 小时。'
    }],
    hard: [{
      q: '为什么是"满月后"，而不是满月当天？',
      options: ['满月当天太亮了', '满月后潮汐更稳定、水流更缓', '满月后水温更高', '随便选的'],
      answer: [1],
      why: '满月当天潮差最大、水流最急。满月后进入小潮期，精卵束才能在海面停留、混合。'
    }, {
      q: '为什么是"日落后 1–2 小时"？',
      multi: true,
      options: ['天黑了，捕食者看不见', '此时潮流最弱，精卵束不易被冲散', '白天太热', '珊瑚喜欢夜晚'],
      answer: [0, 1],
      why: '黑暗能避开白天活跃的捕食者；傍晚水流也相对平缓，利于精卵相遇。'
    }, {
      q: '如果只满足 3 个条件，会发生什么？',
      options: ['珊瑚会产卵，但数量少', '珊瑚不会产卵', '珊瑚会死亡', '没有影响'],
      answer: [1],
      why: '四个条件要同时满足，缺一个就不产卵。这是珊瑚避免在错误时间浪费精卵的办法。'
    }]
  },

  bundle: {
    easy: [{
      q: '精卵束里，精子团在什么位置？',
      options: ['外围', '正中央', '表面', '最外面'],
      answer: [1],
      why: '卵细胞排在外围，精子团被挤在正中央。'
    }],
    medium: [{
      q: '珊瑚精子没有下面哪个结构？',
      options: ['细胞核', '线粒体', '鞭毛', '典型顶体'],
      answer: [3],
      why: '珊瑚精子没有典型顶体，只有几个高尔基体来源的小囊泡。'
    }],
    hard: [{
      q: '为什么精子刚释放时不动？',
      options: ['还没长好', '要等海水稀释和卵子的化学信号', '在睡觉', '被黏液粘住了'],
      answer: [1],
      why: '精子在束里是静止的，被海水稀释、靠近同种卵子后才被激活，先绕圈再直线冲刺。'
    }]
  },

  egg: {
    easy: [{
      q: '卵细胞里提供浮力的主要是？',
      options: ['细胞核', '脂滴', '微绒毛', '皮层颗粒'],
      answer: [1],
      why: '脂滴以蜡酯为主，比水轻，把卵托向海面。'
    }],
    medium: [{
      q: 'MAA（防晒物质）主要来自？',
      options: ['珊瑚自己合成', '共生藻', '海水', '食物'],
      answer: [1],
      why: '动物造不出 MAA，只能靠共生藻合成，再由母体转运到卵里。'
    }],
    hard: [{
      q: '多数造礁珊瑚的卵带共生藻吗？',
      options: ['带，母体直接给', '不带，幼虫附着后从海水获取', '带，但会排掉', '只有深水种带'],
      answer: [1],
      why: '多数是水平传递：卵和幼虫都不带藻，附着后才从海水里获取。少数种类才垂直传递。'
    }]
  },

  map: {
    easy: [{
      q: '大堡礁的大产卵通常发生在几月？',
      options: ['3–4 月', '6–7 月', '10–12 月', '全年'],
      answer: [2],
      why: '大堡礁在南半球的春末夏初，10–12 月，峰值通常在 11 月。'
    }],
    medium: [{
      q: '南北半球产卵月份不同，共同点是？',
      options: ['都在冬天', '都在暖季的满月后', '都在新月', '都在中午'],
      answer: [1],
      why: '月份随半球变，但"暖季 + 满月后"这个组合不变。'
    }],
    hard: [{
      q: '为什么同一片大堡礁，内礁常常比外礁早产卵？',
      options: ['内礁水浅，升温更快', '内礁鱼更多', '外礁没有珊瑚', '内礁月光更强'],
      answer: [0],
      why: '浅水升温更快，更早达到产卵所需的水温阈值。'
    }]
  },

  journey: {
    easy: [{
      q: '精卵束从哪里被释放出来？',
      options: ['珊瑚虫的口道', '触手', '骨骼', '共生藻'],
      answer: [0],
      why: '精卵束从珊瑚虫的口道排出，然后向上浮。'
    }],
    medium: [{
      q: '受精后多久变成能游动的浮浪幼虫？',
      options: ['10 分钟', '2 小时', '24–36 小时', '1 个月'],
      answer: [2],
      why: '大约 24–36 小时，胚胎发育成有纤毛、能游动的浮浪幼虫。'
    }],
    hard: [{
      q: '浮浪幼虫靠什么找到落脚点？',
      options: ['阳光', '珊瑚藻的化学信号', '磁场', '同伴叫声'],
      answer: [1],
      why: '珊瑚礁上的一种红藻会释放化学信号，引导幼虫落下、变成珊瑚虫。'
    }]
  },

  depth: {
    easy: [{
      q: '浅水母体的卵，防晒物质通常？',
      options: ['更多', '更少', '一样', '没有'],
      answer: [0],
      why: '浅水紫外线更强，母体会给卵存更多 MAA。'
    }],
    medium: [{
      q: '把深水卵放到强紫外下，通常会？',
      options: ['活得更好', '死亡率更高', '马上孵化', '变成藻'],
      answer: [1],
      why: '深水卵 MAA 少，抗紫外能力弱，死亡率明显更高。'
    }],
    hard: [{
      q: '这个差异说明，礁区补充的新个体多来自？',
      options: ['深水母体', '浅水母体', '外海', '实验室'],
      answer: [1],
      why: '浅水母体的卵防晒更好、存活率更高，所以更容易补充到礁区。'
    }]
  },

  moon: {
    easy: [{
      q: '大产卵通常在满月后第几晚？',
      options: ['满月当晚', '满月后 2–6 晚', '满月后 15 晚', '不确定'],
      answer: [1],
      why: '满月之后的 2–6 晚，是大多数造礁珊瑚的产卵窗口。'
    }],
    medium: [{
      q: '满月后一周左右，潮水有什么特点？',
      options: ['潮差最大', '潮差最小、水流最缓', '完全不动', '每天涨两次'],
      answer: [1],
      why: '满月后约一周是下弦，潮差最小，水流最缓，利于精卵停留。'
    }],
    hard: [{
      q: '珊瑚怎么"知道"月亮的变化？',
      options: ['看日历', '光敏蛋白感知月光', '听声音', '靠水温'],
      answer: [1],
      why: '珊瑚能感知月光一夜夜变亮，就像看着月亮"对时间"，等到满月之后才产卵。'
    }]
  }
};

const QUIZ_REWARDS = {
  // 主实验是主线，奖励给得最重：三档全过 ≈ 28,000 亿
  lab: { easy: 4000, medium: 8000, hard: 16000 },
  bundle: { easy: 2500, medium: 5000, hard: 10000 },
  egg: { easy: 2500, medium: 5000, hard: 10000 },
  map: { easy: 2500, medium: 5000, hard: 10000 },
  journey: { easy: 2500, medium: 5000, hard: 10000 },
  depth: { easy: 2500, medium: 5000, hard: 10000 },
  moon: { easy: 2500, medium: 5000, hard: 10000 }
};

const MODULES = {
  lab: LAB,
  bundle: BUNDLE,
  egg: EGG,
  map: MAP,
  journey: JOURNEY_MOD,
  depth: DEPTH,
  moon: MOON,
  sunscreen: SUNSCREEN
};
