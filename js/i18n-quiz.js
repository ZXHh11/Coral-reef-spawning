/* ============================================================
   i18n-quiz.js — 词典（题库）
   ============================================================ */
Object.assign(I18N_EN, {
  /* 通用选项 / 时间单位 */
  '1 个': '1', '2 个': '2', '4 个': '4', '10 个': '10',
  '1 个月': '1 month',
  '2–6 晚': 'Nights 2–6',
  '2–4 小时': '2–4 hours',
  '24–36 小时': '24–36 hours',
  '10 分钟': '10 minutes',
  '2 小时': '2 hours',
  '满月后 15 晚': '15 nights after full moon',
  '全年': 'All year',
  '不确定': 'Not sure',
  '更多': 'More', '更少': 'Less', '一样': 'The same', '没有': 'None',
  '外围': 'Outer ring', '正中央': 'Dead centre', '表面': 'Surface', '最外面': 'Outermost',
  '细胞核': 'Nucleus', '线粒体': 'Mitochondria', '鞭毛': 'Flagellum', '典型顶体': 'A classic acrosome',
  '脂滴': 'Lipid droplets', '微绒毛': 'Microvilli', '皮层颗粒': 'Cortical granules',
  '共生藻': 'Symbiotic algae', '海水': 'Seawater', '食物': 'Food',
  '珊瑚自己合成': 'The coral makes it',
  '触手': 'Tentacles', '骨骼': 'Skeleton',
  '阳光': 'Sunlight', '磁场': 'Magnetic field', '同伴叫声': 'Calls from other larvae',
  '珊瑚藻的化学信号': 'Chemical cues from coralline algae',
  '还没长好': 'Not fully formed', '在睡觉': 'Asleep', '被黏液粘住了': 'Stuck in mucus',
  '要等海水稀释和卵子的化学信号': 'Waiting for dilution and the egg\'s chemical signal',
  '深水母体': 'Deep-water mothers', '浅水母体': 'Shallow-water mothers',
  '外海': 'Open ocean', '实验室': 'The lab',
  '活得更好': 'Survive better', '死亡率更高': 'Die far more often',
  '马上孵化': 'Hatch immediately', '变成藻': 'Turn into algae',
  '潮差最大': 'Biggest tidal range', '潮差最小、水流最缓': 'Smallest range, calmest flow',
  '完全不动': 'Completely still', '每天涨两次': 'Two tides a day',
  '看日历': 'Read a calendar', '光敏蛋白感知月光': 'Light-sensitive proteins sense the moon',
  '听声音': 'Listen', '靠水温': 'By water temperature',
  '都在冬天': 'All in winter', '都在暖季的满月后': 'All in the warm season, after full moon',
  '都在新月': 'All at new moon', '都在中午': 'All at midday',
  '内礁水浅，升温更快': 'Inner reefs are shallower and warm faster',
  '内礁鱼更多': 'Inner reefs have more fish',
  '外礁没有珊瑚': 'Outer reefs have no coral',
  '内礁月光更强': 'Moonlight is stronger on inner reefs',
  '3–4 月': 'Mar–Apr', '6–7 月': 'Jun–Jul', '10–12 月': 'Oct–Dec',
  '带，母体直接给': 'Yes, the mother supplies them',
  '不带，幼虫附着后从海水获取': 'No, larvae pick them up after settling',
  '带，但会排掉': 'Yes, but they expel them', '只有深水种带': 'Only deep-water species do',
  '日照变长': 'Longer daylight', '下大雨': 'Heavy rain',
  '水温回升到 26–29°C': 'Water back to 26–29°C', '刮台风': 'A typhoon',
  '新月': 'New moon', '满月后 2–6 晚': 'Nights 2–6 after full moon',
  '日落后 1–2 小时': '1–2 hours after sunset', '中午时分': 'Midday',
  '满月当天太亮了': 'The full moon is too bright',
  '满月后潮汐更稳定、水流更缓': 'Tides settle and currents calm after full moon',
  '满月后水温更高': 'Water is warmer after full moon',
  '随便选的': 'No reason',
  '天黑了，捕食者看不见': 'It is dark, so predators cannot see',
  '此时潮流最弱，精卵束不易被冲散': 'Currents are weakest, so bundles are not scattered',
  '白天太热': 'Daytime is too hot', '珊瑚喜欢夜晚': 'Corals like the night',
  '珊瑚会产卵，但数量少': 'It spawns, but only a little',
  '珊瑚不会产卵': 'Nothing spawns', '珊瑚会死亡': 'The coral dies', '没有影响': 'No effect',

  /* ---- 主实验题库 ---- */
  '珊瑚产卵需要几个条件同时满足？': 'How many conditions must line up at once?',
  '日照、水温、月相、时间，四个条件缺一不可。':
    'Daylight, water temperature, moon phase and time of day — all four are required.',
  '下面哪些是珊瑚产卵的必要条件？': 'Which of these are required for spawning?',
  '日照变长代表进入繁殖季；水温回升是精卵成熟的信号。下雨和台风都不是条件。':
    'Longer days mean the breeding season has started; warming water signals ripe gametes. Rain and typhoons are not conditions.',
  '下面哪些属于"对的时间"？': 'Which of these count as "the right time"?',
  '大产卵发生在满月之后的几个夜晚，具体时刻是日落后 1–2 小时。':
    'Mass spawning happens on the nights after full moon, specifically 1–2 hours after sunset.',
  '为什么是"满月后"，而不是满月当天？': 'Why after the full moon, not on the night itself?',
  '满月当天潮差最大、水流最急。满月后进入小潮期，精卵束才能在海面停留、混合。':
    'On the full moon the tidal range and currents peak. Afterwards comes the neap phase, when bundles can linger and mix at the surface.',
  '为什么是"日落后 1–2 小时"？': 'Why 1–2 hours after sunset?',
  '黑暗能避开白天活跃的捕食者；傍晚水流也相对平缓，利于精卵相遇。':
    'Darkness avoids daytime predators, and evening currents are gentler, which helps gametes meet.',
  '如果只满足 3 个条件，会发生什么？': 'What happens if only 3 of the 4 conditions are met?',
  '四个条件要同时满足，缺一个就不产卵。这是珊瑚避免在错误时间浪费精卵的办法。':
    'All four must be met — miss one and nothing happens. It keeps corals from wasting eggs and sperm at the wrong time.',

  /* ---- 精卵束题库 ---- */
  '精卵束里，精子团在什么位置？': 'Where is the sperm mass inside a bundle?',
  '卵细胞排在外围，精子团被挤在正中央。': 'Eggs sit around the outside; the sperm mass is squeezed into the centre.',
  '珊瑚精子没有下面哪个结构？': 'Which structure do coral sperm lack?',
  '珊瑚精子没有典型顶体，只有几个高尔基体来源的小囊泡。':
    'Coral sperm have no classic acrosome — only a few Golgi-derived vesicles.',
  '为什么精子刚释放时不动？': 'Why are sperm motionless right after release?',
  '精子在束里是静止的，被海水稀释、靠近同种卵子后才被激活，先绕圈再直线冲刺。':
    'They stay still inside the bundle. Dilution plus a same-species egg activates them: first circling, then a straight sprint.',

  /* ---- 卵细胞题库 ---- */
  '卵细胞里提供浮力的主要是？': 'What mainly provides buoyancy in the egg?',
  '脂滴以蜡酯为主，比水轻，把卵托向海面。': 'Lipid droplets are mostly wax esters, lighter than water, lifting the egg to the surface.',
  'MAA（防晒物质）主要来自？': 'Where does MAA (the sunscreen) come from?',
  '动物造不出 MAA，只能靠共生藻合成，再由母体转运到卵里。':
    'Animals cannot make MAA — the algae make it and the mother passes it into the egg.',
  '多数造礁珊瑚的卵带共生藻吗？': 'Do most reef-coral eggs carry symbiotic algae?',
  '多数是水平传递：卵和幼虫都不带藻，附着后才从海水里获取。少数种类才垂直传递。':
    'Most use horizontal transmission: neither eggs nor larvae carry algae; they pick them up after settling. A few species transmit vertically.',

  /* ---- 地图题库 ---- */
  '大堡礁的大产卵通常发生在几月？': 'When does the Great Barrier Reef mass spawn?',
  '大堡礁在南半球的春末夏初，10–12 月，峰值通常在 11 月。':
    'The GBR is late spring to early summer in the south: October–December, peaking in November.',
  '南北半球产卵月份不同，共同点是？': 'Months differ by hemisphere. What is shared?',
  '月份随半球变，但"暖季 + 满月后"这个组合不变。':
    'The month shifts with the hemisphere, but "warm season + after full moon" does not.',
  '为什么同一片大堡礁，内礁常常比外礁早产卵？':
    'Why do inner reefs of the GBR often spawn before outer reefs?',
  '浅水升温更快，更早达到产卵所需的水温阈值。':
    'Shallow water warms faster and reaches the spawning threshold sooner.',

  /* ---- 旅程题库 ---- */
  '精卵束从哪里被释放出来？': 'Where is the bundle released from?',
  '精卵束从珊瑚虫的口道排出，然后向上浮。': 'It is pushed out through the polyp\'s mouth, then rises.',
  '受精后多久变成能游动的浮浪幼虫？': 'How long until it becomes a swimming planula?',
  '大约 24–36 小时，胚胎发育成有纤毛、能游动的浮浪幼虫。':
    'About 24–36 hours: the embryo becomes a ciliated, swimming planula.',
  '浮浪幼虫靠什么找到落脚点？': 'How does a planula find a place to settle?',
  '珊瑚礁上的一种红藻会释放化学信号，引导幼虫落下、变成珊瑚虫。':
    'A red alga on the reef releases chemical cues that guide the larva down to become a polyp.',

  /* ---- 深浅水题库 ---- */
  '浅水母体的卵，防晒物质通常？': 'Eggs from shallow mothers usually carry…',
  '浅水紫外线更强，母体会给卵存更多 MAA。': 'Shallow water gets more UV, so mothers stockpile more MAA.',
  '把深水卵放到强紫外下，通常会？': 'Deep-water eggs under strong UV usually…',
  '深水卵 MAA 少，抗紫外能力弱，死亡率明显更高。':
    'They carry less MAA, tolerate UV poorly, and die far more often.',
  '这个差异说明，礁区补充的新个体多来自？': 'So most new recruits to the reef come from…',
  '浅水母体的卵防晒更好、存活率更高，所以更容易补充到礁区。':
    'Shallow mothers\' eggs are better protected and survive better, so they supply more recruits.',

  /* ---- 月相题库 ---- */
  '大产卵通常在满月后第几晚？': 'On which nights after full moon does mass spawning usually happen?',
  '满月之后的 2–6 晚，是大多数造礁珊瑚的产卵窗口。':
    'Nights 2–6 after full moon are the spawning window for most reef corals.',
  '满月后一周左右，潮水有什么特点？': 'About a week after full moon, the tide is…',
  '满月后约一周是下弦，潮差最小，水流最缓，利于精卵停留。':
    'About a week later comes last quarter: smallest tidal range and calmest water, ideal for gametes to linger.',
  '珊瑚怎么"知道"月亮的变化？': 'How do corals "know" the moon is changing?',
  '珊瑚能感知月光一夜夜变亮，就像看着月亮“对时间”，等到满月之后才产卵。':
    'Corals sense the moonlight growing night by night — like setting a clock by the moon — and spawn only after full moon.'
});
