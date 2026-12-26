/* ============================================================
   vr.js — 任务 04（潜点主页第 4 大板块）· VR 体验：海底种珊瑚
   每一潜随机生成一片受损礁面：
   - 找对礁面：粉紫硬底直接种；覆藻/积泥的先点两下清掉；松沙/碎石种不住
   - 种满并保住 4 株珊瑚苗
   - 过程里有塑料袋漂来缠珊瑚、长棘海星爬上珊瑚啃苗，要点掉 / 赶走
   摄像头模式：你的房间就是海底；没有摄像头权限时自动退回海底全景场景。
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
      '浅水区光照足，珊瑚苗长得快。一年后这些苗会长成一丛鹿角珊瑚，小鱼又有了躲藏的地方。',
      'Shallow water gets plenty of light, so fragments grow fast. In a year they will be a thicket of staghorn coral — shelter for small fish again.'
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
      '深水区光弱、长得慢，但水流稳，熬过风浪的机会更大。这些苗会慢慢铺开，成为礁区深处的骨架。',
      'Deep water is dim and slow-growing, but the current is steady and these fragments can weather storms. They will spread out and become the framework of the deeper reef.'
    ]
  }
};

/* ---------------- 认一认：参考 AR 部件百科，给海底的每个部件配上知识卡 ---------------- */
const VR_PARTS = [
  {
    id: 'rock',
    name: ['礁石硬底', 'Hard reef rock'], short: ['硬底', 'Rock'],
    def: ['造礁珊瑚的幼虫只能附着在坚硬的礁石上。松沙一冲就散，碎石一碰就滚，都留不住珊瑚苗。',
          'Coral larvae can only settle on hard rock. Loose sand washes away and rubble rolls — neither can hold a fragment.'],
    facts: [
      ['一片稳定的硬底，要靠珊瑚一代代沉积钙质、花上几十年甚至上百年，才堆得出整座礁体。',
       'A stable hard bottom is built over decades or centuries, as generation after generation of coral lays down calcium.'],
      ['清掉藻泥后，把珊瑚苗贴紧岩面，它会分泌粘液，几周内自己固定住。',
       'Clear the algae or silt, press a fragment onto the rock, and it secretes mucus and anchors itself within weeks.']
    ]
  },
  {
    id: 'polyp',
    name: ['珊瑚虫', 'Coral polyp'], short: ['珊瑚虫', 'Polyp'],
    def: ['珊瑚不是石头：它是成千上万只几毫米大的小动物——珊瑚虫，住在自己分泌的骨骼里。',
          'A coral is not a rock: it is thousands of tiny animals called polyps, a few millimetres each, living in skeletons they build themselves.'],
    facts: [
      ['每只珊瑚虫有一圈触手，用来捕捉浮游生物；你看到的“一株珊瑚”，其实是成千上万个兄弟姐妹共享一片骨骼。',
       'Each polyp has a ring of tentacles to catch plankton. A single “coral head” is thousands of siblings sharing one skeleton.'],
      ['珊瑚虫会伸出细丝在彼此之间传递养分——种下的是枝条，长出来的是它们共同的家。',
       'Polyps pass nutrients to each other along fine strands — you plant a branch, and they all move in.']
    ]
  },
  {
    id: 'zoox',
    name: ['虫黄藻', 'Zooxanthellae'], short: ['虫黄藻', 'Zoox'],
    def: ['住在珊瑚虫体内的单细胞藻类，靠光合作用给珊瑚供能，也给了珊瑚颜色。',
          'Single-celled algae living inside coral cells. They photosynthesise to feed the coral — and give it its colour.'],
    facts: [
      ['珊瑚虫提供庇护和氮、磷等废物，虫黄藻把光合作用产出的糖类回赠——彼此养着对方。',
       'The polyp offers shelter and waste nutrients; the algae hand back sugars from photosynthesis. They live off each other.'],
      ['海水持续变暖时，珊瑚虫会把虫黄藻赶走，只剩白色骨骼——这就是「珊瑚白化」。',
       'When the water stays too warm, the polyp expels its algae and leaves white skeleton behind — that is coral bleaching.']
    ]
  },
  {
    id: 'skeleton',
    name: ['钙质骨骼', 'Calcium skeleton'], short: ['骨骼', 'Skeleton'],
    def: ['珊瑚虫吸收海水里的钙，一层层沉积出碳酸钙骨骼；整座礁，就是无数代珊瑚留下的骨骼。',
          'Polyps take calcium from seawater and lay it down as calcium carbonate. An entire reef is the skeleton of countless coral generations.'],
    facts: [
      ['像大堡礁那样的巨型礁体，是成千上万年、一代代珊瑚虫慢慢累积出来的。',
       'A giant reef like the Great Barrier Reef was built over tens of thousands of years, generation upon generation.'],
      ['海水变酸会拖慢骨骼沉积，让珊瑚长得更慢、更脆。',
       'More acidic seawater slows skeleton building, making corals grow slower and weaker.']
    ]
  },
  {
    id: 'staghorn',
    name: ['鹿角珊瑚苗', 'Staghorn fragment'], short: ['珊瑚苗', 'Fragment'],
    def: ['从母株上剪下的一小截鹿角珊瑚枝条，是珊瑚修复里最常用的「苗」。',
          'A small branch cut from a mother colony of staghorn coral — the most common “seedling” in reef restoration.'],
    facts: [
      ['鹿角珊瑚长得快，一年能长约 10 厘米；但脆、怕热，也最容易白化。',
       'Staghorn grows fast — about 10 cm a year — but it is brittle, heat-sensitive and among the first to bleach.'],
      ['把苗固定到硬底上，几个月就能贴紧岩面，再慢慢冒出新的分枝。',
       'Fixed onto hard rock, a fragment grips the surface within months and slowly sends out new branches.']
    ]
  },
  {
    id: 'algae',
    name: ['丝状藻', 'Turf algae'], short: ['丝状藻', 'Algae'],
    def: ['一层快速生长的丝状海藻，受损或营养盐偏高的礁面上最先冒出来。',
          'A fast-growing mat of fine algae that appears first on damaged reefs or where nutrients are high.'],
    facts: [
      ['藻一多就遮光、抢地方，把珊瑚虫挤得喘不过气——所以要先清掉，再补种珊瑚苗。',
       'Thick algae block light and crowd space, smothering the polyps — clear it first, then replant.'],
      ['健康的珊瑚礁会反过来压住藻的扩张；护住珊瑚，就是护住这道平衡。',
       'A healthy reef holds algae back. Protecting coral means protecting that balance.']
    ]
  },
  {
    id: 'star',
    name: ['长棘海星', 'Crown-of-thorns starfish'], short: ['海星', 'Starfish'],
    def: ['专门啃食活珊瑚的海星，全身长满带毒的棘刺；数量爆发时，能把整片礁吃得只剩白骨。',
          'A starfish that eats living coral and is covered in venomous spines. In an outbreak, whole patches of reef are left bare.'],
    facts: [
      ['一只成体一年能啃掉好几平方米的活珊瑚，爆发时一片礁会聚集成千上万只。',
       'One adult can strip several square metres of living coral a year; in an outbreak, thousands gather on a single reef.'],
      ['它只吃活珊瑚，不碰死骨骼——看见它，说明这片礁还有活珊瑚，及时赶走还来得及。',
       'It eats living coral, not dead skeleton — so seeing one means this reef is still alive and worth defending.']
    ]
  },
  {
    id: 'plastic',
    name: ['塑料垃圾', 'Plastic litter'], short: ['塑料', 'Plastic'],
    def: ['漂在海底的塑料袋、包装膜，会盖住珊瑚、挡住阳光，还会划伤珊瑚虫。',
          'Plastic bags and wrappers drifting over the reef smother coral, block sunlight and cut the polyps.'],
    facts: [
      ['被缠住的珊瑚会窒息、感染，塑料还会把病菌带到下一片礁面。',
       'Wrapped coral suffocates and gets infected — and plastic can carry germs on to the next patch.'],
      ['塑料要几百年才能分解；捞走一件就少一件，这是最直接的守护。',
       'Plastic takes centuries to break down. Every piece pulled out is one less threat — the most direct help there is.']
    ]
  }
];

