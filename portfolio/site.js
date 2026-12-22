'use strict';
(() => {
  const languages = ['zh-Hant', 'zh-Hans', 'en'];
  const copy = {
    title: ['Tangent ｜ 作品集', 'Tangent ｜ 作品集', 'Tangent — Portfolio'],
    intro: ['我是 Tangent，在澳門教資訊科技。\n課堂以外，我做 AI 工具、寫小遊戲，也拍照。', '我是 Tangent，在澳门教信息技术。\n课堂以外，我做 AI 工具、写小游戏，也拍照。', 'I’m Tangent. I teach IT in Macau. Outside the classroom, I build AI tools, make games and take photos.'],
    nav: ['主選單','主菜单','Main navigation'],
    menu: ['選單','菜单','Menu'],
    work: ['作品','作品','Work'],
    profile: ['關於我','关于我','Profile'],
    notes: ['筆記','笔记','Notes'],
    skip: ['跳到作品','跳到作品','Skip to work'],
    featured: ['精選作品','精选作品','Featured projects'],
    prev: ['上一個','上一个','Prev'],
    next: ['下一個','下一个','Next'],
    filters: ['作品分類','作品分类','Filter projects'],
    all: ['全部','全部','All'],
    mini: ['小工具','小工具','Mini apps'],
    play: ['互動體驗','互动体验','Interactive'],
    teach: ['課堂','课堂','Teaching'],
    tools: ['創作工具','创作工具','Tools'],
    music: ['音樂','音乐','Music'],
    locked: ['需密碼','需密码','Password required'],
    photography: ['攝影','摄影','Photography'],
    saved: ['我的收藏','我的收藏','Favorites'],
    add: ['加入收藏','加入收藏','Add to favorites'],
    remove: ['取消收藏','取消收藏','Remove from favorites'],
    empty: ['還沒有收藏。點一下作品旁的星星，就能在這裡找到它。','还没有收藏。点一下作品旁的星星，就能在这里找到它。','No favorites yet. Tap the star beside a project to save it here.'],
    show: ['查看全部作品','查看全部作品','See all projects'],
    search: ['搜尋作品','搜索作品','Search projects'],
    placeholder: ['輸入名稱或關鍵字','输入名称或关键词','Enter a name or keyword'],
    none: ['找不到符合的作品，換個關鍵字試試。','找不到符合的作品，换个关键词试试。','No matches. Try another keyword.'],
    close: ['關閉','关闭','Close'],
    hi: ['你好，我是 Tangent。','你好，我是 Tangent。','Hi, I’m Tangent.'],
    bio1: [
      '我在澳門培正中學教資訊科技，也是 Universal Cup 組委會主席。我在浙江大學取得工商管理碩士學位，曾在字節跳動擔任 AI 解決方案工程師。',
      '我在澳门培正中学教信息技术，也是 Universal Cup 组委会主席。我在浙江大学获得工商管理硕士学位，曾在字节跳动担任 AI 解决方案工程师。',
      'I teach IT at Pui Ching Middle School in Macau and chair the Universal Cup Organizing Committee. I earned my GMBA at Zhejiang University and worked as an AI solutions engineer at ByteDance.'
    ],
    bio2: [
      '我喜歡把課堂裡的問題做成可以動手試的網頁，像是用 AI 拍一支短片，或在 3D 校園裡找路。出門時，我用 Canon R6 Mark II 拍人像和風景。',
      '我喜欢把课堂里的问题做成可以动手试的网页，比如用 AI 拍一支短片，或在 3D 校园里找路。出门时，我用 Canon R6 Mark II 拍人像和风景。',
      'I make web projects that let students try things out, from producing a short film with AI to finding their way around a 3D campus. I also shoot portraits and landscapes with a Canon R6 Mark II.'
    ],
    more: ['到個人主站看完整介紹','到个人主站看完整介绍','More about me'],
    archive: ['全部筆記','全部笔记','All notes in Chinese'],
    oldPhotos: ['舊相簿','旧相册','Photo archive'],
    friends: ['友站','友站','Friends'],
    tags: ['標籤','标签','Tags'],
    categories: ['文章分類','文章分类','Categories'],
    top: ['回到頂部','回到顶部','Back to top']
  };

  // Text in each set is ordered Traditional Chinese, Simplified Chinese, English.
  const pages = 'https://tangent1231.github.io/';
  const github = 'https://github.com/tangent1231/';
  // Mini apps also appear under their original project categories.
  const miniApps = [
    ['sushi', 'play', './tide-sushi/',
      ['潮汐壽司屋','潮汐寿司屋','Tide Sushi'],
      ['在霧港鎮開一間壽司屋。煮好醋飯，趁客人還在就把壽司送上桌。','在雾港镇开一间寿司屋。煮好醋饭，趁客人还在就把寿司送上桌。','Run a sushi shop in a foggy port town. Cook the rice, slice the fish and serve each guest in time.'],
      '經營 经营 模拟 cooking restaurant'],
    ['oneframe', 'tools', './one-frame/',
      ['留一格','留一格','One Frame'],
      ['挑一台復古相機，把今天的照片裝進它的取景框。','挑一台复古相机，把今天的照片装进它的取景框。','Pick a vintage camera and frame a photo from your day in its viewfinder.'],
      '濾鏡 滤镜 修图 修圖 photo editor'],
    ['crafts', 'play', './outdoor-crafts/',
      ['出門學非遺','出门学非遗','A Walk Through Folk Crafts'],
      ['散步時找一點靈感，回工坊試試竹編、藍染、剪紙和做紙鳶。','散步时找一点灵感，回工坊试试竹编、蓝染、剪纸和做纸鸢。','Take a walk for inspiration, then try bamboo weaving, indigo dyeing, paper cutting or kite making.'],
      '手作 風箏 风筝 heritage'],
    ['seagull', 'play', './goodnight-photo-studio/',
      ['晚安照相館・海鷗','晚安照相馆・海鸥','Goodnight Photo Studio'],
      ['推開霧港鎮照相館的門，從一張張照片裡找出海鷗的故事。全六章。','推开雾港镇照相馆的门，从一张张照片里找出海鸥的故事。全六章。','Step inside the studio and piece together the story of the seagull, one photo at a time. All six chapters.'],
      '懸疑 悬疑 解謎 解谜 完整版 mystery puzzle'],
    ['banquet', 'play', './wedding-banquet/',
      ['喜宴事務所・第二張主桌','喜宴事务所・第二张主桌','The Second Wedding Table'],
      ['喜宴為什麼有兩張主桌？翻看舊照片和座位表，走向六章故事的三種結局。','喜宴为什么有两张主桌？翻看旧照片和座位表，走向六章故事的三种结局。','Why were there two head tables? Study the seating plan and wedding photos across six chapters with three endings.'],
      '霧港鎮 雾港镇 懸疑 悬疑 解謎 解谜 完整版 mystery puzzle banquet'],
    ['localcolor', 'tools', './local-color/',
      ['局部繁榮','局部繁荣','Détail'],
      ['點一下照片裡的胸針或襪子，讓穿搭小細節成為一頁畫報的主角。','点一下照片里的胸针或袜子，让穿搭小细节成为一页画报的主角。','Tap a brooch or a flash of color in your socks to build a magazine page around one detail.'],
      '特寫 特写 拼图 拼圖 photo editor fashion'],
    ['funfair', 'play', './fun-fair/',
      ['園遊會・像素小故事','园游会・像素小故事','A Day at the Fair'],
      ['帶著兩張票，從校門口出發。逛逛像素攤位，或坐下來看完故事。','带着两张票，从校门口出发。逛逛像素摊位，或坐下来看完故事。','Start at the school gate with two tickets. Explore the pixel-art fair or sit back and watch the story.'],
      '遊園 游园 pixel art arcade'],
    ['sodapop', 'play', './soda-pop/',
      ['人生爽點消消樂','人生爽点消消乐','Soda Pop'],
      ['點掉相鄰的同類方塊，把早八、開會和失眠一掃而空。十五步內能開幾罐汽水？','点掉相邻的同类方块，把早八、开会和失眠一扫而空。十五步内能开几罐汽水？','Tap matching blocks to clear early starts, meetings and sleepless nights. How many sodas can you pop in 15 moves?'],
      '消除 解壓 解压 puzzle']
  ];
  const miniIds = miniApps.map(([id]) => id);
  const items = [
    ...miniApps,
    ['bloom', 'play', pages + 'fingertip-bloom/',
      ['指尖花開','指尖花开','Fingertip Bloom'],
      ['攤掌讓花開，揮手讓湖面起風，比個 V 喚來閃電。','摊掌让花开，挥手让湖面起风，比个 V 唤来闪电。','Open your palm to make a peony bloom, wave for wind or make a V for lightning.']],
    ['campus', 'teach', './puiching-macau-3d/',
      ['澳門培正 3D 校園導覽', '澳门培正 3D 校园导览', 'Pui Ching in 3D'],
      ['轉動高士德校區的立體地圖，認識六座校舍。','转动高士德校区的立体地图，认识六座校舍。','Rotate the map to explore six buildings on the Costa campus.']],
    ['shanban', 'music', pages + 'shanban-s5d-player/',
      ['善班向前','善班向前','Shan Class Rocks'],
      ['高二善班的搖滾班歌，跟著鼓點看歌詞。','高二善班的摇滚班歌，跟着鼓点看歌词。','Follow the lyrics to S5D’s rock anthem.']],
    ['hat', 'play', pages + 'sorting-hat/',
      ['魔法學院分院測驗','魔法学院分院测试','The Sorting Hat'],
      ['回答幾個小問題，看看魔法帽會送你去哪個學院。','回答几个小问题，看看魔法帽会送你去哪个学院。','Answer a few questions and let the hat choose your house.']],
    ['guangban', 'music', pages + 'guangban-s5f-player/',
      ['這一班的名字','这一班的名字','The Name of Our Class'],
      ['一首寫給高二光班的華語流行歌，配上同步歌詞。','一首写给高二光班的华语流行歌，配上同步歌词。','A Mandarin pop song for S5F with lyrics that follow the music.']],
    ['fan', 'play', pages + 'zhenhuan-quiz/',
      ['宮中二十問','宫中二十问','Twenty Questions at Court'],
      ['走進《甄嬛傳》的後宮，看看你最像哪個角色。','走进《甄嬛传》的后宫，看看你最像哪个角色。','Find your character match in Empresses in the Palace.']],
    ['film', 'teach', pages + 'agent-video-skills/',
      ['用 AI Agent 做營銷短片','用 AI Agent 做营销短片','Making Ads with AI Agents'],
      ['拆解五支短片，再寫出自己的分鏡提示詞。','拆解五支短片，再写出自己的分镜提示词。','Study five short videos, then build a prompt for your own shots.']],
    ['winter', 'play', pages + 'winter-tree-atlas/',
      ['冬日樹集','冬日树集','Winter Tree Atlas'],
      ['從金色螺旋到數學公式，翻看 28 款聖誕樹。','从金色螺旋到数学公式，翻看 28 款圣诞树。','Explore 28 Christmas trees made of light, spirals and equations.']],
    ['tennis', 'play', pages + 'tennis-days/',
      ['好球時光','好球时光','Tennis Days'],
      ['和橘貓、柴犬一起撿網球，慢慢集齊球場裝備。','和橘猫、柴犬一起捡网球，慢慢集齐球场装备。','Collect tennis balls and gear with a tabby cat and a Shiba Inu.']],
    ['stitch', 'play', pages + 'embroidery-atelier/',
      ['一針一葉','一针一叶','Embroidery Atelier'],
      ['選好繡線的顏色，拖動繡針，一針一針繡出花葉。','选好绣线的颜色，拖动绣针，一针一针绣出花叶。','Pick a thread color and guide the needle from stitch to stitch.']],
    ['beat', 'tools', github + 'color-beat-film',
      ['色彩卡點影片生成器','色彩卡点视频生成器','Color Beat Film'],
      ['讓黑白照片隨著音樂節拍，一種顏色接一種顏色地亮起。','让黑白照片随着音乐节拍，一种颜色接一种颜色地亮起。','Bring the color back to a black-and-white photo, one beat at a time.']],
    ['book', 'play', pages + 'answer-book/',
      ['答案之書','答案之书','The Book of Answers'],
      ['在心裡想一個問題，再從 500 則雙語答案裡翻一頁。','在心里想一个问题，再从 500 则双语答案里翻一页。','Hold a question in mind and turn to one of 500 bilingual answers.']],
    ['photo', 'photography', 'https://tangent1231.media/photo.html',
      ['鏡頭下的人與風景','镜头下的人与风景','People and Places'],
      ['翻看我用 Canon R6 Mark II 拍下的人像和風景。','翻看我用 Canon R6 Mark II 拍下的人像和风景。','Browse my portraits and landscapes shot on a Canon R6 Mark II.']],
    ['tongchuang', 'music', pages + 'tongchuang-player/',
      ['同窗一程','同窗一程','Our Time Together'],
      ['在飄落的櫻花間，邊聽歌邊重溫同窗時光。','在飘落的樱花间，边听歌边重温同窗时光。','Follow the lyrics through a shower of cherry blossoms.']],
    ['buffett', 'teach', pages + 'warren-buffett-memorial/',
      ['巴菲特人物特輯','巴菲特人物特辑','Warren Buffett in Profile'],
      ['沿著互動年表，從新聞剪報讀巴菲特的人生故事。','沿着互动年表，从新闻剪报读巴菲特的人生故事。','Explore Warren Buffett’s life through a timeline and newspaper clippings.']],
    ['editorial', 'tools', github + 'wechat-editorial',
      ['微信公眾號排版工具','微信公众号排版工具','WeChat Editorial'],
      ['從 12 款版式中選一款，編排公眾號圖文。','从 12 款版式中选一款，编排公众号图文。','Lay out an illustrated WeChat article with one of 12 templates.']],
    ['ict', 'teach', pages + 'macau-ict-final-practice-2026/',
      ['ICT 決賽練習室','ICT 决赛练习室','ICT Finals Practice'],
      ['練習華為雲服務、大型語言模型與智能體，挑戰限時模擬。','练习华为云服务、大语言模型与智能体，挑战限时模拟。','Try timed practice tests on Huawei Cloud, language models and AI agents.']],
    ['cup', 'tools', github + 'ucup-wechat',
      ['Universal Cup 賽事排版','Universal Cup 赛事排版','Universal Cup Editorial'],
      ['為演算法競賽的賽前公告和賽後回顧設計的七款版式。','为算法竞赛的赛前公告和赛后回顾设计的七款版式。','Seven layouts for programming contest announcements and recaps.']]
  ].map(([id, group, url, names, descriptions, terms]) => ({id, group, url, names, descriptions, terms}));

  // Full-width features bookend the project grid.
  const order = ['bloom',...miniIds,'campus','shanban','film','winter','tennis','hat','guangban','fan','stitch','buffett','beat','book','tongchuang','editorial','ict','cup','photo'];
  items.sort((a,b) => order.indexOf(a.id) - order.indexOf(b.id));

  const articles = [
    ['2022-03-18','./2022/03/18/图解HTTP/', ['讀書筆記《圖解 HTTP》（一）','读书笔记《图解 HTTP》（一）','Reading Graphic HTTP, Part 1']],
    ['2022-03-11','./2022/03/11/学习JavaScript数据结构/', ['讀書筆記《學習 JavaScript 資料結構》（一）','读书笔记《学习 JavaScript 数据结构》（一）','Learning JavaScript Data Structures, Part 1']],
    ['2021-12-12','./2021/12/12/读书笔记-《深入React技术栈》（二）/', ['讀書筆記《深入 React 技術棧》（二）','读书笔记《深入 React 技术栈》（二）','A Closer Look at the React Stack, Part 2']]
  ];

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const icon = (name, extra = '') => '<svg class="icon ' + extra + '" aria-hidden="true"><use href="#' + name + '"/></svg>';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const read = key => { try { return localStorage.getItem('tangent.' + key); } catch { return null; } };
  const write = (key, data) => { try { localStorage.setItem('tangent.' + key, data); } catch {} };
  const localeQuery = new URLSearchParams(location.search).get('lang');
  const locale = languages.includes(localeQuery) ? localeQuery : read('language');
  let lang = Math.max(0, languages.indexOf(locale));
  const t = key => copy[key][lang];
  const groups = ['all','mini','play','teach','music','tools','photography','saved'];
  const requestedGroup = new URLSearchParams(location.search).get('category');
  let filter = groups.includes(requestedGroup) ? requestedGroup : 'all';
  const saved = new Set((read('favorites') || '').split(',').filter(id => items.some(item => item.id === id)));
  const external = ' target="_blank" rel="noopener"';
  const colorPrints = new Set(['bloom','campus','tennis','stitch','photo','film','buffett']);
  function art(item, lazy = false) {
    const ext = colorPrints.has(item.id) ? 'webp' : 'svg';
    return '<img src="./portfolio/prints/' + item.id + '.' + ext + '" alt="" draggable="false" ' + (lazy ? 'loading="lazy"' : '') + '>';
  }
  const format = n => String(n).padStart(2,'0');

  // Five panels stay mounted across a drag, including one spare on each side.
  const featured = ['bloom',...miniIds,'tennis','stitch','shanban','winter','film','guangban','book','fan','beat','buffett','tongchuang','editorial','cup','hat','photo','ict','campus']
    .map(id => items.find(item => item.id === id));
  const track = $('#track');
  let current = 0, drag = null, suppressClick = false, frame = 0, offset = 0;
  const mod = n => (n + featured.length) % featured.length;
  const panels = new Map();
  const step = () => track.getBoundingClientRect().width;
  function paint(x) {
    offset = x;
    for (const panel of panels.values()) {
      const pos = Number(panel.dataset.slot) + x;
      const distance = Math.min(Math.abs(pos),1);
      panel.style.transform = 'translate3d(' + (pos * 100) + '%,0,0) scale(' + (1 - .265 * distance) + ')';
    }
  }
  function populate() {
    const wanted = [-2,-1,0,1,2].map(n => mod(current+n));
    for (const [i, el] of panels) if (!wanted.includes(i)) { el.remove(); panels.delete(i); }
    wanted.forEach((i, j) => {
      const item = featured[i], n = j - 2;
      if (!panels.has(i)) {
        const panel = (n === 0 && track.querySelector('a:not([data-panel])')) || document.createElement('a');
        panel.className = 'slide';
        panel.dataset.panel = i;
        if (!panel.firstElementChild) panel.innerHTML = art(item);
        panel.firstElementChild.alt = '';
        track.append(panel);
        panels.set(i,panel);
      }
      const el = panels.get(i);
      el.dataset.slot = n;
      el.href = item.url;
      el.dataset.art = item.id;
      el.setAttribute('aria-label', (n < 0 ? t('prev') + ' · ' : n > 0 ? t('next') + ' · ' : '') + item.names[lang]);
      el.setAttribute('aria-hidden',String(Math.abs(n) > 1));
      el.tabIndex = n === 0 ? 0 : -1;
      if (n === 0) { el.target = '_blank'; el.rel = 'noopener'; }
      else el.removeAttribute('target');
    });
    const caption = $('#caption'), item = featured[current];
    const access = item.group === 'music' ? accessNote(item) : '';
    caption.href = item.url;
    caption.target = '_blank';
    caption.rel = 'noopener';
    caption.innerHTML = '<small>' + format(current+1) + ' / ' + format(featured.length) + '</small><strong>' + item.names[lang] + '</strong>' + access + icon('arrow','out');
    paint(offset);
  }
  function move(delta) {
    cancelAnimationFrame(frame);
    const focused = document.activeElement.closest('.slide');
    current = mod(current + delta);
    offset = Math.max(-1.25,Math.min(1.25,offset + delta));
    populate();
    if (focused) panels.get(current).focus({preventScroll:true});
    if (motion.matches) { paint(0); return; }
    const start = performance.now(), from = offset;
    function animate(now) {
      const p = Math.max(0,Math.min(1,(now-start)/510));
      const remaining = (1-p) ** 3 * (1 - 1.45*p);
      paint(from * remaining);
      if (p < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }
  $('#prev').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  const hero = $('.hero');
  document.addEventListener('keydown', e => {
    if (dialog.open || drag || hero.getBoundingClientRect().bottom < innerHeight * .35 || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  track.addEventListener('dragstart', e => e.preventDefault());
  track.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    suppressClick = false;
    const panel = e.target.closest('.slide');
    if (!panel && e.target !== track) return;
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, time:performance.now(), panel:panel || track, started:false};
  });
  hero.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.started) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) { drag = null; return; }
      if (Math.abs(dx) < 6) return;
      drag.started = true;
      suppressClick = true;
      drag.panel.setPointerCapture(e.pointerId);
      cancelAnimationFrame(frame);
      hero.classList.add('dragging');
      drag.initial = offset;
      drag.width = step();
    }
    paint(Math.max(-1,Math.min(1, drag.initial + dx / drag.width)));
  });
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.started) {
      const dx = e.clientX - drag.x;
      const fling = Math.abs(dx) > 22 && Math.abs(dx) / Math.max(1,performance.now()-drag.time) > .35;
      const delta = e.type === 'pointercancel' ? 0 : Math.abs(offset) > .17 ? -Math.sign(offset) : fling ? -Math.sign(dx) : 0;
      hero.classList.remove('dragging');
      move(delta);
    }
    drag = null;
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  track.addEventListener('click', e => {
    if (suppressClick && e.detail) { e.preventDefault(); suppressClick = false; return; }
    const panel = e.target.closest('.slide');
    if (panel && Number(panel.dataset.slot)) {
      e.preventDefault();
      move(Math.sign(Number(panel.dataset.slot)));
    }
  });

  $('#nav a[href="#work"]').addEventListener('click',() => {
    if (filter !== 'all') {
      filter = 'all';
      const url = new URL(location.href);
      url.searchParams.delete('category');
      history.replaceState(null,'',url);
      renderGrid();
    }
  });
  const selection = group => items.filter(item => group === 'all' || item.group === group ||
    (group === 'mini' && miniIds.includes(item.id)) || (group === 'saved' && saved.has(item.id)));
  const chips = $('#filters'), grid = $('#grid');
  for (const group of groups) {
    const chip = document.createElement('button');
    chip.dataset.group = group;
    chip.onclick = () => { if (filter !== group) { filter = group; renderGrid(true); } };
    chips.append(chip);
  }
  function updateCounts() {
    for (const chip of chips.children) {
      const group = chip.dataset.group;
      chip.setAttribute('aria-pressed', String(filter === group));
      chip.innerHTML = (group === 'saved' ? icon('star') : '') + t(group) + '<sup>(' + selection(group).length + ')</sup>';
    }
    $('#saved').classList.toggle('filled',saved.size > 0);
    $('#saved').setAttribute('aria-pressed',String(filter === 'saved'));
    $('#count').textContent = t(filter) + ' (' + selection(filter).length + ')';
  }
  function updateStar(button,item) {
    const active = saved.has(item.id);
    button.setAttribute('aria-pressed',String(active));
    button.title = t(active ? 'remove' : 'add');
    button.setAttribute('aria-label',button.title + ' · ' + item.names[lang]);
  }
  const cards = new Map();
  function accessNote(item) {
    if (item.group === 'music') return '<span class="access">' + icon('lock') + t('locked') + '</span>';
    if (item.url.startsWith(github)) return '<span class="access">GitHub ↗</span>';
    return '';
  }
  function sparkle(button) {
    for (let i = 0; i < 8; i++) {
      const spark = document.createElement('i');
      spark.className = 'spark';
      button.append(spark);
      const axis = 'translate(-50%, -50%) rotate(' + (i*45+10) + 'deg) ';
      const effect = spark.animate([
        {transform:axis + 'translateY(9px) scale(.4)',opacity:0},
        {transform:axis + 'translateY(17px)',opacity:1,offset:.35},
        {transform:axis + 'translateY(26px) scale(.3)',opacity:0}
      ], {duration:420,easing:'ease-out'});
      effect.onfinish = () => spark.remove();
    }
  }
  function cardFor(item) {
    if (cards.has(item)) return cards.get(item);
    const card = document.createElement('article');
    card.className = 'project';
    card.dataset.id = item.id;
    card.innerHTML = '<a href="' + item.url + '"' + external + '><div class="art">' + art(item,true) +
      '<span class="open">' + icon('arrow','out') + '</span></div>' +
      '<div class="meta">' + t(item.group) + '<i></i>2026</div><h3>' + item.names[lang] + '</h3><p>' + item.descriptions[lang] + '</p>' + accessNote(item) + '</a>' +
      '<button class="icon-button bookmark">' + icon('star') + '</button>';
    const button = card.querySelector('button');
    updateStar(button,item);
    button.onclick = () => {
      if (saved.has(item.id)) saved.delete(item.id); else saved.add(item.id);
      write('favorites',[...saved].join(','));
      updateStar(button,item);
      if (filter === 'saved') {
        const index = [...grid.children].indexOf(card);
        renderGrid(true);
        (grid.children[Math.min(index,grid.children.length - 1)]?.querySelector('button') || $('#saved')).focus({preventScroll:true});
      } else {
        updateCounts();
        if (!motion.matches) {
          if (saved.has(item.id)) sparkle(button);
          button.firstElementChild.animate([{transform:'scale(1)'},{transform:'scale(1.55) rotate(20deg)'},{transform:'scale(1)'}], {duration:370,easing:'ease-out'});
          $('#saved svg').animate([{transform:'translateY(0)'},{transform:'translateY(-5px) rotate(-15deg)'},{transform:'none'}],{duration:360});
        }
      }
    };
    cards.set(item,card);
    return card;
  }
  function renderGrid(animate = false) {
    updateCounts();
    if (animate) {
      const currentURL = new URL(location.href);
      if (filter === 'all' || filter === 'saved') currentURL.searchParams.delete('category');
      else currentURL.searchParams.set('category',filter);
      currentURL.hash = 'work';
      history.replaceState(null,'',currentURL);
    }
    const before = new Map([...grid.children].map(el => [el,el.getBoundingClientRect()]));
    const visible = selection(filter).map(cardFor);
    grid.classList.toggle('all-work',filter === 'all');
    grid.replaceChildren(...visible);
    if (!visible.length) {
      grid.innerHTML = '<div class="empty">' + icon('star') + '<p>' + t('empty') + '</p><button class="more">' + t('show') + icon('arrow') + '</button></div>';
      grid.querySelector('button').onclick = () => { filter = 'all'; renderGrid(true); chips.firstElementChild.focus({preventScroll:true}); };
    } else if (animate && !motion.matches) {
      const after = visible.map(el => el.getBoundingClientRect());
      visible.forEach((el,i) => {
        const a = before.get(el), b = after[i];
        const start = a ? {transform:'translate(' + (a.x-b.x) + 'px,' + (a.y-b.y) + 'px)'} : {opacity:0,transform:'translateY(16px) scale(.97)'};
        el.animate([start,{opacity:1,transform:'none'}],{duration:390,delay:Math.min(i*26,145),fill:'backwards',easing:'cubic-bezier(.18,.75,.2,1)'});
      });
    }
  }
  $('#saved').onclick = () => {
    filter = filter === 'saved' ? 'all' : 'saved';
    renderGrid(true);
    $('#work').scrollIntoView();
  };
  const dialog = $('#finder'), input = $('#query');
  const keywords = {
    bloom:'掌中天氣 掌中天气 下雪 飛雪 飞雪 雪花 snow snowfall 下雨 雷電 雷电 颳風 刮风 晴天 手勢音樂 手势音乐 weather rain wind lightning 櫻花 樱花 芍藥 芍药 白蓮 白莲 粉荷 開花 开花 蓮花 莲花 荷花 手勢 手势 手指 鏡頭 摄像头 相機 相机 MediaPipe gesture flower hand tracking camera peony lotus sakura',
    shanban:'高二善班 S5D 善班向前 班歌 音樂 音乐 歌詞 歌词 搖滾 摇滚 播放器 rock lyrics player',
    guangban:'高二光班 S5F 這一班的名字 这一班的名字 音樂 音乐 歌詞 歌词 播放器 流行歌 班歌 c-pop lyrics player',
    tongchuang:'同窗一程 櫻花 樱花 同學 同学 音樂 音乐 播放器 班歌 歌詞 歌词 cherry blossom lyrics player',
    buffett:'沃倫 巴菲特 沃伦 巴菲特 纪念 紀念 年表 人物 剪報 剪报 Warren Buffett memorial',
    beat:'卡點 卡点 影片 视频 音樂 音乐 節拍 节拍 照片 色彩 彩色 Python GitHub color beat film',
    campus:'澳門培正中學 澳门培正中学 地圖 地图 school macau campus',
    stitch:'刺繡 刺绣 手工 繡花 绣花 embroidery sewing craft',
    winter:'聖誕節 圣诞节 聖誕樹 圣诞树 粒子 3d christmas',
    tennis:'網球 网球 小遊戲 小游戏 game',
    hat:'性格 測試 测试 學院 学院 分院帽 quiz sorting hat',
    fan:'甄嬛 性格 測試 测试 測驗 测验 quiz zhenhuan',
    book:'占卜 問答 问答 answer book',
    photo:'相簿 相册 照片 相機 相机 人像 風景 风景 photography camera',
    editorial:'微信 文章 排版 編輯 编辑 wechat',
    film:'影片 視頻 视频 剪輯 剪辑 營銷 营销 影片製作 影片制作 ai agent film video',
    ict:'比賽 比赛 競賽 竞赛 題庫 题库 模擬 模拟 AI 雲端運算 云计算 華為 华为 huawei cloud',
    cup:'算法 編程 编程 競賽 竞赛 微信 wechat ucup'
  };
  function search() {
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    const result = items.filter(item => {
      const text = [...item.names,...item.descriptions,...copy[item.group],item.id,keywords[item.id],
        item.terms,miniIds.includes(item.id) ? copy.mini.join(' ') : '',item.url.split('/').filter(Boolean).pop()].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    $('#matches').innerHTML = result.map(item =>
      '<a href="' + item.url + '"' + external + '>' + art(item) + '<strong>' + item.names[lang] + '</strong>' + (item.group === 'music' ? accessNote(item) : '') + icon('arrow','out') + '</a>'
    ).join('') || '<p>' + t('none') + '</p>';
    $('#matches').scrollTop = 0;
  }
  function openSearch() {
    if (dialog.open) return;
    closeMenu();
    input.value = '';
    search();
    dialog.showModal();
    input.focus();
  }
  $('#search').onclick = openSearch;
  $('#close').onclick = () => dialog.close();
  input.oninput = search;
  input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) $('#matches a')?.click(); };
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  };
  const menu = $('#menu');
  function closeMenu() { menu.setAttribute('aria-expanded','false'); $('#nav').classList.remove('shown'); }
  menu.onclick = () => menu.setAttribute('aria-expanded',String($('#nav').classList.toggle('shown')));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.isComposing) {
      closeMenu();
      if (dialog.open) { e.preventDefault(); dialog.close(); }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  });

  // A brief opening mark on the first direct visit only. The site is ready underneath.
  function welcome() {
    if (location.hash || motion.matches || window.scrollY > 0) return;
    try {
      if (sessionStorage.getItem('tangent.welcomed')) return;
      sessionStorage.setItem('tangent.welcomed','1');
    } catch { return; }
    const cover = $('#welcome');
    const shapes = [
      '<circle cx="20" cy="20" r="13"/>',
      '<rect x="7" y="7" width="26" height="26" rx="4"/>',
      '<path d="M18 7q2-3 4 0l13 23q1 3-3 3H8q-4 0-3-3Z"/>',
      '<rect x="3" y="15" width="34" height="10" rx="5"/>',
      '<path d="M3 23Q11 12 20 21T37 17" fill="none" stroke="currentColor" stroke-width="6"/>',
      '<path d="M6 28Q9 9 32 9" fill="none" stroke="currentColor" stroke-width="6"/>'
    ];
    const colors = ['#ffc638','#48a7e4','#131313','#27a94c','#f26948','#fff'];
    const confetti = [[9,11,0,3],[24,4,3,0],[36,16,5,4],[49,8,2,1],[63,16,4,2],[77,4,0,0],[92,14,1,1],
      [3,30,4,2],[17,28,5,0],[29,36,1,1],[73,27,3,3],[86,36,2,5],[97,29,5,1],
      [10,47,3,1],[24,57,4,2],[76,52,5,0],[91,53,0,4],[4,72,2,0],[18,82,1,5],[33,76,3,4],
      [66,77,0,1],[80,74,4,3],[97,81,1,3],[7,96,5,4],[28,94,0,2],[44,88,4,1],[56,96,2,3],[71,91,3,2],[86,98,2,0]];
    $('.confetti').innerHTML = confetti.map(([x,y,type,c],i) =>
      '<svg viewBox="0 0 40 40" style="left:' + x + '%;top:' + y + '%;color:' + colors[c] +
      ';--r:' + ((i*47)%110-50) + 'deg;--delay:-' + (i*37%700) + 'ms">' + shapes[type] + '</svg>').join('');
    cover.hidden = false;
    const stop = () => {
      cover.hidden = true;
      for (const type of ['pointerdown','keydown','wheel','scroll']) window.removeEventListener(type,stop);
    };
    for (const type of ['pointerdown','keydown','wheel','scroll']) window.addEventListener(type,stop,{passive:true});
    setTimeout(stop,1450);
  }
  function renderLanguage() {
    document.documentElement.lang = languages[lang];
    document.title = t('title');
    $('meta[name="description"]').content = t('intro').replace('\n',' ');
    $$('[data-text]').forEach(el => { el.textContent = t(el.dataset.text); });
    $$('[data-label]').forEach(el => {
      el.setAttribute('aria-label',t(el.dataset.label));
      if (el.tagName === 'BUTTON') el.title = t(el.dataset.label);
    });
    $$('[data-lang]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.lang === languages[lang])));
    input.placeholder = t('placeholder');
    cards.clear();
    populate();
    renderGrid();
    $('#articles').innerHTML = articles.map(([date,url,names]) => '<a href="' + url + '"><time datetime="' + date + '">' +
      date.replaceAll('-','.') + '</time><strong>' + names[lang] + '</strong>' + icon('arrow') + '</a>').join('');
  }
  $$('[data-lang]').forEach(el => el.onclick = () => {
    const readingLine = $('.site-header').offsetHeight + Math.min(100,innerHeight * .2);
    const section = $$('.project, #profile, #notes, footer').find(s => {
      const rect = s.getBoundingClientRect();
      return rect.top <= readingLine && rect.bottom > readingLine;
    }) || $$('.section').find(s => {
      const rect = s.getBoundingClientRect();
      return rect.top <= readingLine && rect.bottom > readingLine;
    });
    const anchor = section?.dataset.id;
    const y = section?.getBoundingClientRect().top;
    lang = languages.indexOf(el.dataset.lang);
    write('language',languages[lang]);
    const url = new URL(location.href);
    url.searchParams.set('lang',languages[lang]);
    history.replaceState(null,'',url);
    renderLanguage();
    if (section) {
      const updated = anchor ? $('[data-id="' + anchor + '"]') : section;
      window.scrollBy({top:updated.getBoundingClientRect().top - y,behavior:'instant'});
    }
  });
  renderLanguage();
  welcome();
  if (!motion.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      let i = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        reveal.unobserve(el);
        el.style.setProperty('--lag',(i++ % 4) * 50 + 'ms');
        el.classList.add('reveal');
        el.addEventListener('animationend',() => el.classList.remove('reveal'),{once:true});
      }
    }, {rootMargin:'0px 0px 30px 0px'});
    for (const card of cards.values()) reveal.observe(card);
    chips.addEventListener('click',() => reveal.disconnect(),{once:true});
  }
})();
