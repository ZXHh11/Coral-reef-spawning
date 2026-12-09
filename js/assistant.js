/* ============================================================
   assistant.js — 实验室助教：离线知识库 + 三语问答
   ============================================================ */

const QA_KB = [
  {
    id: 'what', mod: 'lab',
    kw: ['珊瑚是什么', '是动物', '动物还是植物', '珊瑚虫', 'what is coral', 'animal or plant', 'polyp', 'coral animal'],
    q: { zh: '珊瑚是动物还是植物？', en: 'Is coral an animal or a plant?' },
    a: {
      zh: '是动物。珊瑚礁由成千上万个「珊瑚虫」组成，每个珊瑚虫都是一只小动物，有口、有触手，会捕食浮游生物。它看起来像石头，是因为分泌了碳酸钙骨骼。体内还住着共生藻，帮它做饭（光合作用）。',
      en: 'An animal. A reef is built by thousands of tiny polyps — each one an animal with a mouth and tentacles that catches plankton. It looks like rock because it secrets a calcium carbonate skeleton. Algae live inside it and make food by photosynthesis.'
    }
  },
  {
    id: 'when', mod: 'lab', gate: true,
    kw: ['什么时候产卵', '几月', '哪个月', '什么季节', '产卵时间', 'when do corals spawn', 'what month', 'season', 'spawning season'],
    q: { zh: '珊瑚什么时候产卵？', en: 'When do corals spawn?' },
    hint: {
      zh: '这个我不直接说 —— 主实验里翻「礁区档案」更快。给你一个方向：月份每年、每个海区都不一样，但记录里有一项东西是共通的。看看八条记录里，产卵成功的那几晚，水温、月相、时间有什么共同点？',
      en: 'I will not just tell you — the reef log inside the main lab gets you there faster. A hint: months differ by year and by reef, but one thing is shared. Look at the successful nights in those eight records: what do water temperature, moon phase and time have in common?'
    },
    a: {
      zh: '看地方：大堡礁在 10–12 月（峰值 11 月），三亚 4–6 月，冲绳 5–6 月，加勒比 8–10 月。共同点是「暖季 + 满月之后 + 日落后 1–2 小时」，月份只是跟着当地的暖季走。',
      en: 'It depends on the place: the Great Barrier Reef spawns Oct–Dec (peak November), Sanya April–June, Okinawa May–June, the Caribbean August–October. The shared rule is warm season + after full moon + 1–2 hours after sunset; the month just follows the local warm season.'
    }
  },
  {
    id: 'four', mod: 'lab', gate: true,
    kw: ['四个条件', '哪些条件', '需要什么条件', '条件是什么', 'four conditions', 'what conditions', 'requirements'],
    q: { zh: '产卵需要哪四个条件？', en: 'What four conditions does spawning need?' },
    hint: {
      zh: '主实验就是让你自己找这个的，我全说了就不好玩了。提示：面板上有四个旋钮 —— 季节（日照）、水温、月相、时间。四次「守候今晚」里，每次只改一个，把失败和成功的那次读数并排比一比。',
      en: 'The main lab exists so you find this yourself. Hint: there are four controls — season (daylight), water temperature, moon phase, time of day. Change only one at a time across several nights, then line up the readouts of a failed night and a successful one.'
    },
    a: {
      zh: '四个条件缺一不可：① 暖季（日照变长，代表进入繁殖季）② 水温回升到 26–29°C 并稳定一段时间 ③ 满月之后的几晚 ④ 日落后 1–2 小时。少一个都不触发。',
      en: 'All four must line up: (1) warm season with lengthening days, (2) water at 26–29°C and stable for a while, (3) a few nights after full moon, (4) 1–2 hours after sunset. Miss one and nothing happens.'
    }
  },
  {
    id: 'moon', mod: 'lab',
    kw: ['满月', '月相', '月亮', '新月', '潮差', 'full moon', 'moon', 'new moon', 'tide', 'tidal'],
    q: { zh: '为什么是满月之后，而不是满月当天？', en: 'Why after the full moon, not on the night itself?' },
    a: {
      zh: '两件事叠在一起：满月前那一周，月光一夜夜变亮，是整片礁区都能「看见」的同步信号；而满月当天潮差最大、水流最急，精卵束容易被冲散。所以珊瑚会再等几天，等潮差变小、水流变缓，才把配子送上海面。',
      en: 'Two things stack up. In the week before full moon the moonlight grows brighter each night — a synchronisation signal the whole reef can see. But on the full moon itself the tidal range peaks and currents run hardest, which scatters the bundles. So corals wait a few days for neap tides and calmer water.'
    }
  },
  {
    id: 'dusk', mod: 'lab',
    kw: ['日落后', '为什么晚上', '为什么天黑', '几点', '时间', 'at night', 'after sunset', 'what time', 'dusk'],
    q: { zh: '为什么偏偏在日落后一两个小时？', en: 'Why exactly one or two hours after sunset?' },
    a: {
      zh: '天黑下来，白天活动的捕食者看不见了；而傍晚的水流通常比白天平缓，精卵束能在海面多停一会儿、多混一会儿。太晚也不行——水流会重新变急，配子也会失去活性。',
      en: 'Darkness hides the spawn from daytime predators, and evening currents are usually calmer, so bundles linger and mix at the surface. Too late is also bad: currents pick up again and gametes lose viability.'
    }
  },
  {
    id: 'bundle', mod: 'bundle',
    kw: ['精卵束', '卵束', '小球', 'bundle', 'egg bundle', 'spawn bundle', 'packet'],
    q: { zh: '精卵束到底是什么？', en: 'What exactly is a spawn bundle?' },
    a: {
      zh: '一个小包裹：外面是黏液膜，里面把精子和卵子打包在一起，直径约 1 毫米。这样精子和卵子能同时出发，不会一个先漂走。到海面后膜破裂，精子被海水稀释、激活，受精才开始。',
      en: 'A tiny package about 1 mm across: a mucus coat holding sperm and eggs together so they leave at the same moment instead of drifting apart. At the surface the coat ruptures, sperm are diluted and activated, and fertilisation begins.'
    }
  },
  {
    id: 'sperm', mod: 'bundle',
    kw: ['精子', '鞭毛', '顶体', '为什么不动', 'sperm', 'flagellum', 'acrosome', 'why still'],
    q: { zh: '精子为什么刚释放时不动？', en: 'Why are sperm motionless when first released?' },
    a: {
      zh: '在束里它们被挤得很紧，处于待机状态。等束膜破裂、海水把精液稀释，再加上同种卵子释放的化学引诱物，它们才被激活：先原地绕圈找方向，再顺着浓度梯度直线冲刺。珊瑚精子也没有典型顶体，靠分子识别而不是「打洞」受精。',
      en: 'Inside the bundle they are packed tight and idle. Only after it ruptures, seawater dilutes them and the egg releases a chemical attractant do they switch on: first circling to find the gradient, then swimming straight up it. Coral sperm also lack a classic acrosome — they rely on molecular recognition rather than drilling in.'
    }
  },
  {
    id: 'egg', mod: 'egg',
    kw: ['卵细胞', '卵子', '脂滴', '防晒', 'MAA', 'egg cell', 'lipid', 'yolk', 'sunblock in egg', 'uv'],
    q: { zh: '卵细胞为什么自带防晒和浮力？', en: 'Why do eggs carry their own sunscreen and buoyancy?' },
    a: {
      zh: '卵要浮到海面，而海面正是紫外线最强的地方，胚胎又正在高速复制 DNA，最怕损伤。脂滴（蜡酯）比水轻，负责浮力；MAA 能挡住最伤 DNA 的那段紫外线，是母体提前存进去的。动物自己造不出 MAA，原料只能来自共生藻。',
      en: 'Eggs rise to the surface, where UV is strongest, exactly while the embryo is copying DNA fast. Lipid droplets (wax esters) are lighter than water and provide buoyancy; MAA absorbs UVB and is stockpiled by the mother. Animals cannot make MAA — the raw material comes from their symbiotic algae.'
    }
  },
  {
    id: 'after', mod: 'journey',
    kw: ['受精之后', '之后会怎样', '幼虫', '浮浪幼虫', '附着', '生活史', 'after fertilisation', 'larva', 'planula', 'settle', 'life cycle'],
    q: { zh: '受精之后会发生什么？', en: 'What happens after fertilisation?' },
    a: {
      zh: '大约 24–36 小时长成有纤毛、能游动的浮浪幼虫。它随洋流漂几天到几周，几乎不进食，靠卵里的脂质供能。最后被珊瑚藻的化学信号「点名」，落到礁石上变态成一个珊瑚虫，再不断出芽长成群体。',
      en: 'Within about 24–36 hours it becomes a ciliated, swimming planula larva. It drifts for days to weeks, barely feeding, running on the lipids packed into the egg. Eventually chemical cues from crustose coralline algae tell it where to land; it settles, metamorphoses into a polyp, and buds into a colony.'
    }
  },
  {
    id: 'sync', mod: 'lab',
    kw: ['为什么一起', '同步', '同时产卵', '为什么要产卵', 'why synchronised', 'all at once', 'synchrony'],
    q: { zh: '为什么整片礁区要同一晚产卵？', en: 'Why does the whole reef spawn on the same night?' },
    a: {
      zh: '两个好处：一是「捕食者饱和」——卵太多，捕食者吃不完，总有一部分活下来；二是提高异体受精的机会，同一物种的配子在同一时刻、同一水层相遇，受精率才高。分散产卵反而浪费。',
      en: 'Two payoffs. Predator satiation: so many bundles appear that predators cannot eat them all, so some survive. And outcrossing: gametes of the same species meet in the same water layer at the same moment, which is what makes high fertilisation rates possible. Spawning in dribs and drabs wastes gametes.'
    }
  },
  {
    id: 'bleach', mod: 'sunscreen',
    kw: ['白化', 'bleaching', 'bleach', '珊瑚变白', '为什么变白'],
    q: { zh: '珊瑚白化是怎么回事？', en: 'What actually is coral bleaching?' },
    a: {
      zh: '不是死了，是被「赶走了房客」。水温过高时，珊瑚会把体内的共生藻排出去——藻走了，颜色和大部分食物来源也一起走了。如果高温持续太久，珊瑚才会饿死。所以白化是警报，不是终点。',
      en: 'It is not death — it is eviction. Under heat stress the coral expels its symbiotic algae, and with them go its colour and most of its food supply. If the heat lasts too long the coral starves. Bleaching is an alarm, not the end point.'
    }
  },
  {
    id: 'sunscreen', mod: 'sunscreen',
    kw: ['防晒霜', '防晒', 'sunscreen', 'sunblock', 'spf', '会不会伤害', '会不会害'],
    q: { zh: '防晒霜到底会不会伤害珊瑚？', en: 'Does sunscreen actually harm coral?' },
    a: {
      zh: '分两层看。全球尺度：白化的主因是海水变暖，防晒霜不是主犯，把责任全推给它反而模糊了重点。局部尺度：在游客密集、水体交换慢的海湾，防晒成分会累积，氧苯酮等化学滤光剂在实验里会造成幼虫畸形、白化和内分泌干扰。所以它是「局部帮凶」，不是「全球元凶」。',
      en: 'Two scales. Globally, warming is the main cause of bleaching — sunscreen is not the culprit, and blaming it blurs the real problem. Locally, in crowded bays with slow flushing, sunscreen ingredients accumulate, and chemical filters such as oxybenzone have been shown to cause larval deformity, bleaching and endocrine disruption. It is a local amplifier, not the global villain.'
    }
  },
  {
    id: 'oxy', mod: 'sunscreen',
    kw: ['氧苯酮', 'oxybenzone', '化学成分', '成分', 'octinoxate', 'paraben'],
    q: { zh: '氧苯酮（oxybenzone）是什么？', en: 'What is oxybenzone?' },
    a: {
      zh: '一种常见的化学紫外线吸收剂，能让防晒霜涂起来清爽、不泛白。研究里它和珊瑚幼虫畸形、DNA 损伤、白化有关。帕劳从 2020 年起限制含这类成分的防晒霜，夏威夷部分海域也已禁用。',
      en: 'A common chemical UV filter that makes sunscreen feel light and non-greasy. Studies link it to larval deformity, DNA damage and bleaching in corals. Palau has restricted sunscreens containing it since 2020, and parts of Hawaii have banned it too.'
    }
  },
  {
    id: 'reefsafe', mod: 'sunscreen',
    kw: ['reef safe', 'reef-safe', '矿物', '氧化锌', '二氧化钛', '怎么选', 'mineral', 'zinc oxide', 'titanium dioxide', 'which sunscreen'],
    q: { zh: '「reef-safe」标签可信吗？该买哪种？', en: 'Is the "reef-safe" label reliable? Which one should I buy?' },
    a: {
      zh: '标签各国监管不一，别只看字面，翻背面看成分。相对稳妥的是非纳米氧化锌、二氧化钛这类矿物防晒；化学滤光剂里氧苯酮、桂皮酸盐争议最大。最稳的还是物理遮挡：防晒衣、帽子、潜水服——根本不往水里加东西。',
      en: 'The label is not regulated consistently, so turn the bottle over and read the ingredients. Non-nano zinc oxide and titanium dioxide are the safer mineral options; among chemical filters, oxybenzone and octinoxate are the most contested. The most reliable option is still covering up — rash guard, hat, wetsuit — which adds nothing to the water at all.'
    }
  },
  {
    id: 'warming', mod: 'sunscreen',
    kw: ['变暖', '气候变化', '全球变暖', 'warming', 'climate change', '高温'],
    q: { zh: '海水变暖为什么这么致命？', en: 'Why is ocean warming so lethal?' },
    a: {
      zh: '珊瑚生活在很窄的温度窗口里，比常年高 1–2°C 待上几周就可能白化。更麻烦的是「海洋热浪」越来越频繁，珊瑚刚恢复又被烫一次。这也是为什么科学家把气候变暖列为礁区最大的威胁。',
      en: 'Corals live in a narrow thermal window: a few weeks at 1–2°C above normal can trigger bleaching. Worse, marine heatwaves are getting more frequent, so reefs get hit again before they recover. That is why warming is ranked as the single biggest threat to reefs.'
    }
  },
  {
    id: 'depth', mod: 'egg',
    kw: ['浅水', '深水', '为什么浅水', '紫外线', 'shallow', 'deep', 'uv', 'depth'],
    q: { zh: '为什么浅水的卵更耐晒？', en: 'Why are shallow-water eggs more UV-tolerant?' },
    a: {
      zh: '浅水紫外线强，母体在造卵时会存下更多 MAA（防晒物质）。把深水卵放到强紫外下，它们没有这份存货，死亡率明显更高。所以礁区补充的新个体，多半来自浅水母体——而浅水也正是最容易被热浪打到的地方。',
      en: 'Shallow water gets more UV, so mothers stockpile more MAA in their eggs. Deep-water eggs lack that reserve and die at much higher rates under strong UV. That means most new recruits come from shallow mothers — and the shallows are exactly where heatwaves hit first.'
    }
  },
  {
    id: 'algae', mod: 'egg',
    kw: ['共生藻', '虫黄藻', 'zooxanthellae', 'symbiodinium', 'algae', '为什么带藻'],
    q: { zh: '卵里为什么（不）带共生藻？', en: 'Why do eggs (not) carry symbiotic algae?' },
    a: {
      zh: '多数造礁珊瑚是「水平传递」：卵和幼虫都不带藻，附着后才从海水里挑一株。好处是子代能选更适合当地水温的藻。少数种类「垂直传递」，母体直接把藻塞进卵里，代价是脂滴更小、浮力差一点。',
      en: 'Most reef corals use horizontal transmission: eggs and larvae carry no algae and pick a strain from the water after settling, so offspring can choose symbionts suited to local conditions. A few species use vertical transmission — the mother packs algae into the egg, at the cost of smaller lipid droplets and slightly less buoyancy.'
    }
  },
  {
    id: 'slick', mod: 'journey',
    kw: ['卵带', '海面', '卫星', 'slick', 'surface slick', 'satellite', '可见'],
    q: { zh: '产卵真的能在海面上看到吗？', en: 'Can you really see a spawn from the surface?' },
    a: {
      zh: '能。精卵束到海面破裂后，会和黏液混成一条粉褐色的油膜状「卵带」，有时长达几公里，卫星都能拍到。潜水员形容像「倒着下的雪」或「海底暴风雪」。',
      en: 'Yes. After the bundles rupture at the surface they mix with mucus into a pinkish-brown slick that can stretch for kilometres and is visible from satellites. Divers describe it as snow falling upwards — a blizzard on the reef.'
    }
  },
  {
    id: 'action', mod: 'sunscreen',
    kw: ['我能做什么', '怎么办', '如何保护', '保护珊瑚', 'what can i do', 'help coral', 'protect'],
    q: { zh: '普通人能为珊瑚做什么？', en: 'What can an ordinary person do for corals?' },
    a: {
      zh: '四件小事：① 下水穿防晒衣、用矿物防晒；② 不踩、不摸、不站珊瑚，脚蹼别扫到；③ 少用一次性塑料、不乱丢垃圾；④ 少一点碳排——空调、交通、饮食都算。前三件保护局部，最后一件才是真正的主战场。',
      en: 'Four small things: cover up and use mineral sunscreen; never stand on, touch or kick coral with your fins; cut single-use plastic; and shrink your carbon footprint — flights, air conditioning, diet. The first three protect a local reef; the last one is the real battlefield.'
    }
  },
  {
    id: 'research', mod: 'journey',
    kw: ['为什么要研究', '育苗', '修复', '人工', 'restoration', 'nursery', 'why study'],
    q: { zh: '研究产卵有什么用？', en: 'Why study spawning at all?' },
    a: {
      zh: '因为可以「接住」这些卵。知道了日子和时刻，研究者能在产卵夜收集精卵，在实验室养到幼虫附着，再补种回受损礁区——三亚、大堡礁都在这么做。预报越准，修复的成功率越高。',
      en: 'Because you can catch the spawn. If you know the night and the hour, you can collect gametes, raise larvae in the lab, and settle them back onto damaged reef — work under way in Sanya and on the Great Barrier Reef. Better forecasts mean better restoration.'
    }
  }
];

