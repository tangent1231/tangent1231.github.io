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
    play: ['互動體驗','互动体验','Interactive'],
    teach: ['課堂','课堂','Teaching'],
    tools: ['創作工具','创作工具','Tools'],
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
  const items = [
    ['campus', 'teach', './puiching-macau-3d/',
      ['澳門培正 3D 校園導覽', '澳门培正 3D 校园导览', 'Pui Ching in 3D'],
      ['轉動高士德校區的立體地圖，認識六座校舍。','转动高士德校区的立体地图，认识六座校舍。','Rotate the map to explore six buildings on the Costa campus.']],
    ['hat', 'play', pages + 'sorting-hat/',
      ['魔法學院分院測驗','魔法学院分院测试','The Sorting Hat'],
      ['回答幾個小問題，看看魔法帽會送你去哪個學院。','回答几个小问题，看看魔法帽会送你去哪个学院。','Answer a few questions and let the hat choose your house.']],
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
    ['book', 'play', pages + 'answer-book/',
      ['答案之書','答案之书','The Book of Answers'],
      ['在心裡想一個問題，再從 500 則雙語答案裡翻一頁。','在心里想一个问题，再从 500 则双语答案里翻一页。','Hold a question in mind and turn to one of 500 bilingual answers.']],
    ['photo', 'photography', 'https://tangent1231.media/photo.html',
      ['鏡頭下的人與風景','镜头下的人与风景','People and Places'],
      ['翻看我用 Canon R6 Mark II 拍下的人像和風景。','翻看我用 Canon R6 Mark II 拍下的人像和风景。','Browse my portraits and landscapes shot on a Canon R6 Mark II.']],
    ['editorial', 'tools', github + 'wechat-editorial',
      ['微信公眾號排版工具','微信公众号排版工具','WeChat Editorial'],
      ['從 12 款版式中選一款，編排公眾號圖文。','从 12 款版式中选一款，编排公众号图文。','Lay out an illustrated WeChat article with one of 12 templates.']],
    ['ict', 'teach', pages + 'macau-ict-final-practice-2026/',
      ['ICT 決賽練習室','ICT 决赛练习室','ICT Finals Practice'],
      ['練習華為雲服務、大型語言模型與智能體，挑戰限時模擬。','练习华为云服务、大语言模型与智能体，挑战限时模拟。','Try timed practice tests on Huawei Cloud, language models and AI agents.']],
    ['cup', 'tools', github + 'ucup-wechat',
      ['Universal Cup 賽事排版','Universal Cup 赛事排版','Universal Cup Editorial'],
      ['為演算法競賽的賽前公告和賽後回顧設計的七款版式。','为算法竞赛的赛前公告和赛后回顾设计的七款版式。','Seven layouts for programming contest announcements and recaps.']]
  ].map(([id, group, url, names, descriptions]) => ({id, group, url, names, descriptions}));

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
  let filter = 'all';
  const saved = new Set((read('favorites') || '').split(',').filter(id => items.some(item => item.id === id)));
  const external = ' target="_blank" rel="noopener"';
  const art = (item, lazy = false) => '<img src="./portfolio/art/' + item.id + '.webp" alt="" draggable="false" ' + (lazy ? 'loading="lazy"' : '') + '>';
  const format = n => String(n).padStart(2,'0');

  // Five panels stay mounted across a drag, including one spare on each side.
  const featured = ['tennis','stitch','book','winter','hat','film','photo','fan','ict','editorial','cup','campus']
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
        const panel = track.querySelector('a:not([data-panel])') || document.createElement('a');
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
      el.setAttribute('aria-label', (n < 0 ? t('prev') + ' · ' : n > 0 ? t('next') + ' · ' : '') + item.names[lang]);
      el.setAttribute('aria-hidden',String(Math.abs(n) > 1));
      el.tabIndex = n === 0 ? 0 : -1;
      if (n === 0) { el.target = '_blank'; el.rel = 'noopener'; }
      else el.removeAttribute('target');
    });
    const caption = $('#caption'), item = featured[current];
    caption.href = item.url;
    caption.target = '_blank';
    caption.rel = 'noopener';
    caption.innerHTML = '<small>' + format(current+1) + ' / ' + format(featured.length) + '</small><strong>' + item.names[lang] + '</strong>' + icon('arrow','out');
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

  const groups = ['all','play','teach','tools','photography','saved'];
  const selection = group => items.filter(item => group === 'all' || item.group === group || (group === 'saved' && saved.has(item.id)));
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
    const isNew = ['hat','fan','film','campus'].includes(item.id) && Date.now() < Date.UTC(2027,0,16);
    card.innerHTML = '<a href="' + item.url + '"' + external + '><div class="art">' + art(item,true) +
      (isNew ? '<span class="sticker" lang="en">NEW</span>' : '') + '<span class="open">' + icon('arrow','out') + '</span></div>' +
      '<div class="meta">' + t(item.group) + '<i></i>2026</div><h3>' + item.names[lang] + '</h3><p>' + item.descriptions[lang] + '</p></a>' +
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
    const before = new Map([...grid.children].map(el => [el,el.getBoundingClientRect()]));
    const visible = selection(filter).map(cardFor);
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
      const text = [...item.names,...item.descriptions,...copy[item.group],item.id,keywords[item.id]].join(' ').toLowerCase();
      return terms.every(term => text.includes(term));
    });
    $('#matches').innerHTML = result.map(item =>
      '<a href="' + item.url + '"' + external + '>' + art(item) + '<strong>' + item.names[lang] + '</strong>' + icon('arrow','out') + '</a>'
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