/* 小图标：48×48，纯色填充、不依赖外部资源 */
function partIcon(id) {
  const svg = inner => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;
  switch (id) {
    case 'rock':
      return svg(`<ellipse cx="24" cy="32" rx="19" ry="9" fill="#7a4bb0"/><ellipse cx="23" cy="29" rx="16" ry="8" fill="#c58df0"/><ellipse cx="19" cy="26" rx="9" ry="4.5" fill="#f0c8ff" opacity=".8"/><circle cx="30" cy="29" r="1.6" fill="#ffe6a8"/><circle cx="16" cy="31" r="1.3" fill="#ffe6a8"/>`);
    case 'polyp':
      return svg(`<g fill="#ff9fb1"><circle cx="24" cy="24" r="7"/><circle cx="24" cy="10.5" r="3.1"/><circle cx="24" cy="37.5" r="3.1"/><circle cx="10.5" cy="24" r="3.1"/><circle cx="37.5" cy="24" r="3.1"/><circle cx="14.5" cy="14.5" r="2.8"/><circle cx="33.5" cy="14.5" r="2.8"/><circle cx="14.5" cy="33.5" r="2.8"/><circle cx="33.5" cy="33.5" r="2.8"/></g><circle cx="24" cy="24" r="3.4" fill="#5c1f3a"/><circle cx="24" cy="24" r="2" fill="#ffd166"/>`);
    case 'zoox':
      return svg(`<circle cx="24" cy="24" r="18" fill="rgba(255,209,102,.14)" stroke="rgba(255,209,102,.45)"/><g fill="#ffd166"><circle cx="17" cy="18" r="5"/><circle cx="29" cy="16" r="4.2"/><circle cx="33" cy="27" r="5"/><circle cx="22" cy="30" r="5.6"/><circle cx="12" cy="29" r="3.6"/></g><g fill="#fff3c4" opacity=".85"><circle cx="16" cy="16.5" r="1.5"/><circle cx="31.5" cy="25.5" r="1.5"/><circle cx="21" cy="28" r="1.6"/></g>`);
    case 'skeleton':
      return svg(`<path d="M24 42 V22 M24 30 C18 28 14 22 13 14 M24 25 C30 23 34 17 35 9 M24 34 C19 33 15 29 12 24 M24 31 C29 30 33 26 36 20" fill="none" stroke="#f2ead8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g fill="#ffd166"><circle cx="13" cy="14" r="2.4"/><circle cx="35" cy="9" r="2.4"/><circle cx="12" cy="24" r="2"/><circle cx="36" cy="20" r="2"/></g>`);
    case 'staghorn':
      return svg(`<path d="M24 44 V28 M24 35 C18 32 14 24 13 15 M24 33 C30 30 34 22 35 13 M24 30 C20 26 18 20 19 12 M24 27 C28 24 30 18 29 10" fill="none" stroke="#ff9fb1" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><g fill="#ffd166"><circle cx="13" cy="15" r="2.6"/><circle cx="35" cy="13" r="2.6"/><circle cx="19" cy="12" r="2.2"/><circle cx="29" cy="10" r="2.2"/></g>`);
    case 'algae':
      return svg(`<path d="M10 38 C12 28 9 20 13 12 M18 38 C20 28 17 22 20 15 M26 38 C29 27 25 19 29 10 M34 38 C37 28 34 22 37 14" fill="none" stroke="#7ed957" stroke-width="3.4" stroke-linecap="round"/><path d="M7 40 C16 36 32 36 41 40" fill="none" stroke="#4e8f3a" stroke-width="3" stroke-linecap="round"/>`);
    case 'star':
      return svg(`<path d="M24 4 L28.6 16.4 L42 13.6 L32 23.4 L42 33.2 L28.6 30.4 L24 43 L19.4 30.4 L6 33.2 L16 23.4 L6 13.6 L19.4 16.4 Z" fill="#ff9a52" stroke="#7a2408" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="24" r="5" fill="#ffd79a" opacity=".85"/><circle cx="21.5" cy="23" r="1.1" fill="#7a2408"/><circle cx="26.5" cy="23" r="1.1" fill="#7a2408"/>`);
    case 'plastic':
      return svg(`<path d="M16 14 C16 8 24 6 28 10 C32 6 38 9 37 16 C42 19 41 28 37 32 L40 43 C37 47 21 47 16 44 L19 33 C13 29 12 18 16 14 Z" fill="rgba(226,246,255,.88)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/><path d="M20 22 C25 26 31 25 35 21 M22 33 C26 36 32 35 35 32" fill="none" stroke="#5e9cb4" stroke-width="2" stroke-linecap="round"/>`);
    default:
      return svg('');
  }
}

