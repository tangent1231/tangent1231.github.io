/* 小紅書小工具 · optional native integrations. No external service or SDK. */
(function (win) {
  'use strict';

  const memory = new Map(), unreadable = new Set();
  const boards = new Map();
  const t = (tc, sc, en) => win.Lang ? win.Lang.t(tc, sc, en) : tc;
  const tool = () => win.xhs && win.xhs.miniTool;
  const supports = (api, fn) => !!api && typeof api[fn] === 'function';
  let version = 0, checking, blocked = false, lastPulse = 0;
  let sharing = false, saving = false, asking = false;

  // Keep the original user gesture for native methods. Never retry a write.
  function invoke(api, method, params, timeout) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), timeout || 3500);
      function fail(error) {
        clearTimeout(timer);
        reject(error);
      }
      try {
        const result = params === undefined ? api[method]() : api[method](params);
        Promise.resolve(result).then(value => {
          clearTimeout(timer);
          if (!value || (value.errMsg && /:fail/.test(value.errMsg))) reject(value);
          else resolve(value);
        }, fail);
      } catch (error) { fail(error); }
    });
  }

  function parseVersion(options) {
    const raw = options && options.miniToolEnv && options.miniToolEnv.buildVersion;
    return /^[1-9]\d{6,}$/.test(String(raw)) && Number.isSafeInteger(Number(raw))
      ? Math.floor(Number(raw) / 1000) : 0;
  }

  function knownVersion() {
    return parseVersion(win.xhs && win.xhs.launchOptions) || version;
  }

  async function client() {
    const api = tool();
    if (knownVersion() || !supports(api, 'getLaunchOptions')) return knownVersion();
    if (!checking) {
      checking = invoke(api, 'getLaunchOptions', undefined, 1400).then(parseVersion, () => 0);
    }
    version = await checking;
    checking = null;
    return version;
  }

  async function feedback() {
    const now = Date.now(), api = tool();
    if (now - lastPulse < 120 || !supports(api, 'vibrateShort')) return;
    lastPulse = now;
    if (await client() < 9500 || Date.now() - now > 150) return;
    try { await invoke(api, 'vibrateShort', { type: 'light' }, 500); } catch (_) {}
  }

  // Only game state belongs here. Never append captures, profile or saved data.
  async function tip(facts) {
    const ai = win.xhs && win.xhs.AI;
    if (asking || !supports(ai, 'createModel') || typeof facts !== 'string' ||
        !facts.trim() || facts.length > 240 || /(?:data:|:\/\/|base64)/i.test(facts)) return '';
    asking = true;
    try {
      const model = ai.createModel('DeepSeek-V4.1-Flash-1017');
      if (!supports(model, 'generateText')) return '';
      const lang = win.Lang && win.Lang.code;
      const instruction = t(
        '你是教傳統手藝的師傅。只依練習紀錄，說明原因和下一個動手步驟。剪紙可參照輪廓，不要建議自動剪。不要推測照片、人物或分數。只用自然繁體中文，一至兩句共五十字內，純文字。',
        '你是教传统手艺的师傅。只依练习记录，说明原因和下一个动手步骤。剪纸可参照轮廓，不要建议自动剪。不要推测照片、人物或分数。只用自然简体中文，一至两句共五十字内，纯文本。',
        'Teach the traditional craft in this record. Based only on the practice record, explain why and give one hands-on tip for this step. If cutting, the outline is optional. Never suggest automatic cutting. Do not infer photos, identities or scores. Reply only in natural English, one or two short sentences under 145 characters, plain text.'
      );
      const result = await invoke(model, 'generateText', {
        messages: [
          { role: 'system', content: instruction },
          { role: 'user', content: facts }
        ],
        max_output_tokens: 180, temperature: 0.35
      }, 11000);
      const first = result.choices && result.choices[0];
      const value = first && first.message && first.message.content;
      if (typeof value !== 'string' || lang !== (win.Lang && win.Lang.code)) return '';
      const text = value.replace(/\s+/g, ' ').trim();
      if (/[<>]/.test(text)) return '';
      const limit = lang === 'en' ? 160 : 64;
      if (text.length <= limit) return text;
      const sentence = text.slice(0, limit).match(lang === 'en' ? /^.*[.!?]/ : /^.*[。！？]/);
      return sentence ? sentence[0] : '';
    } catch (_) { return ''; }
    finally { asking = false; }
  }

  async function get(key) {
    if (!win.xhs) return memory.get(key) || '';
    try {
      const api = tool();
      if (await client() < 9460 || !supports(api, 'getStorage')) throw new Error('Storage unavailable');
      const result = await invoke(api, 'getStorage', { key });
      const value = result.data === null || result.data === '' ? '' : JSON.parse(result.data);
      if (typeof value !== 'string') throw new Error('Invalid stored record');
      unreadable.delete(key);
      return value;
    } catch (_) {
      // Avoid replacing a saved work with empty state after a failed read.
      unreadable.add(key);
      return '';
    }
  }

  async function set(key, text) {
    if (typeof text !== 'string' || unreadable.has(key)) return false;
    if (!win.xhs) { memory.set(key, text); return true; }
    try {
      const api = tool();
      if (await client() < 9460 || !supports(api, 'setStorage')) return false;
      const result = await invoke(api, 'setStorage', { key, data: JSON.stringify(text) });
      return result.errMsg === 'setStorage:ok';
    } catch (_) { return false; }
  }

  function canRank() {
    const api = tool();
    if (blocked || !['getRankList', 'getMyRank', 'submitScore'].every(fn => supports(api, fn))) return false;
    if (!knownVersion()) client();
    return knownVersion() >= 9510;
  }

  function rankError(error) {
    const code = error && Number(error.errCode);
    if (code === 1005 || code === 10003) {
      blocked = true;
      boards.clear();
    }
    return code;
  }

  async function readBoard(method, board, period) {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (blocked) return null;
      try {
        return await invoke(tool(), method, { board, period });
      } catch (error) {
        const code = rankError(error);
        if (attempt >= 2 || (code !== 2002 && !(code === 2008 && !attempt))) return null;
        await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
      }
    }
    return null;
  }

  async function loadBoard(board, period) {
    const pair = await Promise.all([
      readBoard('getRankList', board, period), readBoard('getMyRank', board, period)
    ]);
    const rows = pair[0] && pair[0].data, my = pair[1];
    if (!Array.isArray(rows) || !my || blocked) return null;
    const status = my.status;
    if (!['EXACT', 'NO_SCORE', 'NOT_PARTICIPATING', 'OVER_LIMIT'].includes(status)) return null;
    const exact = status === 'EXACT';
    if (exact && (!Number.isInteger(my.rank) || !Number.isFinite(my.score))) return null;
    const list = rows.slice(0, 100).map(row => ({
      rank: row.rank, score: row.score,
      // Resolve only the anonymous label again when a cached board changes language.
      get nickname() { return row.nickname || t('手藝同學', '手艺同学', 'Fellow crafter'); }
    }));
    return { list, mine: { status, rank: exact ? my.rank : null, score: exact ? my.score : null } };
  }

  async function rank(board, period) {
    if (![1, 2].includes(board) || !['week', 'day', 'all', 'month'].includes(period)) return null;
    if (await client() < 9510 || !canRank()) return null;
    // Short, in-memory display cache only. Never persist nicknames.
    const key = board + ':' + period;
    const time = Date.now(), prev = boards.get(key);
    const day = Math.floor((time + 28800000) / 86400000);
    if (prev && prev.day === day && prev.until > time) return prev.pending;
    const pending = loadBoard(board, period).catch(() => null);
    const entry = { day, until: time + 30000, pending };
    boards.set(key, entry);
    const result = await pending;
    if (!result && boards.get(key) === entry) boards.delete(key);
    return result;
  }

  async function submit(board, score) {
    if (![1, 2].includes(board) || !Number.isFinite(score) || score < 0 || score > 1000) return false;
    if (await client() < 9510 || !canRank()) return false;
    try {
      const result = await invoke(tool(), 'submitScore', { board, score }, 6000);
      return Number.isFinite(result.score);
    } catch (error) { rankError(error); return false; }
    finally { boards.clear(); }
  }

  function image(value) {
    return typeof value === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]/i.test(value);
  }

  async function saveImage(dataURL) {
    if (saving || !image(dataURL)) return false;
    saving = true;
    try {
      const api = tool(), v = knownVersion() || await client();
      const unified = v >= 9560 && supports(api, 'saveMediaToPhotosAlbum');
      if (!unified && (v < 9420 || !supports(api, 'saveImageToPhotosAlbum'))) return false;
      let filePath = dataURL;
      if (dataURL.length > 700000 && supports(api, 'writeTempFile')) {
        const ref = await invoke(api, 'writeTempFile', { data: dataURL }, 6000);
        if (!ref.filePath) return false;
        filePath = ref.filePath;
      }
      if (unified) {
        const result = await invoke(api, 'saveMediaToPhotosAlbum', {
          items: [{ type: 'image', filePath }]
        }, 30000);
        const item = result.results && result.results[0];
        return !!item && item.index === 0 && item.errCode === 0;
      }
      const result = await invoke(api, 'saveImageToPhotosAlbum', { filePath }, 30000);
      return result.errMsg === 'saveImageToPhotosAlbum:ok';
    } catch (_) { return false; }
    finally { saving = false; }
  }

  async function share(dataURL) {
    if (sharing || !image(dataURL)) return false;
    sharing = true;
    try {
      const api = tool(), v = knownVersion() || await client();
      if (v < 9530 || !supports(api, 'share')) return false;
      await invoke(api, 'share', { type: 'image', image_resource: dataURL }, 45000);
      return true; // Panel accepted the action. The user may still cancel.
    } catch (_) { return false; }
    finally { sharing = false; }
  }

  win.CraftBridge = { feedback, tip, get, set, canRank, rank, submit, saveImage, share };
})(window);
