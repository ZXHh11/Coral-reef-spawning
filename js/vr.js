/* ============================================================
   vr.js — 任务 04（潜点主页第 4 大板块）· VR 体验：海底种珊瑚
   先听一段下潜叙事，再第一人称环视海底：
   拖动 / 方向键转头，把准星对准礁石基座，按空格或点一下种下珊瑚苗。
   ============================================================ */

const VR_ZONES = {
  shallow: {
    name: ['浅水区', 'Shallow zone'],
    depth: ['约 6 米', 'about 6 m'],
    scene: [
      '这里是浅水区，水深大约 6 米。阳光穿过水面，把礁石照得发亮，鱼群就在头顶打转。',
      'You are in the shallow zone, about six metres down. Sunlight pours through the surface, the rock glows, and fish circle overhead.'
    ],
    done: [
      '浅水区光照足，珊瑚苗长得快。一年后这 4 株会长成一小丛鹿角珊瑚，小鱼又有了躲藏的地方。',
      'Shallow water gets plenty of light, so fragments grow fast. In a year these four will be a small thicket of staghorn coral — shelter for small fish again.'
    ]
  },
  deep: {
    name: ['深水区', 'Deep zone'],
    depth: ['约 22 米', 'about 22 m'],
    scene: [
      '这里是深水区，水深大约 22 米。光只剩头顶一小片蓝，四周安静得能听见自己的呼吸。',
      'You are in the deep zone, about twenty-two metres down. Light is a narrow patch of blue above, and it is quiet enough to hear your own breath.'
    ],
    done: [
      '深水区光弱、长得慢，但水流稳，熬过风浪的机会更大。这 4 株会慢慢铺开，成为礁区深处的骨架。',
      'Deep water is dim and slow-growing, but the current is steady and these fragments can weather storms. They will spread out and become the framework of the deeper reef.'
    ]
  }
};

/* 基座坐标：相对 300% 宽的全景世界（x, y 为百分比） */
const VR_SPOTS = {
  shallow: [{ x: 20, y: 63 }, { x: 40, y: 68 }, { x: 60, y: 62 }, { x: 80, y: 67 }],
  deep: [{ x: 22, y: 66 }, { x: 42, y: 62 }, { x: 62, y: 68 }, { x: 82, y: 64 }]
};

