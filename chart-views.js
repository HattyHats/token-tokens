/* Browser-local views, independent of watchlists, alerts, and provider data. */
(() => {
  'use strict';
  const key = 'token-tokens.saved-chart-views.v1';
  const trigger = document.getElementById('chartViewsBtn');
  if (!trigger) return;
  const duration = { '1':'1d', '7':'7d', '30':'30d', '90':'90d', '365':'1y', '1825':'5y', max:'MAX' };
  const indicators = ['ma', 'ema', 'bb', 'vwap', 'rsi', 'macd'];
  const dialog = document.createElement('dialog');
  dialog.id = 'chartViewsDialog';
  dialog.setAttribute('aria-labelledby', 'chartViewsTitle');
  dialog.innerHTML = `<div class="tt-views-body">
    <header><h2 id="chartViewsTitle">Saved chart views</h2><button type="button" id="chartViewsClose">Close</button></header>
    <p>Save the current coin, timeframe, style, indicators and Beginner view on this device. Views do not change your watchlists or save comparisons.</p>
    <p id="chartViewsCurrent"></p>
    <form id="chartViewsForm">
      <label for="chartViewsName">View name</label>
      <div><input id="chartViewsName" type="text" maxlength="48" required autocomplete="off" placeholder="e.g. ETH daily"><button type="submit">Save current view</button></div>
    </form>
    <p id="chartViewsStatus" role="status"></p>
    <ul id="chartViewsList"></ul>
  </div>`;
  document.body.append(dialog);
  const pick = (s) => dialog.querySelector(s);
  const list = pick('#chartViewsList');
  const form = pick('#chartViewsForm');
  const label = pick('#chartViewsName');
  const status = pick('#chartViewsStatus');
  let busy = false;
  let confirmAt = null;
  const clean = (s, n) => typeof s === 'string' ? s.trim().slice(0, n) : '';
  const button = (text, fn, aria) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (aria) b.setAttribute('aria-label', aria);
    b.onclick = fn;
    return b;
  };
  function validate(row) {
    if (!row || typeof row !== 'object') return null;
    const name = clean(row.name, 48);
    const coin = row.coin;
    const id = clean(coin?.id, 128);
    if (!name || !/^[a-z0-9][a-z0-9._:-]*$/i.test(id) || !Object.hasOwn(duration, row.tf)) return null;
    return {
      name, coin: { id, name: clean(coin.name, 100) || id, symbol: clean(coin.symbol, 32) || id },
      tf: String(row.tf), ct: row.ct === 'line' ? 'line' : 'candle',
      inds: indicators.filter(i => Array.isArray(row.inds) && row.inds.includes(i)),
      beginner: row.beginner === true
    };
  }
  window.TTChartViews = {
    key,
    validateBackup(raw) {
      if(!Array.isArray(raw)||raw.length>24)throw Error('Invalid saved chart views.');
      const names=new Set();
      return raw.map(row=>{const valid=validate(row);if(!valid||names.has(valid.name.toLowerCase()))throw Error('Invalid or duplicate chart view.');names.add(valid.name.toLowerCase());return valid;});
    }
  };
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(raw)) throw new TypeError('Invalid list');
      const names = new Set();
      return raw.slice(0, 24).map(validate).filter(row => {
        if (!row || names.has(row.name.toLowerCase())) return false;
        names.add(row.name.toLowerCase());
        return true;
      });
    } catch {
      status.textContent = 'Saved views could not be read from this browser.';
      return null;
    }
  }
  function write(rows) {
    try {
      localStorage.setItem(key, JSON.stringify(rows));
      return true;
    } catch {
      status.textContent = 'Changes could not be saved. Browser storage may be blocked or full.';
      return false;
    }
  }
  function state() {
    return ST.coin?.id && validate({
      name: 'Current', coin: ST.coin, tf: ST.tf, ct: ST.ct, inds: [...ST.inds], beginner: beginnerChartMode
    });
  }
  function summary(row) {
    const coin = row.coin.name === row.coin.symbol ? row.coin.name : `${row.coin.name} (${row.coin.symbol})`;
    return `${coin} · ${duration[row.tf]} · ${row.ct === 'line' ? 'Line' : 'Candles'}${row.beginner ? ' · Beginner' : ''}${row.inds.length ? ` · ${row.inds.map(i => i.toUpperCase()).join(', ')}` : ''}`;
  }
  async function remove(row) {
    if(busy)return;busy=true;
    try {
      await ttWithLocks([key],()=>{
        const rows=load();
        if(!rows||!rows.some(v=>v.name===row.name&&JSON.stringify(v)===JSON.stringify(row)))throw Error('View changed in another tab. Reopen the list.');
        if(!write(rows.filter(v=>v.name!==row.name)))throw Error('Could not save view removal.');
        confirmAt=null;status.textContent=`Deleted “${row.name}”.`;
      });
    } catch(err){status.textContent=err.message;} finally{busy=false;render();label.focus();}
  }
  async function apply(row) {
    if (busy) return;
    busy = true;
    render();
    status.textContent = `Loading “${row.name}”…`;
    try {
      // Update the timeframe UI first (no stale-coin request), then use the same
      // exact ID and data path as ordinary token selection.
      await setTF(row.tf, undefined, { skipLoad: true });
      const coin = row.coin;
      const selected = selectCoin(coin.id, coin.name, coin.symbol, '');
      setCT(row.ct);
      for (const indicator of indicators) {
        if (ST.inds.has(indicator) !== row.inds.includes(indicator)) toggleInd(indicator);
      }
      setBeginnerChart(row.beginner);
      dialog.close();
      // Provider availability is shown in the chart itself, not in the view manager.
      selected.catch(error => console.warn('Saved chart view data unavailable:', error));
    } catch {
      status.textContent = 'Couldn’t finish switching views. Try opening it again.';
    } finally {
      busy = false;
      render();
    }
  }
  function render() {
    const rows = load();
    const current = state();
    pick('#chartViewsCurrent').textContent = current ? `Current: ${summary(current)}` : 'Choose a coin before saving a view.';
    form.querySelector('button').disabled = !rows || !current || busy;
    list.replaceChildren();
    if (!rows) return;
    if (!rows.length) {
      const empty = document.createElement('li');
      empty.textContent = 'No saved views yet.';
      list.append(empty);
    }
    for (const row of rows) {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      const detail = document.createElement('span');
      const text = document.createElement('div');
      const actions = document.createElement('div');
      title.textContent = row.name;
      detail.textContent = summary(row);
      text.append(title, detail);
      actions.className = 'tt-views-actions';
      if (confirmAt === row.name) {
        actions.append(button('Confirm delete', () => remove(row), `Confirm delete ${row.name}`),
          button('Cancel', () => {
            confirmAt = null; render();
            [...list.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === `Delete ${row.name}`)?.focus();
          }, `Cancel deleting ${row.name}`));
      } else {
        actions.append(button('Open', () => apply(row), `Open ${row.name}`),
          button('Delete', () => {
            confirmAt = row.name; render();
            [...list.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === `Confirm delete ${row.name}`)?.focus();
          }, `Delete ${row.name}`));
      }
      actions.querySelectorAll('button').forEach(b => { b.disabled = busy; });
      item.append(text, actions);
      list.append(item);
    }
  }
  form.onsubmit = async (e) => {
    e.preventDefault();if(busy)return;
    const name=clean(label.value,48),current=state();
    if(!current||!name){status.textContent='Enter a view name.';return;}
    busy=true;
    try{
      await ttWithLocks([key],()=>{
        const rows=load();if(!rows)throw Error('Saved views could not be read.');
        if(rows.some(row=>row.name.toLowerCase()===name.toLowerCase()))throw Error('That name is already in use.');
        if(rows.length>=24)throw Error('You can save 24 views. Delete one to add another.');
        if(!write([{...current,name},...rows]))throw Error('Changes could not be saved. Browser storage may be blocked or full.');
        label.value='';status.textContent=`Saved “${name}”.`;
      });
    }catch(err){status.textContent=err.message;}finally{busy=false;render();label.focus();}
  };
  const close = () => { if (!busy) dialog.close(); };
  pick('#chartViewsClose').onclick = close;
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
  dialog.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  dialog.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    label.value = '';
    trigger.focus({ preventScroll: true });
  });
  trigger.onclick = () => {
    if (dialog.open || busy) return;
    status.textContent = '';
    confirmAt = null;
    render();
    dialog.showModal();
    pick('#chartViewsClose').focus({preventScroll:true});
  };
  window.addEventListener('storage', e => { if ((e.key === key || e.key === null) && dialog.open) render(); });
})();
