/* ============================================================
   vr.js — 任务 04（潜点主页第 4 大板块）· VR 体验：海底种珊瑚
   先听一段下潜叙事，然后打开摄像头，把真实房间变成海底：
   按住画面拖动环顾四周，在任意位置点一下，就能种下一株珊瑚苗。
   没有摄像头权限时自动退回海底全景场景。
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

/* 无摄像头时的礁石基座：位置、高度、大小都错开（x/y 为 300% 宽全景世界的百分比，s 为大小倍率） */
const VR_SPOTS = {
  shallow: [{ x: 13, y: 34, s: 0.78 }, { x: 33, y: 72, s: 1.08 }, { x: 56, y: 46, s: 0.9 }, { x: 84, y: 68, s: 1.02 }],
  deep: [{ x: 15, y: 38, s: 0.82 }, { x: 36, y: 70, s: 1.05 }, { x: 59, y: 50, s: 0.88 }, { x: 85, y: 74, s: 1.0 }]
};

const VR = {
  icon: '🥽',
  get kicker() { return pick('板块 8 · 沉浸体验', 'Section 8 · Immersive'); },
  get title() { return pick('VR 体验：海底种珊瑚', 'VR dive: plant coral'); },
  get desc() { return pick('打开摄像头，把你的房间变成海底：在任意位置点一下，亲手种下珊瑚苗。', 'Open your camera and turn your room into the seafloor: tap anywhere you like and plant coral fragments by hand.'); },

  render() {
    const canCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const howLine = canCam
      ? pick('接下来会打开摄像头，把你的房间变成海底：按住画面拖动可以环顾四周，在喜欢的位置点一下，就能种下一株珊瑚苗。', 'Next we will open your camera and turn your room into the seafloor: drag to look around, then tap anywhere you like to plant a coral fragment.')
      : pick('按住画面拖动可以环顾四周；找到礁石上的发光圆环，点一下就能种下一株珊瑚苗。', 'Drag to look around; find a glowing ring on the reef and tap it to plant a coral fragment.');
    const startLabel = canCam
      ? pick('打开摄像头，开始种珊瑚 →', 'Open the camera and start planting →')
      : pick('开始种珊瑚 →', 'Start planting →');
    return `
    <div class="vr-root" id="vrRoot">
      <div class="vr-stage zone-shallow" id="vrStage" tabindex="0" role="application"
        aria-label="${pick('VR 体验：在海底种珊瑚', 'VR dive: plant coral underwater')}">
        <video class="vr-cam" id="vrCam" playsinline autoplay muted aria-hidden="true"></video>
        <div class="vr-sky" id="vrSky"></div>
        <div class="vr-world" id="vrWorld">
          <div class="vr-seabed" aria-hidden="true"></div>
        </div>
        <div class="vr-tint"></div>
        <div class="vr-rays" aria-hidden="true"></div>
        <div class="vr-bubwrap" aria-hidden="true">
          <i style="--x:8%;--d:0s;--t:9s"></i><i style="--x:19%;--d:2.4s;--t:11s"></i>
          <i style="--x:31%;--d:4.1s;--t:8.5s"></i><i style="--x:44%;--d:1.2s;--t:12s"></i>
          <i style="--x:57%;--d:5.3s;--t:10s"></i><i style="--x:69%;--d:3.2s;--t:9.5s"></i>
          <i style="--x:80%;--d:6.1s;--t:11.5s"></i><i style="--x:91%;--d:.6s;--t:8.8s"></i>
        </div>
        <div class="vr-reticle" id="vrReticle" aria-hidden="true"><span></span></div>

        <div class="vr-hud">
          <div class="vr-chips">
            <span class="vr-chip" id="vrZoneChip">${pick('浅水区', 'Shallow zone')} · ${pick('约 6 米', 'about 6 m')}</span>
            <span class="vr-chip">${pick('已种', 'Planted')} <b id="vrPlanted">0</b> / <b id="vrGoal">4</b></span>
          </div>
          <div class="vr-actions">
            <button class="vr-fs" id="vrCamBtn" type="button">📷 ${pick('打开摄像头', 'Open camera')}</button>
            <button class="vr-fs" id="vrAgain" type="button">↺ ${pick('重新开始', 'Restart')}</button>
            <button class="vr-fs" id="vrFs" type="button">⛶ ${pick('全屏', 'Full screen')}</button>
          </div>
        </div>

        <div class="vr-tip" id="vrTip" aria-live="polite"></div>

        <div class="vr-guide hide" id="vrGuide" role="dialog" aria-live="polite">
          <div class="vr-guide-hand" aria-hidden="true">
            <span class="g-arrow g-l">←</span><span class="g-hand">👆</span><span class="g-arrow g-r">→</span>
          </div>
          <p class="vr-guide-t" id="vrGuideT"></p>
          <p class="vr-guide-s" id="vrGuideS"></p>
          <button class="vr-guide-btn" id="vrGuideOk" type="button">${pick('知道了，开始种', 'Got it — start planting')}</button>
        </div>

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
            <p class="vr-line vr-l4 vr-hint" id="vrHow">${howLine}</p>
            <button class="btn primary vr-line vr-l5" id="vrStart" type="button">${startLabel}</button>
          </div>
        </div>

        <div class="vr-overlay vr-done hide" id="vrDone">
          <div class="vr-card">
            <p class="vr-act">${pick('这一潜完成', 'Dive complete')}</p>
            <h2>${pick('这一小片海底，被你种活了。', 'This patch of seafloor is alive again.')}</h2>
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
      <p class="vr-foot" id="vrFoot">${pick('提示：允许摄像头后，你的房间就是海底；全屏更像戴着潜水面镜。没有摄像头也能用海底场景体验。', 'Tip: allow the camera and your room becomes the seafloor; full screen feels more like wearing a dive mask. No camera? You can still use the seafloor scene.')}</p>
    </div>`;
  },

  init(root) {
    const stage = $('#vrStage', root);
    if (!stage) return;
    const video = $('#vrCam', root);
    const sky = $('#vrSky', root);
    const world = $('#vrWorld', root);
    const intro = $('#vrIntro', root);
    const done = $('#vrDone', root);
    const guide = $('#vrGuide', root);
    const tipEl = $('#vrTip', root);
    const reticle = $('#vrReticle', root);
    const plantedEl = $('#vrPlanted', root);
    const goalEl = $('#vrGoal', root);
    const zoneChip = $('#vrZoneChip', root);
    const sceneEl = $('#vrScene', root);
    const fsBtn = $('#vrFs', root);
    const camBtn = $('#vrCamBtn', root);
    const againBtn = $('#vrAgain', root);
    const startBtn = $('#vrStart', root);
    const doneAgain = $('#vrDoneAgain', root);
    const doneSwitch = $('#vrDoneSwitch', root);

    const TOTAL = 4;
    const HAS_CAM = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    let zoneKey = 'shallow';
    let mode = 'scene';            /* 'cam' 摄像头 AR / 'scene' 海底全景 */
    let stream = null;
    let mirror = true;
    let camPending = false;
    let guideSeen = false;
    let planted = new Set();
    let nextId = 100;
    let target = -1;
    let panX = 0, panXTo = 0, panY = 0, panYTo = 0;
    let drag = null;
    let raf = 0;
    let tipLock = 0;
    let doneTimer = 0;
    let finished = false;

    goalEl.textContent = String(TOTAL);

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const zone = () => VR_ZONES[zoneKey];
    const zt = arr => pick(arr[0], arr[1]);
    const spotsEls = () => $$('.vr-spot', world);

    function skipIntro() {
      if (intro.classList.contains('hide')) return;
      if (intro.classList.contains('skip')) { startPlay(); return; }
      intro.classList.add('skip');
    }

    function baseTip() {
      return mode === 'cam'
        ? pick('在你房间的任意位置点一下，就能种下一株珊瑚苗；按住画面拖动可以环顾四周。', 'Tap anywhere in your room to plant a coral fragment; drag to look around.')
        : pick('按住画面拖动，环顾这片海底；点一下发光的圆环，种下珊瑚苗。', 'Drag to look around the reef; tap a glowing ring to plant a coral fragment.');
    }
    function aimTip() {
      return pick('对准圆环了：点一下画面，种下珊瑚苗。', 'On target: click the view to plant the fragment.');
    }
    function setTip(t, holdMs) {
      tipEl.textContent = t;
      tipLock = holdMs ? performance.now() + holdMs : 0;
    }
    function focusStage() {
      try { stage.focus({ preventScroll: true }); } catch (e) { stage.focus(); }
    }

    function paintCount() { plantedEl.textContent = String(planted.size); }

    /* ---------------- 摄像头 ---------------- */
    function stopStream() {
      if (stream) {
        try { stream.getTracks().forEach(t => t.stop()); } catch (e) {}
        stream = null;
      }
      try { video.pause(); } catch (e) {}
      video.srcObject = null;
    }

    function setMode(uiMode) {
      mode = uiMode;
      stage.classList.toggle('cam', mode === 'cam');
      camBtn.textContent = mode === 'cam'
        ? '🌊 ' + pick('海底场景', 'Seafloor scene')
        : '📷 ' + pick('打开摄像头', 'Open camera');
      if (mode === 'scene') buildSpots();
      reticle.classList.toggle('lock', false);
    }

    function fallbackScene(msg) {
      camPending = false;
      stopStream();
      setMode('scene');
      if (msg && stage.classList.contains('playing')) setTip(msg, 3600);
    }

    function enableCam(fromButton) {
      if (mode === 'cam' && stream) return Promise.resolve(true);
      if (!HAS_CAM) {
        fallbackScene(pick('这个浏览器或页面打不开摄像头，先用海底场景带你体验。', 'The camera is not available here — enjoy the seafloor scene instead.'));
        return Promise.resolve(false);
      }
      if (camPending) return Promise.resolve(false);
      camPending = true;
      return navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      }).then(s => {
        if (!stage.isConnected) { s.getTracks().forEach(t => t.stop()); camPending = false; return false; }
        stream = s;
        mirror = true;
        try {
          const st = s.getVideoTracks()[0] && s.getVideoTracks()[0].getSettings ? s.getVideoTracks()[0].getSettings() : null;
          if (st && st.facingMode === 'environment') mirror = false;
        } catch (e) {}
        video.srcObject = s;
        try { video.play().catch(() => {}); } catch (e) {}
        camPending = false;
        setMode('cam');
        if (stage.classList.contains('playing')) {
          resetBoard();
          setTip(pick('摄像头已打开：你的房间就是海底。按住画面拖动环顾四周，在任意位置点一下种珊瑚。', 'Camera on: your room is now the seafloor. Drag to look around and tap anywhere to plant.'), 3200);
        }
        return true;
      }).catch(() => {
        const msg = fromButton
          ? pick('没有拿到摄像头权限。可以在浏览器地址栏允许摄像头后再点「📷 打开摄像头」，现在先用海底场景。', 'Camera permission was not granted. Allow the camera in the address bar and tap “Open camera” again — using the seafloor scene for now.')
          : pick('没有打开摄像头权限，先用海底场景带你体验；点右上角「📷 打开摄像头」可以重试。', 'Camera permission was not granted — using the seafloor scene for now. Tap “Open camera” at the top right to retry.');
        fallbackScene(msg);
        return false;
      });
    }

    /* ---------------- 引导 ---------------- */
    function showGuide(force) {
      if (!force && guideSeen) return;
      if (stage.classList.contains('in-intro') || !stage.classList.contains('playing') || finished) return;
      guideSeen = true;
      const t = $('#vrGuideT', guide);
      const sGuid = $('#vrGuideS', guide);
      if (t) t.textContent = mode === 'cam'
        ? pick('按住画面拖动，环顾你的四周', 'Hold and drag to look around your room')
        : pick('按住画面拖动，环顾这片海底', 'Hold and drag to look around the reef');
      if (sGuid) sGuid.textContent = mode === 'cam'
        ? pick('摄像头里的房间就是海底。看到喜欢的位置，点一下，珊瑚苗就会长在那里。', 'Your room through the camera is the seafloor. Tap anywhere you like and a coral fragment will grow right there.')
        : pick('找到礁石上发光的圆环，点一下，就能把珊瑚苗种上去。', 'Find a glowing ring on the reef and tap it to plant a coral fragment.');
      guide.classList.remove('hide');
    }
    function hideGuide() { guide.classList.add('hide'); }

    /* ---------------- 基座（无摄像头场景） ---------------- */
    function buildSpots() {
      $$('.vr-spot', world).forEach(el => el.remove());
      if (mode !== 'scene') return;
      const list = VR_SPOTS[zoneKey];
      world.insertAdjacentHTML('beforeend', list.map((p, i) => `
        <button class="vr-spot" type="button" data-i="${i}" style="left:${p.x}%;top:${p.y}%;--s:${p.s}" aria-label="${pick('礁石基座', 'Reef base')} ${i + 1}">
          <span class="vr-ring" aria-hidden="true"></span>
          <span class="vr-rock" aria-hidden="true"></span>
          <span class="vr-coral" aria-hidden="true">${coralSVG(i)}</span>
        </button>`).join(''));
    }

    function resetBoard() {
      planted = new Set();
      target = -1;
      finished = false;
      clearTimeout(doneTimer);
      $$('.vr-plant', world).forEach(el => el.remove());
      $$('.vr-spot', world).forEach(el => el.classList.remove('planted', 'aim'));
      reticle.classList.remove('lock');
      panX = panXTo = 0; panY = panYTo = 0;
      paintCount();
      if (mode === 'scene') buildSpots();
    }

    function applyZone() {
      const z = zone();
      stage.classList.toggle('zone-shallow', zoneKey === 'shallow');
      stage.classList.toggle('zone-deep', zoneKey === 'deep');
      zoneChip.textContent = zt(z.name) + ' · ' + zt(z.depth);
      sceneEl.textContent = zt(z.scene);
      $$('.vr-zone', root).forEach(b => b.classList.toggle('on', b.dataset.zone === zoneKey));
      if (mode === 'scene') buildSpots();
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
      guide.classList.add('hide');
      intro.classList.remove('hide');
      resetBoard();
      applyZone();
      replayLines();
      setTip('');
    }

    function startPlay() {
      intro.classList.add('hide');
      done.classList.add('hide');
      guide.classList.add('hide');
      stage.classList.remove('in-intro');
      stage.classList.add('playing');
      resetBoard();
      focusStage();
      if (mode === 'cam' && stream) {
        setTip(baseTip());
        showGuide(false);
      } else if (HAS_CAM) {
        setTip(pick('正在请求摄像头权限……如果弹出提示，请点「允许」，你的房间就会变成海底。', 'Asking for camera permission… if a prompt appears, tap Allow and your room becomes the seafloor.'), 4000);
        enableCam(false).then(ok => {
          if (!stage.isConnected || !stage.classList.contains('playing')) return;
          if (ok) setTip(baseTip());
          showGuide(false);
        });
      } else {
        setMode('scene');
        setTip(baseTip());
        showGuide(false);
      }
    }

    /* ---------------- 种珊瑚 ---------------- */
    function scheduleFinish() {
      clearTimeout(doneTimer);
      doneTimer = setTimeout(() => { if (stage.isConnected) finish(); }, 1100);
    }

    function plantAt(i) {
      if (planted.size >= TOTAL) return false;
      const el = $('.vr-spot[data-i="' + i + '"]', world);
      if (!el || el.classList.contains('planted')) return false;
      el.classList.add('planted');
      el.classList.remove('aim');
      planted.add(i);
      paintCount();
      hideGuide();
      if (planted.size >= TOTAL) {
        setTip(pick('4 株都种下了！', 'All four are planted!'), 1200);
        scheduleFinish();
      } else {
        setTip(pick('种下了 ' + planted.size + ' 株。继续拖动画面，找下一块礁石。', 'Planted ' + planted.size + '. Keep dragging to find the next patch of reef.'), 1800);
      }
      return true;
    }

    /* 摄像头模式：在任意位置种下一株（世界坐标里，跟着画面一起平移） */
    function plantFree(clientX, clientY) {
      if (planted.size >= TOTAL || finished) return false;
      const W = stage.clientWidth || 1, H = stage.clientHeight || 1;
      const sr = stage.getBoundingClientRect();
      const wx = clamp((clientX - sr.left + panX * W * 0.4) / (W * 1.4) * 100, 4, 96);
      const wy = clamp((clientY - sr.top + panY * H * 0.4) / (H * 1.4) * 100, 8, 95);
      const id = nextId++;
      const depthScale = 0.56 + 0.68 * (wy / 100);
      const scale = depthScale * (0.9 + Math.random() * 0.22);
      const el = document.createElement('div');
      el.className = 'vr-plant';
      el.dataset.k = String(id);
      el.style.left = wx.toFixed(2) + '%';
      el.style.top = wy.toFixed(2) + '%';
      el.style.zIndex = String(Math.round(wy) + 3);
      el.style.setProperty('--s', scale.toFixed(3));
      el.innerHTML = `<i class="vr-blip" aria-hidden="true"></i>
        <span class="vr-rock" aria-hidden="true"></span>
        <span class="vr-plant-coral" aria-hidden="true">${coralSVG(planted.size % 5)}</span>
        <span class="vr-bubbles" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
      world.appendChild(el);
      planted.add(id);
      paintCount();
      hideGuide();
      if (planted.size >= TOTAL) {
        setTip(pick('4 株都种下了！这片空间被你种活了。', 'All four are planted — this space is alive again!'), 1200);
        scheduleFinish();
      } else {
        setTip(pick('种下了 ' + planted.size + ' 株！在别的位置再点一下，看看能长成什么样。', 'Planted ' + planted.size + '! Tap somewhere else and see what grows.'), 1900);
      }
      return true;
    }

    function finish() {
      if (finished) return;
      finished = true;
      stage.classList.remove('playing');
      guide.classList.add('hide');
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
      }, 550);
    }

    function noAim() {
      setTip(pick('还差一点：拖动画面，把准星转到发光的圆环上。', 'Not quite — drag until the reticle sits on a glowing ring.'), 1600);
    }

    /* ---- 拖动环视 / 轻点种苗 ---- */
    stage.addEventListener('pointerdown', e => {
      if (!stage.classList.contains('playing') || finished || camPending) return;
      if (e.target.closest('.vr-hud, .vr-overlay, .vr-guide')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, panX: panXTo, panY: panYTo, moved: 0 };
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      if (drag.moved > 16) hideGuide();
      if (mode === 'cam') {
        const W = stage.clientWidth || 1, H = stage.clientHeight || 1;
        panXTo = clamp01(drag.panX - dx / (W * 0.4));
        panYTo = clamp01(drag.panY - dy / (H * 0.4));
      } else {
        const W = stage.clientWidth || 1;
        panXTo = clamp01(drag.panX - dx / (W * 2));
      }
    });
    stage.addEventListener('pointerup', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const tap = drag.moved < 10;
      drag = null;
      focusStage();
      if (!tap || !stage.classList.contains('playing') || finished) return;
      if (mode === 'cam') {
        plantFree(e.clientX, e.clientY);
        return;
      }
      const hit = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null;
      const spotEl = hit && hit.closest ? hit.closest('.vr-spot') : null;
      if (spotEl) plantAt(Number(spotEl.dataset.i));
      else if (target >= 0) plantAt(target);
      else noAim();
    });
    stage.addEventListener('pointercancel', () => { drag = null; });

    /* ---- 键盘：方向键 / WASD 环顾，空格 / 回车种苗 ---- */
    function onKey(e) {
      if (!stage.isConnected) { cleanup(); return; }
      if (finished) return;
      const tag = e.target && e.target.tagName ? e.target.tagName : '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      const k = e.key;
      if (!intro.classList.contains('hide')) {
        if ((k === ' ' || k === 'Enter') && tag !== 'BUTTON') { e.preventDefault(); skipIntro(); }
        return;
      }
      if (!guide.classList.contains('hide')) {
        if (k === ' ' || k === 'Enter' || k === 'Escape') { e.preventDefault(); hideGuide(); return; }
      }
      if (!stage.classList.contains('playing')) return;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { panXTo = clamp01(panXTo - (mode === 'cam' ? 0.08 : 0.05)); e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { panXTo = clamp01(panXTo + (mode === 'cam' ? 0.08 : 0.05)); e.preventDefault(); }
      else if (mode === 'cam' && (k === 'ArrowUp' || k === 'w' || k === 'W')) { panYTo = clamp01(panYTo - 0.08); e.preventDefault(); }
      else if (mode === 'cam' && (k === 'ArrowDown' || k === 's' || k === 'S')) { panYTo = clamp01(panYTo + 0.08); e.preventDefault(); }
      else if (k === ' ' || k === 'Enter') {
        e.preventDefault();
        if (camPending) return;
        if (mode === 'cam') {
          const sr = stage.getBoundingClientRect();
          plantFree(sr.left + sr.width * (0.35 + Math.random() * 0.3), sr.top + sr.height * (0.38 + Math.random() * 0.3));
        } else if (target >= 0) plantAt(target);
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
      stopStream();
    }

    /* ---- 主循环：平滑环视 + 场景模式准星命中 ---- */
    function tick() {
      if (!stage.isConnected) { cleanup(); return; }
      const W = stage.clientWidth || 1, H = stage.clientHeight || 1;
      const cam = mode === 'cam';
      panX += (panXTo - panX) * 0.2;
      panY += (panYTo - panY) * 0.2;
      const tx = -panX * W * (cam ? 0.4 : 2);
      const ty = -panY * H * 0.4;
      if (cam) {
        world.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
        video.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)' + (mirror ? ' scaleX(-1)' : '');
      } else {
        world.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
        sky.style.transform = 'translate3d(' + (-panX * 7) + '%,0,0) scale(1.06)';
      }

      if (!cam && stage.classList.contains('playing') && !finished) {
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
      } else if (cam && stage.classList.contains('playing') && !finished && performance.now() > tipLock && !camPending) {
        const want = baseTip();
        if (tipEl.textContent !== want) tipEl.textContent = want;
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
    intro.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      intro.classList.add('skip');
    });
    guide.addEventListener('click', e => {
      e.preventDefault();
      hideGuide();
      focusStage();
    });
    camBtn.addEventListener('click', () => {
      if (camPending) return;
      if (mode === 'cam') {
        stopStream();
        setMode('scene');
        if (stage.classList.contains('playing')) {
          resetBoard();
          setTip(pick('已切回海底场景。想用自己的房间，点右上角「📷 打开摄像头」。', 'Back to the seafloor scene. Tap “Open camera” at the top right to use your own room.'), 2800);
        }
      } else {
        if (stage.classList.contains('in-intro')) {
          setTip('');
          camBtn.blur();
          return;
        }
        setTip(pick('正在请求摄像头权限……如果弹出提示，请点「允许」。', 'Asking for camera permission… tap Allow if prompted.'), 3000);
        enableCam(true).then(ok => {
          if (ok && stage.classList.contains('playing') && !finished) showGuide(false);
        });
      }
    });
    againBtn.addEventListener('click', () => {
      if (!intro.classList.contains('hide')) { showIntro(); return; }
      startPlay();
    });
    doneAgain.addEventListener('click', startPlay);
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

    setMode('scene');
    showIntro();
    raf = requestAnimationFrame(tick);
  }
};

/* VR 体验是潜点主页的第 4 个大板块（任务 04），不注册进研究站的 MODULES */
