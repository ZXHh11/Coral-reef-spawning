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

(function boot() {
  loadState();
  initLang();
  initBubbles();
  bindGlobal();
  renderHud();
  renderHome();
  // 银行数字自己按语言渲染（M()），切语言要重画一次
  document.addEventListener('lang:change', () => renderHud());
  const introBg = $('#introBg');
  if (introBg && typeof reefSVG === 'function') introBg.innerHTML = reefSVG();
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
  // 开场页 → 主实验：点击按钮、触摸下滑、鼠标滚轮三种方式都直达 lab。
  // 幂等：切出开场页后 intro 不再 active，重复事件直接忽略。
  function enterLab() {
    if (!$('#screen-intro').classList.contains('active')) return;
    showScreen('home');
    renderHud();
    openModule('lab');
    if (!State.money) {
      setTimeout(() => toast(pick('试试三步：调条件、下水看、守一夜', 'Try three steps: set conditions, dive in, wait out the night'), 4200), 600);
    }
  }

  const start = $('#btnStart');
  if (start) start.addEventListener('click', enterLab);

  // 下滑提示文字：点它/触摸它也进主实验
  const hint = $('.scroll-hint');
  if (hint) {
    hint.addEventListener('click', enterLab);
    hint.addEventListener('touchend', enterLab);
  }

  // 鼠标滚轮下滑（桌面）
  window.addEventListener('wheel', e => {
    if (e.deltaY > 24) enterLab();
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
      if (Math.abs(dy) > 60) enterLab();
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