/* ---------------- 组件 ---------------- */
const Assistant = (() => {
  let panel = null;
  let logEl = null;
  let chipsEl = null;
  let inputEl = null;
  let opened = false;
  let busy = false;
  let topic = 'lab';

  const t = (zh, en) => pick(zh, en);

  const CHIPS = {
    lab: [
      { zh: '四个条件到底是什么？', en: 'What are the four conditions?' },
      { zh: '为什么要等满月？', en: 'Why wait for the full moon?' },
      { zh: '珊瑚是动物还是植物？', en: 'Is coral an animal or a plant?' }
    ],
    bundle: [
      { zh: '精子为什么一开始不动？', en: 'Why are the sperm still at first?' },
      { zh: '精卵束里到底有什么？', en: 'What is inside a spawn bundle?' }
    ],
    egg: [
      { zh: '卵为什么自带防晒？', en: 'Why do eggs carry sunscreen?' },
      { zh: '为什么多数卵不带共生藻？', en: 'Why do most eggs carry no algae?' }
    ],
    map: [
      { zh: '南北半球为什么月份不同？', en: 'Why do the hemispheres differ?' },
      { zh: '产卵真的能在海面上看到吗？', en: 'Can you see a spawn from the surface?' }
    ],
    journey: [
      { zh: '受精之后会发生什么？', en: 'What happens after fertilisation?' },
      { zh: '浮浪幼虫怎么找到礁石？', en: 'How does a larva find a reef?' }
    ],
    depth: [
      { zh: '为什么浅水的卵更耐晒？', en: 'Why are shallow eggs more UV-tolerant?' },
      { zh: '白化到底是怎么回事？', en: 'What is bleaching, really?' }
    ],
    moon: [
      { zh: '新月也会产卵吗？', en: 'Do corals spawn at new moon?' },
      { zh: '为什么满月后潮差会变小？', en: 'Why do tides calm after a full moon?' }
    ],
    sunscreen: [
      { zh: '防晒霜真的会害珊瑚吗？', en: 'Does sunscreen really harm coral?' },
      { zh: 'reef-safe 标签可信吗？', en: 'Is the reef-safe label reliable?' },
      { zh: '普通人能做什么？', en: 'What can an ordinary person do?' }
    ]
  };

  function build() {
    const fab = document.createElement('button');
    fab.id = 'asFab';
    fab.className = 'as-fab';
    fab.innerHTML = '<span class="as-fab-ico">💬</span><span class="as-fab-txt">' +
      t('问问助教', 'Ask the reef') + '</span>';
    fab.addEventListener('click', () => toggle());
    document.body.appendChild(fab);

    panel = document.createElement('section');
    panel.id = 'asPanel';
    panel.className = 'as-panel';
    panel.innerHTML = `
      <header class="as-head">
        <div class="as-title">
          <span class="as-avatar">🪸</span>
          <div>
            <b>${t('实验室助教', 'Reef assistant')}</b>
          </div>
        </div>
        <button class="as-gear" title="${t('接入在线模型', 'Connect a live model')}" aria-label="${t('设置', 'Settings')}">⚙</button>
        <button class="as-close" aria-label="关闭">×</button>
      </header>
      <div class="as-log" id="asLog"></div>
      <div class="as-chips" id="asChips"></div>
      <form class="as-form" id="asForm">
        <input id="asInput" type="text" autocomplete="off" maxlength="120"
          placeholder="${t('把你想到的问题写在这里…', 'Type your question here…')}">
        <button type="submit" class="as-send">${t('发送', 'Send')}</button>
      </form>`;
    document.body.appendChild(panel);

    logEl = $('#asLog', panel);
    chipsEl = $('#asChips', panel);
    inputEl = $('#asInput', panel);

    $('.as-close', panel).addEventListener('click', close);
    $('.as-gear', panel).addEventListener('click', settings);
    $('#asForm', panel).addEventListener('submit', e => {
      e.preventDefault();
      const v = inputEl.value.trim();
      if (!v || busy) return;
      inputEl.value = '';
      send(v);
    });
    panel.addEventListener('click', e => {
      if (e.target.closest('[data-module]')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && opened && !$('#modal').classList.contains('open')) close();
    });
  }

  function bubble(html, who) {
    const el = document.createElement('div');
    el.className = 'as-msg ' + who;
    el.innerHTML = html;
    logEl.appendChild(el);
    logEl.scrollTop = logEl.scrollHeight;
    return el;
  }

  function welcome() {
    logEl.innerHTML = '';
    bubble(t(
      '我是这片礁区的助教。产卵、精子卵子、白化、防晒霜……<b>想到什么都可以直接问</b>。',
      'I look after this reef. Spawning, sperm and eggs, bleaching, sunscreen — <b>ask me anything</b>.'
    ), 'bot');
    renderChips();
  }

  function renderChips() {
    const list = CHIPS[topic] || CHIPS.lab;
    const extra = topic === 'lab' ? [] : [{ zh: '四个条件是什么？', en: 'What are the four conditions?' }];
    chipsEl.innerHTML = '';
    [...list, ...extra].slice(0, 4).forEach(c => {
      const b = document.createElement('button');
      b.textContent = t(c.zh, c.en);
      b.addEventListener('click', () => {
        if (busy) return;
        send(t(c.zh, c.en));
      });
      chipsEl.appendChild(b);
    });
  }

  function norm(s) {
    return s.toLowerCase().replace(/[\s，。！？、,.!?;:'"「」（）()~\-—]+/g, '');
  }

  function bigrams(s) {
    const out = new Set();
    const clean = s.replace(/[^\u4e00-\u9fa5a-z0-9]/g, '');
    for (let i = 0; i < clean.length - 1; i++) out.add(clean.slice(i, i + 2));
    return out;
  }

  function match(text) {
    const n = norm(text);
    const bg = bigrams(n);
    let best = null, bestScore = 0;
    QA_KB.forEach(e => {
      let s = 0;
      e.kw.forEach(k => {
        const kk = norm(k);
        if (kk && n.includes(kk)) s += 3 + Math.min(3, kk.length / 3);
      });
      const qbg = bigrams(norm(e.q.zh + e.q.en));
      let hit = 0;
      bg.forEach(g => { if (qbg.has(g)) hit++; });
      s += hit * 0.9;
      if (s > bestScore) { bestScore = s; best = e; }
    });
    return bestScore >= 4 ? best : null;
  }

  function answerOf(e) {
    const gated = e.gate && !State.modules.lab;
    if (gated) return e.hint[langIsEn() ? 'en' : 'zh'];
    return e.a[langIsEn() ? 'en' : 'zh'];
  }

  function typeOut(el, text) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || text.length < 12) { el.innerHTML = text; logEl.scrollTop = logEl.scrollHeight; return; }
    let i = 0;
    el.innerHTML = '';
    const tick = setInterval(() => {
      i += 2;
      el.innerHTML = text.slice(0, i);
      logEl.scrollTop = logEl.scrollHeight;
      if (i >= text.length) {
        clearInterval(tick);
        el.innerHTML = text;
        logEl.scrollTop = logEl.scrollHeight;
      }
    }, 14);
  }

  function offlineAnswer(text, note) {
    const e = match(text);
    if (!e) {
      bubble(t(
        '这个我还没学到。换个问法试试，或者点下面的问题——也可以去「实验室」里动手试一次，比听我讲有用。',
        'I have not learned that one yet. Try rephrasing, tap a suggestion below, or go run the experiment yourself — that beats listening to me.'
      ), 'bot');
    } else {
      const el = bubble('', 'bot');
      let html = answerOf(e);
      if (e.gate && !State.modules.lab) {
        html += `<div class="as-foot">${t('主实验通关后，我可以把答案讲全。', 'Finish the main lab and I can give you the full answer.')}</div>`;
      }
      typeOut(el, html);
      if (e.mod && MODULES[e.mod]) {
        const btn = document.createElement('button');
        btn.className = 'as-go';
        btn.dataset.module = e.mod;
        const mod = MODULES[e.mod];
        const modTitle = langIsEn() ? tr(mod.title) : mod.title;
        btn.textContent = t('去「' + modTitle + '」板块', 'Open: ' + modTitle);
        logEl.appendChild(btn);
        logEl.scrollTop = logEl.scrollHeight;
      }
    }
    if (note) {
      const n = bubble(escapeHtml(note), 'bot sys');
      n.classList.add('as-sys-note');
    }
    if (!State.parts) State.parts = {};
    collect('assistant-first', 100, t('第一次提问', 'First question'));
  }

  function send(text) {
    bubble(escapeHtml(text), 'me');
    busy = true;
    inputEl.disabled = true;
    const typing = bubble('<span class="as-dots"><i></i><i></i><i></i></span>', 'bot typing');

    const done = () => {
      busy = false;
      inputEl.disabled = false;
      inputEl.focus();
    };

    if (AI.on()) {
      typing.remove();
      askOnline(text).finally(done);
      return;
    }
    setTimeout(() => {
      typing.remove();
      offlineAnswer(text);
      done();
    }, 520);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ================= 在线模式（OpenAI 兼容接口） ================= */
  const AI_KEY = 'coral-lab-ai';
  const AI = {
    cfg() {
      try { return JSON.parse(localStorage.getItem(AI_KEY) || '{}') || {}; } catch (e) { return {}; }
    },
    save(c) {
      try { localStorage.setItem(AI_KEY, JSON.stringify(c)); return true; } catch (e) { return false; }
    },
    on() {
      const c = AI.cfg();
      return !!(c.base && c.key && c.model);
    }
  };
  let history = [];

  function systemPrompt() {
    const stage = State.modules.lab ? '玩家已完成主实验。' : '玩家还没完成主实验：不要直接说出四个条件的完整答案，只给线索和提示。';
    return [
      '你是「珊瑚礁产卵实验室」的助教，服务对象是小学高年级到初中生。',
      stage,
      '规则：回答控制在 120 字以内；先给一句结论，再补一到两句解释；可以用生活类比；不要用 Markdown 标题或长列表。',
      langIsEn() ? '这个问题是用英文问的，请用英文回答。' : (langIsHK() ? '请用香港繁体中文回答。' : '请用简体中文回答。'),
      '不确定的事直接说不知道，不要编造数字。'
    ].join('\n');
  }

  function settings() {
    const c = AI.cfg();
    const esc = v => String(v || '').replace(/"/g, '&quot;');
    openModal(`
      <p class="kicker">${t('助教设置', 'Assistant settings')}</p>
      <h2>${t('接入在线模型', 'Connect a live model')}</h2>
      <p class="small muted">${t('填好下面三项就切换到在线模式，回答会由你指定的模型生成；留空则继续用内置知识库。密钥只存在这台设备的浏览器里。',
        'Fill in these three fields to switch to live mode. Leave them empty to keep using the built-in knowledge base. The key stays in this browser only.')}</p>
      <div class="ai-form">
        <label>${t('接口地址', 'Base URL')}
          <input id="aiBase" type="text" placeholder="https://api.deepseek.com/v1" value="${esc(c.base)}">
        </label>
        <label>${t('模型名', 'Model')}
          <input id="aiModel" type="text" placeholder="deepseek-chat" value="${esc(c.model)}">
        </label>
        <label>Key
          <input id="aiKey" type="password" placeholder="sk-..." value="${esc(c.key)}">
        </label>
      </div>
      <p class="small muted" style="margin-top:10px">${t('用 file:// 直接打开时，多数服务会因为跨域拒绝请求；把页面放到 https（例如 GitHub Pages）下再试，或改用自己搭的代理地址。',
        'Opened as file://, most services reject the cross-origin request. Serve the page over https (e.g. GitHub Pages) or point the base URL at your own proxy.')}</p>
      <div class="modal-actions">
        <button class="btn primary" id="aiSave">${t('保存并启用', 'Save and enable')}</button>
        <button class="btn ghost" id="aiOff">${t('改回离线', 'Back to offline')}</button>
      </div>
    `);
    const card = $('#modalCard');
    $('#aiSave', card).addEventListener('click', () => {
      const base = $('#aiBase', card).value.trim();
      const model = $('#aiModel', card).value.trim();
      const key = $('#aiKey', card).value.trim();
      if (!base || !model || !key) {
        toast(t('三项都要填', 'All three fields are required'), 2400);
        return;
      }
      AI.save({ base: base, model: model, key: key });
      history = [];
      closeModal();
      markMode();
      bubble(t('已切到在线模式，可以问点更细的问题了。', 'Live mode on — ask away.'), 'bot');
    });
    $('#aiOff', card).addEventListener('click', () => {
      AI.save({});
      history = [];
      closeModal();
      markMode();
      bubble(t('好的，回到内置知识库。', 'Back to the built-in knowledge base.'), 'bot');
    });
  }

  function markMode() {
    const b = $('.as-gear', panel);
    if (b) b.classList.toggle('on', AI.on());
  }

  async function askOnline(text) {
    const cfg = AI.cfg();
    const el = bubble('', 'bot');
    try {
      const res = await fetch(cfg.base.replace(/\/+$/, '') + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.6,
          max_tokens: 500,
          messages: [{ role: 'system', content: systemPrompt() }]
            .concat(history.slice(-6))
            .concat([{ role: 'user', content: text }])
        })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const ans = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
      if (!ans) throw new Error('empty');
      history.push({ role: 'user', content: text }, { role: 'assistant', content: ans });
      typeOut(el, escapeHtml(ans).replace(/\n/g, '<br>'));
    } catch (err) {
      el.remove();
      offlineAnswer(text, t('在线模式没连上（', 'Live mode failed (') + String(err.message || err) +
        t('），先用内置知识库回答。', '). Falling back to the built-in knowledge base.'));
    }
  }

  function open(nextTopic) {
    if (nextTopic && CHIPS[nextTopic]) topic = nextTopic;
    else if (currentModule) topic = currentModule;
    panel.classList.add('open');
    opened = true;
    fabHide(true);
    if (!logEl.children.length) welcome();
    else renderChips();
    setTimeout(() => inputEl && inputEl.focus(), 220);
  }

  function close() {
    if (!panel) return;
    panel.classList.remove('open');
    opened = false;
    fabHide(false);
  }

  function toggle() { opened ? close() : open(); }

  function fabHide(on) {
    const fab = $('#asFab');
    if (fab) fab.classList.toggle('hidden', on);
  }

  function relabel() {
    const fab = $('#asFab');
    if (fab) $('.as-fab-txt', fab).textContent = t('问问助教', 'Ask the reef');
    const send = $('.as-send', panel);
    if (send) send.textContent = t('发送', 'Send');
    if (panel) $('.as-head b', panel).textContent = t('实验室助教', 'Reef assistant');
    if (inputEl) inputEl.placeholder = t('把你想到的问题写在这里…', 'Type your question here…');
    if (logEl) welcome();
  }

  function init() {
    build();
    markMode();
    document.addEventListener('lang:change', relabel);
    if (langIsEn()) relabel();
  }

  return { init, open, close, relabel };
})();

function openAssistant(topic) { Assistant.open(topic); }
function closeAssistant() { Assistant.close(); }
