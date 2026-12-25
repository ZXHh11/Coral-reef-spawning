/* ============================================================
   main.js — 启动
   ============================================================ */

function showFinal() {
  closeModal();
  const all = ['lab', 'bundle', 'egg', 'map', 'journey', 'depth', 'moon', 'sunscreen'];
  const left = all.filter(id => !State.modules[id]);
  const el = $('#finalLeft');
  if (el) {
    el.textContent = left.length
      ? `还有 ${left.length} 个板块没去过——它们已经解锁，随时可以回去。`
      : '八个板块全部走完了。';
  }
  showScreen('final');
  // 结算页是高潮，别让还没收的彩蛋卡压在按钮上（它们都在档案里）
  const eggHost = document.getElementById('eggCardHost');
  if (eggHost) eggHost.innerHTML = '';
  FX.storm(9000);

}

function labelVideoChip() {
  const el = document.querySelector('#btnVideoChip .vc-label');
  if (el) el.textContent = pick('影像', 'Video');
}

(function boot() {
  loadState();
  initLang();
  initBubbles();
  bindGlobal();
  renderHud();
  renderHome();
  // 银行数字自己按语言渲染（M()），切语言要重画一次
  document.addEventListener('lang:change', () => { renderHud(); labelVideoChip(); });
  labelVideoChip();
  // 2.0：开场用真实礁区照片（CSS 背景），不再叠 SVG 场景
  showScreen('intro');

  const resume = $('#btnResume');
  if (resume) {
    // 文本始终按当前语言设置，避免 hidden 元素漏译后切语言残留中文
    resume.textContent = pick('继续上次 →', 'Continue where I left off →');
    // 无论 hidden 是否生效，按钮都绑定事件；有存档回上次板块，没有就回主实验
    resume.addEventListener('click', () => {
      const target = State.lastModule && MODULES[State.lastModule] ? State.lastModule : 'lab';
      showScreen('home');
      openModule(target);
    });
    if (State.lastModule && MODULES[State.lastModule]) {
      resume.hidden = false;
    }
  }
  // 开场页 → 潜点：点击按钮、触摸下滑、鼠标滚轮三种方式都进入潜水任务。
  // 幂等：切出开场页后 intro 不再 active，重复事件直接忽略。
  function enterDive() {
    if (!$('#screen-intro').classList.contains('active')) return;
    ensureStory();
    State.story.view = 'hub';
    renderDive();
    showScreen('dive');
    renderHud();
    if (!State.story.briefed) {
      State.story.briefed = true;
      saveState();
      setTimeout(() => openModal(`
        <p class="kicker">${pick('下潜简报', 'Dive briefing')}</p>
        <h2>${pick('今天有四件事', 'Four things to do today')}</h2>
        <ol class="dive-brief-list">
          <li><b>${pick('观察', 'Observe')}</b>${pick('：守到一次珊瑚大产卵，先看懂它们为什么挑这一晚。', ': witness one mass spawn and work out why the reef picks that night.')}</li>
          <li><b>${pick('种植', 'Plant')}</b>${pick('：把 5 株珊瑚苗放到稳定的礁石上。', ': place 5 coral fragments on stable rock.')}</li>
          <li><b>${pick('清理', 'Clean')}</b>${pick('：带走缠在礁石上的 8 件海底垃圾。', ': remove 8 pieces of litter caught on the reef.')}</li>
          <li><b>${pick('VR 体验', 'VR dive')}</b>${pick('：打开摄像头，把房间变成海底，在任意位置亲手种下 4 株珊瑚苗。', ': open your camera, turn your room into the seafloor and plant four fragments anywhere you like.')}</li>
        </ol>
        <p class="small muted">${pick('氧气够用，不用赶。先观察，再动手。', 'There is enough air. No rush — observe first, then act.')}</p>
        <div class="modal-actions"><button class="btn primary" data-close>${pick('开始下潜', 'Start the dive')}</button></div>
      `), 420);
    }
  }

  const start = $('#btnStart');
  if (start) start.addEventListener('click', enterDive);

  // 下滑提示文字：点它/触摸它也进入潜水任务
  const hint = $('.scroll-hint');
  if (hint) {
    hint.addEventListener('click', enterDive);
    hint.addEventListener('touchend', enterDive);
  }

  // 鼠标滚轮下滑（桌面）
  window.addEventListener('wheel', e => {
    if (e.deltaY > 24) enterDive();
  }, { passive: true });

  // 手机触摸下滑：手指上推或下拉超过阈值都进主实验；
  // 起点落在按钮上时不抢事件，保证按钮自身的点击照常生效。
  const introEl = $('#screen-intro');
  if (introEl) {
    let startY = null;
    introEl.addEventListener('touchstart', e => {
      if (e.target.closest('button')) { startY = null; return; }
      startY = e.touches[0] ? e.touches[0].clientY : null;
    }, { passive: true });
    introEl.addEventListener('touchend', e => {
      if (startY === null) return;
      const endY = e.changedTouches[0] ? e.changedTouches[0].clientY : startY;
      const dy = endY - startY;
      startY = null;
      if (Math.abs(dy) > 60) enterDive();
    }, { passive: true });
  }

  const play = $('#btnFinalPlay');
  if (play) play.addEventListener('click', () => FX.storm(14000));

  // 直接打开某个板块（便于分享/调试）：?m=lab
  const params = new URLSearchParams(location.search);
  const jump = params.get('m');
  if (jump && MODULES[jump]) {
    showScreen('home');
    openModule(jump);
  } else if (params.get('final')) {
    showFinal();
  } else if (params.get('s') === 'home') {
    showScreen('home');
  } else if (params.get('s') === 'dive') {
    ensureStory();
    State.story.view = 'hub';
    renderDive();
    showScreen('dive');
  } else if (params.get('s') === 'plant' || params.get('s') === 'clean') {
    ensureStory();
    State.story.view = params.get('s');
    renderDive();
    showScreen('dive');
  }
  if (params.get('x')) {
    setTimeout(() => { const b = $('#btnCut'); if (b) b.click(); }, 120);
  }
  if (params.get('act') && currentModule === 'lab') {
    const map = { observe: '#btnObserve', archive: '#btnArchive', spawn: '#btnSpawn' };
    const sel = map[params.get('act')];
    if (sel) setTimeout(() => { const b = $(sel); if (b) b.click(); }, 200);
  }
  if (params.get('st') && currentModule === 'journey') {
    const st = Number(params.get('st'));
    setTimeout(() => {
      const items = $$('#timeline .tl-item');
      if (items[st]) items[st].click();
    }, 150);
  }
  if (params.get('quiz') && params.get('level')) {
    startQuiz(params.get('quiz'), params.get('level'));
  }
  if (params.get('hint')) {
    setTimeout(lockedHint, 300);
  }

  if (langIsEn()) applyLang();
  if (typeof Assistant !== 'undefined') Assistant.init();

  // 键盘：Esc 已在 core 绑定
  window.addEventListener('keydown', e => {
    if (e.key === 'Home' && !$('#screen-intro').classList.contains('active')) goHome();
  });
})();