const VR = {
  icon: '🥽',
  kicker: '板块 8 · 沉浸体验',
  get title() { return pick('VR 体验：海底种珊瑚', 'VR dive: plant coral'); },
  get desc() {
    return pick(
      '打开摄像头，把房间变成海底：分辨礁面、清掉藻泥、种下 4 株珊瑚苗，赶走啃苗的长棘海星；点「认一认」还能看懂珊瑚虫、虫黄藻、钙质骨骼这些部件。',
      'Open your camera and turn your room into the seafloor: read the reef, clear algae and silt, plant four fragments, hold off starfish — and tap “Parts” to learn the coral polyp, zooxanthellae, skeleton and more.'
    );
  },

  render() {
    const canCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const howLine = canCam
      ? pick(
          '接下来会打开摄像头，你的房间就是海底。不是每块地方都能种：粉紫色硬底可以直接种；覆着绿藻或泥沙的先点两下清掉；松沙和碎石抓不住苗。种下 4 株，还要守住它们不被海星和塑料伤到。',
          'Next we will open your camera and your room becomes the seafloor. Not every patch will hold a fragment: pink hard rock is ready; clear algae or silt with two taps first; sand and rubble will not hold. Plant four — and keep starfish and plastic off them.'
        )
      : pick(
          '按住画面拖动环顾这片海底：粉紫色硬底可以直接种；覆着绿藻或泥沙的先点两下清掉；松沙和碎石抓不住苗。种下 4 株，还要守住它们不被海星和塑料伤到。',
          'Drag to look around the reef: pink hard rock is ready; clear algae or silt with two taps first; sand and rubble will not hold. Plant four — and keep starfish and plastic off them.'
        );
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
        <div class="vr-year" id="vrYear" aria-live="polite"></div>

        <div class="vr-hud">
          <div class="vr-chips">
            <span class="vr-chip" id="vrZoneChip">${pick('浅水区', 'Shallow zone')} · ${pick('约 6 米', 'about 6 m')}</span>
            <span class="vr-chip">${pick('成活', 'Alive')} <b id="vrPlanted">0</b> / <b id="vrGoal">4</b></span>
          </div>
          <div class="vr-actions">
            <button class="vr-fs vr-back" id="vrBack" type="button">← ${pick('返回潜点', 'Back to dive')}</button>
            <button class="vr-fs" id="vrCamBtn" type="button">📷 ${pick('打开摄像头', 'Open camera')}</button>
            <button class="vr-fs" id="vrAgain" type="button">↺ ${pick('重新开始', 'Restart')}</button>
            <button class="vr-fs" id="vrFs" type="button">⛶ ${pick('全屏', 'Full screen')}</button>
          </div>
        </div>

        <aside class="vr-parts" id="vrParts" aria-label="${pick('认一认：海底部件知识', 'Know the reef: part by part')}">
          <p class="vr-parts-h">${pick('认一认', 'Parts')} <b id="vrPartsN">0/8</b></p>
          <div class="vr-parts-list" id="vrPartsList" role="group">
            ${VR_PARTS.map((p, i) => `<button class="vr-part" type="button" data-part="${p.id}" data-idx="${i}" aria-label="${pick(p.name[0], p.name[1])}">
              <span class="vr-part-ic" aria-hidden="true">${partIcon(p.id)}</span>
              <span class="vr-part-nm">${pick(p.short[0], p.short[1])}</span>
            </button>`).join('')}
          </div>
        </aside>

        <section class="vr-kb hide" id="vrKb" role="dialog" aria-labelledby="vrKbT" aria-modal="false">
          <button class="vr-kb-x" id="vrKbClose" type="button" aria-label="${pick('关掉知识卡', 'Close card')}">×</button>
          <div class="vr-kb-art" id="vrKbArt" aria-hidden="true"></div>
          <p class="vr-kb-k" id="vrKbKick"></p>
          <h3 class="vr-kb-t" id="vrKbT"></h3>
          <p class="vr-kb-def" id="vrKbDef"></p>
          <ul class="vr-kb-facts" id="vrKbFacts"></ul>
          <div class="vr-kb-nav">
            <button class="vr-kb-btn" id="vrKbPrev" type="button" aria-label="${pick('上一个部件', 'Previous part')}">←</button>
            <span class="vr-kb-idx" id="vrKbIdx"></span>
            <button class="vr-kb-btn" id="vrKbNext" type="button" aria-label="${pick('下一个部件', 'Next part')}">→</button>
          </div>
        </section>

        <div class="vr-tip" id="vrTip" aria-live="polite"></div>

        <div class="vr-guide hide" id="vrGuide" role="dialog" aria-live="polite">
          <div class="vr-guide-hand" aria-hidden="true">
            <span class="g-arrow g-l">←</span><span class="g-hand">👆</span><span class="g-arrow g-r">→</span>
          </div>
          <p class="vr-guide-t" id="vrGuideT"></p>
          <p class="vr-guide-s" id="vrGuideS"></p>
          <div class="vr-legend" aria-hidden="true">
            <span><i class="lg lg-rock"></i>${pick('粉紫硬底 · 直接种', 'Pink hard rock · plant')}</span>
            <span><i class="lg lg-algae"></i>${pick('带藻/积泥 · 点两下清掉', 'Algae or silt · two taps to clear')}</span>
            <span><i class="lg lg-sand"></i>${pick('松沙/碎石 · 种不住', 'Sand or rubble · won’t hold')}</span>
          </div>
          <button class="vr-guide-btn" id="vrGuideOk" type="button">${pick('知道了，开始找礁面', 'Got it — find a patch')}</button>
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
            <h2 id="vrDoneTitle">${pick('这一小片海底，被你种活了。', 'This patch of seafloor is alive again.')}</h2>
            <p class="vr-line" id="vrDoneText"></p>
            <p class="vr-runlog" id="vrDoneLog"></p>
            <div class="vr-done-stats" id="vrDoneStats"></div>
            <p class="vr-hint">${pick('珊瑚礁恢复得很慢：一株鹿角珊瑚一年只长 10 厘米左右。你今天种下的，是它十年后的骨架。', 'Reefs recover slowly: a staghorn fragment grows only about 10 cm a year. What you planted today is the framework of this reef ten years from now.')}</p>
            <div class="rn-actions">
              <button class="btn primary" id="vrDoneAgain" type="button">${pick('再种一次', 'Plant again')}</button>
              <button class="btn ghost" id="vrDoneSwitch" type="button">${pick('换个深度', 'Try the other depth')}</button>
            </div>
          </div>
        </div>
      </div>
      <p class="vr-foot" id="vrFoot">${pick('提示：允许摄像头后，你的房间就是海底；全屏更像戴着潜水面镜。没有摄像头也能用海底场景体验。', 'Tip: allow the camera and your room becomes the seafloor; full screen feels more like wearing a mask. No camera? You can still use the seafloor scene.')}</p>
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
    const yearEl = $('#vrYear', root);
    const plantedEl = $('#vrPlanted', root);
    const goalEl = $('#vrGoal', root);
    const zoneChip = $('#vrZoneChip', root);
    const sceneEl = $('#vrScene', root);
    const fsBtn = $('#vrFs', root);
    const backBtn = $('#vrBack', root);
    const camBtn = $('#vrCamBtn', root);
    const againBtn = $('#vrAgain', root);
    const startBtn = $('#vrStart', root);
    const doneAgain = $('#vrDoneAgain', root);
    const doneSwitch = $('#vrDoneSwitch', root);
    const partsAside = $('#vrParts', root);
    const partsList = $('#vrPartsList', root);
    const partsN = $('#vrPartsN', root);
    const kb = $('#vrKb', root);
    const kbArt = $('#vrKbArt', root);
    const kbKick = $('#vrKbKick', root);
    const kbT = $('#vrKbT', root);
    const kbDef = $('#vrKbDef', root);
    const kbFacts = $('#vrKbFacts', root);
    const kbIdxEl = $('#vrKbIdx', root);

    const TOTAL = 4;
    const HAS_CAM = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    let hazardUid = 0;
    let zoneKey = 'shallow';
    let mode = 'scene';            /* 'cam' 摄像头 AR / 'scene' 海底全景 */
    let stream = null;
    let mirror = true;
    let camPending = false;
    let guideSeen = false;
    let sites = [];
    let targetSiteId = -1;
    let star = null;
    let plastic = null;
    let starSpawned = 0;
    let plasticCount = 0;
    let plasticNextAt = 0;
    let starAt = 0;
    let cleans = 0, repelled = 0, plasticRemoved = 0, eatenCount = 0;
    let panX = 0.18, panXTo = 0.18, panY = 0, panYTo = 0;
    let drag = null;
    let raf = 0;
    let tipLock = 0;
    let doneTimer = 0;
    let yearTimers = [];
    let finished = false;
    let watchUntil = 0;
    let kbOpen = false, kbIdx = 0, kbPauseAt = 0;
    if (!State.vrKnow || typeof State.vrKnow !== 'object') State.vrKnow = {};

    goalEl.textContent = String(TOTAL);

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const rnd = (a, b) => a + Math.random() * (b - a);
    const zone = () => VR_ZONES[zoneKey];
    const zt = arr => pick(arr[0], arr[1]);
    const siteById = id => sites.find(s => s.id === id);
    const healthyCount = () => sites.reduce((n, s) => n + ((s.planted && !s.wrapped) ? 1 : 0), 0);
    const topPct = vf => (mode === 'cam' ? vf / 1.4 : vf) * 100;
    function shuffle(a) {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    /* ---------------- 文案 ---------------- */
    function zoneLabel(cond) {
      if (cond === 'clean') return [pick('稳固硬底', 'firm rock'), pick('硬底 · 可种', 'Hard rock · plant')];
      if (cond === 'algae') return [pick('覆着丝状藻的礁面', 'algae-covered rock'), pick('丝状藻 · 先清理', 'Algae · clear first')];
      if (cond === 'silt') return [pick('积着泥沙的礁面', 'silt-covered rock'), pick('积泥 · 先清理', 'Silt · clear first')];
      if (cond === 'sand') return [pick('松沙', 'loose sand'), pick('松沙 · 种不住', 'Loose sand · no hold')];
      return [pick('松动碎石', 'loose rubble'), pick('碎石 · 种不住', 'Rubble · no hold')];
    }
    function siteTag(s) {
      if (s.planted) return s.wrapped ? pick('被塑料缠住了', 'Wrapped in plastic') : pick('已种下', 'Planted');
      return zoneLabel(s.cond)[1];
    }
    function siteLabel(s) {
      const base = pick('礁面 ', 'Reef patch ') + (s.id + 1) + ' · ' + zoneLabel(s.cond)[0];
      if (s.planted && s.wrapped) return base + pick('（被塑料缠住）', ' (wrapped in plastic)');
      if (s.planted) return base + pick('（已种下珊瑚苗）', ' (coral planted)');
      return base;
    }
    function refreshSite(s) {
      if (!s.el) return;
      s.el.classList.remove('cond-clean', 'cond-algae', 'cond-silt', 'cond-sand', 'cond-rubble');
      s.el.classList.add('cond-' + s.cond);
      s.el.classList.toggle('wrapped', !!s.wrapped);
      if (!s.planted) s.el.classList.remove('part');
      const tag = $('.vr-tag', s.el);
      if (tag) tag.textContent = siteTag(s);
      s.el.setAttribute('aria-label', siteLabel(s));
    }
    function baseTip() {
      return mode === 'cam'
        ? pick('拖动画面环顾四周，找粉紫硬底或带藻/积泥的礁面；点在礁面上才有效。', 'Drag to look around for pink hard rock or algae/silt patches; taps only work on a patch.')
        : pick('按住画面拖动环顾海底；把准星移到礁面上，点一下画面或按空格。', 'Drag to look around the reef; move the reticle onto a patch, then tap the view or press Space.');
    }
    function desiredTip() {
      if (watchUntil && healthyCount() >= TOTAL) {
        const sec = Math.max(1, Math.ceil((watchUntil - performance.now()) / 1000));
        return pick(`守住这 ${sec} 秒！点掉靠近的海星和塑料，别让它们碰到珊瑚。`, `Hold for ${sec}s! Tap away any starfish or plastic before it reaches the coral.`);
      }
      if (star) return pick('长棘海星在啃珊瑚！点它两下，把它赶走。', 'A crown-of-thorns starfish is eating a coral! Tap it twice to drive it off.');
      if (plastic && plastic.attached) return pick('塑料缠住了珊瑚——点那只塑料袋，把它捞走。', 'Plastic is smothering a coral — tap the bag to pull it away.');
      if (mode === 'scene' && targetSiteId >= 0) {
        const s = siteById(targetSiteId);
        if (s) {
          if (s.planted) return pick('这里已经种下了，去旁边找别的礁面。', 'Already planted here — look for another patch.');
          if (s.cond === 'clean') return pick('稳固硬底——点一下（或按空格），种下珊瑚苗。', 'Firm rock — tap (or press Space) to plant a fragment.');
          if (s.cond === 'algae') return pick('覆着丝状藻——点一下开始清理。', 'Covered in algae — tap to start clearing it.');
          if (s.cond === 'silt') return pick('积了泥沙——点一下开始清理。', 'Covered in silt — tap to start clearing it.');
          if (s.cond === 'sand') return pick('松沙——苗抓不住，换一块礁面。', 'Loose sand — a fragment will not hold. Find another patch.');
          return pick('松动碎石——一碰就滚，换一块礁面。', 'Loose rubble — it rolls away. Find another patch.');
        }
      }
      return baseTip();
    }
    function setTip(t, holdMs) {
      tipEl.textContent = t;
      tipLock = holdMs ? performance.now() + holdMs : 0;
    }
    function focusStage() {
      try { stage.focus({ preventScroll: true }); } catch (e) { stage.focus(); }
    }
    function paintHud() { plantedEl.textContent = String(healthyCount()); }

    /* ---------------- 认一认：部件知识卡（打开时暂停礁区计时） ---------------- */
    function paintParts() {
      let n = 0;
      $$('.vr-part', partsList).forEach(b => {
        const on = !!State.vrKnow[b.dataset.part];
        b.classList.toggle('learned', on);
        if (on) n++;
      });
      if (partsN) partsN.textContent = n + '/' + VR_PARTS.length;
    }
    function openKb(i) {
      kbIdx = ((i % VR_PARTS.length) + VR_PARTS.length) % VR_PARTS.length;
      const p = VR_PARTS[kbIdx];
      const pad = v => String(v).padStart(2, '0');
      kbArt.innerHTML = partIcon(p.id);
      kbKick.textContent = pick('部件 ', 'Part ') + pad(kbIdx + 1) + ' / ' + pad(VR_PARTS.length);
      kbT.textContent = pick(p.name[0], p.name[1]);
      kbDef.textContent = pick(p.def[0], p.def[1]);
      kbFacts.innerHTML = p.facts.map(f => `<li>${pick(f[0], f[1])}</li>`).join('');
      kbIdxEl.textContent = (kbIdx + 1) + ' / ' + VR_PARTS.length;
      kb.classList.remove('hide');
      if (!kbOpen) { kbOpen = true; kbPauseAt = performance.now(); stage.classList.add('kb-open'); }
      if (!State.vrKnow[p.id]) { State.vrKnow[p.id] = true; saveState(); }
      paintParts();
    }
    function resetKb() {
      if (!kb) return;
      kb.classList.add('hide');
      kbOpen = false;
      stage.classList.remove('kb-open');
    }
    function closeKb() {
      if (!kbOpen) return;
      resetKb();
      const dt = performance.now() - kbPauseAt;
      if (dt > 0) {
        if (watchUntil) watchUntil += dt;
        if (plasticNextAt) plasticNextAt += dt;
        if (starAt) starAt += dt;
        if (tipLock) tipLock += dt;
        if (star) star.born += dt;
        if (plastic) plastic.t0 += dt;
      }
      focusStage();
    }

    /* ---------------- 摄像头 ---------------- */
    function stopStream() {
      if (stream) {
        try { stream.getTracks().forEach(t => t.stop()); } catch (e) {}
        stream = null;
      }
      try { video.pause(); } catch (e) {}
      video.srcObject = null;
    }

    function applyCoordsAll() {
      sites.forEach(s => {
        if (s.el) s.el.style.top = topPct(s.vf).toFixed(2) + '%';
      });
      if (plastic) placePlastic();
      if (star) placeStar();
      $$('.vr-fish', world).forEach(f => {
        const vf = Number(f.dataset.vf);
        if (!isNaN(vf)) f.style.top = topPct(vf).toFixed(1) + '%';
      });
    }

    function setMode(uiMode) {
      mode = uiMode;
      stage.classList.toggle('cam', mode === 'cam');
      camBtn.setAttribute('aria-pressed', mode === 'cam' ? 'true' : 'false');
      camBtn.textContent = mode === 'cam'
        ? '🌊 ' + pick('海底场景', 'Seafloor scene')
        : '📷 ' + pick('打开摄像头', 'Open camera');
      applyCoordsAll();
      reticle.classList.toggle('lock', false);
      if (stage.classList.contains('playing') && !guide.classList.contains('hide')) hideGuide();
    }

    function fallbackScene(msg) {
      camPending = false;
      stopStream();
      setMode('scene');
      if (msg && stage.classList.contains('playing') && !finished) setTip(msg, 3800);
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
        if (stage.classList.contains('playing') && !finished) {
          setTip(pick('摄像头已打开：你的房间就是海底。拖动画面环顾四周，点礁面清理或种苗。', 'Camera on: your room is now the seafloor. Drag to look around, then tap a reef patch to clear or plant.'), 3200);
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
      if (t) t.textContent = pick('先找对礁面，再种珊瑚', 'Find the right reef first, then plant');
      if (sGuid) sGuid.textContent = mode === 'cam'
        ? pick('按住画面拖动，环顾你的房间：粉紫硬底直接点；带藻或积泥的先点两下清掉；松沙、碎石种不住。海星和塑料还会来捣乱。不认识的部件，点旁边「认一认」。', 'Hold and drag to look around your room: pink rock takes a fragment straight away; clear algae or silt with two taps; sand and rubble will not hold. Starfish and plastic will show up too. Tap “Parts” to learn what you see.')
        : pick('按住画面拖动，环顾这片海底：粉紫硬底直接点；带藻或积泥的先点两下清掉；松沙、碎石种不住。海星和塑料还会来捣乱。不认识的部件，点旁边「认一认」。', 'Hold and drag to look around the reef: pink rock takes a fragment straight away; clear algae or silt with two taps; sand and rubble will not hold. Starfish and plastic will show up too. Tap “Parts” to learn what you see.');
      guide.classList.remove('hide');
      stage.classList.add('guiding');
    }
    function hideGuide() {
      if (guide.classList.contains('hide')) return;
      guide.classList.add('hide');
      stage.classList.remove('guiding');
      const now = performance.now();
      if (plasticNextAt) plasticNextAt = Math.max(plasticNextAt, now + 1500);
      if (starAt) starAt = Math.max(starAt, now + 1500);
    }

    /* ---------------- 礁面生成 ---------------- */
    function buildSites() {
      const slots = [];
      const xsLat = [7.5, 29, 53.5, 78.5], xsLon = [16, 41, 65.5, 90];
      for (let i = 0; i < 4; i++) slots.push({ x: clamp(xsLat[i] + rnd(-2.2, 2.2), 4.5, 95.5), vf: 0.585 + rnd(-0.02, 0.025) });
      for (let i = 0; i < 4; i++) slots.push({ x: clamp(xsLon[i] + rnd(-2.2, 2.2), 4.5, 95.5), vf: 0.735 + rnd(-0.025, 0.02) });
      const left = slots.filter(s => s.x < 50);
      const right = slots.filter(s => s.x >= 50);
      const covered = () => (Math.random() < 0.5 ? 'algae' : 'silt');
      /* 左右两半都至少有 2 块可种（左 3、右 2），想种满 4 株必须两头都看 */
      const leftConds = shuffle(['clean', 'clean', covered(), Math.random() < 0.55 ? 'sand' : 'rubble']);
      const rightConds = shuffle(['clean', covered(), 'rubble', Math.random() < 0.55 ? 'sand' : 'rubble']);
      const pool = [];
      left.forEach((slot, i) => pool.push({ slot, cond: leftConds[i] }));
      right.forEach((slot, i) => pool.push({ slot, cond: rightConds[i] }));
      shuffle(pool);
      sites = pool.map(({ slot, cond }, i) => {
        const s = {
          id: i,
          x: slot.x,
          vf: clamp(slot.vf, 0.54, 0.80),
          s: cond === 'sand' || cond === 'rubble' ? +rnd(0.86, 1.0).toFixed(2) : +rnd(0.92, 1.08).toFixed(2),
          rot: +rnd(-5, 5).toFixed(1),
          cond, rub: 0, planted: false, wrapped: false, el: null
        };
        s.el = makeSiteEl(s);
        world.appendChild(s.el);
        return s;
      });
    }

    function coralVariant(s) {
      return (zoneKey === 'deep' ? 2 : 0) + (s.id % 2);
    }

    function makeSiteEl(s) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vr-site cond-' + s.cond;
      b.dataset.id = String(s.id);
      b.style.left = s.x.toFixed(2) + '%';
      b.style.top = topPct(s.vf).toFixed(2) + '%';
      b.style.setProperty('--s', s.s);
      b.style.setProperty('--rot', s.rot + 'deg');
      b.style.zIndex = String(3 + Math.round(s.vf * 20));
      b.innerHTML = `
        <span class="vr-ring" aria-hidden="true"></span>
        <span class="vr-tag" aria-hidden="true"></span>
        <span class="vr-rock" aria-hidden="true"></span>
        <span class="vr-coral" aria-hidden="true">${coralSVG(s.id + (zoneKey === 'deep' ? 2 : 0), coralVariant(s))}</span>
        <span class="vr-bubbl" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span class="vr-puff" aria-hidden="true"></span>`;
      refreshSite(s);
      return b;
    }

    /* ---------------- 回合初始化 / 清理 ---------------- */
    function removePlasticEl() {
      if (plastic && plastic.el && plastic.el.isConnected) plastic.el.remove();
      plastic = null;
    }
    function clearHazards() {
      if (star) {
        if (star.el && star.el.isConnected) star.el.remove();
        star = null;
      }
      if (plastic) {
        if (plastic.el && plastic.el.isConnected) plastic.el.remove();
        plastic = null;
      }
      starAt = 0;
    }
    function clearRunTimers() {
      clearTimeout(doneTimer);
      yearTimers.forEach(t => clearTimeout(t));
      yearTimers = [];
      yearEl.classList.remove('show');
      yearEl.textContent = '';
      stage.classList.remove('alive');
    }

    function newRun() {
      clearRunTimers();
      clearHazards();
      sites.forEach(s => { if (s.el) s.el.remove(); });
      sites = [];
      $$('.vr-fish', world).forEach(el => el.remove());
      finished = false;
      targetSiteId = -1;
      cleans = 0; repelled = 0; plasticRemoved = 0; eatenCount = 0;
      starSpawned = 0; plasticCount = 0;
      panX = panXTo = 0.18;
      panY = panYTo = 0;
      drag = null;
      reticle.classList.remove('lock');
      paintHud();
      buildSites();
      plasticNextAt = performance.now() + rnd(4200, 6000);
      starAt = 0;
    }

    function applyZone() {
      const z = zone();
      stage.classList.toggle('zone-shallow', zoneKey === 'shallow');
      stage.classList.toggle('zone-deep', zoneKey === 'deep');
      zoneChip.textContent = zt(z.name) + ' · ' + zt(z.depth);
      sceneEl.textContent = zt(z.scene);
      $$('.vr-zone', root).forEach(b => b.classList.toggle('on', b.dataset.zone === zoneKey));
    }

    function replayLines() {
      intro.classList.remove('play', 'skip');
      void intro.offsetWidth;
      intro.classList.add('play');
    }

    function showIntro() {
      clearHazards();
      resetKb();
      stage.classList.remove('playing', 'alive');
      stage.classList.add('in-intro');
      done.classList.add('hide');
      guide.classList.add('hide');
      stage.classList.remove('guiding');
      intro.classList.remove('hide');
      finished = false;
      targetSiteId = -1;
      reticle.classList.remove('lock');
      applyZone();
      replayLines();
      setTip('');
    }

    function skipIntro() {
      if (intro.classList.contains('hide')) return;
      if (intro.classList.contains('skip')) { startPlay(); return; }
      intro.classList.add('skip');
    }

    function startPlay() {
      intro.classList.add('hide');
      done.classList.add('hide');
      guide.classList.add('hide');
      resetKb();
      paintParts();
      stage.classList.remove('guiding', 'in-intro');
      stage.classList.add('playing');
      newRun();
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

    /* ---------------- 礁面交互：清理 / 种下 ---------------- */
    function puff(s, kind) {
      const p = $('.vr-puff', s.el);
      if (!p) return;
      p.className = 'vr-puff';
      p.setAttribute('data-kind', kind);
      void p.offsetWidth;
      p.classList.add('go');
      clearTimeout(p._t);
      p._t = setTimeout(() => { if (p.isConnected) p.className = 'vr-puff'; }, 720);
    }

    function planStar(delay) {
      if (star || starAt || starSpawned >= 3 || finished) return;
      const n = healthyCount();
      if (n >= 2) starAt = performance.now() + delay;
    }

    function tapSite(s) {
      if (!s || finished || !stage.classList.contains('playing')) return false;
      if (s.planted) {
        setTip(s.wrapped
          ? pick('先点缠住它的塑料，把它拿开。', 'Free the plastic around it first.')
          : pick('这里已经有一株了，去旁边找找别的礁面。', 'There is already one here — look for another patch.'), 1900);
        return false;
      }
      if (s.cond === 'clean') return plantCoral(s);
      if (s.cond === 'algae' || s.cond === 'silt') return cleanSite(s);
      s.el.classList.remove('reject'); void s.el.offsetWidth; s.el.classList.add('reject');
      setTimeout(() => { if (s.el) s.el.classList.remove('reject'); }, 520);
      if (s.cond === 'sand') {
        setTip(pick('松沙太软，珊瑚苗插下去就被冲走了。找粉紫色硬底，或者先把藻泥清掉。', 'Loose sand is too soft — a fragment gets washed away. Look for pink hard rock, or clear an algae/silt patch.'), 3300);
      } else {
        setTip(pick('碎石一碰就滚，绑不住苗。找粉紫色硬底，或者先把藻泥清掉。', 'Rubble rolls away and cannot hold a fragment. Look for pink hard rock, or clear an algae/silt patch.'), 3300);
      }
      hideGuide();
      return false;
    }

    function cleanSite(s) {
      s.rub++;
      hideGuide();
      if (s.rub < 2) {
        s.el.classList.add('part');
        puff(s, s.cond);
        refreshSite(s);
        setTip(s.cond === 'algae'
          ? pick('刷掉了一层丝状藻，再点一下清理干净。', 'One layer of algae brushed off — tap once more to clear it.')
          : pick('拨开了一层泥沙，再点一下清理干净。', 'One layer of silt pushed away — tap once more to clear it.'), 2400);
        return true;
      }
      s.cond = 'clean';
      s.rub = 2;
      s.el.classList.remove('cond-algae', 'cond-silt', 'part');
      s.el.classList.add('cond-clean', 'fresh');
      cleans++;
      puff(s, 'clean');
      refreshSite(s);
      setTip(pick('礁面清理干净了！再点一下，把珊瑚苗种上去。', 'Patch cleared! Tap once more to plant the fragment.'), 2800);
      return true;
    }

    function plantCoral(s) {
      s.planted = true;
      s.wrapped = false;
      s.rub = 0;
      s.el.classList.remove('fresh', 'reject', 'eaten');
      s.el.classList.add('planted');
      puff(s, 'plant');
      refreshSite(s);
      paintHud();
      hideGuide();
      const n = healthyCount();
      if (n >= TOTAL) {
        watchUntil = performance.now() + 6000;
        if (!plastic && plasticCount < 6) plasticNextAt = performance.now() + 900;
        if (!star && !starAt && starSpawned < 3) starAt = performance.now() + 1400;
        setTip(pick('4 株都种下了——先别走，守住这 6 秒：海星和塑料随时会扑过来。', 'All four are in the ground — hold this patch for six seconds: a starfish or a bag will come.'), 2200);
      } else {
        setTip(pick(`种下了第 ${n} 株。继续找礁面，把剩下的种满。`, `Planted fragment ${n}. Find another patch and keep going.`), 2200);
        planStar(rnd(3000, 4500));
      }
      return true;
    }

    /* ---------------- 动态事件：塑料袋 / 长棘海星 ---------------- */
    function starSVG() {
      const g = 'vrStarG' + (++hazardUid);
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <defs><radialGradient id="${g}" cx="44%" cy="36%" r="70%">
          <stop offset="0" stop-color="#ffc16b"/><stop offset="1" stop-color="#b93a16"/>
        </radialGradient></defs>
        <path d="M32 3 L39 22 L59 17 L45 32 L58 49 L38 44 L32 61 L26 44 L6 49 L19 32 L5 17 L25 22 Z"
          fill="url(#${g})" stroke="#7a2408" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="32" cy="31" r="7.2" fill="#ffd79a" opacity=".78"/>
        <circle cx="27" cy="34" r="1.6" fill="#7a2408"/><circle cx="37" cy="34" r="1.6" fill="#7a2408"/>
        <circle cx="32" cy="25" r="3.4" fill="#ffb26a"/><circle cx="28" cy="26" r="1.2" fill="#fff0c8" opacity=".8"/>
        <circle cx="24" cy="46" r="2" fill="#ffd79a" opacity=".65"/><circle cx="40" cy="46" r="2" fill="#ffd79a" opacity=".65"/>
      </svg>`;
    }
    function plasticSVG() {
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M22 18 C22 10 30 8 34 12 C38 8 45 11 44 19 C50 22 48 32 44 36 L48 56 C44 60 29 61 22 57 L25 37 C18 32 17 22 22 18 Z"
          fill="rgba(226,246,255,.82)" stroke="rgba(255,255,255,.94)" stroke-width="2" stroke-linejoin="round"/>
        <path d="M26 27 C31 32 39 31 43 26 M28 41 C33 45 41 43 44 39" fill="none" stroke="rgba(94,156,180,.75)" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="35" cy="35" rx="19" ry="24" fill="none" stroke="rgba(143,240,226,.5)" stroke-width="1.4" stroke-dasharray="4 6"/>
      </svg>`;
    }
    function fishSVG(i) {
      const cols = ['#ffd166', '#8ff0e2', '#ffb37a', '#c6a4ff'];
      return `<svg viewBox="0 0 40 20" aria-hidden="true" style="color:${cols[i % cols.length]}">
        <path d="M2 10 C10 2 22 3 28 10 C22 17 10 18 2 10 Z M28 10 L38 4 L35 10 L38 16 Z" fill="currentColor"/>
        <circle cx="9" cy="9" r="1.3" fill="#05232d"/>
      </svg>`;
    }

    function placeStar() {
      if (!star || !star.el) return;
      star.el.style.left = clamp(star.x + 1, 2, 98).toFixed(2) + '%';
      star.el.style.top = topPct(star.vf - 0.058).toFixed(2) + '%';
    }
    function placePlastic() {
      if (!plastic || !plastic.el) return;
      plastic.el.style.left = clamp(plastic.x, 1.5, 98.5).toFixed(2) + '%';
      plastic.el.style.top = topPct(plastic.vf).toFixed(2) + '%';
    }

    function spawnStar() {
      const targets = sites.filter(s => s.planted && !s.wrapped);
      if (!targets.length) { starAt = 0; return; }
      const t = targets[Math.floor(Math.random() * targets.length)];
      starSpawned++;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'vr-hazard vr-star';
      el.setAttribute('aria-label', pick('长棘海星，点两下赶走', 'Crown-of-thorns starfish — tap twice to drive it off'));
      el.innerHTML = `${starSVG()}<span class="vr-star-hit">${pick('点两下赶走', 'Tap ×2')}</span><span class="vr-star-timer" aria-hidden="true"><i></i></span>`;
      world.appendChild(el);
      star = { el, targetId: t.id, x: t.x, vf: t.vf, born: performance.now(), dur: 9000, hits: 0 };
      placeStar();
      setTip(pick('长棘海星爬上来了！它专啃活珊瑚，点它两下赶走。', 'A crown-of-thorns starfish is on a coral! It eats living coral — tap it twice to drive it off.'), 3200);
    }

    function hitStar() {
      if (!star || !star.el) return;
      star.hits++;
      star.el.classList.remove('hit'); void star.el.offsetWidth; star.el.classList.add('hit');
      if (star.hits >= 2) {
        resolveStar(true);
      } else {
        setTip(pick('再点一下！把它从珊瑚上赶下去。', 'One more tap to knock it off the coral!'), 1800);
      }
    }

    function eatCoral(s) {
      s.planted = false;
      s.wrapped = false;
      s.rub = 0;
      s.el.classList.remove('planted', 'wrapped');
      s.el.classList.add('eaten');
      setTimeout(() => { if (s.el) s.el.classList.remove('eaten'); }, 900);
      refreshSite(s);
      paintHud();
      eatenCount++;
    }

    function resolveStar(wasRepelled) {
      if (!star) return;
      const st = star;
      star = null;
      if (wasRepelled) {
        repelled++;
        st.el.classList.add('flee');
        const dead = st.el;
        setTimeout(() => dead.remove(), 460);
        setTip(pick('赶走了！长棘海星专啃活珊瑚，种完记得多看一眼礁面。', 'Driven off! Crown-of-thorns starfish eat living coral — keep an eye on the reef as you plant.'), 3000);
      } else {
        const t = siteById(st.targetId);
        if (t) {
          const attachedPlastic = plastic && plastic.attached && plastic.targetId === t.id;
          eatCoral(t);
          if (attachedPlastic) removePlasticEl();
        }
        st.el.classList.add('flee');
        const dead = st.el;
        setTimeout(() => dead.remove(), 460);
        setTip(pick('那株珊瑚苗被啃掉了……再找一块硬底补种回来。', 'That fragment was eaten… find a hard patch and replant it.'), 3400);
      }
      hideGuide();
      planStar(rnd(6500, 9000));
    }

    function spawnPlastic() {
      if (plastic) return;
      const targets = sites.filter(s => s.planted && !s.wrapped);
      const target = targets.length ? targets[Math.floor(Math.random() * targets.length)] : null;
      let x0, y0, x1, y1;
      if (target) {
        x1 = target.x;
        y1 = target.vf - 0.055;
        const dir = Math.random() < 0.5 ? -1 : 1;
        x0 = clamp(target.x + dir * rnd(26, 34), 3, 97);
        y0 = clamp(y1 + rnd(-0.02, 0.07), 0.40, 0.74);
      } else {
        const cx = clamp(panX * 50 + 25, 16, 84);
        x0 = cx - rnd(15, 21);
        x1 = cx + rnd(15, 21);
        y0 = 0.50 + rnd(-0.02, 0.04);
        y1 = y0 + rnd(-0.02, 0.06);
      }
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'vr-hazard vr-plastic';
      el.setAttribute('aria-label', pick('塑料垃圾，点一下捞走', 'Plastic litter — tap to pull it out'));
      el.innerHTML = plasticSVG();
      world.appendChild(el);
      plastic = {
        el, x: x0, vf: y0, x0, y0, x1, y1,
        t0: performance.now(), dur: rnd(6500, 8200),
        attached: false, targetId: target ? target.id : null
      };
      placePlastic();
      setTip(pick('一只塑料袋漂过来了——点它，别让它缠住珊瑚。', 'A plastic bag is drifting in — tap it before it snags a coral.'), 3000);
    }

    function catchPlastic() {
      if (!plastic) return;
      const wasAttached = plastic.attached;
      const t = wasAttached ? siteById(plastic.targetId) : null;
      if (t) {
        t.wrapped = false;
        t.el.classList.remove('wrapped');
        refreshSite(t);
      }
      plasticRemoved++;
      removePlasticEl();
      paintHud();
      if (wasAttached) {
        setTip(pick('塑料拿开了，珊瑚重新露出来。看到漂来的袋子，早点捞走。', 'Bag removed — the coral is exposed again. Catch drifting bags early.'), 2800);
      } else {
        setTip(pick('捞走一件塑料垃圾！每少一件，珊瑚就少一分被缠住的危险。', 'One piece of plastic out of the water! One less thing to smother the coral.'), 2600);
      }
      plasticNextAt = performance.now() + rnd(7000, 10000);
    }

    function updateHazards(now) {
      if (plastic) {
        if (!plastic.attached) {
          const p = clamp01((now - plastic.t0) / plastic.dur);
          plastic.x = plastic.x0 + (plastic.x1 - plastic.x0) * p + Math.sin(p * Math.PI * 3) * 0.5;
          plastic.vf = plastic.y0 + (plastic.y1 - plastic.y0) * p + Math.sin(p * Math.PI * 2) * 0.012;
          placePlastic();
          if (p >= 1) {
            const t = plastic.targetId != null ? siteById(plastic.targetId) : null;
            if (t && t.planted && !t.wrapped) {
              plastic.attached = true;
              plastic.x = t.x + 1.2;
              plastic.vf = t.vf - 0.055;
              placePlastic();
              t.wrapped = true;
              t.el.classList.add('wrapped');
              refreshSite(t);
              paintHud();
              setTip(pick('塑料袋缠住了刚种下的珊瑚！点那只塑料袋，把它拿走。', 'The bag snagged a planted coral! Tap the plastic to pull it off.'), 3200);
            } else {
              removePlasticEl();
              if (healthyCount() < TOTAL) setTip(pick('塑料漂走了，没缠上珊瑚。继续找礁面。', 'The bag drifted on without snagging anything. Keep looking for reef.'), 1900);
              plasticNextAt = now + rnd(6500, 9000);
            }
          }
        } else {
          const t = siteById(plastic.targetId);
          if (!t || !t.planted) { removePlasticEl(); plasticNextAt = now + rnd(6500, 9000); }
        }
      }
      if (star) {
        if (now - star.born >= star.dur) {
          resolveStar(false);
        } else if (star.el) {
          const left = clamp01(1 - (now - star.born) / star.dur);
          star.el.style.setProperty('--life', left.toFixed(3));
        }
      }
    }

    /* ---------------- 收尾：时间快进 + 结算 ---------------- */
    function spawnFish() {
      const planted = sites.filter(s => s.planted);
      if (!planted.length) return;
      for (let i = 0; i < 6; i++) {
        const host = planted[i % planted.length];
        const f = document.createElement('span');
        f.className = 'vr-fish';
        const vf = clamp(host.vf - rnd(0.07, 0.22), 0.2, 0.74);
        f.dataset.vf = String(vf);
        f.style.left = clamp(host.x + rnd(-9, 9), 4, 96).toFixed(1) + '%';
        f.style.top = topPct(vf).toFixed(1) + '%';
        f.style.setProperty('--fd', (i * 0.7 + 0.2).toFixed(1) + 's');
        f.style.setProperty('--fs', rnd(0.75, 1.15).toFixed(2));
        f.innerHTML = fishSVG(i);
        world.appendChild(f);
      }
    }

    function fillDone() {
      const z = zone();
      const title = $('#vrDoneTitle', root);
      if (title) {
        title.textContent = eatenCount > 0
          ? pick('被啃掉的，你又补了回来。', 'What was eaten, you planted back.')
          : repelled > 0
            ? pick('这一小片海底，被你守住了。', 'This little patch of seafloor is safe again.')
            : pick('这一小片海底，被你种活了。', 'This patch of seafloor is alive again.');
      }
      const doneText = $('#vrDoneText', root);
      if (doneText) doneText.textContent = zt(z.done);
      const log = $('#vrDoneLog', root);
      if (log) {
        const bits = [];
        if (cleans) bits.push(pick(`清掉 ${cleans} 处藻泥`, `cleared ${cleans} overgrown patches`));
        if (repelled) bits.push(pick(`赶走 ${repelled} 只长棘海星`, `drove off ${repelled} crown-of-thorns starfish`));
        if (eatenCount) bits.push(pick(`有 ${eatenCount} 株被啃掉后补种`, `replanted ${eatenCount} after losing them`));
        if (plasticRemoved) bits.push(pick(`捞走 ${plasticRemoved} 件塑料`, `pulled out ${plasticRemoved} plastic bags`));
        log.textContent = bits.length
          ? pick(`这一潜的海底记录：${bits.join('，')}。`, `This dive’s reef log: ${bits.join(', ')}.`)
          : pick('这一潜顺得出奇：没长藻泥，海星和塑料也没来得及靠近。', 'A remarkably smooth dive — no overgrowth, and neither starfish nor plastic got close.');
      }
      const stats = $('#vrDoneStats', root);
      if (stats) {
        const spans = [`<span><b>${TOTAL}</b>${pick('株珊瑚苗站稳了', 'fragments settled')}</span>`];
        if (cleans) spans.push(`<span><b>${cleans}</b>${pick('处藻泥清理', 'patches cleared')}</span>`);
        if (repelled) spans.push(`<span><b>${repelled}</b>${pick('只海星被赶走', 'starfish driven off')}</span>`);
        if (plasticRemoved) spans.push(`<span><b>${plasticRemoved}</b>${pick('件塑料捞走', 'bags removed')}</span>`);
        spans.push(`<span><b>${zt(z.name)}</b>${zt(z.depth)}</span>`);
        stats.innerHTML = spans.join('');
      }
    }

    function finish() {
      if (finished) return;
      finished = true;
      watchUntil = 0;
      stage.classList.remove('playing');
      guide.classList.add('hide');
      stage.classList.remove('guiding');
      resetKb();
      reticle.classList.remove('lock');
      sites.forEach(s => s.el && s.el.classList.remove('aim'));
      clearHazards();
      if (typeof markVRDone === 'function') markVRDone();
      if (typeof collect === 'function') {
        collect('vr-plant', 6000, pick('VR 体验 · 亲手种下 4 株珊瑚苗', 'VR dive · planted four fragments by hand'));
      }
      fillDone();
      stage.classList.add('alive');
      yearEl.textContent = pick('1 年后', '1 year later');
      yearEl.classList.add('show');
      spawnFish();
      yearTimers.push(setTimeout(() => { if (stage.isConnected) yearEl.textContent = pick('4 年后', '4 years later'); }, 650));
      yearTimers.push(setTimeout(() => { if (stage.isConnected) yearEl.textContent = pick('10 年后', '10 years later'); }, 1250));
      doneTimer = setTimeout(() => {
        if (!stage.isConnected) return;
        done.classList.remove('hide');
      }, 1750);
    }

    /* ---------------- 指针：拖动环视 / 点按 ---------------- */
    stage.addEventListener('pointerdown', e => {
      if (!stage.classList.contains('playing') || finished || camPending || kbOpen) return;
      if (e.target.closest('.vr-hud, .vr-overlay, .vr-guide, .vr-parts, .vr-kb')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, panX: panXTo, panY: panYTo, moved: 0 };
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      if (drag.moved > 14) hideGuide();
      const W = stage.clientWidth || 1, H = stage.clientHeight || 1;
      if (mode === 'cam') {
        panXTo = clamp(drag.panX - dx / W, 0, 0.4);
        panYTo = clamp01(drag.panY - dy / (H * 0.4));
      } else {
        panXTo = clamp01(drag.panX - dx / W);
        panYTo = 0;
      }
    });
    stage.addEventListener('pointerup', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      focusStage();
      if (kbOpen || !stage.classList.contains('playing') || finished) return;
      if (moved >= 10) return;
      if (!guide.classList.contains('hide')) { hideGuide(); return; }
      const hit = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null;
      const hz = hit && hit.closest ? hit.closest('.vr-hazard') : null;
      if (hz) {
        if (hz.classList.contains('vr-star')) hitStar();
        else if (hz.classList.contains('vr-plastic')) catchPlastic();
        return;
      }
      const sEl = hit && hit.closest ? hit.closest('.vr-site') : null;
      if (sEl) {
        const s = siteById(Number(sEl.dataset.id));
        if (s) tapSite(s);
        return;
      }
      if (mode === 'scene' && targetSiteId >= 0) {
        const s = siteById(targetSiteId);
        if (s) { tapSite(s); return; }
      }
      setTip(pick('那里没有能附着的礁面——拖动画面，找粉紫硬底或带藻/积泥的礁石。', 'Nothing to attach to there — drag around and find pink hard rock or an algae/silt patch.'), 2200);
    });
    stage.addEventListener('pointercancel', () => { drag = null; });

    /* ---------------- 键盘 ---------------- */
    function nearestActionable() {
      const W = stage.clientWidth || 1, H = stage.clientHeight || 1;
      const cx = W / 2, cy = H * 0.56;
      let best = null, bestD = 1e9;
      sites.forEach(s => {
        if (s.planted) return;
        if (s.cond === 'sand' || s.cond === 'rubble') return;
        const sx = (mode === 'cam' ? 1.4 * W * (s.x / 100) - panX * W : 3 * W * (s.x / 100) - panX * 2 * W);
        const sy = s.vf * H - (mode === 'cam' ? panY * 0.4 * H : 0) - 46;
        if (sx < 26 || sx > W - 26) return;
        const d = Math.abs(sx - cx) + Math.abs(sy - cy) * 0.5;
        if (d < bestD) { bestD = d; best = s; }
      });
      return best;
    }
    function onKey(e) {
      if (!stage.isConnected) { cleanup(); return; }
      const tag = e.target && e.target.tagName ? e.target.tagName : '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      const k = e.key;
      if (kbOpen && k === 'Escape') { e.preventDefault(); closeKb(); return; }
      if (e.target && e.target.closest && e.target.closest('.vr-parts, .vr-kb, .vr-hud, .vr-guide, .vr-overlay')) return;
      if (!intro.classList.contains('hide')) {
        if ((k === ' ' || k === 'Enter') && tag !== 'BUTTON') { e.preventDefault(); skipIntro(); }
        return;
      }
      if (finished) return;
      if (!guide.classList.contains('hide')) {
        if (k === ' ' || k === 'Enter' || k === 'Escape') { e.preventDefault(); hideGuide(); return; }
      }
      if (!stage.classList.contains('playing')) return;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { panXTo = Math.max(0, panXTo - 0.09); e.preventDefault(); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { panXTo = Math.min(mode === 'cam' ? 0.4 : 1, panXTo + 0.09); e.preventDefault(); }
      else if (mode === 'cam' && (k === 'ArrowUp' || k === 'w' || k === 'W')) { panYTo = clamp01(panYTo - 0.09); e.preventDefault(); }
      else if (mode === 'cam' && (k === 'ArrowDown' || k === 's' || k === 'S')) { panYTo = clamp01(panYTo + 0.09); e.preventDefault(); }
      else if (k === ' ' || k === 'Enter') {
        e.preventDefault();
        if (camPending) return;
        if (star) { hitStar(); return; }
        if (plastic) { catchPlastic(); return; }
        if (mode === 'scene' && targetSiteId >= 0) {
          const s = siteById(targetSiteId);
          if (s) { tapSite(s); return; }
        }
        const near = nearestActionable();
        if (near) tapSite(near);
        else setTip(baseTip(), 1800);
      }
    }
    document.addEventListener('keydown', onKey);

    /* ---------------- 全屏 ---------------- */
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
      yearTimers.forEach(t => clearTimeout(t));
      yearTimers = [];
      clearHazards();
      stopStream();
      resetKb();
      if (root) delete root.__vrDebug;
    }

    /* ---------------- 主循环 ---------------- */
    function tick() {
      if (!stage.isConnected) { cleanup(); return; }
      const now = performance.now();
      const W = stage.clientWidth || 1, H = stage.clientHeight || 1;
      const cam = mode === 'cam';
      panX += (panXTo - panX) * 0.2;
      panY += (panYTo - panY) * (cam ? 0.2 : 0.3);
      const tx = cam ? -panX * W : -panX * 2 * W;
      const ty = cam ? -panY * 0.4 * H : 0;
      world.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
      if (cam) {
        video.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)' + (mirror ? ' scaleX(-1)' : '');
      } else {
        video.style.transform = '';
        sky.style.transform = 'translate3d(' + (-panX * 10) + '%,0,0) scale(1.06)';
      }

      const playing = stage.classList.contains('playing');
      if (kbOpen) { raf = requestAnimationFrame(tick); return; }
      if (playing && !finished) {
        updateHazards(now);
        const hc = healthyCount();
        if (hc >= TOTAL) {
          if (!watchUntil) watchUntil = now + 6000;
          if (!star && now >= watchUntil) finish();
        } else if (watchUntil) {
          watchUntil = 0;
          setTip(pick('有一株没守住……把缺的补回来，再守一会儿。', 'One did not hold… replant it and hold the patch again.'), 2800);
        }
        if (!finished && guide.classList.contains('hide')) {
          if (!plastic && !star && plasticCount < 6 && now >= plasticNextAt) {
            plasticCount++;
            spawnPlastic();
          }
          if (!star && starAt && now >= starAt) {
            if (plastic) starAt = now + 1100;
            else { starAt = 0; spawnStar(); }
          }
        }
      }

      if (playing && !finished && guide.classList.contains('hide') && now > tipLock) {
        const want = desiredTip();
        if (tipEl.textContent !== want) tipEl.textContent = want;
      }

      if (!cam && playing && !finished) {
        let best = -1, bestD = 1e9;
        const cx = W / 2, cy = H * 0.57;
        sites.forEach(s => {
          if (s.planted) return;
          const sx = 3 * W * (s.x / 100) - panX * 2 * W;
          const sy = s.vf * H - 48;
          if (sx < 26 || sx > W - 26) return;
          const dx = sx - cx, dy = sy - cy;
          if (Math.abs(dx) <= W * 0.16 && Math.abs(dy) <= H * 0.27) {
            const d = Math.abs(dx) + Math.abs(dy) * 0.6;
            if (d < bestD) { bestD = d; best = s.id; }
          }
        });
        targetSiteId = best;
        sites.forEach(s => { if (s.el) s.el.classList.toggle('aim', s.id === best); });
        reticle.classList.toggle('lock', best >= 0);
      } else {
        targetSiteId = -1;
        sites.forEach(s => { if (s.el) s.el.classList.remove('aim'); });
        reticle.classList.remove('lock');
      }
      raf = requestAnimationFrame(tick);
    }

    /* ---------------- 按钮 ---------------- */
    $$('.vr-zone', root).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.zone === zoneKey) return;
      zoneKey = b.dataset.zone;
      applyZone();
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
        if (stage.classList.contains('playing') && !finished) {
          setTip(pick('已切回海底场景。想用自己的房间，点右上角「📷 打开摄像头」。', 'Back to the seafloor scene. Tap “Open camera” at the top right to use your own room.'), 2800);
        }
      } else {
        if (stage.classList.contains('in-intro')) return;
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
      done.classList.add('hide');
      stage.classList.remove('playing', 'alive');
      stage.classList.add('in-intro');
      intro.classList.remove('hide');
      replayLines();
      focusStage();
    });

    backBtn.addEventListener('click', () => {
      stopStream();
      resetKb();
      if (typeof State !== 'undefined' && State.story) {
        State.story.view = 'hub';
        saveState();
      }
      if (typeof renderDive === 'function') renderDive();
    });
    partsList.addEventListener('click', e => {
      const b = e.target.closest('.vr-part');
      if (!b || !stage.classList.contains('playing') || finished) return;
      openKb(Number(b.dataset.idx));
    });
    $('#vrKbClose', root).addEventListener('click', closeKb);
    $('#vrKbPrev', root).addEventListener('click', () => openKb(kbIdx - 1));
    $('#vrKbNext', root).addEventListener('click', () => openKb(kbIdx + 1));

    /* 测试 / 调试用的小挂钩（不影响正常玩法） */
    root.__vrDebug = {
      state: () => ({
        mode, zoneKey, finished, kbOpen, kbIdx, live: healthyCount(), cleans, repelled,
        eaten: eatenCount, plasticRemoved, starSpawned, plasticCount,
        star: !!star, plastic: !!plastic, plasticAttached: !!(plastic && plastic.attached),
        targetSiteId, panX, panY,
        sites: sites.map(s => ({ id: s.id, x: s.x, vf: s.vf, cond: s.cond, rub: s.rub, planted: s.planted, wrapped: s.wrapped }))
      }),
      spawnPlastic: () => { if (!plastic && !star && !finished) { plasticCount++; spawnPlastic(); } },
      spawnStar: () => { if (!star && !plastic && !finished) { starAt = 0; spawnStar(); } },
      rushPlastic: () => { if (plastic && !plastic.attached) plastic.t0 = performance.now() - plastic.dur - 10; },
      rushStar: () => { if (star) star.born = performance.now() - star.dur - 10; }
    };

    setMode('scene');
    applyZone();
    paintParts();
    showIntro();
    raf = requestAnimationFrame(tick);
  }
};

/* VR 体验是潜点主页的第 4 个大板块（任务 04），不注册进研究站的 MODULES */
