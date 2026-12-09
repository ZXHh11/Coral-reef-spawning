/* 其余五个板块：统一的「延伸知识」入口 + 每个板块一个小互动 */
const KNOW = {
  bundle: {
    label: '🧬 打包的秘密',
    title: () => pick('为什么要把精卵打包', 'Why package eggs and sperm'),
    body: () => `
      <p class="kicker">${pick('微观结构 · 延伸', 'Micro-structure · more')}</p>
      <h2>${KNOW.bundle.title()}</h2>
      <p>${pick('一个精卵束不到 1 毫米，却装着几百到上千个精子，以及几枚到十几枚卵子。打包让配子一起上升、同一晚到达海面，不至于被海水稀释到彼此找不到。',
        'A bundle is under a millimetre across, yet holds hundreds to thousands of sperm and a handful of eggs. Packaging keeps them together on the way up so they reach the surface the same night instead of being diluted apart.')}</p>
      <div class="tide-facts zox-facts">
        <div><b>~1 mm</b><span>${pick('整个束的直径', 'bundle diameter')}</span></div>
        <div><b>500–1000+</b><span>${pick('一个束里的精子', 'sperm in one bundle')}</span></div>
        <div><b>4–12</b><span>${pick('一个束里的卵', 'eggs in one bundle')}</span></div>
      </div>
      <h3 style="margin-top:14px">${pick('动手试：释放后的 30 分钟', 'Try it: the first 30 minutes')}</h3>
      <p class="small muted">${pick('拖动滑杆，看看黏液膜和精子各处于什么状态。', 'Drag the slider to see what happens to the mucus and the sperm.')}</p>
      <input type="range" id="kmTime" min="0" max="30" step="1" value="0" style="width:100%">
      <div class="km-out" id="kmClockOut"></div>
      <div class="modal-actions"><button class="btn primary" data-close>${pick('知道了', 'Got it')}</button></div>`,
    bind: () => {
      const out = document.getElementById('kmClockOut');
      const slider = document.getElementById('kmTime');
      const steps = [
        [0, 4, () => pick('0 分钟 · 黏液膜完整，精子在里面静止。', '0 min · mucus intact, sperm still.')],
        [5, 12, () => pick('5 分钟 · 膜开始变薄，精子摆起尾巴。', '5 min · mucus thins, sperm start beating.')],
        [15, 22, () => pick('15 分钟 · 膜破了，海水稀释配子，精子被激活。', '15 min · mucus breaks; dilution activates the sperm.')],
        [25, 30, () => pick('25 分钟 · 卵散开，受精在海面完成。', '25 min · eggs scatter; fertilisation finishes at the surface.')]
      ];
      const update = () => {
        const v = Number(slider.value);
        const hit = steps.filter(s => v >= s[0]).pop();
        const pct = Math.round((v / 30) * 100);
        out.innerHTML = `<div class="km-bar"><i style="width:${pct}%"></i></div><b>${hit[2]()}</b>`;
      };
      slider.addEventListener('input', update);
      update();
    }
  },

  egg: {
    label: '🧪 卵的装备库',
    title: () => pick('一颗卵要带什么', 'What an egg has to carry'),
    body: () => `
      <p class="kicker">${pick('卵细胞 · 延伸', 'The egg · more')}</p>
      <h2>${KNOW.egg.title()}</h2>
      <p>${pick('卵不是一个被动的袋子。它带的每样东西都要权衡：脂滴负责浮，卵黄负责供能，MAA 挡紫外线；至于共生藻，多数造礁珊瑚不往卵里放，幼虫附着后才从海水里获取。',
        'An egg is not a passive bag. Everything it carries is a trade-off: lipid droplets float, yolk feeds, MAA blocks UV. Most reef-building corals leave the symbionts out and pick them up from seawater only after the larva settles.')}</p>
      <h3 style="margin-top:14px">${pick('动手试：给卵配装备', 'Try it: pack an egg')}</h3>
      <p class="small muted">${pick('点选要带的装备，看四项能力怎么变。', 'Click the gear you want and watch the four bars change.')}</p>
      <div class="km-gears" id="kmGears">
        <button data-g="lipid">${pick('脂滴', 'Lipid')}</button>
        <button data-g="yolk">${pick('卵黄', 'Yolk')}</button>
        <button data-g="maa">MAA</button>
        <button data-g="sym">${pick('共生藻', 'Symbionts')}</button>
      </div>
      <div class="km-bars" id="kmBars"></div>
      <div class="modal-actions"><button class="btn primary" data-close>${pick('知道了', 'Got it')}</button></div>`,
    bind: () => {
      const on = new Set();
      const gear = {
        lipid: { n: () => pick('脂滴 · 浮力和后期燃料', 'Lipid · buoyancy and later fuel'), v: [40, 15, 0, 0] },
        yolk: { n: () => pick('卵黄 · 胚胎的口粮', 'Yolk · food for the embryo'), v: [5, 45, 0, 0] },
        maa: { n: () => pick('MAA · 天然防晒', 'MAA · natural sunscreen'), v: [0, 0, 50, 0] },
        sym: { n: () => pick('共生藻 · 多数珊瑚不带', 'Symbionts · most corals leave them out'), v: [0, 10, 0, 55] }
      };
      const names = [() => pick('浮力', 'Buoyancy'), () => pick('能量', 'Energy'), () => pick('防晒', 'UV shield'), () => pick('共生', 'Symbiosis')];
      const root = document.getElementById('kmBars');
      const draw = () => {
        const total = [0, 0, 0, 0];
        on.forEach(k => gear[k].v.forEach((x, i) => total[i] += x));
        root.innerHTML = total.map((v, i) =>
          `<div class="km-row"><span>${names[i]()}</span><i><b style="width:${Math.min(100, v)}%"></b></i><em>${Math.min(100, v)}</em></div>`
        ).join('') + `<p class="small muted" style="margin-top:10px">${on.size ? [...on].map(k => gear[k].n()).join(' · ') : pick('还没带任何装备。', 'No gear packed yet.')}</p>`;
      };
      document.querySelectorAll('#kmGears button').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.g;
        if (on.has(k)) { on.delete(k); b.classList.remove('on'); }
        else { on.add(k); b.classList.add('on'); }
        draw();
      }));
      draw();
    }
  },

  map: {
    label: '🌏 产卵月历',
    title: () => pick('月份乱，规则不乱', 'The months vary, the rule does not'),
    body: () => `
      <p class="kicker">${pick('全球视野 · 延伸', 'Global view · more')}</p>
      <h2>${KNOW.map.title()}</h2>
      <p>${pick('各地的产卵月份看着乱，其实是同一条规则在不同纬度的表现：水温升到 26–29°C、满月之后、天黑之后。南北半球季节相反，月份就错开大约半年。',
        'Spawning months look chaotic, but the same rule is at work everywhere: water at 26–29°C, a few nights after full moon, after dark. Seasons flip between hemispheres, so the months shift by roughly six months.')}</p>
      <h3 style="margin-top:14px">${pick('动手试：转动月份', 'Try it: turn the month')}</h3>
      <p class="small muted">${pick('拖到任意月份，看哪些礁区正处在产卵季。', 'Drag to any month to see which reefs are in spawning season.')}</p>
      <input type="range" id="kmMonth" min="1" max="12" step="1" value="11" style="width:100%">
      <div class="km-out" id="kmMonthOut"></div>
      <div class="modal-actions"><button class="btn primary" data-close>${pick('知道了', 'Got it')}</button></div>`,
    bind: () => {
      const reefs = [
        { n: () => pick('大堡礁 · 外礁', 'GBR · outer reef'), m: [10, 11, 12] },
        { n: () => pick('冲绳 · 瀬底', 'Okinawa · Sesoko'), m: [5, 6, 7] },
        { n: () => pick('三亚 · 鹿回头', 'Sanya · Luhuitou'), m: [4, 5, 6] },
        { n: () => pick('帕劳 · 洛克群岛', 'Palau · Rock Islands'), m: [3, 4, 5] },
        { n: () => pick('塞舌尔 · 马埃', 'Seychelles · Mahé'), m: [10, 11, 12] },
        { n: () => pick('佛罗里达 · 礁岛群', 'Florida · Keys'), m: [7, 8, 9] }
      ];
      const names = ['', () => pick('1 月', 'Jan'), () => pick('2 月', 'Feb'), () => pick('3 月', 'Mar'), () => pick('4 月', 'Apr'), () => pick('5 月', 'May'), () => pick('6 月', 'Jun'), () => pick('7 月', 'Jul'), () => pick('8 月', 'Aug'), () => pick('9 月', 'Sep'), () => pick('10 月', 'Oct'), () => pick('11 月', 'Nov'), () => pick('12 月', 'Dec')];
      const out = document.getElementById('kmMonthOut');
      const slider = document.getElementById('kmMonth');
      const update = () => {
        const m = Number(slider.value);
        const hit = reefs.filter(r => r.m.includes(m));
        out.innerHTML = `<b>${names[m]()}</b><p>${hit.length ? hit.map(r => r.n()).join(' · ') : pick('没有礁区在这个月集中产卵。', 'No reef spawns in force this month.')}</p><p class="small muted">${pick('本月处于产卵季的礁区：', 'Reefs spawning this month: ')}${hit.length} / ${reefs.length}</p>`;
      };
      slider.addEventListener('input', update);
      update();
    }
  },

  journey: {
    label: '🧭 漂流存活率',
    title: () => pick('一百万颗卵，最后剩多少', 'A million eggs, how many survive'),
    body: () => `
      <p class="kicker">${pick('生活史 · 延伸', 'Life cycle · more')}</p>
      <h2>${KNOW.journey.title()}</h2>
      <p>${pick('从释放到附着，绝大多数配子活不下来：受精、被吃掉、找不到合适的附着基底，每一步都在筛。最终能长成新珊瑚的往往只剩几十颗，而且不同礁区、不同年份差别很大。',
        'From release to settlement, almost all gametes are lost: fertilisation, predation, and the search for a place to settle each take their cut. In the end only a few dozen become new corals, and the number varies widely between reefs and years.')}</p>
      <h3 style="margin-top:14px">${pick('动手试：投放一百万颗', 'Try it: release a million')}</h3>
      <p class="small muted">${pick('下面是一组示意数字，逐关看剩多少、为什么少。', 'These are illustrative numbers. Press once to see how many remain at each step, and why.')}</p>
      <button class="btn primary" id="kmDrop">${pick('投放 100 万颗', 'Release 1,000,000')}</button>
      <div class="km-out" id="kmDropOut"></div>
      <div class="modal-actions"><button class="btn primary" data-close>${pick('知道了', 'Got it')}</button></div>`,
    bind: () => {
      const stages = [
        {
          label: () => pick('释放 · 1,000,000 颗卵', 'Released · 1,000,000 eggs'),
          why: () => pick('先把一百万颗卵一起放进海里。', 'Start with a million eggs released together.')
        },
        {
          label: () => pick('受精 · 约 100,000', 'Fertilised · ~100,000'),
          why: () => pick('只有约十分之一遇到同种精子并受精。', 'Only about one in ten meets sperm of the same species.')
        },
        {
          label: () => pick('浮浪幼虫 · 约 10,000', 'Planulae · ~10,000'),
          why: () => pick('胚胎长成会游的幼虫；途中被吃掉、被水流带走。', 'Embryos become swimming larvae; many are eaten or swept away.')
        },
        {
          label: () => pick('找到基底 · 约 1,000', 'Settled · ~1,000'),
          why: () => pick('大约十分之一找到干净、合适的礁面附着。', 'About one in ten finds a clean, suitable reef surface.')
        },
        {
          label: () => pick('长成小珊瑚 · 示意约 30', 'Young corals · ~30 (illustrative)'),
          why: () => pick('附着后还要继续发育，并躲过捕食和病害；能长成小珊瑚的通常只剩几十颗。30 是示意值，不同礁区差别很大。', 'After settlement they still have to grow and avoid predators and disease; usually only a few dozen reach this stage. 30 is an illustrative figure and varies between reefs.')
        }
      ];
      const out = document.getElementById('kmDropOut');
      let timer = null;
      const render = (current) => {
        out.innerHTML = stages.slice(0, current + 1).map((s, i) => `
          <div class="km-step${i === current ? ' now' : ''}">
            <b>${s.label()}</b>
            <p>${s.why()}</p>
          </div>`).join('') + (current === stages.length - 1
          ? `<p class="km-sum">${pick('从 100 万到几十颗（示意）：每一步都在筛，不是一下子消失。', 'From 1,000,000 to a few dozen (illustrative): every step filters; nothing vanishes at once.')}</p>`
          : '');
      };
      document.getElementById('kmDrop').addEventListener('click', () => {
        if (timer) clearInterval(timer);
        let i = 0;
        render(i);
        timer = setInterval(() => {
          i++;
          if (i >= stages.length) { clearInterval(timer); timer = null; return; }
          render(i);
        }, 1500);
      });
    }
  },

  sunscreen: {
    label: '☀️ 防晒争议',
    title: () => pick('防晒霜真的是主因吗', 'Is sunscreen really the main cause'),
    body: () => `
      <p class="kicker">${pick('压力实验 · 延伸', 'Pressure lab · more')}</p>
      <h2>${KNOW.sunscreen.title()}</h2>
      <p>${pick('实验室里，高浓度防晒剂确实会干扰珊瑚；但海水里的实际浓度低得多。就全球范围看，升温、污染和过度捕捞带来的压力更大。珊瑚自己的防晒办法，是体内的 MAA 这类紫外吸收物质。',
        'In the lab, high concentrations of sunscreen chemicals do harm corals — but real seawater concentrations are far lower. Globally, heat, pollution and overfishing are heavier pressures. The coral’s own sunscreen is a group of UV-absorbing compounds called MAA.')}</p>
      <h3 style="margin-top:14px">${pick('动手试：把紫外线推高', 'Try it: push the UV up')}</h3>
      <p class="small muted">${pick('拖动滑杆调紫外线强弱，看看珊瑚白化（失去颜色）的风险怎么变。', 'Drag the slider to change UV strength and see how the risk of bleaching (losing colour) changes.')}</p>
      <input type="range" id="kmUV" min="1" max="12" step="1" value="5" style="width:100%">
      <div class="km-bars" id="kmUVOut"></div>
      <div class="modal-actions"><button class="btn primary" data-close>${pick('知道了', 'Got it')}</button></div>`,
    bind: () => {
      const out = document.getElementById('kmUVOut');
      const slider = document.getElementById('kmUV');
      const update = () => {
        const uv = Number(slider.value);
        const bare = Math.min(100, uv * 8);
        const maa = Math.min(100, Math.max(3, uv * 8 - 34));
        out.innerHTML =
          `<div class="km-row"><span>${pick('没有 MAA', 'No MAA')}</span><i><b style="width:${bare}%"></b></i><em>${bare}%</em></div>` +
          `<div class="km-row"><span>MAA ${pick('保护', 'shield')}</span><i><b style="width:${maa}%"></b></i><em>${maa}%</em></div>` +
          `<p class="small muted" style="margin-top:10px">${pick('UV 就是紫外线。数字 1–12 表示强弱，越大越强；现在是 ', 'UV means ultraviolet light. The 1–12 scale shows its strength — higher is stronger. Now: ')}${uv}${pick(' 级。这只是示意，看趋势用，不是实测值。', '. Illustrative only — a trend, not a real measurement.')}</p>`;
      };
      slider.addEventListener('input', update);
      update();
    }
  }
};

function injectKnowMore(id) {
  const box = document.querySelector('#screen-module .module-tools');
  if (!box) return;
  const old = document.getElementById('knowMoreBtn');
  if (old) old.remove();
  const item = KNOW[id];
  if (!item) return;
  const btn = document.createElement('button');
  btn.id = 'knowMoreBtn';
  btn.className = 'know-tool';
  btn.type = 'button';
  btn.textContent = item.label;
  btn.addEventListener('click', () => openKnowMore(id));
  box.insertBefore(btn, box.firstChild);
}

function openKnowMore(id) {
  const item = KNOW[id];
  if (!item) return;
  openModal(item.body(), { wide: true });
  if (typeof item.bind === 'function') item.bind();
}
