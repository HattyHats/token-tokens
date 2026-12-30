/* ═══════════════════════════════════════════════════════════════════════════
   TOKEN-TOKENS v10.0 — NEXT-LEVEL WORKSPACES, RETENTION & VIRAL TOOLS
   Modules:
     1. Cockpit Preferences & Popovers (Mini-Charts, Right Rail, Share/Compare)
     2. Multi-Watchlist Folder Tabs & Row Reordering
     3. Full-Screen Markets Explorer Workspace (#marketsSec)
     4. Unified Private Portfolio Tracker & Paper Trading Dashboard (#portfolioSec)
     5. Pattern Scanner 1-Click "Trade Setup" with Auto TP/SL
     6. Daily Mystery Chart Mode ("Wordle for Crypto Traders")
     7. Coin-vs-Coin % Performance Chart Compare Overlay
     8. Shareable Deep Links & 1-Click Chart Snapshot PNG Export
     9. Market Cap What-If Calculator (#mcapModal)
    10. Time Machine Weekly DCA Simulator & Share Flex Card
    11. Command Palette (/ or Cmd+K) (#cmdPaletteModal)
    12. Settings JSON Backup Restore / Import
═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const UI_PREFS_KEY = 'tt_ui_v10_1';
  const HOLDINGS_KEY = 'tt_holdings_v1';
  const DAILY_KEY = 'tt_daily_v1';

  /* ─────────────────────── HELPERS ─────────────────────── */
  function safeEsc(s) {
    return typeof escHtml === 'function' ? escHtml(s) : String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
  function safeJs(s) {
    return typeof escJs === 'function' ? escJs(s) : String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  }
  function safeHref(u) {
    return typeof safeUrl === 'function' ? safeUrl(u) : '';
  }
  function fmtPrice(p) {
    if (typeof fP === 'function') return fP(p);
    const n = Number(p);
    if (!isFinite(n)) return '0';
    return n >= 1 ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : n.toPrecision(4);
  }
  function fmtLarge(n) {
    if (typeof fL === 'function') return fL(n);
    const v = Number(n);
    if (!isFinite(v) || v <= 0) return '—';
    if (v >= 1e12) return (v / 1e12).toFixed(2) + 'T';
    if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
    return v.toFixed(0);
  }
  function coinColor(sym) {
    return typeof rc === 'function' ? rc(sym || 'BTC') : '#7DB0FF';
  }
  function notify(title, msg, type = 'info', dur = 3200) {
    if (typeof showToast === 'function') showToast(title, msg, type, dur);
  }
  function copyText(text, okTitle, okMsg) {
    const done = () => notify(okTitle || '📋 Copied!', okMsg || 'Copied to clipboard.', 'success', 2600);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, cb) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      if (cb) cb();
    } catch (e) {
      notify('Copy Notice', 'Unable to access clipboard automatically.', 'warn', 2600);
    }
  }

  function getTickerPool() {
    const map = new Map();
    const add = (item) => {
      if (!item) return;
      const sym = (item.symbol || '').toUpperCase();
      if (!sym) return;
      const id = String(item.id||'');
      const key = assetIdentity(id,sym);
      if(!key)return;
      const prev = map.get(key);
      const price = item.price ?? item.quotes?.USD?.price ?? null;
      const change = item.change ?? item.quotes?.USD?.percent_change_24h ?? null;
      const mcap = item.mcap ?? item.quotes?.USD?.market_cap ?? null;
      const vol = item.vol ?? item.quotes?.USD?.volume_24h ?? null;
      const name = item.name || prev?.name || sym;
      const img = item.image || prev?.image || `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${sym.toLowerCase()}.png`;
      if (!prev || ((price || 0) > 0 && !(prev.price > 0)) || ((mcap || 0) > (prev.mcap || 0))) {
        map.set(key, {
          id,
          name,
          symbol: sym,
          price: price != null ? Number(price) : (prev?.price ?? null),
          change: change != null ? Number(change) : (prev?.change ?? null),
          mcap: mcap != null ? Number(mcap) : (prev?.mcap ?? null),
          vol: vol != null ? Number(vol) : (prev?.vol ?? null),
          rank: item.rank || prev?.rank || 9999,
          image: img
        });
      }
    };
    if (typeof POPULAR_TOKENS !== 'undefined' && Array.isArray(POPULAR_TOKENS)) {
      POPULAR_TOKENS.forEach((p, idx) => add({ ...p, rank: idx + 1 }));
    }
    if (typeof FallbackMarketEngine !== 'undefined' && Array.isArray(FallbackMarketEngine._tickers)) {
      FallbackMarketEngine._tickers.slice(0, 600).forEach(add);
    }
    if (typeof ST !== 'undefined' && Array.isArray(ST.wl)) {
      ST.wl.forEach(add);
    }
    if (typeof ST !== 'undefined' && ST.coin && ST.coin.symbol) {
      add(ST.coin);
    }
    return Array.from(map.values());
  }

  function resolveTokenMeta(query) {
    const q = String(query || '').trim();
    if (!q) return null;
    const ql = q.toLowerCase();
    const qu = q.toUpperCase();
    const pool = getTickerPool();
    const symbols=pool.filter(t=>t.symbol===qu);
    let hit=pool.find(t=>t.id.toLowerCase()===ql)
      || (symbols.length===1?symbols[0]:null)
      || pool.find(t=>t.name.toLowerCase()===ql);
    if(!hit&&symbols.length>1)return null;

    if (!hit && typeof CC_SYM !== 'undefined') {
      const idMatch = Object.keys(CC_SYM).find(k => k.toLowerCase() === ql || CC_SYM[k].toUpperCase() === qu);
      if (idMatch) {
        const sym = CC_SYM[idMatch].toUpperCase();
        hit = {
          id: idMatch,
          name: idMatch.charAt(0).toUpperCase() + idMatch.slice(1).replace(/-/g, ' '),
          symbol: sym,
          price: null,
          change: null,
          mcap: null,
          vol: null,
          image: `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${sym.toLowerCase()}.png`
        };
      }
    }
    if (hit) {
      const liveP = exactAssetQuote(hit.id,hit.symbol)?.price;
      if (liveP && liveP > 0) hit.price = liveP;
      if ((!hit.mcap || hit.mcap <= 0) && typeof getCoinMcap === 'function') {
        const est = getCoinMcap({ id: hit.id, symbol: hit.symbol, price: hit.price || 0 });
        if (est > 0) hit.mcap = est;
      }
      return hit;
    }
    // Synthesize basic token from symbol input
    const cleanSym = qu.replace(/[^A-Z0-9]/g, '').slice(0, 12);
    if (!cleanSym) return null;
    return {
      id: 'manual:'+cleanSym.toLowerCase(),
      manual:true,
      name: cleanSym,
      symbol: cleanSym,
      price: null,
      change: null,
      mcap: null,
      vol: null,
      image: `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${cleanSym.toLowerCase()}.png`
    };
  }

  function populateCoinDatalists() {
    const pool = getTickerPool().sort((a, b) => (a.rank || 9999) - (b.rank || 9999)).slice(0, 220);
    const html = pool.map(t => `<option value="${safeEsc(t.symbol)}">${safeEsc(t.name)} (${safeEsc(t.symbol)})</option>`).join('');
    const pfList = document.getElementById('pfCoinSuggestions');
    const mcList = document.getElementById('mcapCoinList');
    if (pfList) pfList.innerHTML = html;
    if (mcList) mcList.innerHTML = html;
  }

  /* ══════════════════ 1. COCKPIT PREFS & POPOVERS ══════════════════ */
  let UI_PREFS = { leftCollapsed: false, miniCollapsed: true, rightCollapsed: false, focusMode: false };
  let _preFocusPrefs = null;

  function loadUIPrefs() {
    try {
      const raw = localStorage.getItem(UI_PREFS_KEY);
      if (raw) UI_PREFS = { ...UI_PREFS, ...JSON.parse(raw) };
    } catch (e) {}
    applyUIPrefs();
  }
  function saveUIPrefs() {
    try { localStorage.setItem(UI_PREFS_KEY, JSON.stringify(UI_PREFS)); } catch (e) {}
  }
  function applyUIPrefs() {
    const layout = document.querySelector('.layout');
    const chartTab = document.getElementById('chartTab');
    const mc = document.getElementById('miniCharts');
    const rp = document.getElementById('rightPanel');
    const rpBtn = document.getElementById('rpCollapseBtn');
    const sbBtn = document.getElementById('sbToggleBtn');
    const focusBtn = document.getElementById('focusChartBtn');
    const miniMenuBtn = document.getElementById('shareMiniToggleBtn');
    const sbMenuBtn = document.getElementById('shareSbToggleBtn');

    if (mc) mc.classList.toggle('collapsed', !!UI_PREFS.miniCollapsed);
    if (miniMenuBtn) miniMenuBtn.textContent = UI_PREFS.miniCollapsed ? '▸ Show Mini-Charts' : '▾ Hide Mini-Charts';

    if (window.innerWidth > 768) {
      if (layout) layout.classList.toggle('sb-collapsed', !!UI_PREFS.leftCollapsed);
      if (sbBtn) {
        sbBtn.classList.toggle('on', !!UI_PREFS.leftCollapsed);
        sbBtn.innerHTML = UI_PREFS.leftCollapsed
          ? '◧ <span class="sb-toggle-lbl">Show Tokens</span>'
          : '◧ <span class="sb-toggle-lbl">Tokens</span>';
        sbBtn.title = UI_PREFS.leftCollapsed
          ? 'Show Left Tokens Sidebar (Shortcut: W)'
          : 'Hide Left Tokens Sidebar for Larger Chart (Shortcut: W)';
      }
      if (sbMenuBtn) sbMenuBtn.textContent = UI_PREFS.leftCollapsed ? '◧ Show Tokens Sidebar' : '◧ Hide Tokens Sidebar';

      if (rp) {
        rp.classList.toggle('collapsed', !!UI_PREFS.rightCollapsed);
        if (rpBtn) rpBtn.textContent = UI_PREFS.rightCollapsed ? '⟨' : '⟩';
      }

      if (chartTab) chartTab.classList.toggle('focus-chart-mode', !!UI_PREFS.focusMode);
      if (focusBtn) {
        focusBtn.classList.toggle('on', !!UI_PREFS.focusMode);
        focusBtn.textContent = UI_PREFS.focusMode ? '⛶ Exit Focus' : '⛶ Focus';
      }
    }
  }

  function scheduleChartReflow() {
    setTimeout(() => { if (typeof renderChart === 'function') renderChart(); }, 60);
    setTimeout(() => { if (typeof renderChart === 'function') renderChart(); }, 240);
  }

  function toggleLeftSidebar() {
    UI_PREFS.leftCollapsed = !UI_PREFS.leftCollapsed;
    if (!UI_PREFS.leftCollapsed && UI_PREFS.focusMode) {
      UI_PREFS.focusMode = false;
    }
    saveUIPrefs();
    applyUIPrefs();
    scheduleChartReflow();
  }

  function toggleFocusMode() {
    if (!UI_PREFS.focusMode) {
      _preFocusPrefs = {
        leftCollapsed: !!UI_PREFS.leftCollapsed,
        rightCollapsed: !!UI_PREFS.rightCollapsed,
        miniCollapsed: !!UI_PREFS.miniCollapsed
      };
      UI_PREFS.focusMode = true;
      UI_PREFS.leftCollapsed = true;
      UI_PREFS.rightCollapsed = true;
      UI_PREFS.miniCollapsed = true;
    } else {
      UI_PREFS.focusMode = false;
      if (_preFocusPrefs) {
        UI_PREFS.leftCollapsed = _preFocusPrefs.leftCollapsed;
        UI_PREFS.rightCollapsed = _preFocusPrefs.rightCollapsed;
        UI_PREFS.miniCollapsed = _preFocusPrefs.miniCollapsed;
      } else {
        UI_PREFS.leftCollapsed = false;
        UI_PREFS.rightCollapsed = false;
      }
    }
    saveUIPrefs();
    applyUIPrefs();
    scheduleChartReflow();
  }

  function toggleMiniCharts() {
    UI_PREFS.miniCollapsed = !UI_PREFS.miniCollapsed;
    if (!UI_PREFS.miniCollapsed && UI_PREFS.focusMode) UI_PREFS.focusMode = false;
    saveUIPrefs();
    applyUIPrefs();
    scheduleChartReflow();
  }
  function toggleRightPanel() {
    UI_PREFS.rightCollapsed = !UI_PREFS.rightCollapsed;
    if (!UI_PREFS.rightCollapsed && UI_PREFS.focusMode) UI_PREFS.focusMode = false;
    saveUIPrefs();
    applyUIPrefs();
    scheduleChartReflow();
  }

  function toggleShareMenu(e) {
    if (e) e.stopPropagation();
    closeComparePopover();
    const wrap = document.getElementById('shareWrap');
    if (wrap) wrap.classList.toggle('open');
  }
  function closeShareMenu() {
    document.getElementById('shareWrap')?.classList.remove('open');
  }

  function toggleComparePopover(e) {
    if (e) e.stopPropagation();
    closeShareMenu();
    const wrap = document.getElementById('compareWrap');
    if (!wrap) return;
    const opening = !wrap.classList.contains('open');
    wrap.classList.toggle('open', opening);
    if (opening) {
      const inp = document.getElementById('compareSearchIn');
      if (inp) { inp.value = ''; setTimeout(() => inp.focus(), 20); }
      filterCompareOptions();
    }
  }
  function closeComparePopover() {
    document.getElementById('compareWrap')?.classList.remove('open');
  }
  function openCompareFromMenu() {
    const wrap = document.getElementById('compareWrap');
    // On mobile where #compareWrap is hidden, open Command Palette pre-filtered or toggle modal-style compare
    if (wrap && window.getComputedStyle(wrap).display !== 'none') {
      toggleComparePopover();
    } else {
      // Quick cycle or prompt compare coin on mobile
      const curId = compareAssetKey(ST.coin?.id, ST.coin?.symbol);
      const target = curId === 'bitcoin' ? ['ethereum', 'Ethereum', 'ETH'] : ['bitcoin', 'Bitcoin', 'BTC'];
      setCompareCoin(target[0], target[1], target[2]);
    }
  }

  /* ══════════════════ 2. MULTI-WATCHLIST TABS & REORDER ══════════════════ */
  function ensureWatchlists() {
    if (typeof ST === 'undefined') return;
    if (!ST.watchlists || typeof ST.watchlists !== 'object' || !Object.keys(ST.watchlists).length) {
      ST.activeWlName = ST.activeWlName || 'Main';
      ST.watchlists = Object.assign(Object.create(null),{ [ST.activeWlName]: ST.wl });
    } else if (!Object.hasOwn(ST.watchlists,ST.activeWlName)) {
      ST.activeWlName = Object.keys(ST.watchlists)[0];
      ST.wl = ST.watchlists[ST.activeWlName];
    } else {
      ST.watchlists[ST.activeWlName] = ST.wl;
    }
  }

  function renderWLTabs() {
    ensureWatchlists();
    const el = document.getElementById('wlTabs');
    const hdr = document.getElementById('wlHdrTitle');
    if (hdr) hdr.textContent = `◈ ${ST.activeWlName === 'Main' ? 'My Watchlist' : ST.activeWlName}`;
    if (!el) return;
    const names = Object.keys(ST.watchlists);
    el.innerHTML = names.map(name => {
      const isAct = name === ST.activeWlName;
      const count = (ST.watchlists[name] || []).length;
      const del = name !== 'Main'
        ? `<button type="button" class="wl-tab-del" aria-label="Delete watchlist ${safeEsc(name)}" title="Delete list ${safeEsc(name)}" onclick="deleteWatchlist('${safeJs(name)}',event)">✕</button>`
        : '';
      return `<div class="wl-tab-group"><button type="button" class="wl-tab${isAct ? ' active' : ''}" aria-pressed="${isAct ? 'true' : 'false'}" onclick="switchWatchlist('${safeJs(name)}')">${safeEsc(name)} <span class="wl-tab-count">(${count})</span></button>${del}</div>`;
    }).join('');
    updateMktWlCount();
  }

  function switchWatchlist(name) {
    ensureWatchlists();
    if (!Object.hasOwn(ST.watchlists,name)) return;
    ST.watchlists[ST.activeWlName] = ST.wl;
    ST.activeWlName = name;
    ST.wl = ST.watchlists[name];
    renderWLTabs();
    if (typeof renderWL === 'function') renderWL({});
    if (typeof saveState === 'function') saveState();
    if (typeof loadPrices === 'function') loadPrices();
  }

  function createWatchlistPrompt() {
    ensureWatchlists();
    const raw = window.prompt('Name your new watchlist folder (e.g. AI Gems, Memes, Long-Term):', '');
    if (!raw) return;
    const clean = raw.trim().replace(/\s+/g, ' ').slice(0, 18);
    if (!clean) return;
    if (Object.hasOwn(ST.watchlists,clean)) {
      switchWatchlist(clean);
      notify('Watchlist Exists', `Switched to "${clean}".`, 'info', 2200);
      return;
    }
    const seed = ST.coin && ST.coin.id
      ? [{ id: ST.coin.id, name: ST.coin.name, symbol: ST.coin.symbol, image: ST.coin.image || '', price: ST.coin.price || 0, change: ST.coin.change || 0 }]
      : [{ id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', image: '', price: 0, change: 0 }];
    ST.watchlists=Object.assign(Object.create(null),ST.watchlists);
    ST.watchlists[clean] = seed;
    switchWatchlist(clean);
    notify('📁 Watchlist Created', `"${clean}" created! Use search or Markets ★ to add coins.`, 'success', 3000);
  }

  function deleteWatchlist(name, e) {
    if (e) e.stopPropagation();
    ensureWatchlists();
    if (name === 'Main' || !ST.watchlists[name]) return;
    delete ST.watchlists[name];
    if (ST.activeWlName === name) {
      ST.activeWlName = Object.keys(ST.watchlists)[0] || 'Main';
      ST.wl = ST.watchlists[ST.activeWlName] || [];
    }
    renderWLTabs();
    if (typeof renderWL === 'function') renderWL({});
    if (typeof saveState === 'function') saveState();
    /* The clicked button no longer exists; keep focus on the active tab. */
    document.querySelector('#wlTabs .wl-tab.active')?.focus({preventScroll:true});
    notify('Watchlist Removed', `Deleted "${name}".`, 'info', 2200);
  }

  function moveWLItem(idx, dir, e) {
    if (e) e.stopPropagation();
    ensureWatchlists();
    const target = idx + dir;
    if (target < 0 || target >= ST.wl.length) return;
    const tmp = ST.wl[idx];
    ST.wl[idx] = ST.wl[target];
    ST.wl[target] = tmp;
    ST.watchlists[ST.activeWlName] = ST.wl;
    if (typeof renderWL === 'function') renderWL({});
    if (typeof saveState === 'function') saveState();
  }

  function updateMktWlCount() {
    const el = document.getElementById('mktWlCount');
    if (el && typeof ST !== 'undefined') {
      el.textContent = `${ST.wl.length} in ${ST.activeWlName || 'Main'}`;
    }
  }

  /* ══════════════════ 3. FULL-SCREEN MARKETS EXPLORER ══════════════════ */
  const MKT = {
    page: 1,
    per: 50,
    cat: '',
    sort: 'market_cap_desc',
    q: '',
    data: [],
    total: 0,
    loading: false,
    searchTimer: null,
    reqSeq: 0
  };

  const SIDEBAR_CAT_MAP = {
    all: '',
    ai: 'artificial-intelligence',
    meme: 'meme-token',
    solana: 'solana-ecosystem',
    cardano: 'cardano-ecosystem',
    l1: 'layer-1',
    defi: 'decentralized-finance-defi'
  };

  async function loadMarketsWorkspace() {
    updateMarketsKpis();
    if (MKT.data.length && !MKT.loading) {
      renderMarketsTable();
      return;
    }
    await fetchMarketsPage();
  }

  async function refreshMarketsView() {
    if (typeof FallbackMarketEngine !== 'undefined') {
      await FallbackMarketEngine.loadTickers(true).catch(() => {});
    }
    await fetchMarketsPage();
    notify('🌐 Markets Updated', 'Refreshed live market rankings & prices.', 'success', 2000);
  }

  function openMarketsWithCat(catKey) {
    const mapped = SIDEBAR_CAT_MAP[catKey] !== undefined ? SIDEBAR_CAT_MAP[catKey] : catKey;
    MKT.cat = mapped;
    MKT.page = 1;
    MKT.q = '';
    const srch = document.getElementById('mktSearch');
    if (srch) srch.value = '';
    const chips = [...document.querySelectorAll('#mktSectors .mkt-chip')];
    const match = chips.find(btn => {
      const oc = btn.getAttribute('onclick') || '';
      return mapped ? oc.includes(`'${mapped}'`) : oc.includes("''");
    });
    setMarketsCategoryUI(match || null);
    if (typeof showTab === 'function') showTab('markets');
    fetchMarketsPage();
  }

  function onMarketsSearch(val) {
    MKT.q = (val || '').trim();
    MKT.page = 1;
    clearTimeout(MKT.searchTimer);
    MKT.searchTimer = setTimeout(() => fetchMarketsPage(), 220);
  }

  function onMarketsSort(val) {
    MKT.sort = val || 'market_cap_desc';
    MKT.page = 1;
    fetchMarketsPage();
  }

  function setMarketsCategoryUI(activeBtn) {
    document.querySelectorAll('#mktSectors .mkt-chip').forEach(b => {
      const on = b === activeBtn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function onMarketsCat(btn, cat) {
    MKT.cat = cat || '';
    MKT.page = 1;
    setMarketsCategoryUI(btn || null);
    fetchMarketsPage();
  }

  function mktGoPage(p) {
    MKT.page = Math.max(1, p);
    fetchMarketsPage();
    document.getElementById('marketsSec')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function fetchMarketsPage() {
    const seq = ++MKT.reqSeq;
    MKT.loading = true;
    const tbody = document.getElementById('mktTableBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="9" class="mkt-loading-cell"><div class="spin" style="margin:0 auto 10px;"></div>Loading live market data…</td></tr>';
    }
    try {
      let result = null;
      if (typeof FallbackMarketEngine !== 'undefined' && typeof FallbackMarketEngine.getMarketPage === 'function') {
        result = await FallbackMarketEngine.getMarketPage({
          cat: MKT.cat,
          sort: MKT.sort,
          page: MKT.page,
          per: MKT.per,
          query: MKT.q
        });
      }
      if (seq !== MKT.reqSeq) return;
      if (result && Array.isArray(result.data)) {
        MKT.data = result.data;
        MKT.total = result.total || result.data.length;
      } else {
        MKT.data = getTickerPool().slice(0, MKT.per);
        MKT.total = MKT.data.length;
      }
      populateCoinDatalists();
      updateMarketsKpis();
      renderMarketsTable();
      renderMarketsPagination();
    } catch (e) {
      if (seq !== MKT.reqSeq) return;
      if (tbody) {
        tbody.innerHTML = '<tr><td colspan="9" class="mkt-loading-cell">⚠ Unable to reach market feed right now. Tap Refresh to retry.</td></tr>';
      }
    } finally {
      if (seq === MKT.reqSeq) MKT.loading = false;
    }
  }

  function updateMarketsKpis() {
    const pool = getTickerPool().filter(t => t.price > 0 && t.change != null && Math.abs(t.change) < 500 && (t.mcap || 0) >= 5e7);
    const base = pool.length ? pool : getTickerPool().filter(t => t.change != null);
    const gEl = document.getElementById('mktTopGainer');
    const lEl = document.getElementById('mktTopLoser');
    const fgEl = document.getElementById('mktFgSnap');
    if (base.length) {
      const sorted = [...base].sort((a, b) => (b.change || 0) - (a.change || 0));
      const top = sorted[0];
      const bot = sorted[sorted.length - 1];
      if (gEl && top) gEl.textContent = `${top.symbol} ${(top.change >= 0 ? '+' : '')}${top.change.toFixed(1)}%`;
      if (lEl && bot) lEl.textContent = `${bot.symbol} ${(bot.change >= 0 ? '+' : '')}${bot.change.toFixed(1)}%`;
    }
    if (fgEl) {
      const score = document.getElementById('fgScore')?.textContent;
      const lbl = document.getElementById('fgLabel')?.textContent;
      if (score && score !== '—') fgEl.textContent = `${score} · ${lbl || ''}`;
    }
    updateMktWlCount();
  }

  const _mktLiveSyms = new Set();
  const _mktPrevPrices = {};
  let _mktVisible = false;
  let _mktRestPulseIv = null;
  let _mktKpiThrottleAt = 0;

  function updateMktLiveBadge() {
    const countEl = document.getElementById('mktLiveCount');
    if (!countEl) return;
    const visSyms = new Set((MKT.data||[]).filter(c=>exactAssetQuote(c.id,c.symbol)?.kind==='stream').map(c=>assetIdentity(c.id,c.symbol)));
    let activeOnPage = 0;
    visSyms.forEach(s => { if (_mktLiveSyms.has(s)) activeOnPage++; });
    countEl.textContent = String(activeOnPage);
  }

  function subscribeVisibleMarketRows() {
    if (!MKT.data || !MKT.data.length) return;
    const syms = MKT.data.filter(c=>knownExchangeAsset(c.id,c.symbol)).map(c=>(c.symbol||'').toUpperCase()).filter(Boolean);
    if (window.LivePriceEngine && typeof window.LivePriceEngine.subscribeBatch === 'function') {
      window.LivePriceEngine.subscribeBatch(syms);
    }
    updateMktLiveBadge();
  }

  function resubscribeLiveMarkets() {
    if (_mktVisible && MKT.data.length) {
      subscribeVisibleMarketRows();
    }
  }

  function onMarketsVisibilityChange(isVisible) {
    _mktVisible = !!isVisible;
    if (_mktRestPulseIv) {
      clearInterval(_mktRestPulseIv);
      _mktRestPulseIv = null;
    }
    if (_mktVisible) {
      subscribeVisibleMarketRows();
      // Periodic 20s background REST pulse so non-WebSocket coins also update live in place
      _mktRestPulseIv = setInterval(async () => {
        if (!_mktVisible || document.hidden || MKT.loading) return;
        try {
          if (typeof FallbackMarketEngine !== 'undefined' && typeof FallbackMarketEngine.loadTickers === 'function') {
            await FallbackMarketEngine.loadTickers(true);
            patchNonWsMarketRows();
          }
        } catch (e) {}
      }, 20000);
    }
  }

  function patchNonWsMarketRows() {
    if (!_mktVisible || !MKT.data.length) return;
    const tickers = (typeof FallbackMarketEngine !== 'undefined' && Array.isArray(FallbackMarketEngine._tickers))
      ? FallbackMarketEngine._tickers : [];
    if (!tickers.length) return;
    const byId = new Map(tickers.map(t=>[assetIdentity(t.id,t.symbol),t]));
    MKT.data.forEach(row => {
      const key=assetIdentity(row.id,row.symbol);
      if (exactAssetQuote(row.id,row.symbol)?.kind==='stream') return;
      const tk = byId.get(key);
      const p = tk?.quotes?.USD?.price;
      const chg = tk?.quotes?.USD?.percent_change_24h;
      const vol = tk?.quotes?.USD?.volume_24h;
      if (p > 0) {
        updateMarketRowDOM(key, p, chg, vol, false);
      }
    });
    updateMarketsKpis();
  }

  function updateMarketRowDOM(key, price, chg, vol, isWsLive) {
    const item = (MKT.data || []).find(c => assetIdentity(c.id,c.symbol)===key);
    const prevP = _mktPrevPrices[key] ?? item?.price ?? price;
    _mktPrevPrices[key] = price;
    if (item) {
      item.price = price;
      if (chg != null && isFinite(chg)) item.change = chg;
      if (vol != null && vol > 0) item.vol = vol;
    }
    if (!_mktVisible) return;
    const tbody = document.getElementById('mktTableBody');
    if (!tbody) return;
    const tr = [...tbody.querySelectorAll("tr[data-mkt-id]")].find(row=>row.dataset.mktId===key);
    if (!tr) return;

    const pCell = tr.querySelector('.mkt-price-cell');
    const pVal = tr.querySelector('.mkt-price-val');
    const liveDot = tr.querySelector('.mkt-row-live-dot');
    if (pVal) pVal.textContent = '$' + fmtPrice(price);
    if (liveDot) {
      liveDot.classList.toggle('on',!!isWsLive);
      liveDot.title = isWsLive?'Streaming live WebSocket ticks':'Provider snapshot (not streaming)';
    }
    if (pCell && prevP > 0 && Math.abs(price - prevP) / prevP > 1e-6) {
      const cls = price > prevP ? 'mkt-flash-up' : 'mkt-flash-down';
      pCell.classList.remove('mkt-flash-up', 'mkt-flash-down');
      void pCell.offsetWidth;
      pCell.classList.add(cls);
    }

    if (chg != null && isFinite(chg)) {
      const pill = tr.querySelector('.mkt-chg-pill');
      if (pill) {
        pill.className = 'mkt-chg-pill ' + (chg >= 0 ? 'pos' : 'neg');
        pill.textContent = `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%`;
      }
      const momFill = tr.querySelector('.mkt-mom-fill');
      if (momFill) {
        const momPct = Math.min(100, Math.max(8, Math.abs(chg) * 6));
        momFill.style.width = `${momPct.toFixed(0)}%`;
        momFill.style.background = chg >= 0 ? 'var(--green)' : 'var(--red)';
      }
    }

    if (vol != null && vol > 0) {
      const volCell = tr.querySelector('.mkt-vol-cell');
      if (volCell) volCell.textContent = '$' + fmtLarge(vol);
    }
  }

  function onLiveMarketTick(sym, price, open24h, vol24h, meta) {
    if (!sym || !Number.isFinite(price) || price<=0 || meta?.kind!=='stream') return;
    const ids=(MKT.data||[]).filter(c=>displayTickMatches(c,sym,meta));
    const chg=open24h>0?((price-open24h)/open24h)*100:null;
    const usdVol=vol24h>0?vol24h*price:null;
    let isNewLive=false;
    for(const item of ids){const key=assetIdentity(item.id,item.symbol);isNewLive||=!_mktLiveSyms.has(key);_mktLiveSyms.add(key);updateMarketRowDOM(key,price,chg,usdVol,true);}
    if (_mktVisible) {
      if (isNewLive) updateMktLiveBadge();
      const now = Date.now();
      if (now - _mktKpiThrottleAt > 3000) {
        _mktKpiThrottleAt = now;
        updateMarketsKpis();
      }
    }
  }

  function renderMarketsTable() {
    const tbody = document.getElementById('mktTableBody');
    if (!tbody) return;
    if (!MKT.data.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="mkt-loading-cell">No tokens matched "${safeEsc(MKT.q || MKT.cat)}". Try another keyword or sector.</td></tr>`;
      return;
    }
    const wlIds = new Set((ST.wl || []).map(c => assetIdentity(c.id,c.symbol)));
    tbody.innerHTML = MKT.data.map((c, idx) => {
      const sym = (c.symbol || '').toUpperCase();
      const key=assetIdentity(c.id,sym), feed=exactAssetQuote(c.id,sym);
      const liveP=feed?.price;
      const price = (liveP && liveP > 0) ? liveP : c.price;
      const open24 = feed?.kind==='stream' && knownExchangeAsset(c.id,sym) ? window.LivePriceEngine?.open24Map?.[sym] : null;
      const chg = (liveP && open24 > 0)
        ? ((liveP - open24) / open24) * 100
        : (c.change != null ? Number(c.change) : null);
      const chgCls = chg != null && chg >= 0 ? 'pos' : 'neg';
      const chgStr = chg != null ? `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%` : '—';
      const starred = wlIds.has(key);
      const isLive = feed?.kind==='stream';
      if (price > 0) _mktPrevPrices[key] = price;
      const col = coinColor(sym);
      const abbr = safeEsc(sym.substring(0, 3));
      const safeImg = safeHref(c.image);
      const imgHtml = safeImg
        ? `<img class="mkt-coin-img" src="${safeEsc(safeImg)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=mkt-coin-fb style=background:${col}22;color:var(--text);>◈</span>'">`
        : `<span class="mkt-coin-fb" style="background:${col}22;color:var(--text);">${abbr}</span>`;
      const momPct = chg != null ? Math.min(100, Math.max(8, Math.abs(chg) * 6)) : 10;
      const momCol = chg != null && chg >= 0 ? 'var(--green)' : 'var(--red)';
      const rk = Number(c.rank) || ((MKT.page - 1) * MKT.per + idx + 1);
      const safeId = safeJs(c.id || sym.toLowerCase());
      const safeName = safeJs(c.name || sym);
      const safeSym = safeJs(sym);
      const safeImgJs = safeJs(safeImg);
      const pNum = Number(price) || 0;
      const mNum = Number(c.mcap) || 0;

      return `<tr data-mkt-sym="${safeEsc(sym)}" data-mkt-id="${safeEsc(key)}" onclick="openMarketCoinChart('${safeId}','${safeName}','${safeSym}','${safeImgJs}',${pNum},${mNum})">
        <td class="col-star" onclick="event.stopPropagation()">
          <button type="button" class="mkt-star-btn${starred ? ' on' : ''}" onclick="toggleStarWL('${safeId}','${safeName}','${safeSym}','${safeImgJs}',${pNum},event)" title="${starred ? 'Remove from watchlist' : 'Add to active watchlist'}">${starred ? '★' : '☆'}</button>
        </td>
        <td class="col-rk">${rk}</td>
        <td>
          <div class="mkt-coin-cell">${imgHtml}
            <div><div class="mkt-coin-name">${safeEsc(c.name || sym)}</div><div class="mkt-coin-sym">${safeEsc(sym)}</div></div>
          </div>
        </td>
        <td class="num mkt-price-cell"><span class="mkt-row-live-dot${isLive ? ' on' : ''}" title="${isLive ? 'Streaming live WebSocket ticks' : 'Latest market price'}"></span><span class="mkt-price-val">${price != null && price > 0 ? '$' + fmtPrice(price) : '—'}</span></td>
        <td class="num mkt-chg-cell"><span class="mkt-chg-pill ${chgCls}">${chgStr}</span></td>
        <td class="num hide-sm">${c.mcap > 0 ? '$' + fmtLarge(c.mcap) : '—'}</td>
        <td class="num hide-md mkt-vol-cell">${c.vol > 0 ? '$' + fmtLarge(c.vol) : '—'}</td>
        <td class="hide-md mkt-mom-cell"><div class="mkt-mom-bar"><div class="mkt-mom-fill" style="width:${momPct.toFixed(0)}%;background:${momCol};"></div></div></td>
        <td class="num" onclick="event.stopPropagation()">
          <div class="mkt-row-acts">
            <button type="button" class="mkt-act-btn" onclick="openMarketCoinChart('${safeId}','${safeName}','${safeSym}','${safeImgJs}',${pNum},${mNum})">📊 Chart</button>
            <button type="button" class="mkt-act-btn" onclick="openMcapForCoin('${safeId}','${safeSym}',event)" title="Market Cap What-If">⚖️</button>
          </div>
        </td>
      </tr>`;
    }).join('');
    subscribeVisibleMarketRows();
  }

  function renderMarketsPagination() {
    const pg = document.getElementById('mktPg');
    if (!pg) return;
    const totalPages = Math.max(1, Math.ceil(MKT.total / MKT.per));
    if (totalPages <= 1) { pg.innerHTML = ''; return; }
    const start = Math.max(1, MKT.page - 2);
    const end = Math.min(totalPages, start + 4);
    let html = `<button type="button" class="v10-btn sm" ${MKT.page <= 1 ? 'disabled' : ''} onclick="mktGoPage(${MKT.page - 1})">‹ Prev</button>`;
    for (let i = start; i <= end; i++) {
      html += `<button type="button" class="v10-btn sm${i === MKT.page ? ' accent' : ''}" onclick="mktGoPage(${i})">${i}</button>`;
    }
    html += `<span style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.68rem;color:var(--text3);padding:0 6px;">Page ${MKT.page} / ${totalPages}</span>`;
    html += `<button type="button" class="v10-btn sm" ${MKT.page >= totalPages ? 'disabled' : ''} onclick="mktGoPage(${MKT.page + 1})">Next ›</button>`;
    pg.innerHTML = html;
  }

  async function openMarketCoinChart(id, name, sym, img, price, mcap) {
    if (typeof showTab === 'function') showTab('chart');
    if (window.innerWidth <= 768 && typeof showMobileChartView === 'function') showMobileChartView();
    if (typeof selectCoin === 'function') await selectCoin(id, name, sym, img, price || 0, mcap || 0);
  }

  function toggleStarWL(id, name, sym, img, price, e) {
    if (e) e.stopPropagation();
    ensureWatchlists();
    const s = (sym || '').toUpperCase();
    const idx = ST.wl.findIndex(c => assetIdentity(c.id,c.symbol)===assetIdentity(id,s));
    if (idx >= 0) {
      if (ST.wl.length <= 1) {
        notify('Watchlist Notice', 'Keep at least 1 coin in your watchlist.', 'warn', 2200);
        return;
      }
      ST.wl.splice(idx, 1);
      notify('Removed', `${s} removed from ${ST.activeWlName}.`, 'info', 2000);
    } else {
      ST.wl.push({ id, name, symbol: s, image: img || '', price: price || 0, change: 0, mcap: 0, vol: 0 });
      notify('★ Watchlisted', `${s} added to ${ST.activeWlName}!`, 'success', 2200);
    }
    ST.watchlists[ST.activeWlName] = ST.wl;
    renderWLTabs();
    if (typeof renderWL === 'function') renderWL({});
    if (typeof saveState === 'function') saveState();
    renderMarketsTable();
  }

  function openMcapForCoin(id, sym, e) {
    if (e) e.stopPropagation();
    const targetB = sym.toUpperCase() === 'BTC' ? 'ethereum' : 'bitcoin';
    openMcapWhatIfModal(sym || id, targetB);
  }

  /* ══════════════════ 4. PORTFOLIO & PAPER TRADING WORKSPACE ══════════════════ */
  let _pfSubTab = 'holdings';
  let _holdings = [];
  let _lastPfTickAt = 0;
  let _pfPickedToken = null;
  let _pfDropItems = [];
  let _pfDropIdx = 0;
  let _pfEditSym = null;

  let holdingReadError=false, holdingQuotes=new Map(), holdingPollAt=0, holdingPending=null, holdingTimer=null, holdingEditBase=null,holdingCooldown=0,holdingPage=0;
  function validateHoldings(list) {
    if(!Array.isArray(list)||list.length>2000)throw Error('Invalid holdings list.');
    const seen=new Set();
    return list.map(raw=>{
      if(!raw||typeof raw!=='object'||typeof raw.symbol!=='string'||!raw.symbol.trim()||raw.symbol.length>40||
         !Number.isFinite(Number(raw.qty))||Number(raw.qty)<=0||!Number.isFinite(Number(raw.avgPrice))||Number(raw.avgPrice)<0)throw Error('Invalid holding.');
      const symbol=raw.symbol.toUpperCase(),id=typeof raw.id==='string'&&raw.id?raw.id:'manual:'+symbol.toLowerCase();
      if(id.length>160||!Number.isFinite(Number(raw.qty)*Number(raw.avgPrice)))throw Error('Invalid holding size.');
      const key=assetIdentity(id,symbol);
      if(seen.has(key))throw Error('Duplicate exact assets in holding backup; review first.');
      seen.add(key);
      return {...raw,id,symbol,name:String(raw.name||symbol).slice(0,160),qty:Number(raw.qty),avgPrice:Number(raw.avgPrice),image:safeHref(raw.image)};
    });
  }
  function readHoldings() {
    const raw=localStorage.getItem(HOLDINGS_KEY);
    return validateHoldings(raw?JSON.parse(raw):[]);
  }
  function loadHoldings() {
    try{_holdings=readHoldings();holdingReadError=false;}catch{holdingReadError=true;}
    return _holdings;
  }
  async function changeHoldings(mutate) {
    try{
      return await ttWithLocks([HOLDINGS_KEY],()=>{
        const next=readHoldings();
        if(mutate(next)===false)return false;
        const validated=validateHoldings(next);
        localStorage.setItem(HOLDINGS_KEY,JSON.stringify(validated));
        _holdings=validated;holdingReadError=false;return true;
      });
    }catch(e){notify('Holding not saved',e?.message?.startsWith('Invalid')||e?.message?.startsWith('Duplicate')?e.message:'Browser storage could not safely save this holding. Existing records were kept.','warn',4000);return false;}
  }
  function holdingQuote(asset) {
    if(!asset||asset.id?.startsWith('manual:')||navigator.onLine===false)return null;
    const key=assetIdentity(asset.id,asset.symbol);
    const stream=exactAssetQuote(asset.id,asset.symbol);
    const snap=holdingQuotes.get(key);
    const usable=snap&&Date.now()-snap.at>=-5000&&Date.now()-snap.at<=90000?snap:null;
    return stream&&(!usable||stream.at>=usable.at)?stream:usable;
  }
  async function fetchHoldingQuotes(assets,force=false) {
    if(holdingPending){await holdingPending;if(!force)return;}
    const keys=[...new Set(assets.filter(a=>a?.id&&!a.id.startsWith('manual:')).map(a=>assetIdentity(a.id,a.symbol)).filter(id=>/^[a-z0-9._-]{1,128}$/i.test(id)))];
    if(!keys.length||navigator.onLine===false||Date.now()<holdingCooldown||(!force&&Date.now()-holdingPollAt<30000))return;
    const offset=force?0:(holdingPage++%Math.ceil(keys.length/80))*80;const batch=keys.slice(offset,offset+80);
    holdingPollAt=Date.now();
    holdingPending=(async()=>{try{
      const response=await fetch(CG+'/simple/price?'+new URLSearchParams({ids:batch.join(','),vs_currencies:'usd',include_last_updated_at:'true'}),{cache:'no-store',signal:AbortSignal.timeout(5000)});
      if(response.status===429)holdingCooldown=Date.now()+60000;
      if(!response.ok)return;const data=await response.json();
      for(const id of batch){const entry=data[id],at=Number(entry?.last_updated_at)*1000,price=Number(entry?.usd);
        if(price>0&&Number.isFinite(price)&&Date.now()-at>=-5000&&Date.now()-at<=90000)holdingQuotes.set(id,{price,at,kind:'snapshot',source:'CoinGecko snapshot'});
      }
    }catch{}finally{holdingPending=null;}})();
    await holdingPending;
  }
  function refreshHoldingQuotes(){
    if(document.hidden||document.getElementById('portfolioSec')?.style.display==='none'||_pfSubTab!=='holdings')return;
    fetchHoldingQuotes(_holdings).then(()=>{if(document.getElementById('portfolioSec')?.style.display!=='none'&&_pfSubTab==='holdings')renderHoldingsPane(false);});
  }
  function ensureHoldingTimer(){if(!holdingTimer)holdingTimer=setInterval(refreshHoldingQuotes,5000);}

  function setPortfolioSubTab(tab) {
    _pfSubTab = tab === 'paper' ? 'paper' : 'holdings';
    const hTab = document.getElementById('pfTabHoldings');
    const pTab = document.getElementById('pfTabPaper');
    hTab?.classList.toggle('active', _pfSubTab === 'holdings');
    pTab?.classList.toggle('active', _pfSubTab === 'paper');
    hTab?.setAttribute('aria-pressed', _pfSubTab === 'holdings' ? 'true' : 'false');
    pTab?.setAttribute('aria-pressed', _pfSubTab === 'paper' ? 'true' : 'false');
    const hPane = document.getElementById('pfHoldingsPane');
    const pPane = document.getElementById('pfPaperPane');
    if (hPane) hPane.style.display = _pfSubTab === 'holdings' ? 'flex' : 'none';
    if (pPane) pPane.style.display = _pfSubTab === 'paper' ? 'flex' : 'none';
    renderPortfolioWorkspace();
  }

  /* ── Custom Searchable Portfolio Token Picker ── */
  function getPfPickerCandidates(query) {
    const q = String(query || '').trim().toLowerCase();
    const pool = getTickerPool().sort((a, b) => (a.rank || 9999) - (b.rank || 9999));
    if (!q) {
      return pool.slice(0, 14);
    }
    const scored = [];
    for (const t of pool) {
      const sym = (t.symbol || '').toLowerCase();
      const name = (t.name || '').toLowerCase();
      const id = (t.id || '').toLowerCase();
      let score = 9999;
      if (sym === q) score = 0;
      else if (sym.startsWith(q)) score = 10;
      else if (name.startsWith(q)) score = 20;
      else if (sym.includes(q)) score = 35;
      else if (name.includes(q) || id.includes(q)) score = 50;
      if (score < 9999) scored.push({ t, score: score * 10000 + (t.rank || 9999) });
    }
    scored.sort((a, b) => a.score - b.score);
    return scored.slice(0, 14).map(s => s.t);
  }

  function openPfTokenDropdown() {
    const inp = document.getElementById('pfCoinIn');
    renderPfTokenDropdown(inp?.value || '');
    document.getElementById('pfTokenDrop')?.classList.add('open');
  }

  function closePfTokenDropdown() {
    document.getElementById('pfTokenDrop')?.classList.remove('open');
  }

  function onPfTokenInput(val) {
    const v = String(val || '').trim();
    const clr = document.getElementById('pfCoinClearBtn');
    if (clr) clr.style.display = v ? 'inline-flex' : 'none';
    if (_pfPickedToken && _pfPickedToken.symbol.toUpperCase() !== v.toUpperCase()) {
      _pfPickedToken = null;
    }
    syncPfQuickChipHighlight(v);
    renderPfTokenDropdown(v);
    document.getElementById('pfTokenDrop')?.classList.add('open');
    updatePfSelectedHint();
    updatePfFormPreview();
  }

  function renderPfTokenDropdown(query) {
    const drop = document.getElementById('pfTokenDrop');
    if (!drop) return;
    _pfDropItems = getPfPickerCandidates(query);
    _pfDropIdx = 0;
    if (!_pfDropItems.length) {
      drop.innerHTML = `<div class="pf-drop-empty">No matching tokens for "${safeEsc(query)}". You can still enter a custom symbol.</div>`;
      return;
    }
    const hdr = query
      ? `<div class="pf-drop-hdr">MATCHING TOKENS (${_pfDropItems.length})</div>`
      : '<div class="pf-drop-hdr">TOP TOKENS BY MARKET CAP</div>';
    drop.innerHTML = hdr + _pfDropItems.map((t, idx) => {
      const sym = (t.symbol || '').toUpperCase();
      const col = coinColor(sym);
      const abbr = safeEsc(sym.slice(0, 3));
      const safeImg = safeHref(t.image);
      const liveP = holdingQuote(t)?.price || t.price || 0;
      const chg = t.change != null ? Number(t.change) : null;
      const chgCls = chg != null && chg >= 0 ? 'pos' : 'neg';
      const imgHtml = safeImg
        ? `<img class="pf-drop-img" src="${safeEsc(safeImg)}" alt="" loading="lazy" onerror="this.outerHTML='<span class=pf-drop-fb style=background:${col}22;color:var(--text);>◈</span>'">`
        : `<span class="pf-drop-fb" style="background:${col}22;color:var(--text);">${abbr}</span>`;
      return `<div class="pf-drop-item${idx === _pfDropIdx ? ' active' : ''}" role="option" data-pf-idx="${idx}" onmousedown="event.preventDefault();selectPfToken(${idx})">
        <div class="pf-drop-left">${imgHtml}
          <div>
            <div class="pf-drop-name">${safeEsc(t.name || sym)}</div>
            <div class="pf-drop-sym">${safeEsc(sym)} · ${safeEsc(t.id)}${Number(t.rank)>0&&Number(t.rank)<9999?` · #${Number(t.rank)}`:''}</div>
          </div>
        </div>
        <div class="pf-drop-right">
          <div class="pf-drop-price">${liveP > 0 ? '$' + fmtPrice(liveP) : '—'}</div>
          ${chg != null ? `<div class="pf-drop-chg ${chgCls}">${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%</div>` : ''}
        </div>
      </div>`;
    }).join('');
  }

  function paintPfDropActive() {
    const drop = document.getElementById('pfTokenDrop');
    if (!drop) return;
    drop.querySelectorAll('.pf-drop-item').forEach((el, i) => {
      el.classList.toggle('active', i === _pfDropIdx);
      if (i === _pfDropIdx && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function handlePfTokenKey(e) {
    const drop = document.getElementById('pfTokenDrop');
    const isOpen = drop?.classList.contains('open');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) openPfTokenDropdown();
      else if (_pfDropItems.length) { _pfDropIdx = (_pfDropIdx + 1) % _pfDropItems.length; paintPfDropActive(); }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (isOpen && _pfDropItems.length) { _pfDropIdx = (_pfDropIdx - 1 + _pfDropItems.length) % _pfDropItems.length; paintPfDropActive(); }
    } else if (e.key === 'Enter' && isOpen && _pfDropItems.length) {
      e.preventDefault();
      selectPfToken(_pfDropIdx);
    } else if (e.key === 'Escape') {
      closePfTokenDropdown();
    }
  }

  function selectPfToken(idx) {
    const t = _pfDropItems[idx];
    if (!t) return;
    applyPickedPfToken(t);
    closePfTokenDropdown();
    document.getElementById('pfQtyIn')?.focus();
  }

  function quickPickPortfolioToken(sym) {
    const id=Object.keys(CC_SYM).find(k=>CC_SYM[k]===sym);
    const meta = resolveTokenMeta(id||sym);
    if (!meta) return;
    applyPickedPfToken(meta);
    closePfTokenDropdown();
    document.getElementById('pfQtyIn')?.focus();
  }

  function applyPickedPfToken(meta) {
    _pfPickedToken={...meta};
    const inp = document.getElementById('pfCoinIn');
    const clr = document.getElementById('pfCoinClearBtn');
    if (inp) inp.value = meta.symbol;
    if (clr) clr.style.display = 'inline-flex';
    syncPfQuickChipHighlight(meta.symbol);
    updatePfSelectedHint();
    updatePfFormPreview();
    const selected=_pfPickedToken;
    (holdingQuote(selected)?Promise.resolve():fetchHoldingQuotes([selected],true)).then(()=>{if(_pfPickedToken===selected){updatePfSelectedHint();updatePfFormPreview();}});
  }

  function clearPfTokenInput() {
    _pfPickedToken = null;
    const inp = document.getElementById('pfCoinIn');
    const clr = document.getElementById('pfCoinClearBtn');
    if (inp) { inp.value = ''; inp.focus(); }
    if (clr) clr.style.display = 'none';
    syncPfQuickChipHighlight('');
    updatePfSelectedHint();
    updatePfFormPreview();
    openPfTokenDropdown();
  }

  function syncPfQuickChipHighlight(sym) {
    const u = String(sym || '').trim().toUpperCase();
    document.querySelectorAll('.pf-qchip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sym === u);
    });
  }

  function updatePfSelectedHint() {
    const hint = document.getElementById('pfSelectedLiveHint');
    if (!hint) return;
    const val = (document.getElementById('pfCoinIn')?.value || '').trim();
    const meta = _pfPickedToken || (val ? resolveTokenMeta(val) : null);
    const quote=holdingQuote(meta);
    if (meta && quote) {
      hint.textContent = `· ${meta.name} · ${quote.kind==='stream'?'Stream':'Recent snapshot'}: $${fmtPrice(quote.price)}`;
    } else if (meta) {
      hint.textContent = `· ${meta.name} · No verified current quote`;
    } else {
      hint.textContent = '';
    }
  }

  async function useLivePriceForHolding() {
    const val=(document.getElementById('pfCoinIn')?.value||'').trim();
    const meta=_pfPickedToken||resolveTokenMeta(val);
    if(!meta)return notify('Select an exact token','Choose a token from the picker first.','info');
    const tokenBefore=_pfPickedToken,inputBefore=val;
    if(!holdingQuote(meta))await fetchHoldingQuotes([meta],true);
    if(_pfPickedToken!==tokenBefore||(document.getElementById('pfCoinIn')?.value||'').trim()!==inputBefore)return;
    const quote=holdingQuote(meta);
    if(!quote)return notify('Price unavailable','Enter the actual average price manually.','warn');
    document.getElementById('pfAvgIn').value=quote.price;
    updatePfFormPreview();
  }
  function updatePfFormPreview() {
    const el=document.getElementById('pfFormPreview');if(!el)return;
    const val=(document.getElementById('pfCoinIn')?.value||'').trim(),qty=Number(document.getElementById('pfQtyIn')?.value);
    const avgVal=document.getElementById('pfAvgIn')?.value||'',avg=avgVal===''?null:Number(avgVal);
    const meta=_pfPickedToken||(val?resolveTokenMeta(val):null);
    if(!meta||!Number.isFinite(qty)||qty<=0){el.textContent='Choose an exact token and enter quantity to preview valuation.';return;}
    const quote=holdingQuote(meta), cost=avg!==null&&Number.isFinite(avg)&&avg>=0?qty*avg:null;
    if(!quote){el.textContent=(cost!==null?'Cost basis: $'+fmtPrice(cost)+' · ':'')+'Current value unavailable. Cost is not a market quote.';return;}
    el.textContent='Estimated value: $'+fmtPrice(qty*quote.price)+' · '+(quote.kind==='stream'?'streaming quote':'recent snapshot')+(cost!==null?' · Cost basis: $'+fmtPrice(cost):' · Enter an average cost, or use this quote.');
  }

  function editPortfolioHolding(id) {
    loadHoldings();
    const h=_holdings.find(x=>assetIdentity(x.id,x.symbol)===id);
    if(!h)return;
    _pfEditSym=id;holdingEditBase=JSON.stringify(h);
    applyPickedPfToken(h);
    document.getElementById('pfQtyIn').value=h.qty;
    document.getElementById('pfAvgIn').value=h.avgPrice;
    document.getElementById('pfFormTitle').textContent='Edit '+h.symbol+' holding';
    document.getElementById('pfSubmitBtn').textContent='Update '+h.symbol+' holding';
    document.getElementById('pfCancelEditBtn').style.display='inline-flex';
    updatePfFormPreview();document.getElementById('pfAddForm')?.scrollIntoView({block:'center'});document.getElementById('pfQtyIn')?.focus();
  }

  function cancelEditHolding() {
    _pfEditSym = null;
    holdingEditBase=null;
    _pfPickedToken = null;
    const coinIn = document.getElementById('pfCoinIn');
    const qtyIn = document.getElementById('pfQtyIn');
    const avgIn = document.getElementById('pfAvgIn');
    const clr = document.getElementById('pfCoinClearBtn');
    if (coinIn) coinIn.value = '';
    if (qtyIn) qtyIn.value = '';
    if (avgIn) avgIn.value = '';
    if (clr) clr.style.display = 'none';
    const title = document.getElementById('pfFormTitle');
    const subBtn = document.getElementById('pfSubmitBtn');
    const cancelBtn = document.getElementById('pfCancelEditBtn');
    if (title) title.textContent = '➕ Add Holding';
    if (subBtn) subBtn.textContent = '+ Save Holding to Portfolio';
    if (cancelBtn) cancelBtn.style.display = 'none';
    syncPfQuickChipHighlight('');
    updatePfSelectedHint();
    updatePfFormPreview();
  }

  let holdingSubmitPending=false;
  async function addPortfolioHolding(e) {
    e?.preventDefault();if(holdingSubmitPending)return;
    closePfTokenDropdown();
    const raw=(document.getElementById('pfCoinIn')?.value||'').trim(),qty=Number(document.getElementById('pfQtyIn')?.value);
    const avgVal=document.getElementById('pfAvgIn')?.value||'';
    const meta=_pfPickedToken&&_pfPickedToken.symbol.toUpperCase()===raw.toUpperCase()?_pfPickedToken:resolveTokenMeta(raw);
    if(!meta||!Number.isFinite(qty)||qty<=0)return notify('Check holding details','Select an exact asset and enter a positive quantity. Ambiguous symbols require the picker.','warn');
    const editId=_pfEditSym,oldRecord=holdingEditBase, key=assetIdentity(meta.id,meta.symbol);
    if(editId&&key!==editId)return notify('Token identity changed','Cancel edit and add the different asset separately.','warn');
    let avg=avgVal===''?holdingQuote(meta)?.price:Number(avgVal);
    if(!Number.isFinite(avg)||avg<0||!Number.isFinite(qty*avg))return notify('Average cost required','Enter the actual cost or choose Use Live when a verified quote is available.','warn');
    holdingSubmitPending=true;
    try{
      const ok=await changeHoldings(list=>{
        const existing=list.find(h=>assetIdentity(h.id,h.symbol)===key);
        if(editId){
          if(!existing||JSON.stringify(existing)!==oldRecord){notify('Holding changed','Another tab edited it; reopen the holding before changing it.','warn');return false;}
          Object.assign(existing,{qty,avgPrice:avg});
        } else if(existing){
          const total=existing.qty+qty, cost=existing.qty*existing.avgPrice+qty*avg;
          if(!Number.isFinite(total)||!Number.isFinite(cost))return false;
          existing.qty=total;existing.avgPrice=cost/total;
        } else list.push({id:meta.id,symbol:meta.symbol,name:meta.name,qty,avgPrice:avg,image:safeHref(meta.image),lastPrice:0});
        return true;
      });
      if(!ok)return;cancelEditHolding();renderPortfolioWorkspace();
      notify(editId?'Holding updated':'Holding saved',meta.symbol+' saved in your browser.','success');
    }finally{holdingSubmitPending=false;}
  }
  async function deletePortfolioHolding(id) {
    const ok=await changeHoldings(list=>{const i=list.findIndex(h=>assetIdentity(h.id,h.symbol)===id);if(i<0)return false;list.splice(i,1);return true;});
    if(!ok)return;if(_pfEditSym===id)cancelEditHolding();renderPortfolioWorkspace();notify('Holding removed','Removed from your local portfolio.','info');
  }
  function getHoldingLivePrice(h) { return holdingQuote(h)?.price??null; }

  function onLivePortfolioTick(sym, price) {
    const sec = document.getElementById('portfolioSec');
    if (!sec || sec.style.display === 'none') return;
    const now = Date.now();
    if (now - _lastPfTickAt < 1100) return;
    _lastPfTickAt = now;
    renderPortfolioWorkspace();
  }

  function renderPortfolioWorkspace() {
    populateCoinDatalists();
    if (_pfSubTab === 'holdings') {
      renderHoldingsPane();
    } else {
      renderPaperDashboard();
    }
  }

  function renderHoldingsPane(poll=true) {
    loadHoldings();ensureHoldingTimer();
    if(poll)refreshHoldingQuotes();
    window.LivePriceEngine?.subscribeBatch?.(_holdings.filter(h=>knownExchangeAsset(h.id,h.symbol)).map(h=>h.symbol));
    const enriched=_holdings.map(h=>{
      const quote=holdingQuote(h),price=quote?.price??null,cost=h.qty*h.avgPrice;
      const val=price===null?null:h.qty*price,pnl=val===null?null:val-cost,pct=pnl===null||cost===0?null:pnl/cost*100;
      return {...h,quote,price,val,cost,pnl,pnlPct:pct,key:assetIdentity(h.id,h.symbol)};
    }).sort((a,b)=>(b.val??-1)-(a.val??-1));
    const priced=enriched.filter(h=>h.val!==null&&Number.isFinite(h.val)),unpriced=enriched.length-priced.length;
    const total=priced.reduce((n,h)=>n+h.val,0),cost=enriched.reduce((n,h)=>n+h.cost,0),pnl=total-cost;
    const best=priced.filter(h=>h.pnlPct!==null).sort((a,b)=>b.pnlPct-a.pnlPct)[0];
    const set=(id,val)=>{const node=document.getElementById(id);if(node)node.textContent=val;};
    const money=n=>Number.isFinite(n)?'$'+fmtPrice(n):'—';
    set('pfTotalVal',unpriced&&!priced.length?'—':money(total));
    set('pfTotalSub',holdingReadError?'Holdings storage unreadable':unpriced?`${priced.length}/${enriched.length} valued · partial total`:'Verified recent quotes · '+priced.length+' valued');
    set('pfTotalCost',money(cost));set('pfCostSub','Total recorded cost basis');
    set('pfAllocCount',priced.length+' priced');set('pfHoldingsCountBadge',enriched.length+' assets');
    set('pfTotalPnl',unpriced?'—':(pnl>=0?'+':'-')+money(Math.abs(pnl)));
    document.getElementById('pfTotalPnl').className='mkt-kpi-v '+(unpriced?'':pnl>=0?'pos':'neg');
    set('pfPnlSub',unpriced?'Incomplete: missing current quotes':cost>0?(pnl/cost*100).toFixed(2)+'% overall return':'No percentage basis');
    set('pfBestAsset',best?`${best.symbol} ${best.pnlPct.toFixed(1)}%`:'—');
    set('pfBestSub',best?'Among priced holdings':'No verified priced holdings');
    drawPortfolioDonut(priced,total);
    const list=document.getElementById('pfHoldingsList');if(!list)return;
    if(holdingReadError){for(const id of ['pfTotalVal','pfTotalCost','pfAllocCount','pfHoldingsCountBadge','pfTotalPnl','pfBestAsset'])set(id,'—');set('pfPnlSub','Saved holdings unreadable');set('pfBestSub','Saved holdings unreadable');drawPortfolioDonut([],0);list.textContent='Saved holdings could not be read. Your data was not replaced; restore a valid backup before editing.';return;}
    if(!enriched.length){list.innerHTML='<div class="pf-empty-state"><div class="pf-empty-ico">💼</div><div class="pf-empty-title">Your Private Portfolio Is Empty</div><div class="pf-empty-desc">Choose a token above to record a holding locally.</div></div>';return;}
    const rows=enriched.map(h=>{
      const label=h.quote?(h.quote.kind==='stream'?'Streaming':'Recent snapshot'):'Unavailable';
      const col=h.pnl===null?'':h.pnl>=0?'pos':'neg',pnlText=h.pnl===null?'—':(h.pnl>=0?'+':'-')+money(Math.abs(h.pnl));
      const icon=safeHref(h.image)?`<img class="mkt-coin-img" src="${safeEsc(safeHref(h.image))}" loading="lazy" alt="" onerror="this.style.display='none'">`:`<span class="mkt-coin-fb">${safeEsc(h.symbol.slice(0,3))}</span>`;
      const alloc=h.val!==null&&total>0?`<span class="pf-alloc-chip" title="Share of priced holdings">${(h.val/total*100).toFixed(1)}%</span>`:'';
      return `<tr data-holding-row="${safeEsc(h.key)}"><td><div class="mkt-coin-cell">${icon}<div><div class="mkt-coin-name">${safeEsc(h.name)} ${alloc}</div><div class="mkt-coin-sym">${safeEsc(h.symbol)} · ${safeEsc(h.id)}</div></div></div></td><td class="num">${money(h.price)}<div class="mkt-coin-sym">${label}</div></td><td class="num">${money(h.val)}<div class="mkt-coin-sym">${h.qty} ${safeEsc(h.symbol)}</div></td><td class="num hide-sm">${money(h.avgPrice)}</td><td class="num ${col}">${pnlText}<div class="mkt-coin-sym">${h.pnlPct===null?'—':h.pnlPct.toFixed(1)+'%'}</div></td><td class="num"><div class="mkt-row-acts"><button type="button" class="mkt-act-btn" data-holding-chart="${safeEsc(h.key)}" ${h.id.startsWith('manual:')?'disabled':''} title="Open chart">📊</button><button type="button" class="mkt-act-btn" data-holding-edit="${safeEsc(h.key)}" title="Edit holding">✏️</button><button type="button" class="mkt-act-btn" data-holding-delete="${safeEsc(h.key)}" title="Remove holding">✕</button></div></td></tr>`;
    }).join('');
    list.innerHTML='<table class="mkt-table pf-table"><thead><tr><th>Asset</th><th class="num">Price / status</th><th class="num">Holdings</th><th class="num hide-sm">Avg Buy</th><th class="num">Unrealized P&amp;L</th><th class="num">Actions</th></tr></thead><tbody>'+rows+'</tbody></table>';
    list.querySelectorAll('[data-holding-row]').forEach(row=>row.onclick=event=>{if(event.target.closest('button'))return;const h=enriched.find(x=>x.key===row.dataset.holdingRow);if(h&&!h.id.startsWith('manual:'))openMarketCoinChart(h.id,h.name,h.symbol,h.image,h.price||0,0);});
    list.querySelectorAll('[data-holding-chart]').forEach(btn=>btn.onclick=()=>{const h=enriched.find(x=>x.key===btn.dataset.holdingChart);if(h)openMarketCoinChart(h.id,h.name,h.symbol,h.image,h.price||0,0);});
    list.querySelectorAll('[data-holding-edit]').forEach(btn=>btn.onclick=()=>editPortfolioHolding(btn.dataset.holdingEdit));
    list.querySelectorAll('[data-holding-delete]').forEach(btn=>btn.onclick=()=>deletePortfolioHolding(btn.dataset.holdingDelete));
  }

  function drawPortfolioDonut(items, totalVal) {
    const canvas = document.getElementById('pfDonutCanvas');
    const legend = document.getElementById('pfDonutLegend');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2, outerR = 90, innerR = 58;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, W, H);

    const palette = ['#7DB0FF', '#3FB950', '#9664ff', '#ffc800', '#ff6b35', '#ec4899', '#38bdf8', '#22c55e'];
    if (!items.length || totalVal <= 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
      ctx.fillStyle = isLight ? '#e2e8f0' : 'rgba(26,45,74,0.55)';
      ctx.fill();
      ctx.fillStyle = isLight ? '#475569' : '#7a9cc0';
      ctx.font = '700 12px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NO PRICES', cx, cy + 4);
      if (legend) legend.innerHTML = '<div style="text-align:center;font-size:.74rem;color:var(--text3);padding:4px 0;">Verified quote values will appear here when available.</div>';
      return;
    }

    let angle = -Math.PI / 2;
    const slices = items.slice(0, 6);
    if (items.length > 6) {
      const restVal = items.slice(6).reduce((s, x) => s + x.val, 0);
      slices.push({ symbol: 'OTHER', name: 'Other', val: restVal });
    }

    slices.forEach((s, i) => {
      const frac = s.val / totalVal;
      const sweep = Math.max(0.025, frac * Math.PI * 2);
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, angle, angle + sweep);
      ctx.arc(cx, cy, innerR, angle + sweep, angle, true);
      ctx.closePath();
      ctx.fillStyle = palette[i % palette.length];
      ctx.fill();
      angle += sweep;
    });

    ctx.fillStyle = isLight ? '#0f1b2d' : '#e0eeff';
    ctx.font = '700 16px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('$' + fmtLarge(totalVal), cx, cy + 2);
    ctx.fillStyle = isLight ? '#64748b' : '#7a9cc0';
    ctx.font = '600 10px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    ctx.fillText(`${items.length} ASSET${items.length !== 1 ? 'S' : ''}`, cx, cy + 19);

    if (legend) {
      legend.innerHTML = slices.map((s, i) => {
        const pct = ((s.val / totalVal) * 100);
        const col = palette[i % palette.length];
        return `<div class="pf-leg-row">
          <div class="pf-leg-top">
            <span><span class="pf-leg-dot" style="background:${col};"></span><b>${safeEsc(s.symbol)}</b></span>
            <span style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--text2);">${pct.toFixed(1)}% · $${fmtPrice(s.val)}</span>
          </div>
          <div class="pf-leg-bar"><div class="pf-leg-bar-fill" style="width:${Math.max(2, pct).toFixed(1)}%;background:${col};"></div></div>
        </div>`;
      }).join('');
    }
  }

  function renderPaperDashboard() {
    const sim = window.SIM || { balance: 10000, positions: [], history: [] };
    const positions = Array.isArray(sim.positions) ? sim.positions : [];
    const history = Array.isArray(sim.history) ? sim.history : [];

    let unpriced = 0;
    const enrichedOpen = positions.map(pos => {
      const {price, quote, pnlPct, pnlUSD, returnTotal} = paperMark(pos);
      if (!quote) unpriced++;
      return {...pos, curP:price, quote, pnlPct, pnlUSD, returnTotal};
    });

    const cash = sim.balance || 0;
    const totalEquity = cash + enrichedOpen.reduce((sum, p) => sum + p.returnTotal, 0);
    const cashAndMargins = cash + positions.reduce((sum, p) => sum + p.amountUSD, 0);
    const historyStart = cashAndMargins - history.reduce((sum, p) => sum + p.pnlUSD, 0);
    const totalReturnPct = ((totalEquity - 10000) / 10000) * 100;
    const {wins,losses,flat,winRate} = paperOutcomeStats(history);
    const bestTrade = history.reduce((b, t) => (!b || (t.pnlPct || 0) > (b.pnlPct || 0)) ? t : b, null);

    const kpis = document.getElementById('pfPaperKpis');
    if (kpis) {
      kpis.innerHTML = `
        <div class="mkt-kpi pf-kpi-accent"><span class="mkt-kpi-l">TOTAL SIM EQUITY</span><span class="mkt-kpi-v hl-cyan">$${fmtPrice(totalEquity)}</span><span class="pf-kpi-sub">Cash available: $${fmtPrice(cash)}${unpriced ? ' · ' + unpriced + ' position(s) valued at entry, no fresh price' : ''}</span></div>
        <div class="mkt-kpi"><span class="mkt-kpi-l">ALL-TIME RETURN</span><span class="mkt-kpi-v ${totalReturnPct >= 0 ? 'pos' : 'neg'}">${totalReturnPct >= 0 ? '+' : ''}${totalReturnPct.toFixed(2)}%</span><span class="pf-kpi-sub">vs $10,000 starting capital</span></div>
        <div class="mkt-kpi"><span class="mkt-kpi-l">WIN RATE</span><span class="mkt-kpi-v">${winRate.toFixed(0)}%</span><span class="pf-kpi-sub">${wins}W · ${losses}L · ${flat} flat (${history.length} closed)</span></div>
        <div class="mkt-kpi"><span class="mkt-kpi-l">BEST CLOSED TRADE</span><span class="mkt-kpi-v ${!bestTrade || bestTrade.pnlPct >= 0 ? 'pos' : 'neg'}">${bestTrade ? `${safeEsc(bestTrade.symbol)} ${bestTrade.pnlPct >= 0 ? '+' : ''}${bestTrade.pnlPct.toFixed(1)}%` : '—'}</span><span class="pf-kpi-sub">${bestTrade ? `${bestTrade.pnlUSD >= 0 ? '+' : '-'}$${fmtPrice(Math.abs(bestTrade.pnlUSD || 0))} realized` : 'No closed trades yet'}</span></div>`;
    }

    drawEquityCurve(history, totalEquity, historyStart);
    renderTraderRankAndBadges(history, totalEquity, winRate);

    const journal = document.getElementById('pfPaperJournal');
    if (!journal) return;
    let html = '';
    if (enrichedOpen.length) {
      html += `<div class="pf-journal-sec-lbl accent">OPEN POSITIONS (${enrichedOpen.length})</div>`;
      html += enrichedOpen.map(p => {
        const cls = p.pnlUSD >= 0 ? 'pos' : 'neg';
        const sign = p.pnlUSD >= 0 ? '+' : '-';
        const tpTag = p.tpPrice ? `<span class="pf-tpsl-pill tp">TP $${fmtPrice(p.tpPrice)}</span>` : '';
        const slTag = p.slPrice ? `<span class="pf-tpsl-pill sl">SL $${fmtPrice(p.slPrice)}</span>` : '';
        return `<div class="pf-hold-row pf-practice-row">
          <div class="pf-journal-left">
            <span class="pf-side-pill ${p.side === 'long' ? 'long' : 'short'}">${p.side.toUpperCase()}</span>
            <div>
              <div class="pf-journal-title"><b>${safeEsc(p.symbol)}</b> <span class="pf-journal-amt">$${fmtPrice(p.amountUSD)}</span> ${tpTag}${slTag}</div>
              <div class="pf-journal-meta">Entry $${fmtPrice(p.entryPrice)}${p.quote ? ' → Mark $' + fmtPrice(p.curP) : ' · No fresh price'}</div>
            </div>
          </div>
          <div class="pf-journal-right">
            <span class="mkt-chg-pill ${cls}">${sign}$${fmtPrice(Math.abs(p.pnlUSD))} (${p.pnlPct >= 0 ? '+' : ''}${p.pnlPct.toFixed(2)}%)</span>
            <button type="button" class="v10-btn sm danger" onclick="closeSimPosition('${safeJs(p.id)}')">Review close</button>
            <button type="button" class="v10-btn sm" data-practice-note-id="${safeEsc(p.id)}">${p.practiceNote ? 'Edit note' : 'Add note'}</button>
          </div>
        </div>`;
      }).join('');
    }
    if (history.length) {
      html += `<div class="pf-journal-sec-lbl">CLOSED TRADE JOURNAL (${history.length})</div>`;
      html += history.slice().reverse().map((t, revIdx) => {
        const origIdx = history.length - 1 - revIdx;
        const cls = (t.pnlUSD || 0) >= 0 ? 'pos' : 'neg';
        const sign = (t.pnlUSD || 0) >= 0 ? '+' : '-';
        const ts = t.exitTime || t.closedAt;
        const dt = ts ? new Date(ts).toLocaleDateString() : '';
        return `<div class="pf-hold-row pf-practice-row">
          <div class="pf-journal-left">
            <span class="pf-side-pill ${t.side === 'short' ? 'short' : 'long'}">${(t.side || 'long').toUpperCase()}</span>
            <div>
              <div class="pf-journal-title"><b>${safeEsc(t.symbol)}</b> <span class="pf-journal-amt">$${fmtPrice(t.amountUSD || 1000)}</span></div>
              <div class="pf-journal-meta">$${fmtPrice(t.entryPrice)} → $${fmtPrice(t.exitPrice)}${dt ? ' · ' + safeEsc(dt) : ''}</div>
            </div>
          </div>
          <div class="pf-journal-right">
            <span class="mkt-chg-pill ${cls}">${sign}$${fmtPrice(Math.abs(t.pnlUSD || 0))} (${(t.pnlPct || 0) >= 0 ? '+' : ''}${(t.pnlPct || 0).toFixed(2)}%)</span>
            <button type="button" class="v10-btn sm" onclick="openPnLModal(SIM.history[${origIdx}])" title="Share PnL Flex Card">📸 Card</button>
            <button type="button" class="v10-btn sm" data-practice-note-id="${safeEsc(t.id)}">${t.practiceNote ? 'Edit note' : 'Add note'}</button>
          </div>
        </div>`;
      }).join('');
    }
    if (!html) {
      html = `<div class="pf-empty-state">
        <div class="pf-empty-ico">🎮</div>
        <div class="pf-empty-title">No Simulated Trades Yet</div>
        <div class="pf-empty-desc">Click <b>⚡ Trade on Chart</b> above to practice Long &amp; Short setups with $10,000 virtual cash and automatic Take-Profit / Stop-Loss orders.</div>
      </div>`;
    }
    journal.innerHTML = html;
    journal.onclick = (event) => {
      const button = event.target.closest('[data-practice-note-id]');
      if (button) openPracticeNote(button.dataset.practiceNoteId);
    };
  }

  function drawEquityCurve(history, currentEquity, historyStart = 10000) {
    const canvas = document.getElementById('pfEquityCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, W, H);

    let eq = historyStart;
    const pts = [historyStart];
    history.forEach(t => {
      eq = Math.max(0, eq + (t.pnlUSD || 0));
      pts.push(eq);
    });
    if (pts.length === 1 || Math.abs(pts[pts.length - 1] - currentEquity) > 0.01) {
      pts.push(currentEquity);
    }

    const minV = Math.min(9600, ...pts) * 0.995;
    const maxV = Math.max(10400, ...pts) * 1.005;
    const padL = 62, padR = 20, padT = 18, padB = 26;
    const cW = W - padL - padR, cH = H - padT - padB;
    const toX = i => padL + (pts.length > 1 ? (i / (pts.length - 1)) * cW : cW);
    const toY = v => padT + cH * (1 - (v - minV) / (maxV - minV || 1));

    // Subtle horizontal grid
    ctx.strokeStyle = isLight ? 'rgba(148,163,184,0.22)' : 'rgba(26,45,74,0.45)';
    ctx.lineWidth = 1;
    for (let g = 0; g <= 3; g++) {
      const gy = padT + (cH / 3) * g;
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(W - padR, gy); ctx.stroke();
    }

    // Baseline $10k dashed
    const baseY = toY(10000);
    ctx.strokeStyle = isLight ? 'rgba(100,116,139,0.5)' : 'rgba(122,156,192,0.45)';
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(padL, baseY); ctx.lineTo(W - padR, baseY); ctx.stroke();
    ctx.setLineDash([]);

    // Y labels
    ctx.fillStyle = isLight ? '#475569' : '#7a9cc0';
    ctx.font = '600 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    ctx.textAlign = 'right';
    ctx.fillText('$' + fmtLarge(maxV), padL - 8, padT + 6);
    ctx.fillText('$10.0K', padL - 8, baseY + 4);
    ctx.fillText('$' + fmtLarge(minV), padL - 8, H - padB + 4);

    const isUp = currentEquity >= 10000;
    const strokeCol = isUp ? (isLight ? '#059669' : '#3FB950') : (isLight ? '#e11d48' : '#F05252');

    ctx.beginPath();
    pts.forEach((v, i) => {
      const x = toX(i), y = toY(v);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Area gradient
    ctx.lineTo(toX(pts.length - 1), H - padB);
    ctx.lineTo(toX(0), H - padB);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, padT, 0, H - padB);
    grad.addColorStop(0, isUp ? 'rgba(63,185,80,0.22)' : 'rgba(240,82,82,0.22)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Endpoint glow dot
    const lastX = toX(pts.length - 1), lastY = toY(pts[pts.length - 1]);
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = strokeCol;
    ctx.fill();
  }

  function renderTraderRankAndBadges(history, totalEquity, winRate) {
    const daily = loadDailyState();
    const dailyCount = Object.keys(daily.history || {}).length;
    loadHoldings();
    let checklistDone = 0;
    try {
      const cl = JSON.parse(localStorage.getItem('tt_checklist_v1') || '[]');
      if (Array.isArray(cl)) checklistDone = cl.length;
    } catch (e) {}

    const wins = history.filter(t => (t.pnlUSD || 0) > 0).length;
    const totalPositions = (window.SIM?.positions?.length || 0) + history.length;

    const badges = [
      { ico: '⚡', name: 'First Trade', desc: 'Open your first paper trade', unlocked: totalPositions >= 1 },
      { ico: '💚', name: 'Green Close', desc: 'Close a trade in profit', unlocked: wins >= 1 },
      { ico: '🔥', name: '3-Trade Vet', desc: 'Complete 3+ closed trades', unlocked: history.length >= 3 },
      { ico: '🎯', name: 'Sharp Sniper', desc: '60%+ win rate (3+ trades)', unlocked: history.length >= 3 && winRate >= 60 },
      { ico: '🚀', name: '+10% Return', desc: 'Grow equity above $11K', unlocked: totalEquity >= 11000 },
      { ico: '📅', name: 'Daily Player', desc: 'Complete a Daily Chart', unlocked: dailyCount >= 1 },
      { ico: '💼', name: 'Hodl Tracker', desc: 'Track 2+ private holdings', unlocked: _holdings.length >= 2 },
      { ico: '🎓', name: 'Chart Scholar', desc: '6+ Learn checklist items', unlocked: checklistDone >= 6 }
    ];

    const unlockedCount = badges.filter(b => b.unlocked).length;
    let rank = '🥉 Novice Chartist';
    if (unlockedCount >= 7 || totalEquity >= 15000) rank = '👑 Market Legend';
    else if (unlockedCount >= 5 || totalEquity >= 12000) rank = '💎 Alpha Strategist';
    else if (unlockedCount >= 3 || wins >= 2) rank = '🥇 Swing Sniper';
    else if (unlockedCount >= 1) rank = '🥈 Chart Tactician';

    const rankEl = document.getElementById('pfTraderRank');
    if (rankEl) rankEl.textContent = `${rank} · ${unlockedCount}/${badges.length}`;
    const progFill = document.getElementById('pfBadgeProgFill');
    if (progFill) progFill.style.width = `${Math.round((unlockedCount / badges.length) * 100)}%`;

    const grid = document.getElementById('pfBadgesGrid');
    if (grid) {
      grid.innerHTML = badges.map(b => `<div class="pf-badge-card${b.unlocked ? ' unlocked' : ''}">
        <span class="pf-badge-ico">${b.ico}</span>
        <div>
          <div class="pf-badge-name">${safeEsc(b.name)}</div>
          <div class="pf-badge-desc">${safeEsc(b.desc)}</div>
        </div>
      </div>`).join('');
    }
  }

  /* ══════════════════ 5. PATTERN SCANNER 1-CLICK TRADE ══════════════════ */
  function tradeActivePattern() {
    const pat = window._latestActivePattern;
    if (!pat) {
      notify('No Active Pattern', 'Enable 🎯 Patterns on a chart with a detected setup first.', 'info', 2600);
      return;
    }
    const side = pat.bias === 'bearish' ? 'short' : 'long';
    if (window.SIM && !window.SIM.active && typeof togglePaperTrading === 'function') {
      togglePaperTrading();
    }
    if (typeof openSimPosition === 'function') {
      openSimPosition(side, {
        tpPrice: (pat.target && pat.target > 0) ? pat.target : null,
        slPrice: (pat.stop && pat.stop > 0) ? pat.stop : null,
        patternSource: pat.name || 'Pattern Setup'
      });
    }
  }

  /* ══════════════════ 6. DAILY MYSTERY CHART MODE ══════════════════ */
  let _dailyCountdownIv = null;

  function loadDailyState() {
    try {
      const raw = localStorage.getItem(DAILY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          streak: parsed.streak || 0,
          bestStreak: parsed.bestStreak || 0,
          lastCompletedDay: parsed.lastCompletedDay || null,
          history: parsed.history && typeof parsed.history === 'object' ? parsed.history : {}
        };
      }
    } catch (e) {}
    return { streak: 0, bestStreak: 0, lastCompletedDay: null, history: {} };
  }

  function saveDailyState(st) {
    try { localStorage.setItem(DAILY_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function getDailyInfo() {
    const now = new Date();
    const utcMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const epoch = Date.UTC(2026, 0, 1);
    const dayNumber = Math.max(1, Math.floor((utcMidnight - epoch) / 86400000) + 1);
    const utcKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
    const total = (window.TT_SCENARIOS || []).length || 12;
    const scenarioIdx = ((dayNumber - 1) % total + total) % total;
    const nextUtc = utcMidnight + 86400000;
    const remMs = Math.max(0, nextUtc - now.getTime());
    const hh = String(Math.floor(remMs / 3600000)).padStart(2, '0');
    const mm = String(Math.floor((remMs % 3600000) / 60000)).padStart(2, '0');
    const ss = String(Math.floor((remMs % 60000) / 1000)).padStart(2, '0');
    return { dayNumber, utcKey, scenarioIdx, countdown: `${hh}:${mm}:${ss}` };
  }

  function updateDailyMetaBanner() {
    const metaEl = document.getElementById('ttDailyMeta');
    if (!metaEl || !window.TT_STATE) return;
    const info = getDailyInfo();
    const dState = loadDailyState();
    const doneToday = !!dState.history[info.utcKey];
    if (window.TT_STATE.mode === 'daily') {
      metaEl.textContent = `Daily #${info.dayNumber} · 🔥 Streak: ${dState.streak} · ${doneToday ? '✅ Played · ' : ''}Next in ${info.countdown}`;
    } else {
      metaEl.textContent = `Endless Practice · ${(window.TT_SCENARIOS || []).length} Historic Scenarios`;
    }
  }

  function startDailyTimer() {
    clearInterval(_dailyCountdownIv);
    updateDailyMetaBanner();
    _dailyCountdownIv = setInterval(() => {
      const modal = document.getElementById('timeTravelModal');
      if (!modal || modal.classList.contains('hide')) {
        clearInterval(_dailyCountdownIv);
        return;
      }
      updateDailyMetaBanner();
    }, 1000);
  }

  function setTTGameMode(mode) {
    applyTTGameMode(mode === 'practice' ? 'practice' : 'daily');
  }

  function applyTTGameMode(mode) {
    if (!window.TT_STATE || !window.TT_SCENARIOS) return;
    const m = mode === 'practice' ? 'practice' : 'daily';
    window.TT_STATE.mode = m;
    const dTab = document.getElementById('ttTabDaily');
    const pTab = document.getElementById('ttTabPractice');
    dTab?.classList.toggle('active', m === 'daily');
    pTab?.classList.toggle('active', m === 'practice');
    dTab?.setAttribute('aria-pressed', m === 'daily' ? 'true' : 'false');
    pTab?.setAttribute('aria-pressed', m === 'practice' ? 'true' : 'false');

    if (window.TT_STATE.animTimer) clearInterval(window.TT_STATE.animTimer);
    window.TT_STATE.isRevealing = false;

    const info = getDailyInfo();
    const dState = loadDailyState();
    const todayRec = dState.history[info.utcKey];
    const copyBtn = document.getElementById('ttCopyDailyBtn');
    const nextBtn = document.getElementById('ttNextBtn');
    const deck = document.getElementById('ttControlsDeck');
    const outBox = document.getElementById('ttOutcomeBox');
    const pill = document.getElementById('ttLivePnLPill');

    if (m === 'daily') {
      window.TT_STATE.scenarioIdx = info.scenarioIdx;
      if (nextBtn) nextBtn.textContent = '🎲 Play Endless Practice →';
      if (todayRec) {
        window.TT_STATE.revealed = true;
        window.TT_STATE.side = todayRec.side || 'long';
        window.TT_STATE.lastOutcome = {
          sc: window.TT_SCENARIOS[info.scenarioIdx],
          side: todayRec.side || 'long',
          entryP: todayRec.entryP || 1,
          exitP: todayRec.exitP || 1,
          pnlPct: todayRec.pnlPct || 0,
          pnlUSD: todayRec.pnlUSD || 0,
          betAmt: todayRec.betAmt || 1000
        };
        if (deck) deck.style.display = 'none';
        if (outBox) outBox.style.display = 'flex';
        if (copyBtn) copyBtn.style.display = 'inline-flex';

        const sc = window.TT_SCENARIOS[info.scenarioIdx];
        const badge = document.getElementById('ttOutcomeBadge');
        const pnlEl = document.getElementById('ttOutcomePnL');
        const title = document.getElementById('ttUnmaskTitle');
        const body = document.getElementById('ttTakeawayBody');
        if (badge) {
          badge.className = 'tt-outcome-badge ' + (todayRec.win ? 'win' : 'loss');
          badge.textContent = todayRec.win ? `✅ DAILY #${info.dayNumber} WON! +${todayRec.pnlPct.toFixed(1)}%` : `🛑 DAILY #${info.dayNumber}: ${todayRec.pnlPct.toFixed(1)}%`;
        }
        if (pnlEl) {
          pnlEl.style.color = todayRec.win ? 'var(--green)' : 'var(--red)';
          pnlEl.textContent = `${todayRec.pnlUSD >= 0 ? '+' : '-'}$${fmtPrice(Math.abs(todayRec.pnlUSD))} USD · Daily Streak: ${dState.streak}🔥`;
        }
        if (title) title.textContent = `🚀 UNMASKED ASSET: ${sc.realAsset} — ${sc.realDate}`;
        if (body) body.innerHTML = `<b>Trader Takeaway:</b> ${safeEsc(sc.takeaway)}`;
        if (typeof updateTTGameUI === 'function') updateTTGameUI();
        if (typeof renderTTGameCanvas === 'function') renderTTGameCanvas(10);
      } else {
        window.TT_STATE.revealed = false;
        window.TT_STATE.revealStep = 0;
        window.TT_STATE.lastOutcome = null;
        if (deck) deck.style.display = 'flex';
        if (outBox) outBox.style.display = 'none';
        if (copyBtn) copyBtn.style.display = 'none';
        if (pill) pill.style.display = 'none';
        if (typeof updateTTGameUI === 'function') updateTTGameUI();
        if (typeof setTTGameSide === 'function') setTTGameSide(window.TT_STATE.side);
        if (typeof renderTTGameCanvas === 'function') renderTTGameCanvas(0);
      }
      const badgeEl = document.getElementById('ttScenarioBadge');
      if (badgeEl) badgeEl.textContent = `🔥 DAILY MYSTERY #${info.dayNumber} · UTC CHALLENGE`;
    } else {
      window.TT_STATE.revealed = false;
      window.TT_STATE.revealStep = 0;
      window.TT_STATE.lastOutcome = null;
      if (nextBtn) nextBtn.textContent = '🔄 Next Practice Scenario →';
      if (deck) deck.style.display = 'flex';
      if (outBox) outBox.style.display = 'none';
      if (copyBtn) copyBtn.style.display = 'none';
      if (pill) pill.style.display = 'none';
      if (typeof updateTTGameUI === 'function') updateTTGameUI();
      if (typeof setTTGameSide === 'function') setTTGameSide(window.TT_STATE.side);
      if (typeof renderTTGameCanvas === 'function') renderTTGameCanvas(0);
    }

    /* Switching modes swaps the panels; show the new one from the top. */
    const ttBody = document.querySelector('#timeTravelModal .tt-body');
    if (ttBody) ttBody.scrollTop = 0;

    startDailyTimer();
  }

  function onTTGameFinalized(outcome) {
    if (!window.TT_STATE || !outcome) return;
    if (window.TT_STATE.mode !== 'daily') {
      const copyBtn = document.getElementById('ttCopyDailyBtn');
      if (copyBtn) copyBtn.style.display = 'none';
      return;
    }
    const info = getDailyInfo();
    const dState = loadDailyState();
    const isWin = outcome.pnlUSD > 0;
    if (!dState.history[info.utcKey]) {
      // Check consecutive UTC day streak
      const yest = new Date(Date.now() - 86400000);
      const yestKey = `${yest.getUTCFullYear()}-${String(yest.getUTCMonth() + 1).padStart(2, '0')}-${String(yest.getUTCDate()).padStart(2, '0')}`;
      dState.streak = (dState.lastCompletedDay === yestKey) ? (dState.streak + 1) : 1;
      if (dState.streak > dState.bestStreak) dState.bestStreak = dState.streak;
      dState.lastCompletedDay = info.utcKey;
      dState.history[info.utcKey] = {
        dayNumber: info.dayNumber,
        side: outcome.side,
        win: isWin,
        pnlPct: outcome.pnlPct,
        pnlUSD: outcome.pnlUSD,
        entryP: outcome.entryP,
        exitP: outcome.exitP,
        betAmt: outcome.betAmt
      };
      saveDailyState(dState);
    }
    const copyBtn = document.getElementById('ttCopyDailyBtn');
    if (copyBtn) copyBtn.style.display = 'inline-flex';
    const nextBtn = document.getElementById('ttNextBtn');
    if (nextBtn) nextBtn.textContent = '🎲 Play Endless Practice →';
    updateDailyMetaBanner();
  }

  function copyDailyChallengeResult() {
    const info = getDailyInfo();
    const dState = loadDailyState();
    const rec = dState.history[info.utcKey] || (window.TT_STATE?.lastOutcome ? {
      dayNumber: info.dayNumber,
      side: window.TT_STATE.lastOutcome.side,
      win: window.TT_STATE.lastOutcome.pnlUSD > 0,
      pnlPct: window.TT_STATE.lastOutcome.pnlPct,
      pnlUSD: window.TT_STATE.lastOutcome.pnlUSD
    } : null);
    if (!rec) return;
    const blocks = rec.win ? '🟩🟩🟩🟩🟩' : '🟥🟥🟥🟥🟥';
    const sideStr = (rec.side || 'long').toUpperCase();
    const pctStr = `${rec.pnlPct >= 0 ? '+' : ''}${rec.pnlPct.toFixed(1)}%`;
    const usdStr = `${rec.pnlUSD >= 0 ? '+' : '-'}$${fmtPrice(Math.abs(rec.pnlUSD))}`;
    const url = buildShareUrl({ daily: '1', coin: null, tf: null, patterns: null, compare: null });
    const text = [
      `🎯 Token-Tokens Daily Chart #${rec.dayNumber}`,
      `${blocks} ${sideStr} · ${pctStr} (${usdStr})`,
      `🔥 Daily Streak: ${Math.max(1, dState.streak)} day${dState.streak === 1 ? '' : 's'}`,
      `Can you beat my call? 👉 ${url}`
    ].join('\n');
    copyText(text, '📋 Daily Result Copied!', 'Spoiler-free score ready to paste in X, Discord, or group chat!');
  }

  /* ══════════════════ 7. COIN-VS-COIN % CHART COMPARE ══════════════════ */
  const CMP = {
    coin: null, // { id, name, symbol }
    candles: [],
    cache: new Map(),
    reqId: 0,
    dataTf: null,
    status: '',
    lastPct: null
  };

  function filterCompareOptions() {
    const inp = document.getElementById('compareSearchIn');
    const resEl = document.getElementById('compareSearchResults');
    const clrBtn = document.getElementById('compareClearBtn');
    if (clrBtn) clrBtn.style.display = CMP.coin ? 'block' : 'none';
    if (!resEl) return;
    const q = (inp?.value || '').trim().toLowerCase();
    if (!q) { resEl.innerHTML = ''; return; }
    const hits = getCompareTickerPool()
      .filter(t => t.symbol.toLowerCase().includes(q) || t.name.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
      .slice(0, 8);
    if (!hits.length) {
      resEl.innerHTML = '<div style="padding:6px;font-size:.68rem;color:var(--text3);">No matching symbols</div>';
      return;
    }
    const list = document.createDocumentFragment();
    for (const token of hits) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'compare-res-btn';
      button.onclick = () => setCompareCoin(token.id, token.name, token.symbol);
      const title = document.createElement('span');
      const symbol = document.createElement('b');
      symbol.textContent = token.symbol;
      title.append(symbol, ` · ${token.name}`);
      const price = document.createElement('span');
      price.style.cssText = 'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.64rem;color:var(--text3);';
      price.textContent = token.price ? '$' + fmtPrice(token.price) : '';
      button.append(title, price);
      list.append(button);
    }
    resEl.replaceChildren(list);
  }

  function compareAssetKey(id, symbol) {
    const key = String(id || '').trim().toLowerCase();
    const sym = String(symbol || '').trim().toUpperCase();
    if (typeof knownExchangeAsset === 'function' && typeof CC_SYM !== 'undefined' && knownExchangeAsset(key, sym)) {
      const prefix = sym.toLowerCase() + '-';
      const canonical = key.slice(prefix.length);
      if (key.startsWith(prefix) && Object.hasOwn(CC_SYM, canonical) && CC_SYM[canonical] === sym) return canonical;
    }
    return key;
  }

  function getCompareTickerPool() {
    const seen = new Map();
    const groups = [
      typeof POPULAR_TOKENS !== 'undefined' ? POPULAR_TOKENS : [],
      typeof FallbackMarketEngine !== 'undefined' ? FallbackMarketEngine._tickers?.slice(0, 600) : [],
      ST.wl, [ST.coin]
    ];
    for (const group of groups) {
      for (const item of group || []) {
        if (!item?.id || !item.symbol) continue;
        const key = compareAssetKey(item.id, item.symbol);
        if (!seen.has(key)) seen.set(key, {
          id: item.id, name: item.name || item.symbol, symbol: item.symbol.toUpperCase(),
          price: item.price ?? item.quotes?.USD?.price ?? null
        });
      }
    }
    return [...seen.values()];
  }

  function resolveCompareId(id) {
    const q = String(id || '').trim().toLowerCase();
    if (!q) return null;
    const hit = getCompareTickerPool().find(item => compareAssetKey(item.id, item.symbol) === compareAssetKey(q, item.symbol));
    if (hit) return hit;
    // Saved links use an exact asset ID; don't resolve arbitrary parts of an ID by ticker.
    if (typeof CC_SYM !== 'undefined' && Object.hasOwn(CC_SYM, q)) {
      return { id: q, name: q.replace(/-/g, ' '), symbol: CC_SYM[q] };
    }
    return null;
  }

  function compareCadence(rows) {
    const diffs = [];
    for (let i = 1; i < rows.length; i++) {
      const diff = rows[i].t - rows[i - 1].t;
      if (Number.isFinite(diff) && diff > 0) diffs.push(diff);
    }
    diffs.sort((a, b) => a - b);
    return diffs.length ? diffs[Math.floor((diffs.length - 1) / 2)] : 0;
  }

  function cleanCompareRows(rows, tf, now, cadence = 0) {
    const days = Number(tf);
    const cutoff = days > 0 ? now - days * 86400000 : 0;
    const unique = new Map();
    for (const row of rows) {
      const t = Number(row?.t), c = Number(row?.c);
      if (Number.isFinite(t) && t > 0 && t >= cutoff && t <= now && Number.isFinite(c) && c > 0) unique.set(t, { t, c });
    }
    const sorted = [...unique.values()].sort((a, b) => a.t - b.t);
    const gap = (cadence || compareCadence(sorted)) * 1.75;
    let segment = 0;
    return sorted.map((row, i) => {
      if (i && row.t - sorted[i - 1].t > gap) segment++;
      return { ...row, segment };
    });
  }

  async function fetchCompareCandles(asset, tf, current) {
    const id = compareAssetKey(asset.id, asset.symbol);
    const key = JSON.stringify([id, tf]);
    const cached = CMP.cache.get(key);
    if (cached && Date.now() - cached.ts < 120000) return cached.candles;
    if (!current()) return [];
    const symbol = asset.symbol.toUpperCase();
    const now = Date.now(), nowSec = Math.floor(now / 1000);
    const exactExchange = typeof knownExchangeAsset === 'function' && knownExchangeAsset(asset.id, symbol);
    const gran = CB_GRANULARITY[tf] || 86400;
    const krakenMinutes = KRAKEN_INTERVAL[tf] || 1440;
    const days = tf === 'max' ? 3000 : (Number(tf) || 30);
    const marketFetch = (url) => fetchMarketRequest(url).then(r => r.ok ? r.json() : null).catch(() => null);
    async function coinbase() {
      if (!current() || !exactExchange || !await hasCoinbaseUSD(symbol) || !current()) return [];
      const range = 300 * gran;
      const requests = [];
      const batches = Math.min(10, Math.ceil(days * 86400 / range));
      for (let b = 0; b < batches; b++) {
        const end = nowSec - b * range;
        const start = Math.max(0, end - range);
        requests.push(marketFetch(`https://api.exchange.coinbase.com/products/${symbol}-USD/candles?granularity=${gran}&start=${new Date(start * 1000).toISOString()}&end=${new Date(end * 1000).toISOString()}`));
      }
      const raw = (await Promise.all(requests)).filter(Array.isArray).flat();
      return cleanCompareRows(raw.map(r => ({ t: r?.[0] * 1000, c: r?.[4] })), tf, now, gran * 1000);
    }
    async function kraken() {
      if (!current() || !exactExchange) return [];
      const pair = KRAKEN_PAIRS[symbol] || (symbol === 'DOGE' ? 'XDGUSD' : (symbol === 'BTC' ? 'XXBTZUSD' : symbol + 'USD'));
      const res = await marketFetch(`https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=${krakenMinutes}`);
      const result = res?.result;
      const arr = result?.[Object.keys(result).find(k => k !== 'last')];
      return cleanCompareRows(Array.isArray(arr) ? arr.map(r => ({ t: r?.[0] * 1000, c: r?.[4] })) : [], tf, now, krakenMinutes * 60000);
    }
    async function gecko() {
      if (!current() || !id || typeof cgFetch !== 'function') return [];
      const cgDays = tf === 'max' || tf === '1825' ? 'max' : days;
      const data = await cgFetch(`/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${cgDays}`, 180000, AbortSignal.timeout(8000)).catch(() => null);
      return cleanCompareRows(Array.isArray(data?.prices) ? data.prices.map(p => ({ t: p?.[0], c: p?.[1] })) : [], tf, now);
    }

    let candles = [];
    const providers = tf === 'max' ? [kraken, coinbase, gecko] : [coinbase, kraken, gecko];
    for (const load of providers) {
      if (!current()) return [];
      try {
        const rows = await load();
        if (rows.length > candles.length) candles = rows;
        if (rows.length >= 2 && rows.some((row, i) => i && row.segment === rows[i - 1].segment)) {
          candles = rows;
          break;
        }
      } catch (_) {}
    }
    if (current() && candles.length >= 2) {
      CMP.cache.delete(key);
      CMP.cache.set(key, { ts: Date.now(), candles });
      if (CMP.cache.size > 48) CMP.cache.delete(CMP.cache.keys().next().value);
    }
    return candles;
  }

  function showCompareStatus(status, pct = null) {
    if (CMP.status === status && (
      CMP.lastPct === pct || (CMP.lastPct != null && pct != null && Math.abs(CMP.lastPct - pct) < 0.05)
    )) return;
    CMP.status = status;
    CMP.lastPct = pct;
    updateCompareUI();
  }

  async function loadComparison(notifyFailure = false) {
    const asset = CMP.coin;
    if (!asset) return;
    const tf = String(ST.tf || '30');
    const req = ++CMP.reqId;
    CMP.candles = [];
    CMP.dataTf = null;
    showCompareStatus('loading');
    if (notifyFailure && typeof renderChart === 'function') renderChart();
    const current = () => req === CMP.reqId && CMP.coin === asset && String(ST.tf || '30') === tf;
    const data = await fetchCompareCandles(asset, tf, current);
    if (!current()) return;
    CMP.candles = data;
    CMP.dataTf = tf;
    showCompareStatus(data.length >= 2 ? '' : 'unavailable');
    if (notifyFailure && data.length < 2) {
      notify('Compare Unavailable', `Historical chart feed unavailable for ${asset.name} on this timeframe.`, 'warn', 2600);
    }
    if (typeof renderChart === 'function') renderChart();
  }

  async function setCompareCoin(id, name, sym) {
    const s = (sym || id || '').toUpperCase();
    if (!compareAssetKey(id, s)) return;
    if (ST.coin && compareAssetKey(ST.coin.id, ST.coin.symbol) === compareAssetKey(id, s)) {
      notify('Same Coin', `You are already viewing ${ST.coin.name || s}. Pick a different coin to compare.`, 'info', 2400);
      closeComparePopover();
      return;
    }
    CMP.coin = { id, name: name || s, symbol: s };
    closeComparePopover();
    updateCompareUI();
    syncUrlParams();
    await loadComparison(true);
  }

  function clearCompareCoin() {
    ++CMP.reqId;
    CMP.coin = null;
    CMP.candles = [];
    CMP.dataTf = null;
    CMP.status = '';
    CMP.lastPct = null;
    closeComparePopover();
    updateCompareUI();
    syncUrlParams();
    if (typeof renderChart === 'function') renderChart();
  }

  async function onCoinChangedCompare() {
    if (!CMP.coin) return;
    if (ST.coin && compareAssetKey(ST.coin.id, ST.coin.symbol) === compareAssetKey(CMP.coin.id, CMP.coin.symbol)) {
      clearCompareCoin();
      return;
    }
    await loadComparison();
  }

  function updateCompareUI() {
    const btn = document.getElementById('compareBtn');
    const chip = document.getElementById('compareActiveChip');
    const clr = document.getElementById('compareClearBtn');
    if (btn) btn.classList.toggle('on', !!CMP.coin);
    if (clr) clr.style.display = CMP.coin ? 'block' : 'none';
    if (chip) {
      if (CMP.coin) {
        const suffix = {
          loading: ' · Loading…', unavailable: ' · Unavailable', noOverlap: ' · No overlap'
        }[CMP.status] || (CMP.lastPct != null ? ` (${CMP.lastPct >= 0 ? '+' : ''}${CMP.lastPct.toFixed(1)}%)` : '');
        chip.style.display = 'inline-flex';
        chip.title = CMP.status === 'noOverlap' ? `${CMP.coin.name}: not enough overlapping history in this visible range.`
          : CMP.status === 'unavailable' ? `${CMP.coin.name}: historical feed unavailable.` : CMP.coin.name;
        let label = chip.querySelector('span');
        if (!label) {
          label = document.createElement('span');
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.title = 'Remove comparison';
          remove.setAttribute('aria-label', 'Remove comparison');
          remove.textContent = '✕';
          remove.onclick = clearCompareCoin;
          chip.replaceChildren(label, remove);
        }
        label.textContent = `vs ${CMP.coin.symbol}${suffix}`;
      } else {
        chip.style.display = 'none';
        chip.title = '';
        chip.innerHTML = '';
      }
    }
  }

  function alignComparison(vis, cmp) {
    let j = 0, prev = null, run = [];
    const runs = [];
    const mainGap = compareCadence(vis) * 1.75;
    const stopRun = () => { if (run.length >= 2) runs.push(run); run = []; prev = null; };
    vis.forEach((main, i) => {
      const t = main?.t, close = main?.c;
      if (!(t >= cmp[0].t && t <= cmp[cmp.length - 1].t && Number.isFinite(close) && close > 0)) { stopRun(); return; }
      while (j + 1 < cmp.length && cmp[j + 1].t <= t) j++;
      const left = cmp[j], right = cmp[j + 1];
      if (left.t !== t && (!right || left.segment !== right.segment)) { stopRun(); return; }
      // Only interpolate between neighboring points in one continuous source segment.
      const c = left.t === t ? left.c : left.c + (right.c - left.c) * (t - left.t) / (right.t - left.t);
      if (prev && (prev.segment !== left.segment || t - prev.t > mainGap)) stopRun();
      run.push({ i, t, close, c, segment: left.segment });
      prev = run[run.length - 1];
    });
    stopRun();
    return runs;
  }

  function renderCompareOverlay(ctx, vis, toX, toY, pH, PAD_T, PAD_B, PAD_L, PAD_R, W, isLight) {
    if (!CMP.coin || CMP.dataTf !== String(ST.tf || '30') || CMP.candles.length < 2) return;
    if (!vis || vis.length < 2) { showCompareStatus('noOverlap'); return; }
    const runs = alignComparison(vis, CMP.candles);
    if (!runs.length) { showCompareStatus('noOverlap'); return; }
    const first = runs[0][0], last = runs[runs.length - 1].at(-1);
    const lineCol = isLight ? '#ea580c' : '#ff9600';
    ctx.save();
    ctx.beginPath();
    let endX, endY;
    for (const run of runs) run.forEach((pt, i) => {
      endX = toX(pt.i);
      endY = Math.max(PAD_T + 4, Math.min(pH - PAD_B - 4, toY(first.close * pt.c / first.c)));
      if (i === 0) ctx.moveTo(endX, endY); else ctx.lineTo(endX, endY);
    });
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 3]);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = lineCol;
    ctx.beginPath();
    ctx.arc(endX, endY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Each percentage uses the same first and last jointly available times.
    const cmpPct = (last.c / first.c - 1) * 100;
    const mainPct = (last.close / first.close - 1) * 100;
    showCompareStatus('', cmpPct);
    const pct = value => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
    const a = CMP.coin.symbol, b = (ST.coin?.symbol || 'BTC').toUpperCase();
    const sameTicker = a === b;
    const label = `COMPARE · ${a}${sameTicker ? ' (vs)' : ''}: ${pct(cmpPct)} | ${b}${sameTicker ? ' (main)' : ''}: ${pct(mainPct)}`;
    ctx.font = '700 10px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    const tw = Math.min(ctx.measureText(label).width + 18, Math.max(40, W - PAD_L - PAD_R - 16));
    const bx = PAD_L + 8, by = PAD_T + 26;
    ctx.fillStyle = isLight ? 'rgba(255,255,255,0.9)' : 'rgba(13,22,40,0.88)';
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, tw, 20, 5); else ctx.rect(bx, by, tw, 20);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = lineCol;
    ctx.textAlign = 'left';
    ctx.fillText(label, bx + 9, by + 13, tw - 18);
    ctx.restore();
  }

  /* ══════════════════ 8. DEEP LINKS & CHART SNAPSHOT PNG ══════════════════ */
  function buildShareUrl(overrides = {}) {
    const base = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    const coinVal = overrides.coin !== undefined ? overrides.coin : (ST.coin?.id || '');
    const tfVal = overrides.tf !== undefined ? overrides.tf : (ST.tf || '30');
    const patVal = overrides.patterns !== undefined ? overrides.patterns : (ST.showPatterns ? '1' : null);
    const cmpVal = overrides.compare !== undefined ? overrides.compare : (CMP.coin?.id || null);

    if (coinVal) params.set('coin', coinVal);
    if (tfVal) params.set('tf', tfVal);
    if (patVal) params.set('patterns', patVal);
    if (cmpVal) params.set('compare', cmpVal);
    if (overrides.daily) params.set('daily', overrides.daily);
    if (overrides.mcap) params.set('mcap', overrides.mcap);
    if (overrides.tab) params.set('tab', overrides.tab);

    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function syncUrlParams() {
    try {
      if (!window.history || !window.history.replaceState) return;
      const params = new URLSearchParams();
      if (ST.coin?.id) params.set('coin', ST.coin.id);
      if (ST.tf) params.set('tf', ST.tf);
      if (ST.showPatterns) params.set('patterns', '1');
      if (CMP.coin?.id) params.set('compare', CMP.coin.id);
      const next = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, '', next);
    } catch (e) {}
  }

  function copyShareDeepLink() {
    const url = buildShareUrl();
    copyText(url, '🔗 Chart Link Copied!', 'Send to friends — opens directly on this token & timeframe.');
  }

  async function applyDeepLinksOnBoot() {
    try {
      const qs = new URLSearchParams(window.location.search);
      if (![...qs.keys()].length) return;

      const tf = qs.get('tf');
      if (tf && ['1', '7', '30', '90', '365', '1825', 'max'].includes(tf)) {
        ST.tf = tf;
        document.querySelectorAll('.tf').forEach(b => {
          const oc = b.getAttribute('onclick') || '';
          b.classList.toggle('on', oc.includes(`'${tf}'`));
        });
      }

      const patterns = qs.get('patterns');
      if (patterns === '1' && !ST.showPatterns && typeof togglePatternScanner === 'function') {
        togglePatternScanner();
      }

      const coinQ = qs.get('coin');
      if (coinQ) {
        const meta = resolveTokenMeta(coinQ);
        if (meta && (!ST.coin || ST.coin.id !== meta.id)) {
          if (typeof selectCoin === 'function') {
            await selectCoin(meta.id, meta.name, meta.symbol, meta.image || '', meta.price || 0, meta.mcap || 0);
          }
          if (window.innerWidth <= 768 && typeof showMobileChartView === 'function') {
            showMobileChartView();
          }
        }
      }

      const cmpQ = qs.get('compare');
      if (cmpQ) {
        const cMeta = resolveCompareId(cmpQ);
        if (cMeta) setCompareCoin(cMeta.id, cMeta.name, cMeta.symbol);
        else notify('Comparison unavailable', 'The exact asset from this link is not in the available list.', 'warn', 2600);
      }

      const tab = qs.get('tab');
      if (tab && ['markets', 'portfolio', 'learn', 'chart'].includes(tab) && typeof showTab === 'function') {
        showTab(tab);
      }

      if (qs.get('daily') === '1' && typeof openTimeTravelGame === 'function') {
        setTimeout(() => openTimeTravelGame('daily'), 350);
      }

      const mcap = qs.get('mcap');
      if (mcap && mcap.includes(':')) {
        const [a, b] = mcap.split(':');
        setTimeout(() => openMcapWhatIfModal(a, b), 350);
      }
    } catch (e) {
      console.warn('Deep link parse notice:', e);
    }
  }

  function openChartSnapshotModal() {
    const modal = document.getElementById('snapshotModal');
    if (!modal) return;
    const linkIn = document.getElementById('snapLinkIn');
    if (linkIn) linkIn.value = buildShareUrl();
    renderChartSnapshotCanvas();
    modal.classList.remove('hide');
    const body = modal.querySelector('.pnl-body');
    if (body) body.scrollTop = 0;
  }

  function closeChartSnapshotModal() {
    document.getElementById('snapshotModal')?.classList.add('hide');
  }

  function renderChartSnapshotCanvas() {
    const out = document.getElementById('snapshotCanvas');
    if (!out) return;
    const ctx = out.getContext('2d');
    const W = out.width, H = out.height;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    // Background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    if (isLight) {
      bg.addColorStop(0, '#f8fafc');
      bg.addColorStop(1, '#e2e8f0');
    } else {
      bg.addColorStop(0, '#050810');
      bg.addColorStop(1, '#0b1426');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Header Bar
    ctx.fillStyle = isLight ? '#ffffff' : '#0d1628';
    ctx.fillRect(0, 0, W, 94);
    ctx.strokeStyle = isLight ? '#cbd5e1' : '#1a2d4a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 94); ctx.lineTo(W, 94); ctx.stroke();

    // Coin Title & Live Price
    const sym = (ST.coin?.symbol || 'BTC').toUpperCase();
    const name = ST.coin?.name || 'Bitcoin';
    const priceStr = document.getElementById('chPrice')?.textContent || ('$' + fmtPrice(ST.coin?.price || 0));
    const badgeStr = document.getElementById('chBadge')?.textContent || '';
    const isPos = !badgeStr.includes('-');

    ctx.fillStyle = isLight ? '#0f1b2d' : '#e0eeff';
    ctx.font = '900 28px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${name} (${sym}/USD)`, 32, 46);

    ctx.fillStyle = isLight ? '#0284c7' : '#7DB0FF';
    ctx.font = '700 24px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    ctx.fillText(priceStr, 32, 78);

    if (badgeStr && badgeStr !== '—') {
      ctx.fillStyle = isPos ? (isLight ? '#059669' : '#3FB950') : (isLight ? '#e11d48' : '#F05252');
      ctx.font = '700 18px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
      ctx.fillText(badgeStr, 260, 77);
    }

    // Active Tags Right-Aligned
    const tags = [`TF: ${(ST.tf || '30').toUpperCase()}`];
    if (ST.inds && ST.inds.size) tags.push([...ST.inds].map(x => x.toUpperCase()).join('+'));
    if (CMP.coin) tags.push(`VS ${CMP.coin.symbol}`);
    if (ST.showPatterns && window._latestActivePattern?.name) tags.push(window._latestActivePattern.name);
    ctx.textAlign = 'right';
    ctx.fillStyle = isLight ? '#0369a1' : '#7DB0FF';
    ctx.font = '900 18px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    ctx.fillText('TOKEN-TOKENS', W - 32, 40);
    ctx.fillStyle = isLight ? '#475569' : '#7a9cc0';
    ctx.font = '600 13px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    ctx.fillText(tags.join('  ·  '), W - 32, 66);
    ctx.fillText(new Date().toUTCString().replace('GMT', 'UTC'), W - 32, 84);

    // Chart Canvas Composite
    const priceC = document.getElementById('priceCanvas');
    const volC = document.getElementById('volCanvas');
    const chartTop = 108, chartH = 548, chartPad = 24, chartW = W - chartPad * 2;
    ctx.fillStyle = isLight ? '#ffffff' : '#060a14';
    ctx.strokeStyle = isLight ? '#cbd5e1' : '#1a2d4a';
    ctx.lineWidth = 1.5;
    ctx.fillRect(chartPad, chartTop, chartW, chartH);
    ctx.strokeRect(chartPad, chartTop, chartW, chartH);

    if (priceC && priceC.width > 0 && priceC.height > 0) {
      const hasVol = volC && volC.style.display !== 'none' && volC.width > 0 && volC.height > 0;
      const pTargetH = hasVol ? Math.round(chartH * 0.82) : chartH;
      ctx.drawImage(priceC, chartPad, chartTop, chartW, pTargetH);
      if (hasVol) {
        ctx.drawImage(volC, chartPad, chartTop + pTargetH, chartW, chartH - pTargetH);
      }
    }

    // Footer Watermark
    ctx.fillStyle = isLight ? '#0f1b2d' : '#7a9cc0';
    ctx.font = '700 14px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    ctx.textAlign = 'left';
    ctx.fillText('🌐 https://token-tokens.org  ·  Real-Time Crypto Intelligence by HattyHats', 32, H - 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = isLight ? '#64748b' : '#4a6b90';
    ctx.fillText('Live Terminal Snapshot · Educational Tool', W - 32, H - 24);
  }

  function downloadChartSnapshot() {
    const canvas = document.getElementById('snapshotCanvas');
    if (!canvas) return;
    const sym = (ST.coin?.symbol || 'BTC').toLowerCase();
    const a = document.createElement('a');
    a.download = `token-tokens-${sym}-${ST.tf || '30d'}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    notify('💾 Snapshot Saved', `Downloaded ${sym.toUpperCase()} high-res PNG chart.`, 'success', 2400);
  }

  function copyChartSnapshot() {
    const canvas = document.getElementById('snapshotCanvas');
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          notify('📋 Image Copied!', 'Paste your chart snapshot directly into X, Discord, or iMessage!', 'success', 2800);
          return;
        }
      } catch (e) {}
      downloadChartSnapshot();
    }, 'image/png');
  }

  function nativeShareChartSnapshot() {
    const canvas = document.getElementById('snapshotCanvas');
    const url = buildShareUrl();
    const sym = (ST.coin?.symbol || 'BTC').toUpperCase();
    if (!canvas || !navigator.share) {
      copyShareDeepLink();
      return;
    }
    canvas.toBlob(async (blob) => {
      try {
        const file = blob ? new File([blob], `token-tokens-${sym.toLowerCase()}.png`, { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: `${sym} Live Chart — Token-Tokens`, text: `Check out this ${sym} chart on Token-Tokens!`, url, files: [file] });
        } else {
          await navigator.share({ title: `${sym} Live Chart — Token-Tokens`, text: `Check out this ${sym} chart on Token-Tokens!`, url });
        }
      } catch (e) {
        if (e && e.name !== 'AbortError') copyShareDeepLink();
      }
    }, 'image/png');
  }

  /* ══════════════════ 9. MARKET CAP WHAT-IF CALCULATOR ══════════════════ */
  let _lastMcapCalc = null;

  function openMcapWhatIfModal(tokenA, tokenB) {
    populateCoinDatalists();
    const modal = document.getElementById('mcapModal');
    if (!modal) return;
    const inA = document.getElementById('mcapTokenAIn');
    const inB = document.getElementById('mcapTokenBIn');
    const defaultA = tokenA || (ST.coin?.symbol && ST.coin.symbol.toUpperCase() !== 'BTC' ? ST.coin.symbol.toUpperCase() : 'SOL');
    const defaultB = tokenB || 'BTC';
    if (inA) inA.value = defaultA;
    if (inB) inB.value = defaultB;
    modal.classList.remove('hide');
    const body = modal.querySelector('.mcap-body');
    if (body) body.scrollTop = 0;
    computeMcapWhatIf();
  }

  function closeMcapWhatIfModal() {
    document.getElementById('mcapModal')?.classList.add('hide');
  }

  function setMcapToken(which, idOrSym) {
    const meta = resolveTokenMeta(idOrSym);
    const val = meta ? meta.symbol : idOrSym.toUpperCase();
    const el = document.getElementById(which === 'A' ? 'mcapTokenAIn' : 'mcapTokenBIn');
    if (el) el.value = val;
    computeMcapWhatIf();
  }

  function swapMcapTokens() {
    const inA = document.getElementById('mcapTokenAIn');
    const inB = document.getElementById('mcapTokenBIn');
    if (!inA || !inB) return;
    const tmp = inA.value;
    inA.value = inB.value;
    inB.value = tmp;
    computeMcapWhatIf();
  }

  function computeMcapWhatIf() {
    const card = document.getElementById('mcapResultCard');
    if (!card) return;
    const qA = document.getElementById('mcapTokenAIn')?.value || '';
    const qB = document.getElementById('mcapTokenBIn')?.value || '';
    const a = resolveTokenMeta(qA);
    const b = resolveTokenMeta(qB);

    if (!a || !b) {
      card.innerHTML = '<div style="color:var(--text3);font-family:var(--font-mono);font-size:.76rem;">Pick two tokens above (e.g. SOL and BTC) to compare market caps.</div>';
      _lastMcapCalc = null;
      return;
    }

    const pA = a.price || 0;
    const mA = a.mcap || (typeof getCoinMcap === 'function' ? getCoinMcap(a) : 0);
    const mB = b.mcap || (typeof getCoinMcap === 'function' ? getCoinMcap(b) : 0);

    if (!pA || !mA || !mB) {
      card.innerHTML = `<div style="color:var(--text2);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.76rem;">
        Market cap data still loading for <b>${safeEsc(a.symbol)}</b> or <b>${safeEsc(b.symbol)}</b> — pick a major token or wait a second for live tickers!
      </div>`;
      _lastMcapCalc = null;
      return;
    }

    const mult = mB / mA;
    const targetP = pA * mult;
    const isUp = mult >= 1;
    const multStr = mult >= 10 ? mult.toFixed(1) + '×' : mult.toFixed(2) + '×';
    const pctDiff = (mult - 1) * 100;
    const maxM = Math.max(mA, mB);
    const wA = Math.max(3, (mA / maxM) * 100);
    const wB = Math.max(3, (mB / maxM) * 100);
    const val1k = 1000 * mult;

    _lastMcapCalc = { a, b, pA, mA, mB, mult, multStr, targetP, val1k };

    card.innerHTML = `
      <div class="mcap-big-line">
        If <b>${safeEsc(a.name)} (${safeEsc(a.symbol)})</b> had <b>${safeEsc(b.name)}'s (${safeEsc(b.symbol)})</b> market cap, 1 ${safeEsc(a.symbol)} would be worth:
      </div>
      <div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:6px;">
        <span class="mcap-big-price">$${fmtPrice(targetP)}</span>
        <span class="mcap-mult-badge${isUp ? '' : ' down'}">${multStr} (${pctDiff >= 0 ? '+' : ''}${pctDiff.toFixed(0)}%)</span>
      </div>
      <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.74rem;color:var(--text2);">
        Current ${safeEsc(a.symbol)}: <b>$${fmtPrice(pA)}</b> &nbsp;·&nbsp; $1,000 today → <b style="color:${isUp ? 'var(--green)' : 'var(--red)'};">$${fmtPrice(val1k)}</b>
      </div>
      <div class="mcap-bar-row">
        <div style="display:flex;justify-content:space-between;"><span>${safeEsc(a.symbol)} MCap</span><span>$${fmtLarge(mA)}</span></div>
        <div class="mcap-bar-track"><div class="mcap-bar-fill" style="width:${wA.toFixed(1)}%;background:var(--accent);"></div></div>
      </div>
      <div class="mcap-bar-row">
        <div style="display:flex;justify-content:space-between;"><span>${safeEsc(b.symbol)} MCap</span><span>$${fmtLarge(mB)}</span></div>
        <div class="mcap-bar-track"><div class="mcap-bar-fill" style="width:${wB.toFixed(1)}%;background:var(--accent2);"></div></div>
      </div>`;
  }

  function copyMcapShareText() {
    if (!_lastMcapCalc) return;
    const { a, b, targetP, multStr, val1k } = _lastMcapCalc;
    const link = buildShareUrl({ mcap: `${a.id}:${b.id}`, coin: null, tf: null, patterns: null, compare: null });
    const txt = `⚖️ Market Cap What-If: If ${a.symbol} reached ${b.symbol}'s market cap, 1 ${a.symbol} = $${fmtPrice(targetP)} (${multStr}) — $1,000 today would be $${fmtPrice(val1k)}!\nTry any coin 👉 ${link}`;
    copyText(txt, '📋 Summary Copied!', 'Shareable Market Cap What-If copied to clipboard.');
  }

  function copyMcapDeepLink() {
    if (!_lastMcapCalc) return;
    const { a, b } = _lastMcapCalc;
    const link = buildShareUrl({ mcap: `${a.id}:${b.id}`, coin: null, tf: null, patterns: null, compare: null });
    copyText(link, '🔗 What-If Link Copied!', `Direct link for ${a.symbol} vs ${b.symbol} copied.`);
  }

  /* ══════════════════ 10. TIME MACHINE WEEKLY DCA & FLEX CARD ══════════════════ */
  async function runTimeMachineDCA(startTs, displayDate, weeklyAmt, lookup) {
    if(!lookup?.current?.())return false;
    const {coin,current,now}=lookup;
    const sym=String(coin.symbol||'').toUpperCase();
    const day=86400000, week=7*day;
    let candles=[], source='';
    const exchangeAsset=typeof knownExchangeAsset==='function' && knownExchangeAsset(coin.id,sym);
    const dated=(rows)=>{
      const byTime=new Map();
      for(const item of rows||[]){
        const t=Number(item.t),c=Number(item.c);
        if(Number.isFinite(t)&&t>=startTs&&t<=now&&Number.isFinite(c)&&c>0)byTime.set(t,{t,c});
      }
      return [...byTime.values()].sort((a,b)=>a.t-b.t);
    };
    // At most six daily requests. Partial results stay labeled as partial;
    // these prices are not backfilled from an unrelated asset or day.
    if(exchangeAsset)try{
      const onExchange=await hasCoinbaseUSD(sym);
      if(!current())return false;
      if(onExchange){
        const nowSec=Math.floor(now/1000),startSec=Math.floor(startTs/1000);
        const span=290*86400;
        const batches=Math.min(6,Math.max(1,Math.ceil((nowSec-startSec)/span)));
        const requests=[];
        for(let i=0;i<batches;i++){
          const end=nowSec-i*span,beg=Math.max(startSec,end-span);
          if(end<=beg)break;
          const params=new URLSearchParams({granularity:'86400',start:new Date(beg*1000).toISOString(),end:new Date(end*1000).toISOString()});
          requests.push(fetchMarketRequest(`https://api.exchange.coinbase.com/products/${encodeURIComponent(sym)}-USD/candles?${params}`)
            .then(r=>r.ok?r.json():[]).catch(()=>[]));
        }
        const raw=(await Promise.all(requests)).flat();
        if(!current())return false;
        candles=dated(raw.filter(Array.isArray).filter(row=>Number(row[0])*1000+day<=now).map(row=>({t:Number(row[0])*1000,c:row[4]})));
        if(candles.length)source='Coinbase daily';
      }
    }catch(_){}

    if(!current())return false;
    if(candles.length<2&&exchangeAsset)try{
      const pair=KRAKEN_PAIRS[sym]||(sym==='BTC'?'XXBTZUSD':sym+'USD');
      const r=await fetchMarketRequest(`https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=10080`);
      if(r.ok){
        const j=await r.json();
        if(!current())return false;
        const key=Object.keys(j.result||{}).find(k=>k!=='last');
        const rows=j.result?.[key];
        if(Array.isArray(rows)){
          const weekly=dated(rows.slice(0,-1).map(row=>({t:Number(row[0])*1000,c:row[4]})));
          if(weekly.length>=2){candles=weekly;source='Kraken weekly closes';}
        }
      }
    }catch(_){}
    if(!current())return false;
    if(candles.length<2){
      candles=dated(lookup.candles);
      source='Loaded chart';
    }
    if(candles.length<2)return false;

    // Use the first available bar IN each scheduled week. Never purchase
    // before the requested start or borrow data from a later week.
    let i=0,buys=0,totalCoins=0,firstBuy=null,lastBuy=null;
    const weeks=Math.ceil((candles.at(-1).t+1-startTs)/week);
    for(let n=0;n<weeks;n++){
      const from=startTs+n*week,to=from+week;
      while(i<candles.length&&candles[i].t<from)i++;
      const item=candles[i];
      if(!item||item.t>=to)continue;
      totalCoins+=weeklyAmt/item.c;
      buys++;
      firstBuy??=item.t;
      lastBuy=item.t;
    }
    if(buys<2||!(totalCoins>0))return false;

    const fresh=lookup.currentQuote;
    const lastMark=candles.at(-1);
    const endPrice=fresh?.price>0?fresh.price:lastMark.c;
    const valuation=fresh?.price>0?'at the latest quote':'as of '+tmDateLabel(lastMark.t);
    const invested=weeklyAmt*buys;
    const avgEntry=invested/totalCoins,currentVal=totalCoins*endPrice,pnlUSD=currentVal-invested;
    const pnlPct=pnlUSD/invested*100,pctClass=pnlPct>=0?'pos':'neg';
    const throughNow=Math.floor((now-startTs)/week)+1;
    const missing=Math.max(0,throughNow-buys);
    const coverage='Price coverage: '+tmDateLabel(firstBuy)+'–'+tmDateLabel(lastBuy)+' (UTC)'
      +(missing?' · '+missing+' week'+(missing===1?'':'s')+' without a usable price':'');
    if(!current())return false;

    window._lastTMResult={
      mode:'dca',symbol:coin.symbol||sym,name:coin.name||sym,
      dateStr:`Weekly practice from ${displayDate} (${buys} buys; ${valuation})`,
      entryPrice:avgEntry,exitPrice:endPrice,invested,currentVal,pnlPct,pnlUSD
    };
    const res=document.getElementById('tmResult');
    if(res){
      res.innerHTML=`
        <span class="tm-r-coin">${safeEsc(coin.name||sym)} <span style="color:var(--text3);font-size:.7rem;">WEEKLY PRACTICE</span></span>
        <span class="tm-r-date">${buys} buys ($${fmtPrice(weeklyAmt)}/week)</span>
        <span class="tm-r-whatif">💵 $${fmtPrice(invested)} simulated → <strong class="${pctClass}">$${fmtPrice(currentVal)}</strong> ${safeEsc(valuation)} <span class="tm-r-change ${pctClass}">(${pnlPct>=0?'+':''}${pnlPct.toFixed(2)}%)</span></span>
        <span class="tm-r-note">Avg. entry: $${fmtPrice(avgEntry)} · ${safeEsc(source)}</span>
        <span class="tm-r-note">${safeEsc(coverage)}</span>
        <button type="button" class="tm-share-btn" onclick="shareTimeMachineCard()">📸 Flex Card</button>`;
      res.classList.add('show');
    }
    return true;
  }

  function shareTimeMachineCard() {
    const r = window._lastTMResult;
    if (!r || typeof openPnLModal !== 'function') return;
    openPnLModal({
      id: 'tm-' + Date.now(),
      symbol: (r.symbol || 'BTC').toUpperCase(),
      name: `${r.name || r.symbol} (${r.mode === 'dca' ? 'Weekly DCA' : 'Time Machine'})`,
      side: 'long',
      entryPrice: r.entryPrice,
      exitPrice: r.exitPrice,
      pnlPct: r.pnlPct,
      pnlUSD: r.pnlUSD,
      amountUSD: r.invested
    });
  }

  /* ══════════════════ 11. COMMAND PALETTE (/ or Cmd+K) ══════════════════ */
  let _cmdItems = [];
  let _cmdActiveIdx = 0;

  function openCommandPalette() {
    const modal = document.getElementById('cmdPaletteModal');
    if (!modal) return;
    closeShareMenu();
    closeComparePopover();
    modal.classList.remove('hide');
    const inp = document.getElementById('cmdInput');
    if (inp) {
      inp.value = '';
      setTimeout(() => inp.focus(), 20);
    }
    renderCommandPalette('');
  }

  function closeCommandPalette() {
    document.getElementById('cmdPaletteModal')?.classList.add('hide');
  }

  function buildCommandCatalog() {
    const items = [];
    // Workspaces & Viral Tools
    const tools = [
      { group: 'Workspaces & Tools', label: '🌐 Open Live Markets Explorer', sub: 'Real-time streaming prices & 18,000+ tokens', keys: 'markets explorer scanner list browse live', run: () => showTab('markets') },
      { group: 'Workspaces & Tools', label: '◧ Toggle Left Tokens Sidebar (W)', sub: UI_PREFS.leftCollapsed ? 'Currently Hidden' : 'Currently Visible', keys: 'sidebar watchlist tokens collapse minimize hide show left', run: () => { showTab('chart'); toggleLeftSidebar(); } },
      { group: 'Workspaces & Tools', label: '⛶ Toggle Focus Chart Mode (Z)', sub: UI_PREFS.focusMode ? 'Currently Active' : 'Full-screen distraction-free chart', keys: 'focus zen fullscreen maximize chart clean', run: () => { showTab('chart'); toggleFocusMode(); } },
      { group: 'Workspaces & Tools', label: '💼 Open My Holdings (Private Portfolio)', sub: 'Track real holdings locally', keys: 'portfolio holdings wallet tracker balance', run: () => { showTab('portfolio'); setPortfolioSubTab('holdings'); } },
      { group: 'Workspaces & Tools', label: '🎮 Open Paper Trading Dashboard', sub: '$10K sim, equity curve & badges', keys: 'paper trading sim badges rank equity', run: () => { showTab('portfolio'); setPortfolioSubTab('paper'); } },
      { group: 'Workspaces & Tools', label: '🔥 Play Daily Mystery Chart', sub: 'Today’s blind historical challenge', keys: 'daily mystery chart game wordle time travel', run: () => openTimeTravelGame('daily') },
      { group: 'Workspaces & Tools', label: '⚖️ Market Cap What-If Calculator', sub: 'Compare token prices at equal MCap', keys: 'market cap mcap what if calculator compare', run: () => openMcapWhatIfModal() },
      { group: 'Workspaces & Tools', label: '📸 Chart Snapshot PNG & Direct Link', sub: 'Export branded high-res chart image', keys: 'snapshot screenshot png share link copy', run: () => { showTab('chart'); openChartSnapshotModal(); } },
      { group: 'Workspaces & Tools', label: '📖 Chart Pattern Cheat Sheet', sub: '12 trading patterns & rules', keys: 'pattern guide cheat sheet bible learn', run: () => openPatternGuideModal() },
      { group: 'Workspaces & Tools', label: '📚 Open Chart Reading Academy', sub: 'Interactive lessons & checklist', keys: 'learn academy tutorial checklist', run: () => showTab('learn') },
      { group: 'Workspaces & Tools', label: '☀ / ☾ Toggle Light / Dark Theme', sub: 'Switch terminal color mode', keys: 'theme light dark mode toggle', run: () => toggleTheme() },
      { group: 'Workspaces & Tools', label: '⚙ Open Settings & Backup', sub: 'Export or import JSON backup', keys: 'settings export import json reset', run: () => openSettings() }
    ];
    tools.forEach(t => items.push(t));

    // Timeframes
    [['1', '1D'], ['7', '7D'], ['30', '30D'], ['90', '90D'], ['365', '1Y'], ['1825', '5Y'], ['max', 'MAX']].forEach(([val, lbl]) => {
      items.push({
        group: 'Timeframes',
        label: `⏱ Switch Chart to ${lbl}`,
        sub: `Timeframe ${lbl}`,
        keys: `tf timeframe ${lbl.toLowerCase()} ${val}`,
        run: () => {
          showTab('chart');
          const btn = Array.from(document.querySelectorAll('.tf')).find(b => (b.getAttribute('onclick') || '').includes(`'${val}'`));
          if (btn && typeof setTF === 'function') setTF(btn, val);
        }
      });
    });

    // Indicators & Pattern Scanner
    [
      ['ma', 'MA(20) Moving Average'],
      ['ema', 'EMA(50) Exponential MA'],
      ['bb', 'Bollinger Bands'],
      ['vwap', 'VWAP'],
      ['rsi', 'RSI(14) Oscillator'],
      ['macd', 'MACD (12,26,9)']
    ].forEach(([key, lbl]) => {
      items.push({
        group: 'Indicators',
        label: `📈 Toggle ${lbl}`,
        sub: ST.inds?.has(key) ? 'Currently ON' : 'Currently OFF',
        keys: `indicator ${key} ${lbl.toLowerCase()}`,
        run: () => { showTab('chart'); if (typeof toggleInd === 'function') toggleInd(key); }
      });
    });
    items.push({
      group: 'Indicators',
      label: '🎯 Toggle AI Pattern Scanner',
      sub: ST.showPatterns ? 'Currently ON' : 'Currently OFF',
      keys: 'pattern scanner ai bullish bearish setup',
      run: () => { showTab('chart'); if (typeof togglePatternScanner === 'function') togglePatternScanner(); }
    });

    // Tokens
    getTickerPool().sort((a, b) => (a.rank || 9999) - (b.rank || 9999)).slice(0, 180).forEach(t => {
      items.push({
        group: 'Tokens',
        label: `🪙 ${t.name} (${t.symbol})`,
        sub: t.price > 0 ? `$${fmtPrice(t.price)}${t.change != null ? ` · ${t.change >= 0 ? '+' : ''}${t.change.toFixed(1)}%` : ''}` : 'Open chart',
        keys: `${t.symbol.toLowerCase()} ${t.name.toLowerCase()} ${t.id.toLowerCase()}`,
        run: () => openMarketCoinChart(t.id, t.name, t.symbol, t.image || '', t.price || 0, t.mcap || 0)
      });
    });
    return items;
  }

  function renderCommandPalette(query) {
    const q = String(query || '').trim().toLowerCase();
    const all = buildCommandCatalog();
    if (!q) {
      // Curated defaults: top 6 tools + top 6 coins
      const tools = all.filter(x => x.group === 'Workspaces & Tools').slice(0, 6);
      const coins = all.filter(x => x.group === 'Tokens').slice(0, 8);
      _cmdItems = [...coins, ...tools];
    } else {
      const scored = [];
      all.forEach(item => {
        const hay = `${item.label.toLowerCase()} ${item.keys}`;
        const idx = hay.indexOf(q);
        if (idx >= 0) {
          const boost = item.keys.startsWith(q) ? 0 : (item.group === 'Tokens' ? 1 : 2);
          scored.push({ item, score: boost * 100 + idx });
        }
      });
      scored.sort((a, b) => a.score - b.score);
      _cmdItems = scored.slice(0, 18).map(s => s.item);
    }
    _cmdActiveIdx = 0;
    paintCommandPaletteList();
  }

  function paintCommandPaletteList() {
    const list = document.getElementById('cmdList');
    if (!list) return;
    if (!_cmdItems.length) {
      list.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text3);font-family:var(--font-mono);font-size:.76rem;">No matching coin or command.</div>';
      return;
    }
    let lastGroup = '';
    let html = '';
    _cmdItems.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        html += `<div class="cmd-group-lbl">${safeEsc(item.group)}</div>`;
      }
      html += `<div class="cmd-item${idx === _cmdActiveIdx ? ' active' : ''}" data-cmd-idx="${idx}" onclick="execCommandItem(${idx})">
        <span>${safeEsc(item.label)}</span>
        <span class="cmd-item-sub">${safeEsc(item.sub || '')}</span>
      </div>`;
    });
    list.innerHTML = html;
    const activeEl = list.querySelector('.cmd-item.active');
    if (activeEl && activeEl.scrollIntoView) activeEl.scrollIntoView({ block: 'nearest' });
  }

  function handleCommandPaletteKey(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (_cmdItems.length) { _cmdActiveIdx = (_cmdActiveIdx + 1) % _cmdItems.length; paintCommandPaletteList(); }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (_cmdItems.length) { _cmdActiveIdx = (_cmdActiveIdx - 1 + _cmdItems.length) % _cmdItems.length; paintCommandPaletteList(); }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      execCommandItem(_cmdActiveIdx);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeCommandPalette();
    }
  }

  function execCommandItem(idx) {
    const item = _cmdItems[idx];
    if (!item) return;
    closeCommandPalette();
    try { item.run(); } catch (e) { console.warn('Command palette exec notice:', e); }
  }

  /* ══════════════════ 12. SETTINGS JSON IMPORT ══════════════════ */
  function triggerImportData() {
    document.getElementById('smImportFile')?.click();
  }

  function validateImportedState(base) {
    if(!base||typeof base!=='object'||Array.isArray(base))throw Error('Invalid workspace backup.');
    const out={};
    const coin=c=>{if(!c||typeof c.id!=='string'||!c.id||c.id.length>160||typeof c.symbol!=='string'||!c.symbol||c.symbol.length>40||typeof c.name!=='string'||c.name.length>300)throw Error('Invalid asset in backup.');return {id:c.id,symbol:c.symbol,name:c.name,image:safeHref(c.image)};};
    const coins=list=>{if(!Array.isArray(list)||list.length>2000)throw Error('Invalid watchlist.');return list.map(coin);};
    if(Object.hasOwn(base,'wl'))out.wl=coins(base.wl);
    if(Object.hasOwn(base,'watchlists')){
      if(!base.watchlists||typeof base.watchlists!=='object'||Array.isArray(base.watchlists)||Object.keys(base.watchlists).length>200)throw Error('Invalid watchlists.');
      out.watchlists=Object.fromEntries(Object.entries(base.watchlists).map(([k,v])=>{if(!k||k.length>100)throw Error('Invalid watchlist name.');return [k,coins(v)];}));
    }
    if(Object.hasOwn(base,'activeWlName')){if(typeof base.activeWlName!=='string')throw Error('Invalid active watchlist.');out.activeWlName=base.activeWlName;}
    if(Object.hasOwn(base,'coin'))out.coin=coin(base.coin);
    if(Object.hasOwn(base,'tf')){if(!['1','7','30','90','365','1825','max'].includes(String(base.tf)))throw Error('Invalid chart timeframe.');out.tf=String(base.tf);}
    if(Object.hasOwn(base,'ct')){if(!['line','candle'].includes(base.ct))throw Error('Invalid chart style.');out.ct=base.ct;}
    if(Object.hasOwn(base,'inds')){if(!Array.isArray(base.inds)||base.inds.some(i=>!['ma','ema','bb','vwap','rsi','macd'].includes(i)))throw Error('Invalid chart indicators.');out.inds=base.inds;}
    if(typeof base.showPatterns==='boolean')out.showPatterns=base.showPatterns;
    if(['dark','light'].includes(base.theme))out.theme=base.theme;
    if(typeof base.drawColor==='string'&&/^#[0-9a-f]{6}$/i.test(base.drawColor))out.drawColor=base.drawColor;
    if(Object.hasOwn(base,'alerts')){
      if(!Array.isArray(base.alerts)||base.alerts.length>5000||base.alerts.some(a=>!a||!Number.isSafeInteger(a.id)||typeof a.coinId!=='string'||!a.coinId||typeof a.symbol!=='string'||!['above','below'].includes(a.dir)||!Number.isFinite(a.price)||a.price<=0))throw Error('Invalid price alerts.');
      out.alerts=base.alerts.map(a=>({...a,active:!!a.active,triggered:!!a.triggered}));
    }
    const drawings=list=>{
      if(!Array.isArray(list)||list.length>20000)throw Error('Invalid drawings.');
      const point=p=>p&&Number.isFinite(p.gi)&&Number.isFinite(p.price);
      if(list.some(d=>!d||!['line','hline','ray','rect','fib','note'].includes(d.type)||!point(d.p1)||(d.type!=='hline'&&d.type!=='note'&&!point(d.p2))||typeof d.color!=='string'||!/^#[0-9a-f]{6}$/i.test(d.color)||(d.type==='note'&&typeof d.text!=='string')))throw Error('Invalid drawing record.');
      return list;
    };
    if(Object.hasOwn(base,'drawings'))out.drawings=drawings(base.drawings);
    if(Object.hasOwn(base,'drawingsByCoin')){
      if(!base.drawingsByCoin||typeof base.drawingsByCoin!=='object'||Array.isArray(base.drawingsByCoin))throw Error('Invalid drawing folders.');
      out.drawingsByCoin=Object.fromEntries(Object.entries(base.drawingsByCoin).map(([k,v])=>[k,drawings(v)]));
    }
    return out;
  }
  async function handleImportDataFile(input) {
    const file=input?.files?.[0];if(!file)return;
    try{
      if(file.size>10*1024*1024)throw Error('Backup exceeds the 10 MB safety limit.');
      const parsed=JSON.parse(await file.text());
      if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid backup.');
      const base=validateImportedState(parsed), entries=[];
      // Validate every included section before touching existing storage.
      if(Object.hasOwn(parsed,'holdings'))entries.push([HOLDINGS_KEY,JSON.stringify(validateHoldings(parsed.holdings))]);
      if(Object.hasOwn(parsed,'savedChartViews'))entries.push([TTChartViews.key,JSON.stringify(TTChartViews.validateBackup(parsed.savedChartViews))]);
      if(Object.hasOwn(parsed,'dailyChallenge')){
        const d=parsed.dailyChallenge;if(!d||typeof d!=='object'||Array.isArray(d)||('history'in d&&(!d.history||typeof d.history!=='object'||Array.isArray(d.history))))throw Error('Invalid daily challenge data.');
        entries.push([DAILY_KEY,JSON.stringify(d)]);
      }
      if(Object.hasOwn(parsed,'paperTrading')){
        if(!parsed.paperTrading||typeof parsed.paperTrading!=='object'||Array.isArray(parsed.paperTrading))throw Error('Invalid practice wallet.');
        if(Object.keys(parsed.paperTrading).length){
          const wallet=readPaperWallet(JSON.stringify(parsed.paperTrading));
          if(wallet.positions.length>3||wallet.history.length>10000)throw Error('Invalid practice ledger size.');
          entries.push([PAPER_WALLET_KEY,JSON.stringify({...wallet,position:wallet.positions[0]||null})]);
        }
      }
      if(!Object.keys(base).length&&!entries.length)throw Error('No recognized backup sections.');
      if(!confirm('Restore the included Token-Tokens data? This replaces those saved sections on this device. Sections absent from an older backup stay unchanged.'))return;
      await ttStateQueue;
      await ttWithLocks([LS_KEY,HOLDINGS_KEY,TTChartViews.key,PAPER_WALLET_KEY,DAILY_KEY],()=>{
        const writes=[];
        if(Object.keys(base).length){
          const raw=localStorage.getItem(LS_KEY);
          let previous;
          try{previous=raw?ttCanonicalState(JSON.parse(raw)):ttStateSnapshot();}catch{previous=ttStateSnapshot();}
          const next={...previous,...base};
          if(base.wl&&!base.watchlists){next.watchlists=ttMap(previous.watchlists);next.activeWlName=base.activeWlName||'Main';next.watchlists[next.activeWlName]=base.wl;}
          if(base.drawings&&!base.drawingsByCoin){next.drawingsByCoin=ttMap(previous.drawingsByCoin);next.drawingsByCoin[(base.coin||previous.coin)?.id||'bitcoin']=base.drawings;}
          writes.push([LS_KEY,JSON.stringify(ttCanonicalState(next))]);
        }
        // Write the paper wallet last: no partial wallet replacement when another section fails.
        writes.push(...entries.filter(([k])=>k!==PAPER_WALLET_KEY),...entries.filter(([k])=>k===PAPER_WALLET_KEY));
        ttWriteBundle(writes);
        ++ttStateGeneration;
      });
      if(Object.keys(base).length)loadState();
      refreshPaperWallet();initPaperTrading();renderWLTabs();renderWL({});renderAlerts();renderPortfolioWorkspace();
      if(Object.keys(base).length&&ST.coin?.id)await selectCoin(ST.coin.id,ST.coin.name,ST.coin.symbol,ST.coin.image);
      if(!document.getElementById('settingsModal')?.classList.contains('hide'))openSettings();
      notify('Backup restored','All included sections were saved.','success',3500);
    }catch(error){notify('Import failed',error?.message||'The backup could not be read.','warn',4500);}
    finally{input.value='';}
  }

  /* ══════════════════ BOOTSTRAP ══════════════════ */
  async function initV10Features() {
    loadUIPrefs();
    loadHoldings();
    renderWLTabs();
    populateCoinDatalists();

    // Click-outside handler for share, compare & portfolio token picker popovers
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#shareWrap')) closeShareMenu();
      if (!e.target.closest('#compareWrap')) closeComparePopover();
      if (!e.target.closest('#pfPickerWrap')) closePfTokenDropdown();
    });

    // Apply URL deep links (?coin=, ?tf=, ?patterns=1, ?compare=, ?tab=, ?daily=1, ?mcap=A:B)
    await applyDeepLinksOnBoot();

    // Refresh datalists once FallbackMarketEngine finishes loading
    if (typeof FallbackMarketEngine !== 'undefined' && typeof FallbackMarketEngine.loadTickers === 'function') {
      FallbackMarketEngine.loadTickers().then(() => {
        populateCoinDatalists();
        updateMarketsKpis();
      }).catch(() => {});
    }
  }

  /* ══════════════════ GLOBAL EXPORTS ══════════════════ */
  Object.assign(window, {
    initV10Features,
    toggleLeftSidebar,
    toggleFocusMode,
    toggleMiniCharts,
    toggleRightPanel,
    toggleShareMenu,
    closeShareMenu,
    toggleComparePopover,
    closeComparePopover,
    openCompareFromMenu,
    renderWLTabs,
    switchWatchlist,
    createWatchlistPrompt,
    deleteWatchlist,
    moveWLItem,
    loadMarketsWorkspace,
    refreshMarketsView,
    openMarketsWithCat,
    onMarketsSearch,
    onMarketsSort,
    onMarketsCat,
    mktGoPage,
    openMarketCoinChart,
    toggleStarWL,
    openMcapForCoin,
    onLiveMarketTick,
    onMarketsVisibilityChange,
    resubscribeLiveMarkets,
    setPortfolioSubTab,
    openPfTokenDropdown,
    closePfTokenDropdown,
    onPfTokenInput,
    handlePfTokenKey,
    selectPfToken,
    quickPickPortfolioToken,
    clearPfTokenInput,
    useLivePriceForHolding,
    updatePfFormPreview,
    editPortfolioHolding,
    cancelEditHolding,
    addPortfolioHolding,
    deletePortfolioHolding,
    onLivePortfolioTick,
    renderPortfolioWorkspace,
    tradeActivePattern,
    setTTGameMode,
    applyTTGameMode,
    onTTGameFinalized,
    copyDailyChallengeResult,
    filterCompareOptions,
    setCompareCoin,
    clearCompareCoin,
    onCoinChangedCompare,
    renderCompareOverlay,
    syncUrlParams,
    copyShareDeepLink,
    openChartSnapshotModal,
    closeChartSnapshotModal,
    downloadChartSnapshot,
    copyChartSnapshot,
    nativeShareChartSnapshot,
    openMcapWhatIfModal,
    closeMcapWhatIfModal,
    setMcapToken,
    swapMcapTokens,
    computeMcapWhatIf,
    copyMcapShareText,
    copyMcapDeepLink,
    runTimeMachineDCA,
    shareTimeMachineCard,
    openCommandPalette,
    closeCommandPalette,
    renderCommandPalette,
    handleCommandPaletteKey,
    execCommandItem,
    triggerImportData,
    handleImportDataFile
  });
})();