const VR = {
  icon: '🥽',
  get kicker() { return pick('板块 8 · 沉浸体验', 'Section 8 · Immersive'); },
  get title() { return pick('VR 体验：海底种珊瑚', 'VR dive: plant coral'); },
  get desc() { return pick('戴上想象中的面镜，潜入浅水区或深水区，亲手把珊瑚苗种在礁石上。', 'Put on an imaginary mask, drop into the shallow or deep zone, and plant coral fragments by hand.'); },

  render() {
    return `
    <div class="vr-root" id="vrRoot">
      <div class="vr-stage zone-shallow" id="vrStage" tabindex="0" role="application"
        aria-label="${pick('VR 体验：在海底种珊瑚', 'VR dive: plant coral underwater')}">
        <div class="vr-sky" id="vrSky"></div>
        <div class="vr-tint"></div>
        <div class="vr-rays" aria-hidden="true"></div>
        <div class="vr-world" id="vrWorld">
          <div class="vr-seabed" aria-hidden="true"></div>
        </div>
        <div class="vr-reticle" id="vrReticle" aria-hidden="true"><span></span></div>

        <div class="vr-hud">
          <div class="vr-chips">
            <span class="vr-chip" id="vrZoneChip">${pick('浅水区', 'Shallow zone')} · ${pick('约 6 米', 'about 6 m')}</span>
            <span class="vr-chip">${pick('已种', 'Planted')} <b id="vrPlanted">0</b> / <b id="vrGoal">4</b></span>
          </div>
          <div class="vr-actions">
            <button class="vr-fs" id="vrAgain" type="button">↺ ${pick('重新开始', 'Restart')}</button>
            <button class="vr-fs" id="vrFs" type="button">⛶ ${pick('全屏', 'Full screen')}</button>
          </div>
        </div>

        <div class="vr-tip" id="vrTip" aria-live="polite"></div>

        <div class="vr-overlay vr-intro" id="vrIntro">
          <div class="vr-card">
            <div class="vr-zones" role="group" aria-label="${pick('选择潜点深度', 'Choose the dive depth')}">
              <button class="vr-zone on" type="button" data-zone="shallow">${pick('浅水区 · 约 6 米', 'Shallow · about 6 m')}</button>
              <button class="vr-zone" type="button" data-zone="deep">${pick('深水区 · 约 22 米', 'Deep · about 22 m')}</button>
            </div>
            <p class="vr-act">${pick('第一潜 · 下潜', 'Dive one · descending')}</p>
            <h2 class="vr-line vr-l1">${pick('现在你来到了海底下。', 'You are now on the seafloor.')}</h2>
            <p class="vr-line vr-l2" id="vrScene">${pick('这里是浅水区，水深大约 6 米。阳光穿过水面，把礁石照得发亮，鱼群就在头顶打转。', 'You are in the shallow zone, about six metres down. Sunlight pours through the surface, the rock glows, and fish circle overhead.')}</p>
            <p class="vr-line vr-l3"><b>${pick('你现在要在海底种珊瑚。', 'Now you need to plant coral on the seafloor.')}</b></p>
            <p class="vr-line vr-l4 vr-hint" id="vrHow">${pick('拖动画面可以环视四周；把中间的准星对准礁石上的发光圆环，按空格或点一下，就能种下一株珊瑚苗。', 'Drag to look around; line the centre reticle up with a glowing ring on the reef, then press Space or tap to plant a fragment.')}</p>
            <button class="btn primary vr-line vr-l5" id="vrStart" type="button">${pick('开始种珊瑚 →', 'Start planting →')}</button>
          </div>
        </div>

        <div class="vr-overlay vr-done hide" id="vrDone">
          <div class="vr-card">
            <p class="vr-act">${pick('这一潜完成', 'Dive complete')}</p>
            <h2>${pick('这一小片礁石，被你种活了。', 'This patch of reef is alive again.')}</h2>
            <p class="vr-line" id="vrDoneText"></p>
            <div class="vr-done-stats" id="vrDoneStats"></div>
            <p class="vr-hint">${pick('珊瑚礁恢复得很慢：一株鹿角珊瑚一年只长 10 厘米左右。你今天种下的，是它十年后的骨架。', 'Reefs recover slowly: a staghorn fragment grows only about 10 cm a year. What you planted today is the framework of this reef ten years from now.')}</p>
            <div class="rn-actions">
              <button class="btn primary" id="vrDoneAgain" type="button">${pick('再种一次', 'Plant again')}</button>
              <button class="btn ghost" id="vrDoneSwitch" type="button">${pick('换个深度', 'Try the other depth')}</button>
            </div>
          </div>
        </div>
      </div>
      <p class="vr-foot">${pick('提示：全屏模式更像戴着面镜；桌面上也可以用 ← → 或 A / D 转头，空格种苗。', 'Tip: full screen feels more like wearing a mask. On desktop you can also turn with ← → or A / D, and plant with Space.')}</p>
    </div>`;
  },

  init(root) {
    const stage = $('#vrStage', root);
    if (!stage) return;
    const sky = $('#vrSky', root);
    const world = $('#vrWorld', root);
    const intro = $('#vrIntro', root);
    const done = $('#vrDone', root);
    const tipEl = $('#vrTip', root);
    const reticle = $('#vrReticle', root);
    const plantedEl = $('#vrPlanted', root);
    const goalEl = $('#vrGoal', root);
    const zoneChip = $('#vrZoneChip', root);
    const sceneEl = $('#vrScene', root);
    const fsBtn = $('#vrFs', root);
    const againBtn = $('#vrAgain', root);
    const startBtn = $('#vrStart', root);
    const doneAgain = $('#vrDoneAgain', root);
    const doneSwitch = $('#vrDoneSwitch', root);

    const TOTAL = 4;
    let zoneKey = 'shallow';
    let planted = new Set();
    let target = -1;
    let pan = 0, panTo = 0;
    let drag = null;
    let raf = 0;
    let tipLock = 0;
    let doneTimer = 0;
    let finished = false;

    goalEl.textContent = String(TOTAL);

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
    const zone = () => VR_ZONES[zoneKey];
    const zt = arr => pick(arr[0], arr[1]);
    const spotsEls = () => $$('.vr-spot', world);

    /* 触屏设备：换成触屏措辞（没有空格键） */
    if (TOUCH) {
      const how = $('#vrHow', root);
      const foot = $('#vrFoot', root);
      if (how) how.textContent = pick('左右拖动画面环视四周；把中间的准星对准礁石上的发光圆环，点一下画面，就能种下一株珊瑚苗。', 'Drag to look around; line the centre reticle up with a glowing ring on the reef, then tap the view to plant a fragment.');
      if (foot) foot.textContent = pick('提示：全屏模式更像戴着面镜，横屏体验更沉浸。', 'Tip: full screen feels more like wearing a mask — landscape works best.');
    }

    function skipIntro() {
      if (intro.classList.contains('hide')) return;
      if (intro.classList.contains('skip')) { startPlay(); return; }
      intro.classList.add('skip');
    }

    function baseTip() {
      return pick('拖动画面环视四周，找到礁石上的发光圆环。', 'Drag to look around and find the glowing rings on the reef.');
    }
    function aimTip() {
      return TOUCH
        ? pick('准星对上了：点一下画面，种下珊瑚苗。', 'Locked on: tap the view to plant the fragment.')
        : pick('准星对上了：按空格，或点一下画面，种下珊瑚苗。', 'Locked on: press Space, or click the view to plant the fragment.');
    }
    function setTip(t, holdMs) {
      tipEl.textContent = t;
      tipLock = holdMs ? performance.now() + holdMs : 0;
    }
    function focusStage() {
      try { stage.focus({ preventScroll: true }); } catch (e) { stage.focus(); }
    }

    function paintCount() {
      plantedEl.textContent = String(planted.size);
    }

    function buildSpots() {
      $$('.vr-spot', world).forEach(el => el.remove());
      const list = VR_SPOTS[zoneKey];
      world.insertAdjacentHTML('beforeend', list.map((p, i) => `
        <button class="vr-spot" type="button" data-i="${i}" style="left:${p.x}%;top:${p.y}%" aria-label="${pick('礁石基座', 'Reef base')} ${i + 1}">
          <span class="vr-ring" aria-hidden="true"></span>
          <span class="vr-rock" aria-hidden="true"></span>
          <span class="vr-coral" aria-hidden="true">${coralSVG(i)}</span>
        </button>`).join(''));
    }

    function resetBoard() {
      planted = new Set();
      target = -1;
      $$('.vr-spot', world).forEach(el => el.classList.remove('planted', 'aim'));
      reticle.classList.remove('lock');
      finished = false;
      clearTimeout(doneTimer);
      pan = 0; panTo = 0;
      paintCount();
    }

    function applyZone() {
      const z = zone();
      stage.classList.toggle('zone-shallow', zoneKey === 'shallow');
      stage.classList.toggle('zone-deep', zoneKey === 'deep');
      zoneChip.textContent = zt(z.name) + ' · ' + zt(z.depth);
      sceneEl.textContent = zt(z.scene);
      $$('.vr-zone', root).forEach(b => b.classList.toggle('on', b.dataset.zone === zoneKey));
      buildSpots();
    }

    function replayLines() {
      intro.classList.remove('play', 'skip');
      void intro.offsetWidth;
      intro.classList.add('play');
    }

    function showIntro() {
      stage.classList.remove('playing');
      stage.classList.add('in-intro');
      done.classList.add('hide');
      intro.classList.remove('hide');
      resetBoard();
      applyZone();
      replayLines();
      setTip('');
    }

    function startPlay() {
      intro.classList.add('hide');
      done.classList.add('hide');
      resetBoard();
      stage.classList.remove('in-intro');
      stage.classList.add('playing');
      setTip(baseTip());
      focusStage();
    }

    function plantAt(i) {
      const el = $('.vr-spot[data-i="' + i + '"]', world);
      if (!el || el.classList.contains('planted')) return false;
      el.classList.add('planted');
      el.classList.remove('aim');
      planted.add(i);
      paintCount();
      if (planted.size >= TOTAL) {
        finish();
      } else {
        setTip(pick('种下了 ' + planted.size + ' 株。继续转视角，找下一块礁石。', 'Planted ' + planted.size + '. Keep looking for the next patch of reef.'), 1700);
      }
      return true;
    }

    function finish() {
      if (finished) return;
      finished = true;
      stage.classList.remove('playing');
      reticle.classList.remove('lock');
      if (typeof markVRDone === 'function') markVRDone();
      if (typeof collect === 'function') {
        collect('vr-plant', 6000, pick('VR 体验 · 亲手种下 4 株珊瑚苗', 'VR dive · planted four fragments by hand'));
      }
      const z = zone();
      const doneText = $('#vrDoneText', root);
      if (doneText) doneText.textContent = zt(z.done);
      const stats = $('#vrDoneStats', root);
      if (stats) stats.innerHTML = `
        <span><b>${TOTAL}</b>${pick('株珊瑚苗', 'coral fragments')}</span>
        <span><b>${zt(z.name)}</b>${zt(z.depth)}</span>`;
      /* 四项任务全部完成时，结算页直接给证书入口 */
      const actions = $('.rn-actions', done);
      const oldCert = $('#vrDoneCert', done);
      if (oldCert) oldCert.remove();
      if (actions && typeof storyAllDone === 'function' && storyAllDone() && typeof openCertificate === 'function') {
        const certBtn = document.createElement('button');
        certBtn.className = 'btn ghost';
        certBtn.id = 'vrDoneCert';
        certBtn.type = 'button';
        certBtn.textContent = pick('领取公益潜水员证书', 'Get your dive certificate');
        certBtn.addEventListener('click', openCertificate);
        actions.appendChild(certBtn);
      }
      doneTimer = setTimeout(() => {
        if (!stage.isConnected) return;
        done.classList.remove('hide');
      }, 900);
    }

    function noAim() {
      setTip(pick('还差一点：先把准星转到发光圆环上。', 'Not quite — turn until the reticle sits on a glowing ring.'), 1500);
    }

    /* ---- 拖动环视 / 轻点种苗 ---- */
    stage.addEventListener('pointerdown', e => {
      if (!stage.classList.contains('playing')) return;
      if (e.target.closest('.vr-hud, .vr-overlay')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pan: panTo, moved: 0 };
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      const w = (stage.clientWidth || 1) * 2;
      panTo = clamp01(drag.pan - dx / w);
    });
    stage.addEventListener('pointerup', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const tap = drag.moved < 9;
      drag = null;
      focusStage();
      if (!tap || !stage.classList.contains('playing') || finished) return;
      const hit = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null;
      const spotEl = hit && hit.closest ? hit.closest('.vr-spot') : null;
      if (spotEl) plantAt(Number(spotEl.dataset.i));
      else if (target >= 0) plantAt(target);
      else noAim();
    });
    stage.addEventListener('pointercancel', () => { drag = null; });

    /* ---- 键盘：← → / A D 转头，空格 / 回车 种苗 ---- */
    function onKey(e) {
      if (!stage.isConnected) { cleanup(); return; }
      if (finished) return;
      const tag = e.target && e.target.tagName ? e.target.tagName : '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      const k = e.key;
      /* 叙事阶段：空格 / 回车先显示全部文字，再按一次直接开始 */
      if (!intro.classList.contains('hide')) {
        if ((k === ' ' || k === 'Enter') && tag !== 'BUTTON') { e.preventDefault(); skipIntro(); }
        return;
      }
      if (!stage.classList.contains('playing')) return;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { panTo = clamp01(panTo - 0.05); e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { panTo = clamp01(panTo + 0.05); e.preventDefault(); }
      else if (k === ' ' || k === 'Enter') {
        e.preventDefault();
        if (target >= 0) plantAt(target);
        else noAim();
      }
    }
    document.addEventListener('keydown', onKey);

    /* ---- 全屏 ---- */
    function onFsChange() {
      const on = document.fullscreenElement === stage;
      fsBtn.classList.toggle('on', on);
      fsBtn.textContent = on ? '⛶ ' + pick('退出全屏', 'Exit full screen') : '⛶ ' + pick('全屏', 'Full screen');
    }
    fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
      if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
      focusStage();
    });
    document.addEventListener('fullscreenchange', onFsChange);

    function cleanup() {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFsChange);
      if (document.fullscreenElement === stage) document.exitFullscreen().catch(() => {});
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(doneTimer);
    }

    /* ---- 主循环：平滑环视 + 准星命中检测 ---- */
    function tick() {
      if (!stage.isConnected) { cleanup(); return; }
      pan += (panTo - pan) * 0.2;
      const range = (stage.clientWidth || 1) * 2;
      world.style.transform = 'translate3d(' + (-pan * range) + 'px,0,0)';
      sky.style.transform = 'translate3d(' + (-pan * 7) + '%,0,0) scale(1.06)';

      if (stage.classList.contains('playing') && !finished) {
        const sr = stage.getBoundingClientRect();
        const cx = sr.left + sr.width / 2;
        const cy = sr.top + sr.height * 0.57;
        const ax = Math.max(52, sr.width * 0.07);
        const ay = Math.max(64, sr.height * 0.15);
        let best = -1, bestD = 1e9;
        spotsEls().forEach(el => {
          if (el.classList.contains('planted')) return;
          const r = el.getBoundingClientRect();
          if (r.right < sr.left || r.left > sr.right) return;
          const dx = r.left + r.width / 2 - cx;
          const dy = r.top + r.height * 0.55 - cy;
          if (Math.abs(dx) <= ax && Math.abs(dy) <= ay) {
            const d = Math.abs(dx) + Math.abs(dy) * 0.5;
            if (d < bestD) { bestD = d; best = Number(el.dataset.i); }
          }
        });
        spotsEls().forEach(el => el.classList.toggle('aim', Number(el.dataset.i) === best));
        target = best;
        reticle.classList.toggle('lock', target >= 0);
        if (performance.now() > tipLock) {
          const want = target >= 0 ? aimTip() : baseTip();
          if (tipEl.textContent !== want) tipEl.textContent = want;
        }
      }
      raf = requestAnimationFrame(tick);
    }

    /* ---- 按钮 ---- */
    $$('.vr-zone', root).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.zone === zoneKey) return;
      zoneKey = b.dataset.zone;
      applyZone();
      resetBoard();
      replayLines();
      focusStage();
    }));
    startBtn.addEventListener('click', startPlay);
    /* 叙事播放中点击文字区可跳过逐行等待 */
    intro.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      intro.classList.add('skip');
    });
    againBtn.addEventListener('click', () => {
      if (!intro.classList.contains('hide')) { showIntro(); return; }
      done.classList.add('hide');
      stage.classList.remove('in-intro');
      resetBoard();
      stage.classList.add('playing');
      setTip(baseTip());
      focusStage();
    });
    doneAgain.addEventListener('click', () => {
      done.classList.add('hide');
      resetBoard();
      stage.classList.remove('in-intro');
      stage.classList.add('playing');
      setTip(baseTip());
      focusStage();
    });
    doneSwitch.addEventListener('click', () => {
      zoneKey = zoneKey === 'shallow' ? 'deep' : 'shallow';
      applyZone();
      resetBoard();
      done.classList.add('hide');
      stage.classList.remove('playing');
      stage.classList.add('in-intro');
      intro.classList.remove('hide');
      replayLines();
      focusStage();
    });

    showIntro();
    raf = requestAnimationFrame(tick);
  }
};

/* VR 体验是潜点主页的第 4 个大板块（任务 04），不注册进研究站的 MODULES */
