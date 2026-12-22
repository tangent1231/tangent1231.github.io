(function (win) {
  'use strict';
  const C = win.CraftCalendar;
  const albumKey = 'paper.album.1', scoreKey = 'craft.scores.4';
  const capacity = 8;
  const t = (tc, sc, en) => win.Lang.t(tc, sc, en);
  const points = n => n + t(' 分', ' 分', n === 1 ? ' pt' : ' pts');
  const date = at => C.date(C.day(at));
  let ui, bridge, photos = [], pending = Promise.resolve(), active = null;
  let scores = { best: {}, recent: [], weekly: [], today: null };
  let albumError = false, scoreError = false, submitting = false;

  const validScore = n => Number.isFinite(n) && n >= 0 && n <= 1000;
  const isImage = src => typeof src === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(src);

  function validEntry(r, legacy) {
    return r && validScore(r.score) && Number.isFinite(r.at) && ((legacy && !r.id) || !!C.find(r.id));
  }

  function readScores(raw) {
    const log = JSON.parse(raw);
    if (!log || !log.best || typeof log.best !== 'object' || Array.isArray(log.best) ||
        !Array.isArray(log.recent) || !Array.isArray(log.weekly) ||
        !log.recent.every(r => validEntry(r, true)) || !log.weekly.every(r => validEntry(r, false)) ||
        (log.today && !validEntry(log.today, false))) throw new Error();
    C.kinds.forEach(kind => {
      const best = log.best[kind];
      if (best && (!validEntry(best, kind === 'paper') || (best.id && C.find(best.id).kind !== kind))) throw new Error();
    });
    scores = log;
  }

  // Old paper challenges didn't track a design or a verified daily session.
  // Keep those results as personal records only.
  function importPaper(raw) {
    if (!raw) return;
    const log = JSON.parse(raw);
    if (!log || !validScore(log.best)) throw new Error();
    scores.best.paper = { id: null, score: log.best, at: 0 };
    if (Array.isArray(log.recent)) scores.recent = log.recent.filter(r => r && validScore(r.score) && Number.isFinite(r.at))
      .slice(0, 3).map(r => ({ id: null, at: r.at, score: r.score }));
  }

  function update(task) {
    pending = pending.then(task).catch(() => {
      ui.toast(t('這次未能儲存，請稍後再試', '这次未能保存，请稍后再试', 'Couldn’t save. Try again later.'));
      return false;
    });
    return pending;
  }

  function init(view) {
    ui = view;
    bridge = win.CraftBridge;
    return update(async () => {
      const data = await Promise.all([bridge.get(albumKey), bridge.get(scoreKey)]);
      if (data[0]) {
        try {
          const pages = JSON.parse(data[0]);
          if (!Array.isArray(pages) || !pages.every(p => p && isImage(p.src) && Number.isFinite(p.at))) throw new Error();
          photos = pages;
        } catch (_) { albumError = true; }
      }
      try {
        if (data[1]) readScores(data[1]);
        else importPaper(await bridge.get('paper.scores.freehand.1') || await bridge.get('paper.scores.1'));
      } catch (_) { scoreError = true; }
    });
  }

  async function savePages(pages) {
    if (albumError || !await bridge.set(albumKey, JSON.stringify(pages))) {
      ui.toast(t('未能更新手帖，請先保存圖片', '未能更新手帖，请先保存图片', 'Couldn’t update the journal. Save the image first.'));
      return false;
    }
    photos = pages;
    return true;
  }

  function add(src, score, kind) {
    return update(() => {
      if (!isImage(src)) { ui.toast(t('未能讀取作品', '未能读取作品', 'Couldn’t open this image.')); return false; }
      if (photos.some(p => p.src === src)) { ui.toast(t('這張作品已在手帖中', '这张作品已在手帖中', 'Already in your journal.')); return false; }
      if (photos.length >= capacity) { ui.toast(t('手帖已滿，請先移除最早的一張', '手帖已满，请先移除最早的一张', 'Journal full. Remove the oldest entry first.')); return false; }
      return savePages([{ src, kind, at: Date.now(), score: validScore(score) ? score : null }].concat(photos));
    });
  }

  function weekly(day) {
    const monday = C.week(day);
    return scores.weekly.filter(r => C.week(C.day(r.at)) === monday)
      .sort((a, b) => b.score - a.score || a.at - b.at);
  }

  function daily(day) {
    const r = scores.today;
    return r && C.day(r.at) === day && C.daily(day).id === r.id ? r : null;
  }

  function record(score, id, sessionDay) {
    const piece = C.find(id);
    if (!piece || !validScore(score)) return Promise.resolve(false);
    // Capture the finish time before a queued photo or score write can cross midnight.
    const at = Date.now(), day = C.day(at), entry = { at, id, score };
    return update(async () => {
      const best = scores.best[piece.kind];
      if (!best || score > best.score) scores.best[piece.kind] = entry;
      scores.recent = [entry].concat(scores.recent.slice(0, 2));
      const week = weekly(day);
      const index = week.findIndex(r => r.id === id);
      if (index < 0) week.push(entry);
      else if (score > week[index].score) week[index] = entry;
      scores.weekly = week;
      scores.today = daily(day);
      if (sessionDay === day && C.daily(day).id === id && (!scores.today || score > scores.today.score)) {
        scores.today = entry;
      }
      if (scoreError || !await bridge.set(scoreKey, JSON.stringify(scores))) {
        ui.toast(t('成績暫留本次體驗', '成绩暂留本次体验', 'This score is only available for this session.'));
        return false;
      }
      return true;
    });
  }

  // Keep handlers inside this sheet; a late read cannot replace a newer view.
  function open(title, display) {
    active = null;
    ui.sheet(title, '<div id="journalPage"><small>' + t('翻閱中……', '翻阅中……', 'Loading…') + '</small></div>');
    const view = document.querySelector('#content #journalPage');
    pending.then(() => { if (view && view.isConnected) display(view); });
  }
  function button(action, label, style) {
    const fit = t('', '', ' style="white-space:normal;min-width:0;line-height:1.22;letter-spacing:0;padding-left:5px;padding-right:5px"');
    return '<button class="' + (style || 'primary') + '"' + fit + ' data-journal="' + action + '">' + label + '</button>';
  }
  function draw(view, html, events) {
    view.innerHTML = html;
    view.onclick = e => {
      const b = e.target.closest('[data-journal]');
      if (!b || !view.contains(b) || b.disabled) return;
      const fn = events[b.dataset.journal];
      if (typeof fn === 'function') fn(b);
    };
  }
  function empty(line, note) {
    const person = '<path d="M-19 15L-5 12Q-12 1 0 0Q12 1 5 12L19 15V20L6 19L12 36H4L0 27L-4 36H-12L-6 19L-19 20Z"/>';
    return '<div style="text-align:center"><svg viewBox="0 0 148 38" style="width:115px;height:32px;margin:23px auto 10px;fill:var(--rust)" aria-hidden="true">' +
      [19, 56, 93, 130].map(x => '<g transform="translate(' + x + ' 1)">' + person + '</g>').join('') +
      '</svg><div class="stat">' + line + '</div><small>' + note + '</small></div>';
  }

  const playable = () => !ui.playable || ui.playable();
  function launch(actions, challenge) {
    if (!playable()) {
      actions.resume = () => ui.close();
      return button('resume', t('返回製作', '返回制作', 'Back to work'), 'secondary');
    }
    const name = challenge ? 'challenge' : 'lesson';
    actions[name] = () => {
      if (!playable()) return;
      ui.close();
      ui[name]();
    };
    return button(name, challenge ? t('挑戰今日同題', '挑战今日同题', 'Play Daily Challenge') :
      t('逛逛工坊', '逛逛工坊', 'Visit workshops'));
  }

  function photoTitle(kind) {
    const piece = C.find(kind) || C.find('paper.' + kind);
    if (piece) return piece.name;
    if (kind === 'dye') return t('藍印方巾', '蓝印方巾', 'Indigo scarf');
    if (kind === 'bamboo') return t('竹影茶墊', '竹影茶垫', 'Bamboo mat');
    if (kind === 'kite') return t('沙燕紙鳶', '沙燕纸鸢', 'Swallow kite');
    return t('連紋剪紙', '连纹剪纸', 'Paper chain');
  }

  function album() {
    open(t('我的手帖', '我的手帖', 'My Journal'), view => {
      const actions = {};
      let html;
      if (albumError) html = '<p>' + t('暫時讀不到手帖。原有作品會保留。', '暂时读不到手帖。原有作品会保留。', 'Couldn’t open your journal. Your saved pieces are still there.') + '</p>';
      else if (!photos.length) {
        html = empty(t('第一頁，留給你', '第一页，留给你', 'Your first page awaits'),
          t('在村裡做一件手藝作品，<br>配上喜愛的風景，收進手帖。',
            '在村里做一件手艺作品，<br>配上喜爱的风景，收进手帖。',
            'Make a piece in any workshop and save it here with a favorite view.'));
      } else {
        const count = photos.length + ' / ' + capacity;
        html = '<small>' + t('已收錄 ' + count + ' 張　·　輕觸作品看大圖', '已收录 ' + count + ' 张　·　轻触作品看大图',
          count + ' saved · Tap a piece to enlarge') + '</small><div class="photoGrid">';
        photos.forEach((p, i) => {
          const caption = photoTitle(p.kind);
          const label = '<b>'+caption+'</b><br>'+date(p.at) + (validScore(p.score) ? ' · ' + points(p.score) : '');
          html += '<button style="display:block;min-width:0" data-journal="page' + i + '"><img alt="' +
            caption + '" src="' +
            p.src + '"><small>' + label + '</small></button>';
          actions['page' + i] = () => ui.preview(p.src);
        });
        html += '</div>';
        const oldest = photos[photos.length - 1];
        actions.remove = () => {
          const when = date(oldest.at);
          draw(view, '<img style="max-height:27vh" src="' + oldest.src + '" alt="' + t('最早的作品', '最早的作品', 'Oldest journal entry') + '"><p>' +
            t('移除 ' + when + ' 這張作品？移除後無法從手帖復原。', '移除 ' + when + ' 这张作品？移除后无法从手帖恢复。',
              'Remove this piece from ' + when + '? This will permanently remove it from your journal.') + '</p><div class="row">' +
            button('keep', t('保留', '保留', 'Keep'), 'secondary') + button('confirm', t('確認移除', '确认移除', 'Remove')) + '</div>', {
              keep: album,
              async confirm(b) {
                b.disabled = true;
                await update(() => photos[photos.length - 1] === oldest && savePages(photos.slice(0, -1)));
                if (view.isConnected) album();
              }
            });
        };
      }
      draw(view, html + '<div class="row">' +
        (photos.length ? button('remove', t('移除最早一張', '移除最早一张', 'Remove oldest'), 'secondary') : '') +
        launch(actions, false) + '</div>', actions);
    });
  }

  function rank(tab) {
    open(t('手藝榜', '手艺榜', 'Leaderboard'), view => showBoard(view, tab===1?1:0));
  }

  const connected = page => page && page === active && page.view.isConnected;
  function refresh() {
    if (connected(active) && active.day !== C.day()) showBoard(active.view, active.board);
  }

  function period(board, day) {
    const monday = C.week(day);
    return board === 1 ? C.date(day) : C.date(monday) + ' – ' + C.date(monday + 6);
  }

  function scoreLine(r, place) {
    const piece = C.find(r.id);
    const name = piece ? piece.name : C.room('paper');
    const detail = place ? piece.room : date(r.at);
    return '<div class="scores"><span>' + (place ? place + '&ensp;' : '') + name +
      '</span><em>' + detail + '</em><b>' + points(r.score) + '</b></div>';
  }

  function personal() {
    let high = null;
    const cards = C.kinds.map(kind => {
      const best = scores.best[kind], piece = best && C.find(best.id);
      if (best && (high === null || best.score > high)) high = best.score;
      return '<div>' + C.room(kind) + '<b>' + (best ? best.score : '—') + '</b>' +
        (piece ? '<span>' + piece.name + '</span>' : '') + '</div>';
    });
    let html = '<div class="rankLabel">' + t('本機 · 個人最高分', '本机 · 个人最高分', 'Personal best · This device') +
      '</div><div class="stat">' + (high === null ? '—' : high) + ' <em>/ 1000</em></div>' +
      '<div class="rankGrid">' + cards.join('') + '</div>';
    if (scores.recent.length) {
      html += '<div class="rankSub">' + t('最近完成', '最近完成', 'Recent pieces') + '</div>' +
        scores.recent.map(r => scoreLine(r)).join('');
    } else {
      html += '<small class="rankHint">' + t('完成一件計分作品，留下你的第一筆紀錄。', '完成一件计分作品，留下你的第一笔记录。',
        'Complete a scored piece to start your record.') + '</small>';
    }
    return html;
  }

  function localBoard(board, day) {
    if (!board) return personal();
    const label = '<div class="rankLabel">' + t('本機', '本机', 'This device') + ' · ' + period(board, day) + '</div>';
    if (board === 1) {
      const piece = C.daily(day), best = daily(day);
      return label + '<div class="stat">' + piece.name + '</div><div class="rankHint">' + piece.room + ' · ' +
        (best ? t('今日最高 ', '今日最高 ', 'Daily best ') + points(best.score) :
          t('今日尚未完成挑戰', '今日尚未完成挑战', 'No daily score yet')) +
        '</div><small class="rankHint">' + t('只計從「今日同題」進入、當天完成的挑戰。', '只计从「今日同题」进入、当天完成的挑战。',
          'Start in Daily Challenge and finish by midnight in China.') + '</small>';
    }
    const results = weekly(day);
    let place = 0;
    const rows = results.map((r, i) => {
      if (!i || r.score !== results[i - 1].score) place = i + 1;
      return scoreLine(r, place);
    });
    const more = rows.length > 3 ? '<details><summary>' + t('其餘作品', '其余作品', 'More pieces') + ' · ' +
      (rows.length - 3) + '</summary>' + rows.slice(3).join('') + '</details>' : '';
    return label + '<small class="rankHint">' + t('每款取本週最高分，週一重計。剪紙限進階徒手，其餘三坊都可計分。', '每款取本周最高分，周一重计。剪纸限进阶徒手，其余三坊都可计分。',
      'Best per design, reset on Monday. Freehand paper cutting and all three other crafts count.') + '</small>' +
      (rows.length ? rows.slice(0, 3).join('') + more : '<div class="rankHint">' +
        t('本週還未留下計分作品', '本周还未留下计分作品', 'No scored pieces this week') + '</div>');
  }

  function candidate(page) {
    return page.board === 1 ? daily(page.day) : weekly(page.day)[0];
  }

  function stillEligible(page, shown) {
    if (!connected(page)) return false;
    if (page.day !== C.day() || shown !== candidate(page) || !bridge.canRank()) {
      showBoard(page.view, page.board);
      ui.toast(t('榜單已更新，請重新確認成績', '榜单已更新，请重新确认成绩', 'Scores changed. Review your entry again.'));
      return false;
    }
    return true;
  }

  function confirmEntry(page, entry) {
    if (!stillEligible(page, entry)) return;
    const piece = C.find(entry.id);
    draw(page.view, '<div class="rankLabel">' + page.label + ' · ' + period(page.board, page.day) + '</div>' +
      '<div class="stat">' + piece.name + '</div><div class="rankHint">' + piece.room + ' · ' + points(entry.score) +
      '</div><p>' + t('參榜後，小紅書會公開你的暱稱和分數。這次只提交上方分數，作品與照片留在本機。',
        '参榜后，小红书会公开你的昵称和分数。这次只提交上方分数，作品与照片留在本机。',
        'Xiaohongshu will show your nickname and score publicly. Only the score shown here is submitted. Your artwork and photos stay on this device.') +
      '</p><div class="row">' + button('back', t('先不要', '先不要', 'Not now'), 'secondary') +
      button('agree', t('同意並參榜', '同意并参榜', 'Agree &amp; join')) + '</div>', {
        back: () => showBoard(page.view, page.board),
        async agree(b) {
          if (submitting) return;
          submitting = true;
          b.disabled = true;
          b.textContent = t('提交中…', '提交中…', 'Submitting…');
          let ok = false;
          try {
            await pending;
            if (!stillEligible(page, entry)) return;
            ok = await bridge.submit(page.board, entry.score);
          } catch (_) { ok = false; }
          finally { submitting = false; }
          if (!connected(page)) return;
          ui.toast(ok ? t('已提交成績', '已提交成绩', 'Score submitted.') :
            t('未能確認提交，請查閱榜單', '未能确认提交，请查阅榜单', 'Submission unconfirmed. Check the leaderboard.'));
          showBoard(page.view, page.board);
        }
      });
  }

  async function showBoard(view, board) {
    const labels = [t('我的成績', '我的成绩', 'My scores'), t('今日同題', '今日同题', 'Daily'), t('手藝週榜', '手艺周榜', 'Weekly')];
    const page = { view, board, label: labels[board], day: C.day() };
    active = page;
    const actions = {};
    const tabs = labels.map((label, i) => {
      actions['tab' + i] = () => showBoard(view, i);
      return button('tab' + i, label, 'small' + (i === board ? ' on' : ''));
    });
    const online = board && bridge.canRank();
    const warning = scoreError ? '<small>' + t('暫時讀不到舊成績。', '暂时读不到旧成绩。', 'Couldn’t load older scores.') + '</small>' : '';
    const status = online ? t('正在讀取公開榜……', '正在读取公开榜……', 'Loading public scores…') :
      t('目前只顯示本機紀錄。', '目前只显示本机记录。', 'Only records from this device are shown.');
    draw(view, '<div class="row">' + tabs.join('') + '</div>' + warning + localBoard(board, page.day) +
      '<div class="row">' + launch(actions, board === 1) + '</div>' +
      (board ? '<div class="rankPublic"><small role="status">' + status + '</small></div>' : ''), actions);
    if (!online) return;

    const outlet = view.lastElementChild;
    let result;
    try { result = await bridge.rank(board, board === 1 ? 'day' : 'week'); }
    catch (_) { result = null; }
    if (!connected(page)) return;
    if (page.day !== C.day()) { refresh(); return; }
    if (!result || !result.mine || !Array.isArray(result.list)) {
      actions.retry = () => showBoard(view, board);
      outlet.innerHTML = '<small role="status">' + t('暫時讀不到公開榜。上方是本機紀錄。', '暂时读不到公开榜。上方是本机记录。',
        'Public scores unavailable. Local records are shown above.') + '</small>' +
        (bridge.canRank() ? '<div class="row">' + button('retry', t('重新讀取', '重新读取', 'Retry'), 'secondary') + '</div>' : '');
      return;
    }
    const m = result.mine;
    const mine = m.status === 'EXACT' ? t('第 ' + m.rank + ' 名', '第 ' + m.rank + ' 名', 'Rank ' + m.rank) + ' · ' + points(m.score) :
      ({
        OVER_LIMIT: t('我的排名 500+', '我的排名 500+', 'Rank 500+'),
        NO_SCORE: t('本期暫無成績', '本期暂无成绩', 'No score this round'),
        NOT_PARTICIPATING: t('尚未參榜', '尚未参榜', 'You haven’t joined yet')
      })[m.status];
    const best = candidate(page);
    const eligible = best && !(m.status === 'EXACT' && m.score >= best.score);
    const n = result.list.length;
    actions.enter = () => confirmEntry(page, best);
    outlet.innerHTML = '<div class="rankLabel">' + t('小紅書公開榜', '小红书公开榜', 'Public leaderboard') + '</div>' +
      '<div class="rankHint">' + mine + '</div>' + (eligible ? '<div class="row">' +
        button('enter', t('參榜', '参榜', 'Join') + ' · ' + points(best.score)) + '</div>' : '') +
      '<small>' + (n ? t('本期前 ' + n + ' 名', '本期前 ' + n + ' 名', n === 1 ? 'Top score' : 'Top ' + n) :
        t('本期還沒有人上榜。', '本期还没有人上榜。', 'No entries yet.')) + '</small>';
    result.list.forEach(row => {
      const line = document.createElement('div');
      line.className = 'scores';
      line.innerHTML = '<span></span><b></b>';
      line.firstChild.textContent = row.rank + '　' + row.nickname;
      line.lastChild.textContent = points(row.score);
      outlet.appendChild(line);
    });
  }

  win.Journal = { init, album, rank, add, record, refresh };
})(window);
