/* ============================================================
   i18n-dict.js — 中文 → English 词典（界面 + 板块正文）
   键 = 元素的完整文字内容（去掉标签后拼接）
   ============================================================ */
const I18N_EN = {

  /* ================= HUD / 通用 ================= */
  '← 潜点': '← Dive site',
  '精卵束银行': 'Gamete bank',
  '🏅 发现': '🏅 Found',
  '重置': 'Reset',
  '关闭': 'Close',
  '发现': 'Found',
  '已探索': 'Explored',
  '彩蛋': 'Eggs',
  '✓ 已探索': '✓ Explored',
  '未探索': 'Not yet',
  '🔒 完成主实验后解锁': '🔒 Finish the main lab',
  '主实验': 'Main lab',
  '板块': 'Section',
  '探索完成 · ': ' complete · ',
  '继续探索': 'Keep exploring',
  '下次再说': 'Maybe later',
  '再看看': 'Look around',
  '明白了': 'Got it',
  '继续': 'Continue',
  '回去试一晚': 'Back to the reef',
  '去吧': 'Go',
  '还没有发现彩蛋。多点点、多调调，实验室里藏着不少惊喜。':
    'No discoveries yet. Click around, tweak the controls — the lab hides plenty of surprises.',

  /* ================= 开场 ================= */
  '海洋生命奇迹 · 交互探索 · 2.0': 'A wonder of ocean life · interactive · 2.0',
  '珊瑚礁产卵': 'Coral Spawning',
  '一次潜水 · 三项任务 · 2.0': 'One dive · three missions · 2.0',
  '3 分钟主线下潜 · 2.0': '3-minute main dive · 2.0',
  '观察产卵、种下珊瑚苗、带走海底垃圾——一条主线约 3 分钟走完。': 'Watch the spawn, plant coral, take the litter out — the main dive takes about 3 minutes.',
  '背上气瓶，3 分钟下潜 →': 'Tank on — 3-minute dive →',
  '⏱ 约 3 分钟': '⏱ About 3 min',
  '下潜，去看珊瑚产卵': 'Dive in, see the coral spawn',
  '你是今天的珊瑚礁监测潜水员': 'You are today’s reef survey diver',
  '背好气瓶，下潜到大鹏湾的礁区。': 'Tank on. Dive into the reef at Dapeng Bay.',
  '先观察珊瑚产卵，再种下珊瑚苗，最后把海底垃圾带走。': 'First watch the spawn, then plant coral, then take the litter out.',
  '背上气瓶，下潜 →': 'Tank on, dive in →',
  '🤿 第一人称潜水': '🤿 First-person dive',
  '🪸 种珊瑚': '🪸 Plant coral',
  '♻️ 海底清洁': '♻️ Reef clean-up',
  '一年只发生几晚的「海底暴风雪」': 'A "blizzard" on the reef floor, only a few nights a year',
  '调节四个条件，让整片珊瑚礁在同一晚产卵。先守到一次大产卵，另外 7 个板块才会解锁。':
    'Tune four conditions so the whole reef spawns on the same night. <br><b style="color:#ffd166">Watch for one mass spawn first; the other 7 sections unlock after that.</b>',
  // 片段兜底：<br>/<b> 拆开后逐节点翻译用，避免整块替换未命中时残留中文
  '调节四个条件，让整片珊瑚礁在同一晚产卵。':
    'Tune four conditions so the whole reef spawns on the same night.',
  '先守到一次大产卵，另外 7 个板块才会解锁。':
    'Watch for one mass spawn first; the other 7 sections unlock after that.',
  '进入实验室 →': 'Enter the lab →',
  '🪸 8 个互动板块': '🪸 8 interactive sections',
  '🧪 10+ 个小实验': '🧪 10+ mini experiments',
  '🏅 隐藏彩蛋': '🏅 Hidden discoveries',
  '🌊 真实礁区影像': '🌊 Real reef imagery',
  '↓ 向下滚动也能进入': '↓ or just scroll down',

  /* ================= 主页 ================= */
  '珊瑚产卵实验室': 'Coral spawning lab',
  '今天想研究什么？': 'What do you want to study today?',
  '/ 8': '/ 8',
  '主线：先做中间的「四个条件实验室」。守到一次大产卵，其余 7 个板块就会解锁。有疑问？右下角「问问助教」。':
    'Main line: start with the four-condition lab in the middle. Watch one mass spawn and the other 7 sections open. Stuck? Tap "Ask the reef" at the bottom right.',

  /* ================= 板块标题 ================= */
  '主实验 · 线索推理': 'Main lab · detective work',
  '四个条件实验室': 'The four-condition lab',
  '调条件、下水看、守一夜，从几次结果里找出产卵的规律。':
    'Change conditions, dive in and wait out the night — find the spawning pattern from the results.',

  '板块 1 · 微观结构': 'Section 1 · Micro-structure',
  '精卵束剖面探索': 'Inside a spawn bundle',
  '切开一个精卵束，看看精子、卵子和黏液怎么打包。':
    'Cut one open and see how sperm, eggs and mucus are packed together.',

  '板块 2 · 卵细胞': 'Section 2 · The egg',
  '卵细胞的生存装备': 'An egg\'s survival kit',
  '一颗卵要带什么，才能在海上漂几天、再长成珊瑚？':
    'What does an egg need to drift for days and then become a coral?',

  '板块 3 · 全球视野': 'Section 3 · Global view',
  '全球产卵时间地图': 'Global spawning calendar',
  '同一种珊瑚，在南北半球会在完全不同的月份产卵。':
    'The same species spawns in completely different months in the two hemispheres.',

  '板块 4 · 生活史': 'Section 4 · Life cycle',
  '精卵束的漂流旅程': 'The drift of a spawn bundle',
  '跟着一束精卵，从珊瑚口道一路走到新礁石。':
    'Follow one bundle from a polyp\'s mouth all the way to a new rock.',

  '板块 5 · 小实验': 'Section 5 · Mini experiment',
  '浅水 vs 深水：防晒大作战': 'Shallow vs deep: the sunscreen contest',
  '同样受紫外线照射，为什么浅水的卵活得更久？':
    'Under the same UV, why do shallow-water eggs survive longer?',

  '板块 6 · 月相': 'Section 6 · Moon phase',
  '为什么是满月之后？': 'Why after the full moon?',
  '月亮不只是照亮海面，它还是珊瑚的同步时钟。':
    'The moon does more than light the sea — it is the reef\'s synchronising clock.',

  '板块 7 · 压力实验': 'Section 7 · Pressure lab',
  '防晒霜与珊瑚：真相还是误会？': 'Sunscreen and coral: truth or misunderstanding?',
  '动手给礁区加压，看看哪些因素会让珊瑚白化。':
    'Add pressure to the reef and see which factors cause bleaching.',

  /* 延伸知识入口 */
  '2–6 晚': 'Nights 2–6',
  '太阳刚落下（日落后 0–0.5 小时），光在几分钟里暗下来': 'Sun just down (0–0.5 h after sunset); the light fades in minutes',
  '🧬 打包的秘密': '🧬 Inside the bundle',
  '🧪 卵的装备库': '🧪 Egg gear kit',
  '🌏 产卵月历': '🌏 Spawning calendar',
  '🧭 漂流存活率': '🧭 Survival odds',
  '☀️ 防晒争议': '☀️ Sunscreen debate',

  /* ================= 主实验 ================= */
  '海面很平静。先按「下潜观察」，看看珊瑚现在的样子。':
    'The surface is calm. Hit "Dive and look" first to see what the coral is doing.',
  '① 季节': '1 Season',
  '春': 'Spring',
  '夏': 'Summer',
  '秋': 'Autumn',
  '冬': 'Winter',
  '日照 12 小时 10 分': 'Daylight 12 h 10 min',
  '② 水温': '2 Water temperature',
  '24°C': '24°C',
  '20°C': '20°C',
  '32°C': '32°C',
  '水温计：24.0°C': 'Thermometer: 24.0°C',
  '③ 月相': '3 Moon phase',
  '满月当天': 'Full moon',
  '潮差：3.1 m': 'Tidal range: 3.1 m',
  '满月': 'Full moon',
  '第 12 晚': 'Night 12',
  '④ 时间': '4 Time of day',
  '白天': 'Daytime',
  '☀️ 白天': '☀️ Daytime',
  '🌅 黄昏': '🌅 Dusk',
  '🌙 夜晚': '🌙 Night',
  '🌌 深夜': '🌌 Late night',
  '能见度约 25 米，鱼群穿梭': 'Visibility ~25 m, schools of fish',
  '🔦 下潜观察': '🔦 Dive and look',
  '🌙 守候今晚': '🌙 Wait out the night',
  '📔 我的守夜日志': '📔 My night log',
  '📓 礁区档案': '📓 Reef log',
  '🦠 虫黄藻': '🦠 Zooxanthellae',
  '☀️ 白天 · 24°C': '☀️ Daytime · 24°C',
  '黄昏': 'Dusk',
  '夜晚': 'Night',
  '深夜': 'Late night',
  '正午，水下 8 米，能见度约 25 米': 'Noon, 8 m down: visibility ~25 m',
  '太阳刚落下，光在几分钟里暗下来': 'The sun has just set; light fades within minutes',
  '日落后约 1.5 小时，只剩月光': 'About 1.5 h after sunset, moonlight only',
  '日落后 3 小时以上，月亮偏西': 'More than 3 h after sunset, moon in the west',
  '珊瑚虫缩在骨骼杯里，触手几乎不伸出来。':
    'The polyps are pulled into their skeletal cups, tentacles barely showing.',
  '珊瑚虫醒着，但动作很慢，组织还是薄薄一层。':
    'The polyps are awake but slow, tissue still thin.',
  '颜色明显发淡，像被漂白过，体壁薄得能看见骨骼的纹路。':
    'The colour has washed out as if bleached; the body wall is thin enough to show skeletal ridges.',
  '口道下面的组织鼓起来了，隔着半透明的体壁能看到密密的小颗粒，一团一团挤在一起。':
    'Tissue below the mouth swells — through the translucent body wall you can see dense granules clumped together.',
  '组织里只有零星几粒淡色的东西，聚不成团。':
    'Only a few pale specks in the tissue, not yet clumped.',
  '体壁很薄，什么颗粒都看不到。':
    'The body wall is thin; no granules at all.',
  '海面被满月照得发亮，水里的影子很清楚。':
    'The full moon lights the surface; shadows in the water are sharp.',
  '月亮已经缺了一角，夜里比前几天暗。':
    'The moon has lost a corner; nights are darker than a few days ago.',
  '月亮缺了大半，但海面还是亮。':
    'The moon is more than half gone, but the surface still glows.',
  '阳光穿过八米海水照下来，珊瑚虫都缩着，鱼在头顶成群地转。':
    'Sunlight filters through eight metres of water; polyps stay closed and fish circle overhead.',
  '光正在退，几条鱼开始往礁缝里钻。':
    'Light is fading; a few fish slip into crevices.',
  '手电一关就全黑了，浮游小虫在光柱里乱撞。':
    'Switch the torch off and it is pitch black; tiny plankton bump through the beam.',
  '水下很冷，能见度变差，礁区安静得反常。':
    'The water is cold, visibility poor, the reef unnaturally quiet.',
  '你关掉手电，坐在礁石边等。': 'You switch off the torch and sit by the rock to wait.',
  '太阳还没落。你在礁边坐到下午，珊瑚虫全缩着，海面什么也没有。':
    'The sun is still up. You sit there until afternoon — polyps closed, nothing on the surface.',
  '天刚擦黑，你守到完全暗下来。海面只有几条鱼翻起的水花。':
    'You wait from dusk until full dark. Only a few fish break the surface.',
  '你来的时候已经很晚。守到天亮，海面一直很安静。':
    'You arrived too late. You wait until dawn and the sea stays quiet.',
  '月亮很圆，海面反着光。守了一夜，没有任何动静。':
    'The moon is full and the sea mirrors it. A whole night, nothing.',
  '月亮缺得多了。守到后半夜，礁区安静得像没人住。':
    'The moon is well past full. By the small hours the reef feels empty.',
  '水很冷。珊瑚虫整夜缩着，口道没有张开过。':
    'The water is cold. Polyps stay closed all night, mouths never opening.',
  '守到天亮，海面很安静。珊瑚组织还薄，看不出要产卵的样子。':
    'Dawn comes and the sea stays quiet. The tissue is still thin — nothing ripe.',
  '守了一夜，什么也没发生。水温计上的数字一整晚都没怎么动。':
    'A whole night, nothing. The thermometer barely moved.',
  '水有点烫手。珊瑚的颜色比上个月淡，整夜没有动作。':
    'The water feels hot to the touch. The coral is paler than last month and never moves.',
  '守到天亮，海面很安静。': 'Dawn comes. The sea stays quiet.',
  '白天': 'Daytime',
  '整片礁区在同一分钟里松开。精卵束向上升，像一场倒着下的雪。＋5,000亿':
    'The whole reef lets go in the same minute. Bundles rise like snow falling upwards. +500 M',
  '（这片礁区的产卵已经记录满了，别的板块还有更多）':
    ' (this reef\'s spawn is fully recorded — other sections have more)',
  '整片礁区，同一夜': 'One reef, one night',
  '成千上万个珊瑚虫在同一时刻释放精卵束。它们向上升，像一场倒着下的雪。':
    'Thousands of polyps release bundles at the same instant. They rise like snow falling the wrong way.',
  '到海面后束膜破裂，精卵混合，形成一条粉褐色的卵带，可以长达几公里——卫星都拍得到。':
    'At the surface the coats rupture, gametes mix, and a pink-brown slick forms — sometimes kilometres long, visible from satellites.',
  '你刚才选的那四个数，不是标准答案。换个海区、换个物种，数字都会变一点。':
    'Those four numbers you picked are not the answer key. Change reef or species and they all shift a little.',
  '🔓 另外 7 个板块已解锁——结构、卵细胞、地图、旅程、浅水与深水、满月之后和防晒霜都在等着。':
    '🔓 The other 7 sections are open — structure, eggs, map, journey, shallow vs deep, why after full moon, and sunscreen — all waiting.',
  '去看看解锁的板块': 'See what just unlocked',
  '留在实验室继续守': 'Stay and wait again',
  '透视模式': 'X-ray mode',
  '身体里的半年工程': 'Six months of work inside a polyp',
  '精卵束不是一天做好的。珊瑚虫会在体内慢慢攒上大约半年：':
    'A bundle is not built in a day. A polyp spends roughly half a year assembling it:',
  '卵巢和精囊长在不同的隔膜上，所以要把精子和卵子打包在一起。':
    'Ovaries and testes sit on different septa, so sperm and eggs must be packaged together.',
  '卵子里囤卵黄和脂滴，脂滴提供浮力。':
    'The egg stockpiles yolk and lipid droplets; the lipids provide buoyancy.',
  '一整个冬天低温打底、春夏升温催熟，最后才轮到月光和天黑发令。':
    'Winter cold primes it, spring warmth ripens it — and only then do moonlight and darkness give the order.',
  '原来如此': 'Now it makes sense',
  '观测记录': 'Observation records',
  '别人守过的夜': 'Nights other people waited through',
  '这些是各地观测员留下的记录，不是规则。规律要你自己找。':
    'These are field notes from different reefs, not rules. You find the pattern.',
  '礁区': 'Reef',
  '日期': 'Date',
  '满月后': 'After full moon',
  '水温': 'Water',
  '潮差': 'Tide',
  '潮差（cm）': 'Tide (cm)',
  '开始时间': 'Start',
  '结果': 'Result',
  '观测员的手记': 'A surveyor\'s notebook',
  '八条来自不同礁区的记录，比任何一条规则都好用。':
    'Eight records from different reefs — more useful than any rule.',
  '先「下潜观察」，再「守候今晚」试试':
    'Try "Dive and look", then "Wait out the night".',
  '📓 也许该翻翻别的礁区是怎么记录的':
    '📓 Maybe check how other reefs recorded their nights',
  '白化警报': 'Bleaching alert',
  '水温超过 30°C，共生藻离开珊瑚，珊瑚失去颜色。':
    'Above 30°C the algae leave and the coral loses its colour.',
  '冬天的珊瑚': 'Corals in winter',
  '水温不够，精卵束还没成熟，珊瑚只能继续等。':
    'Too cold — bundles are not ripe, the coral has to keep waiting.',
  '关上的窗': 'The window closes',
  '产卵窗口只有日落后那一小段，错过就要等下一次。':
    'The spawning window lasts only a short while after sunset; miss it and you wait for the next one.',
  '珊瑚虫的产房': 'The polyp\'s nursery',
  '精卵束在珊瑚虫体内要准备约半年，卵巢和精囊长在不同的隔膜上。':
    'A bundle takes about half a year to build; ovaries and testes grow on different septa.',
  '大产卵现场': 'Mass spawn',
  '整片珊瑚礁在同一晚释放精卵束，海面形成卵带。':
    'The whole reef releases bundles on one night, forming a slick at the surface.',
  '又一次守到': 'Another spawn',
  '条件对了，礁区就会再来一次——规模会比上一晚更大。':
    'When conditions line up the reef goes again — bigger than the night before.',
  '黄金时刻': 'Golden hour',
  '夏天 27°C、满月后第 3 晚、日落后一个多小时——教科书式的组合。':
    'Summer, 27°C, night 3 after full moon, an hour past sunset — textbook.',
  '整片产卵': 'Full spawn',
  '少量产卵': 'Partial spawn',
  '多种同时产卵': 'Several species together',
  '产卵': 'Spawned',
  '无': 'None',
  '满月当晚': 'Full-moon night',
  '正午 12:00': 'Noon 12:00',
  '大堡礁 · 外礁': 'GBR · outer reef',
  '大堡礁 · 内礁': 'GBR · inner reef',
  '冲绳 · 瀬底': 'Okinawa · Sesoko',
  '三亚 · 鹿回头': 'Sanya · Luhuitou',
  '三亚 · 西岛': 'Sanya · West Island',
  '宁加洛 · 西澳': 'Ningaloo · WA',

  /* ================= 板块 1：精卵束 ================= */
  '海面漂着一个粉红色的小球，直径约 1 毫米。':
    'A small pink ball drifts at the surface, about 1 mm across.',
  '✂️ 切开看看': '✂️ Cut it open',
  '黏液外膜': 'Mucus coat',
  '卵细胞': 'Egg cells',
  '精子团': 'Sperm mass',
  '卵细胞在外围 · 精子团在中央': 'Eggs outside · sperm mass in the middle',
  '先切开': 'Start by cutting',
  '一个漂在海面的小球': 'A little ball drifting at the surface',
  '它叫精卵束。珊瑚把精子和卵子打包在一起，一次送到海面。':
    'It is a spawn bundle: coral packs sperm and eggs together and sends them up in one go.',
  '点击左边的「切开看看」，然后逐层点开它。':
    'Hit "Cut it open" on the left, then explore layer by layer.',
  '剖面图': 'Cross-section',
  '三层结构': 'Three layers',
  '从外到内：黏液外膜、卵细胞、精子团。点一点每一层。':
    'Outside in: mucus coat, egg cells, sperm mass. Click each layer.',
  '第 1 层': 'Layer 1',
  '第 2 层': 'Layer 2',
  '第 3 层': 'Layer 3',
  '珊瑚虫分泌的糖蛋白黏液，把精子和卵子粘成一束。它在上升途中保护配子，到了海面才破裂。':
    'A glycoprotein mucus secreted by the polyp glues sperm and eggs into one bundle. It protects the gametes on the way up and only ruptures at the surface.',
  '厚度只有几微米': 'Only a few micrometres thick',
  '破裂后，精子才被海水稀释、激活': 'When it breaks, sperm are diluted and activated',
  '浮力主要来自卵里的蜡酯，不是黏液': 'Buoyancy comes from wax esters in the eggs, not the mucus',
  '下一层：卵细胞 →': 'Next layer: eggs →',
  '看精子团': 'See the sperm mass',
  '卵细胞排在外围，一个束里有几枚到十几枚。每颗直径约 0.2–1 毫米，里面塞满卵黄和脂滴。':
    'Eggs sit around the outside, a few to a dozen per bundle. Each is 0.2–1 mm across, packed with yolk and lipid droplets.',
  '卵黄 = 胚胎的口粮': 'Yolk = food for the embryo',
  '脂滴 = 浮力，也是后期幼虫的燃料': 'Lipids = buoyancy, and fuel for the larva later',
  '颜色因种而异：橙、粉、浅褐': 'Colours vary: orange, pink, pale brown',
  '看卵细胞的装备 →': 'See the egg\'s kit →',
  '精子被挤在正中央，成百上千个。它们在这里是静止的，要等海水稀释、靠近同种卵子才会被激活。':
    'Sperm are packed in the centre, hundreds of them, motionless. They wait for dilution and a same-species egg before switching on.',
  '🔬 放大看一个精子': '🔬 Zoom into one sperm',
  '🔢 数一数': '🔢 Count them',
  '📏 大小对比': '📏 Size check',
  '🏊 游泳比赛': '🏊 Swimming race',
  '精子特写 · 全长 10–15 微米': 'Sperm close-up · 10–15 µm long',
  '头部（核）': 'Head (nucleus)',
  '中段': 'Midpiece',
  '鞭毛': 'Flagellum',
  '顶体囊泡': 'Acrosomal vesicles',
  '点下面的部位，看看它做什么。': 'Tap a part to see what it does.',
  '头部': 'Head',
  '← 回到精卵束': '← Back to the bundle',
  '几乎只是一个高度浓缩的细胞核。DNA 被压得很紧，为的是减小体积、降低游动阻力。':
    'Almost nothing but a tightly packed nucleus. The DNA is compressed to cut drag while swimming.',
  '只有 5–6 个线粒体，负责给鞭毛供能。任务只是短距离冲刺，不需要像哺乳动物精子那样囤几十个。':
    'Just 5–6 mitochondria powering the tail — enough for a short sprint; no need for the dozens a mammal sperm carries.',
  '一根标准的 9+2 微管轴丝，长约 9–10 微米。靠它摆动前进。':
    'A standard 9+2 microtubule axoneme about 9–10 µm long. It beats to push the cell forward.',
  '珊瑚精子没有典型顶体，只有几个高尔基体来源的小囊泡。它不靠"打洞"受精，而是靠分子识别。':
    'Coral sperm have no classic acrosome, only a few Golgi-derived vesicles. They fertilise by molecular recognition, not by drilling in.',
  '彩蛋 · 数量': 'Discovery · Numbers',
  '一束里有多少精子？': 'How many sperm in one bundle?',
  '精子做得便宜：结构简单、数量巨大、寿命只有几小时。珊瑚的策略是用数量堆出受精率。':
    'Sperm are cheap to make: simple, numerous, alive for only hours. The strategy is to buy fertilisation success with numbers.',
  '哇': 'Wow',
  '彩蛋 · 尺度': 'Discovery · Scale',
  '到底有多小？': 'How small is small?',
  '精子': 'Sperm',
  '一粒米': 'A grain of rice',
  '小朋友的手指': 'A child\'s finger',
  '0.012 毫米': '0.012 mm',
  '0.5 毫米': '0.5 mm',
  '1 毫米': '1 mm',
  '6 毫米': '6 mm',
  '15 毫米': '15 mm',
  '按比例夸张示意。真实的精卵束只有一粒芝麻那么大。':
    'Exaggerated for scale. A real bundle is about the size of a sesame seed.',
  '彩蛋 · 趋化': 'Discovery · Chemotaxis',
  '精子游泳比赛': 'Sperm swimming race',
  '卵子会往水里释放化学引诱物，浓度从卵向四周递减。精子一开始只是乱转，闻到味道后才会调头，顺着浓度梯度直线冲刺。':
    'The egg releases a chemical attractant that fades with distance. Sperm wander at first, then turn and sprint straight up the gradient.',
  '起点 · 浓度低': 'Start · low dose',
  '卵子 · 浓度最高': 'Egg · highest dose',
  '准备……': 'Ready…',
  '开始比赛': 'Start the race',
  '比赛中……': 'Racing…',
  '它们先原地绕圈，试着找方向……': 'They circle in place, trying to find the way…',
  '有一条闻到了味道，正在调头……': 'One picks up the scent and turns…',
  '它锁定方向，开始直线冲刺——': 'It locks on and sprints —',
  '再赛一次': 'Race again',
  '精子数量': 'Sperm count',
  '一个精卵束里可以有成百上千个精子。': 'One bundle can hold hundreds to a thousand sperm.',
  '尺度对比': 'Scale comparison',
  '精子约 0.012 毫米，精卵束约 1 毫米。': 'Sperm ≈ 0.012 mm; a bundle ≈ 1 mm.',
  '精子比赛': 'Sperm race',
  '精子靠化学趋化找到卵子，不是随机乱游。':
    'Sperm find eggs by chemotaxis — they do not swim at random.',
  '切开精卵束': 'Cut open the bundle',
  '结构看懂了？来答题': 'Got the structure? Try the quiz',
  '黏液外膜': 'Mucus coat',
  // 虫黄藻与潮汐徽章（原用 pick 动态生成，存档后 observer 查不到，补词条兜底）
  '虫黄藻': 'Zooxanthellae',
  '珊瑚的太阳能板：给它糖和颜色，也决定它什么时候白化。':
    'The coral\'s solar panels: they supply sugar and colour, and decide when it bleaches.',
  '潮汐的节奏': 'The tidal rhythm',
  '满月后第 2–6 晚是产卵窗口；第 7 晚潮差最小，但窗口已经过去。':
    'Nights 2–6 after full moon are the spawning window; night 7 has the smallest range, but the window has passed.',
};
