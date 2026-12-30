/* ══════════════════ SPLASH — 60FPS CYBERNETIC MESH & AUTO TRANSITION ══════════════════ */
let _splashDone = false;
let _initAppCalled = false;

function updateSplashProgress(pct, statusText) {
  const fill = document.getElementById('splFill');
  const pctEl = document.getElementById('splPct');
  const statusEl = document.getElementById('splStatus');
  if (fill) fill.style.width = Math.min(100, Math.max(0, pct)) + '%';
  if (pctEl) pctEl.textContent = Math.round(pct) + '%';
  if (statusEl && statusText) statusEl.textContent = statusText;
}

function enterApp() {
  if (_splashDone) return;
  _splashDone = true;
  updateSplashProgress(100, 'Terminal feeds online. Ready.');
  
  if (!_initAppCalled) {
    _initAppCalled = true;
    try { initApp(); } catch(e) { console.warn('initApp notice:', e); }
  }
  
  const splash = document.getElementById('splash');
  const app = document.getElementById('app');
  
  if (app) {
    app.style.display = 'flex';
    app.style.flexDirection = 'column';
  }
  
  if (splash) {
    splash.classList.add('fade-out');
    splash.style.pointerEvents = 'none';
    splash.style.transition = 'opacity .65s cubic-bezier(.16,1,.3,1), transform .65s cubic-bezier(.16,1,.3,1), filter .65s ease';
    splash.style.opacity = '0';
    splash.style.transform = 'scale(1.04)';
    splash.style.filter = 'blur(8px)';
    setTimeout(() => {
      splash.style.filter = 'none';
      splash.style.transform = 'none';
      splash.style.display = 'none';
      splash.style.visibility = 'hidden';
      if (app) {
        app.style.display = 'flex';
        app.style.flexDirection = 'column';
      }
      renderChart();
    }, 650);
  }
}
window.enterApp = enterApp;

(() => {
  const c = document.getElementById('splash-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  let w = 0, h = 0;
  let cx = 0, cy = 0;

  const resize = () => {
    if (_splashDone) return;
    w = c.width = window.innerWidth;
    h = c.height = window.innerHeight;
    cx = w / 2;
    cy = h / 2;
  };
  resize();
  window.addEventListener('resize', resize);

  // Digital Crypto Coin archetypes with authentic palettes & glowing symbols
  const COIN_TYPES = [
    { sym: '₿', name: 'BTC', color: '#ffb300', glow: 'rgba(255,179,0,0.85)', rim: '#ffe082', bgGrad: ['#3e2000', '#150800'] },
    { sym: 'Ξ', name: 'ETH', color: '#7DB0FF', glow: 'rgba(125,176,255,0.85)', rim: '#80d8ff', bgGrad: ['#002b4d', '#001021'] },
    { sym: '◎', name: 'SOL', color: '#14f195', glow: 'rgba(153,69,255,0.85)', rim: '#a7ffeb', bgGrad: ['#2b084e', '#0f021c'] },
    { sym: '₳', name: 'ADA', color: '#0091ea', glow: 'rgba(0,145,234,0.85)', rim: '#40c4ff', bgGrad: ['#002447', '#000f21'] },
    { sym: 'Ð', name: 'DOGE', color: '#ffd600', glow: 'rgba(255,214,0,0.85)', rim: '#fff59d', bgGrad: ['#382d00', '#171200'] },
    { sym: '✕', name: 'XRP', color: '#00f0ff', glow: 'rgba(0,240,255,0.85)', rim: '#ffffff', bgGrad: ['#0d2238', '#050f1a'] },
    { sym: '◈', name: 'TT',  color: '#b388ff', glow: 'rgba(179,136,255,0.85)', rim: '#e1bee7', bgGrad: ['#300057', '#120021'] }
  ];

  // Number of 3D coins in flight
  const NUM_COINS = Math.min(65, Math.max(38, Math.floor((window.innerWidth * window.innerHeight) / 20000)));
  const coins = [];

  function resetCoin(coin, initial = false) {
    const angle = Math.random() * Math.PI * 2;
    // Radial distribution across full viewport
    const dist = 30 + Math.random() * 650;
    coin.x = Math.cos(angle) * dist;
    coin.y = Math.sin(angle) * (dist * 0.68);
    coin.vx = Math.cos(angle) * (2.0 + Math.random() * 4.0);
    coin.vy = Math.sin(angle) * (1.4 + Math.random() * 2.8);
    coin.z = initial ? 60 + Math.random() * 1150 : 1100 + Math.random() * 350;
    coin.speed = 9.5 + Math.random() * 10.5;
    coin.baseRadius = 19 + Math.random() * 7;
    coin.type = COIN_TYPES[Math.floor(Math.random() * COIN_TYPES.length)];
    coin.rotX = Math.random() * Math.PI * 2;
    coin.rotY = Math.random() * Math.PI * 2;
    coin.rotZ = Math.random() * Math.PI * 2;
    coin.rotSpeedX = (Math.random() - 0.5) * 0.04;
    coin.rotSpeedY = 0.04 + Math.random() * 0.08;
    coin.rotSpeedZ = (Math.random() - 0.5) * 0.025;
    coin.trail = [];
  }

  for (let i = 0; i < NUM_COINS; i++) {
    const coin = {};
    resetCoin(coin, true);
    coins.push(coin);
  }

  // Interactive mouse parallax tracking
  let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  window.addEventListener('mousemove', e => {
    if (_splashDone) return;
    mouse.targetX = (e.clientX - cx) * 0.1;
    mouse.targetY = (e.clientY - cy) * 0.1;
  });

  const hatInner = document.getElementById('splash-hat-inner');

  let animId;
  function animate() {
    if (_splashDone) return;

    // Smooth mouse lerp
    mouse.x += (mouse.targetX - mouse.x) * 0.06;
    mouse.y += (mouse.targetY - mouse.y) * 0.06;

    // Subtle 3D hat tilt tracking mouse
    if (hatInner) {
      hatInner.style.transform = `translate(${mouse.x * 0.5}px, ${mouse.y * 0.5}px) rotateY(${mouse.x * 0.07}deg) rotateX(${-mouse.y * 0.07}deg)`;
    }

    ctx.clearRect(0, 0, w, h);

    const fov = 380;
    const originX = cx + mouse.x * 0.6;
    const originY = cy + mouse.y * 0.6;

    // Sort coins by depth (farthest first) for true painter's algorithm
    coins.sort((a, b) => b.z - a.z);

    for (let i = 0; i < coins.length; i++) {
      const coin = coins[i];

      // Move coin forward with acceleration toward screen & outward expansion
      const accel = Math.max(1, (1200 - coin.z) / 400);
      coin.z -= coin.speed * accel;
      coin.x += coin.vx * (accel * 0.6);
      coin.y += coin.vy * (accel * 0.6);
      coin.rotX += coin.rotSpeedX;
      coin.rotY += coin.rotSpeedY;
      coin.rotZ += coin.rotSpeedZ;

      if (coin.z <= 15) {
        resetCoin(coin, false);
        continue;
      }

      // 3D perspective projection
      const scale = fov / (fov + coin.z);
      const sx = originX + coin.x * scale;
      const sy = originY + coin.y * scale;

      // Offscreen culling & respawn
      if (sx < -120 || sx > w + 120 || sy < -120 || sy > h + 120) {
        if (coin.z < 650) {
          resetCoin(coin, false);
          continue;
        }
      }

      // Record light trails
      coin.trail.unshift({ x: sx, y: sy, scale });
      if (coin.trail.length > 5) coin.trail.pop();

      // Depth fade
      let alpha = 1;
      if (coin.z > 950) alpha = Math.max(0, (1200 - coin.z) / 250);
      else if (coin.z < 80) alpha = Math.max(0, coin.z / 80);

      const r = coin.baseRadius * scale;
      if (r < 1.5) continue;

      // Render high-speed light streaks zooming toward screen
      if (coin.trail.length >= 2 && scale > 0.4) {
        ctx.beginPath();
        ctx.moveTo(coin.trail[0].x, coin.trail[0].y);
        for (let t = 1; t < coin.trail.length; t++) {
          ctx.lineTo(coin.trail[t].x, coin.trail[t].y);
        }
        ctx.strokeStyle = coin.type.color;
        ctx.globalAlpha = alpha * 0.35 * Math.min(1, scale);
        ctx.lineWidth = Math.max(1, r * 0.4);
        ctx.stroke();
      }

      // Draw 3D flipping coin
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(coin.rotZ);

      // Simulating 3D coin rotation on Y-axis
      const flipScale = Math.cos(coin.rotY);
      const absFlip = Math.abs(flipScale);

      ctx.scale(flipScale, 1);
      ctx.globalAlpha = alpha;

      // Draw Coin Outer Rim (3D thickness when angled)
      if (absFlip < 0.85) {
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(2, r * 1.08), r, 0, 0, Math.PI * 2);
        ctx.fillStyle = coin.type.rim;
        ctx.fill();
      }

      // Draw Coin Metallic Face
      const grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
      grad.addColorStop(0, coin.type.bgGrad[0]);
      grad.addColorStop(1, coin.type.bgGrad[1]);

      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1.5, r), r, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Outer cybernetic rim stroke
      ctx.lineWidth = Math.max(1.2, r * 0.12);
      ctx.strokeStyle = coin.type.color;
      ctx.stroke();

      // Inner circuit ring
      if (absFlip > 0.35 && r > 9) {
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.72, r * 0.72, 0, 0, Math.PI * 2);
        ctx.lineWidth = Math.max(0.8, r * 0.04);
        ctx.strokeStyle = coin.type.rim;
        ctx.globalAlpha = alpha * 0.7;
        ctx.stroke();
      }

      // Draw Embossed Crypto Symbol on face
      if (absFlip > 0.28 && r > 7) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = coin.type.color;
        ctx.font = `bold ${Math.round(r * 1.05)}px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(coin.type.sym, 0, r * 0.04);
      }

      ctx.restore();
    }

    ctx.globalAlpha = 1;
    animId = requestAnimationFrame(animate);
  }
  animate();

  // Parallel load: kick off data fetching immediately in background
  setTimeout(() => {
    if (!_initAppCalled) {
      _initAppCalled = true;
      try { initApp(); } catch(e) { console.warn('initApp notice:', e); }
    }
  }, 100);

  // Smooth realistic progress sequence: ~1.6 seconds of cybernetic visuals
  let progress = 18;
  updateSplashProgress(progress, 'Connecting to real-time market data…');
  const progTimer = setInterval(() => {
    if (_splashDone) { clearInterval(progTimer); return; }
    if (progress < 92) {
      progress += Math.random() * 14 + 8;
      let text = 'Connecting to real-time market data…';
      if (progress > 30) text = 'Fetching live prices & volume…';
      if (progress > 60) text = 'Synchronizing technical charts…';
      if (progress > 85) text = 'Terminal feeds online. Ready.';
      updateSplashProgress(Math.min(96, progress), text);
    }
  }, 160);

  // At ~1.6s, hit 100%
  setTimeout(() => {
    if (_splashDone) return;
    clearInterval(progTimer);
    updateSplashProgress(100, 'Terminal feeds online. Ready.');
  }, 200);

  // At ~1.9s, automatically dissolve splash screen and reveal terminal
  setTimeout(() => {
    enterApp();
  }, 320);

  // Backup safety net (reveals terminal under any circumstance)
  setTimeout(() => {
    if (!_splashDone) enterApp();
  }, 1200);

  // Optional: Click anywhere on splash screen to enter immediately
  c.parentElement?.addEventListener('click', enterApp);
  window.addEventListener('keydown', (e) => {
    if (!_splashDone && (e.key === 'Enter' || e.key === ' ')) enterApp();
  });
})();

/* ══════════════════ API & REQUEST QUEUE ══════════════════ */
// Rate-limited queue: max 8 requests per 10 seconds (well under CG free limit of 30/min)
const Q={
  queue:[],running:0,maxConcurrent:2,
  perWindow:8,windowMs:12000,
  timestamps:[],_retryTimer:null,
  add(fn){return new Promise((res,rej)=>{this.queue.push({fn,res,rej});this.run();})},
  canRun(){
    const now=Date.now();this.timestamps=this.timestamps.filter(t=>now-t<this.windowMs);
    return this.timestamps.length<this.perWindow&&this.running<this.maxConcurrent;
  },
  async run(){
    if(!this.queue.length)return;
    if(!this.canRun()){
      if(this.running<this.maxConcurrent && this.timestamps.length>0 && !this._retryTimer){
        const waitMs=Math.max(120, this.windowMs-(Date.now()-this.timestamps[0])+60);
        this._retryTimer=setTimeout(()=>{this._retryTimer=null;this.run();}, waitMs);
      }
      return;
    }
    const{fn,res,rej}=this.queue.shift();
    this.running++;this.timestamps.push(Date.now());
    try{const r=await fn();res(r);}catch(e){rej(e);}
    finally{this.running--;setTimeout(()=>this.run(),200);}
    if(this.queue.length&&this.canRun())setTimeout(()=>this.run(),300);
  }
};

// Cache: store results keyed by url, expire after TTL
const CACHE={
  store:{},
  set(k,v,ttl=60000){this.store[k]={v,exp:Date.now()+ttl};},
  get(k){const e=this.store[k];if(!e||Date.now()>e.exp){delete this.store[k];return null;}return e.v;},
  del(k){delete this.store[k];}
};

// StorageCache: persistent client-side cache in localStorage with expiration & stale recovery
const StorageCache = {
  prefix: 'tt_cache_',
  get(key) {
    try {
      const item = localStorage.getItem(this.prefix + key);
      if (!item) return null;
      const parsed = JSON.parse(item);
      if (Date.now() > parsed.exp) return null;
      return parsed.val;
    } catch(e) { return null; }
  },
  getStale(key) {
    try {
      const item = localStorage.getItem(this.prefix + key);
      if (!item) return null;
      const parsed = JSON.parse(item);
      return parsed.val;
    } catch(e) { return null; }
  },
  set(key, val, ttl = 900000) { // default 15 minutes
    try {
      const payload = { val, exp: Date.now() + ttl, time: Date.now() };
      localStorage.setItem(this.prefix + key, JSON.stringify(payload));
    } catch(e) {
      this.purgeOld();
    }
  },
  purgeOld() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(this.prefix)) keys.push(k);
      }
      keys.filter(k => !k.includes('paprika_tickers')).forEach(k => localStorage.removeItem(k));
    } catch(e) {}
  }
};

let _cgCooldownUntil = 0;
const API_KEY='';
const BASE='https://api.coingecko.com/api/v3';

function getUrl(path){
  const key = localStorage.getItem('tt_cg_api_key') || API_KEY;
  const sep = path.includes('?') ? '&' : '?';
  return key ? `${BASE}${path}${sep}x_cg_demo_api_key=${encodeURIComponent(key)}` : `${BASE}${path}`;
}

// Direct fetch — bypasses the queue, for time-sensitive single requests
async function apiFetchDirect(path,ttl=60000,retries=3){
  const url=getUrl(path);
  const cached=CACHE.get(url);
  if(cached)return cached;
  let lastErr;
  for(let attempt=0;attempt<=retries;attempt++){
    try{
      const r=await fetch(url,{headers:{'Accept':'application/json'}});
      if(r.status===429){await sleep(attempt===0?3000:8000);continue;}
      if(r.status===404)throw new Error('404');
      if(!r.ok)throw new Error(r.status);
      const data=await r.json();
      if(ttl>0)CACHE.set(url,data,ttl);
      setDot('ok');return data;
    }catch(e){lastErr=e;if(e.message==='404')throw e;if(attempt<retries)await sleep(1500*(attempt+1));}
  }
  setDot('err');throw lastErr;
}

// Queued fetch — rate-limited, for non-urgent bulk loads
async function apiFetch(path,ttl=60000,retries=2){
  const url=getUrl(path);
  const cached=CACHE.get(url);
  if(cached)return cached;
  return Q.add(async()=>{
    let lastErr;
    for(let attempt=0;attempt<=retries;attempt++){
      try{
        const r=await fetch(url,{headers:{'Accept':'application/json'}});
        if(r.status===429){setDot('rl');await sleep(attempt===0?5000:12000);continue;}
        if(!r.ok)throw new Error(r.status);
        const data=await r.json();
        CACHE.set(url,data,ttl);
        setDot('ok');return data;
      }catch(e){lastErr=e;if(attempt<retries)await sleep(2000*(attempt+1));}
    }
    setDot('err');throw lastErr;
  });
}

function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
function setDot(s){
  const e=document.getElementById('apiDot');
  if(!e) return;
  if(s==='ok'){e.className='api-dot ok';e.textContent='◈ DATA READY';}
  else if(s==='err'){e.className='api-dot err';e.innerHTML='⚠ ERR';}
  else if(s==='rl'){e.className='api-dot rl';e.innerHTML='⏳ Rate limit…';}
  else{e.className='api-dot wait';e.innerHTML='<div class="spin" style="width:9px;height:9px;border-width:1.5px;"></div>&nbsp;…';}
}

/* ══════════════════ STATE ══════════════════ */
const ST={
  coin:{id:'bitcoin',name:'Bitcoin',symbol:'BTC',image:'',price:0,change:null,mcap:0,vol:0,ath:0},
  wl:[
    {id:'bitcoin',name:'Bitcoin',symbol:'BTC'},
    {id:'ethereum',name:'Ethereum',symbol:'ETH'},
    {id:'solana',name:'Solana',symbol:'SOL'},
    {id:'binancecoin',name:'BNB',symbol:'BNB'},
    {id:'ripple',name:'XRP',symbol:'XRP'},
    {id:'dogecoin',name:'Dogecoin',symbol:'DOGE'},
  ],
  watchlists: null,
  activeWlName: 'Main',
  tf:'30',ct:'candle',
  inds:new Set(),candles:[],
  showPatterns:false,
  zoom:{s:0,r:80},drag:{on:false,x:0,s:0},
  mb:{page:1,per:50,cat:'',sort:'market_cap_desc',q:'',data:[]},
  sbt:null,mbt:null,
};
/* ══════════════════ TIME TRAVEL TRADER CHALLENGE ENGINE ══════════════════ */
const TT_SCENARIOS = [
  {
    id: 1,
    title: "Post-Halving Multi-Month Compression",
    desc: "Price has coiled in a 60-day tightening range following a block halving event. Daily volume has contracted to 3-month lows. What is your move?",
    realAsset: "Bitcoin (BTC)",
    realDate: "October 2020 — Post-Halving Breakout to $20k ATH",
    winSide: "long",
    baseP: 10500,
    preDeltas: [
      0, 1.2, -0.8, 1.5, -0.5, -1.2, 0.8, 1.1, -0.3, 0.5,
      -0.9, -1.4, 0.4, 1.8, 0.2, -0.7, -1.1, 0.3, 0.9, -0.4,
      0.6, -0.2, -0.8, 0.5, 1.2, 0.8, -0.4, 0.3, 0.7, 1.0
    ],
    revealDeltas: [
      2.5, 4.2, 3.1, -1.2, 5.8, 6.4, 2.8, -0.9, 7.5, 8.2
    ],
    takeaway: "When a premier asset coils tightly after a structural supply halving, sellers exhaust while passive spot accumulation absorbs liquidity. Breakouts from multi-month bases often trigger violent trend expansion."
  },
  {
    id: 2,
    title: "Structural Breakdown & Macro Deleveraging",
    desc: "Price has lost its 50 EMA and 200 EMA with massive liquidation open interest building on derivatives exchanges.",
    realAsset: "Ethereum (ETH)",
    realDate: "March 2020 — The Black Thursday Flash Crash ($250 -> $95)",
    winSide: "short",
    baseP: 220,
    preDeltas: [
      0, -1.5, 0.8, -2.1, -1.0, 0.5, -1.8, -2.5, 1.2, -1.4,
      -3.0, 0.8, -2.2, -1.5, 0.4, -2.8, -3.5, 1.0, -2.0, -1.8,
      -3.2, 0.5, -2.4, -4.1, 1.2, -3.5, -2.8, -4.5, 0.8, -3.2
    ],
    revealDeltas: [
      -8.5, -12.4, -18.2, -22.5, 6.8, -14.2, 4.5, -8.0, 12.5, 5.2
    ],
    takeaway: "During high-leverage deleveraging cascades, forced liquidation market orders wipe out the order book bids. Shorting clean breaks of macro moving averages captures rapid downside velocity."
  },
  {
    id: 3,
    title: "Blow-Off Top & Extreme RSI Divergence",
    desc: "Price reached a new psychological all-time high, but daily RSI formed an extreme lower peak (Bearish Divergence) on declining volume.",
    realAsset: "Bitcoin (BTC)",
    realDate: "November 2021 — The $69,000 All-Time High Reversal",
    winSide: "short",
    baseP: 58000,
    preDeltas: [
      0, 2.1, 1.5, -0.8, 2.4, 1.8, -1.2, 3.2, 1.5, -0.5,
      2.8, 1.4, -1.8, 2.2, 1.9, -0.8, 1.5, 0.8, -1.4, 2.0,
      1.2, -0.9, 1.6, 0.8, -1.2, 1.4, 0.6, -0.8, 1.1, 0.4
    ],
    revealDeltas: [
      -2.4, -4.1, -1.8, -5.5, -3.8, 1.2, -4.6, -3.9, -2.2, -3.5
    ],
    takeaway: "Higher highs in price accompanied by lower highs in RSI momentum at major resistance indicates seller absorption and buyer exhaustion. Smart money uses exit liquidity to derisk."
  },
  {
    id: 4,
    title: "Post-ATH Bull Flag Expansion",
    desc: "After breaking previous all-time highs, price pulls back into a neat, downward-sloping parallel channel with volume drying up.",
    realAsset: "Chainlink (LINK)",
    realDate: "July to August 2020 — DeFi Summer Parabolic Rally ($7.5 -> $19.5)",
    winSide: "long",
    baseP: 6.50,
    preDeltas: [
      0, 3.5, 2.8, -1.2, 4.0, -1.8, -2.1, 0.8, -1.5, -1.2,
      0.6, -1.4, -1.1, 0.4, -1.2, 0.2, -0.9, 0.5, -0.8, -0.5,
      0.3, -0.7, 0.4, -0.6, -0.4, 0.2, -0.5, 0.1, -0.3, 0.4
    ],
    revealDeltas: [
      6.8, 8.5, 12.4, 15.2, -4.2, 18.5, 22.0, -6.5, 14.8, 11.2
    ],
    takeaway: "Bull flags formed directly above all-time highs face zero overhead resistance. When volume expands as the upper trendline breaks, moves often measure 100%+ in crypto."
  },
  {
    id: 5,
    title: "Capitulation Squeeze & V-Bottom",
    desc: "A major industry crisis triggered extreme panic selling, driving daily RSI down to 14. Giant seller capitulation volume spikes have appeared.",
    realAsset: "Solana (SOL)",
    realDate: "November to December 2022 — The FTX Bottom ($9.80 -> $26.00)",
    winSide: "long",
    baseP: 28.0,
    preDeltas: [
      0, -3.5, -5.2, 1.2, -8.4, -12.5, 4.2, -15.8, -9.2, 3.1,
      -12.0, -8.5, 2.4, -6.8, -4.2, 1.5, -5.0, -3.2, 0.8, -4.5,
      -3.0, 1.2, -3.8, -2.5, 0.9, -2.1, -1.8, 0.5, -1.5, -0.8
    ],
    revealDeltas: [
      -4.5, 8.2, 14.5, 22.4, -6.2, 18.9, 25.4, 16.8, -5.2, 28.5
    ],
    takeaway: "Maximum financial opportunity occurs at points of maximum pessimism. Extreme oversold readings backed by massive volume wicks signal seller exhaustion and violent short-covering rallies."
  },
  {
    id: 6,
    title: "Parabolic Euphoria Blow-Off Top",
    desc: "Price has rallied 800% in 3 weeks ahead of a heavily hyped mainstream television appearance. Social media sentiment is at all-time euphoria.",
    realAsset: "Dogecoin (DOGE)",
    realDate: "May 2021 — The SNL Blow-Off Top ($0.73 -> $0.38)",
    winSide: "short",
    baseP: 0.18,
    preDeltas: [
      0, 4.5, 8.2, -2.1, 12.5, 9.8, -4.5, 18.2, 14.6, -5.2,
      22.4, 15.8, -6.8, 26.5, 18.2, -8.4, 32.0, 24.5, -12.0, 28.4,
      19.2, -9.5, 22.0, 15.4, -7.2, 18.5, 12.0, -5.4, 14.2, 8.5
    ],
    revealDeltas: [
      4.2, -18.5, -24.2, -12.4, 8.5, -15.6, -11.2, 5.4, -14.8, -8.2
    ],
    takeaway: "'Buy the rumor, sell the fact.' Heavily marketed calendar events are prime distribution opportunities for early whales to unload into retail hype."
  },
  {
    id: 7,
    title: "Spot ETF Structural Demand Squeeze",
    desc: "Price is coiling in a symmetrical triangle around psychological resistance while net spot ETF institutional inflows remain positive for 10 straight days.",
    realAsset: "Bitcoin (BTC)",
    realDate: "February 2024 — Spot ETF Inflow Expansion ($42k -> $52.5k)",
    winSide: "long",
    baseP: 40500,
    preDeltas: [
      0, 1.5, -1.2, 1.8, 0.9, -1.4, 1.6, 1.1, -0.8, 1.4,
      -0.9, 1.2, 0.7, -1.1, 1.3, 0.8, -0.6, 1.0, 0.5, -0.8,
      0.9, 0.4, -0.5, 0.8, 0.3, -0.4, 0.7, 0.2, -0.3, 0.6
    ],
    revealDeltas: [
      3.2, 4.8, 5.5, -1.2, 6.4, 4.2, -0.8, 5.8, 4.5, 3.8
    ],
    takeaway: "Structural spot demand removes float from market order books. Symmetrical triangles during structural accumulation break upward with exceptional win rates."
  },
  {
    id: 8,
    title: "Multi-Month Base Breakout & 200 SMA Cross",
    desc: "Price has moved horizontally in an 11-month accumulation range between $19 and $24, closing above the 200-day moving average for the first time in 500 days.",
    realAsset: "Solana (SOL)",
    realDate: "October 2023 — The 200-Day SMA Expansion ($23 -> $44)",
    winSide: "long",
    baseP: 20.5,
    preDeltas: [
      0, 1.8, -1.5, 2.2, -1.8, 1.4, -1.2, 2.5, -2.1, 1.8,
      -1.4, 2.0, -1.7, 1.9, -1.5, 2.3, -1.9, 1.6, -1.3, 2.1,
      -1.6, 1.8, -1.4, 2.4, -1.8, 1.9, 0.5, 2.2, 1.1, 2.8
    ],
    revealDeltas: [
      5.5, 7.8, 9.2, -2.4, 12.5, 14.8, -4.5, 16.2, 18.5, 15.0
    ],
    takeaway: "'The longer the base, the higher in space.' Prolonged sideways accumulation exhausts weak hands. Reclaiming the 200-day SMA triggers systematic momentum algorithmic inflows."
  },
  {
    id: 9,
    title: "Major Protocol Upgrade — Sell The News",
    desc: "After rallying 100% into a highly anticipated network consensus upgrade, price stalls under resistance with declining spot volume on launch day.",
    realAsset: "Ethereum (ETH)",
    realDate: "September 2022 — Post-Merge Distribution ($1,650 -> $1,280)",
    winSide: "short",
    baseP: 1180,
    preDeltas: [
      0, 3.2, 4.1, -1.5, 5.2, 2.8, -2.0, 4.5, 3.1, -1.8,
      2.6, 1.4, -2.4, 3.5, 2.2, -1.1, 1.8, 0.9, -1.6, 2.4,
      1.1, -0.8, 1.5, -1.2, 0.9, -1.5, 0.6, -0.9, 0.4, -0.7
    ],
    revealDeltas: [
      -5.8, -7.4, -4.2, 2.1, -6.5, -3.8, 1.9, -4.4, -2.8, 1.2
    ],
    takeaway: "Priced-in catalysts often produce sharp 'sell-the-news' flushes once short-term speculators rush to take profits simultaneously."
  },
  {
    id: 10,
    title: "Multi-Year Descending Wedge Resolution",
    desc: "Price compressed inside a tight wedge for months while printing bullish momentum divergence near long-term range lows. Sudden legal clarity sparks massive volume.",
    realAsset: "XRP (XRP)",
    realDate: "July 2023 — Landmark Court Ruling Breakout ($0.47 -> $0.82)",
    winSide: "long",
    baseP: 0.48,
    preDeltas: [
      0, -1.2, 0.8, -0.9, 1.1, -0.6, -1.1, 0.7, -0.5, 0.9,
      -0.8, 0.6, -0.4, 0.5, -0.7, 0.4, -0.3, 0.6, -0.5, 0.3,
      -0.4, 0.5, -0.2, 0.4, -0.3, 0.2, -0.2, 0.3, -0.1, 0.4
    ],
    revealDeltas: [
      38.5, 22.4, -8.2, 6.5, 9.2, -4.1, 5.8, -3.2, 4.5, 3.1
    ],
    takeaway: "Tight multi-month volatility compression acts like a coiled spring. Fundamental catalysts combined with clean technical breakouts generate explosive repricing."
  },
  {
    id: 11,
    title: "Memecoin Cup-and-Handle Accumulation",
    desc: "After a 70% cool-off from initial listing hype, price carves a rounded 4-month base followed by a shallow handle pullback on shrinking volume.",
    realAsset: "Pepe (PEPE)",
    realDate: "February to March 2024 — Memecoin Supercycle Breakout",
    winSide: "long",
    baseP: 0.0000012,
    preDeltas: [
      0, -2.1, -1.8, 1.2, -1.5, 0.9, -0.8, 1.4, 1.8, -0.9,
      2.2, 1.6, -0.7, 2.5, 1.9, -1.1, 2.8, 2.1, -1.4, -0.9,
      -0.6, 0.8, -0.5, 0.9, -0.4, 1.1, 0.7, 1.4, 1.8, 2.2
    ],
    revealDeltas: [
      18.5, 26.4, 34.2, -9.5, 28.0, 22.5, -7.8, 19.4, 15.2, 12.0
    ],
    takeaway: "Rounded accumulation bases followed by shallow low-volume handles shake out impatient holders before high-beta momentum expansion."
  },
  {
    id: 12,
    title: "Bear Market Relief Rally Into Resistance",
    desc: "Price bounced 28% inside a primary downtrend right into prior structural support-turned-resistance and the descending 100-day moving average.",
    realAsset: "Bitcoin (BTC)",
    realDate: "August 2022 — $25,000 Resistance Rejection to $19,500",
    winSide: "short",
    baseP: 19800,
    preDeltas: [
      0, 1.8, 2.4, -1.2, 2.1, 1.5, -0.9, 2.8, 1.2, -1.4,
      1.9, 0.8, -1.1, 1.6, 1.1, -0.8, 1.4, 0.9, -0.7, 1.2,
      0.6, -0.9, 1.1, 0.5, -0.6, 0.8, 0.4, -0.5, 0.3, -0.4
    ],
    revealDeltas: [
      -3.8, -5.2, -6.4, 1.5, -4.1, -2.9, 1.2, -3.5, -2.4, -1.8
    ],
    takeaway: "Counter-trend bear-market rallies frequently stall at former breakdown shelves (S/R flips). Respecting the dominant higher-timeframe trend avoids catching falling knives."
  }
];

function generateTTCandles(baseP, deltas){
  const candles = [];
  let curP = baseP;
  deltas.forEach((d, i) => {
    const open = curP;
    const close = curP * (1 + d / 100);
    const spread = Math.abs(close - open);
    const wickHigh = Math.max(open, close) + spread * (0.3 + ((i % 3) * 0.2));
    const wickLow = Math.max(0.0001, Math.min(open, close) - spread * (0.3 + (((i + 1) % 3) * 0.2)));
    const high = Math.max(open, close, wickHigh);
    const low = Math.min(open, close, wickLow);
    const vol = 1000000 + Math.abs(d) * 500000 + ((i + 1) * 20000);
    candles.push({ o: open, h: high, l: low, c: close, v: vol });
    curP = close;
  });
  return candles;
}

const TT_STATE = {
  bankroll: 10000,
  streak: 0,
  bestStreak: 0,
  xp: 0,
  scenarioIdx: 0,
  mode: 'daily',
  side: 'long',
  bet: 1000,
  isRevealing: false,
  revealed: false,
  revealStep: 0,
  animTimer: null
};
window.TT_SCENARIOS = TT_SCENARIOS;
window.TT_STATE = TT_STATE;

function loadTTGameStats(){
  try {
    const saved = localStorage.getItem('token_tokens_tt_stats');
    if(saved){
      const parsed = JSON.parse(saved);
      if(typeof parsed.bankroll === 'number') TT_STATE.bankroll = parsed.bankroll;
      if(typeof parsed.streak === 'number') TT_STATE.streak = parsed.streak;
      if(typeof parsed.bestStreak === 'number') TT_STATE.bestStreak = parsed.bestStreak;
      if(typeof parsed.xp === 'number') TT_STATE.xp = parsed.xp;
      if(typeof parsed.scenarioIdx === 'number') TT_STATE.scenarioIdx = parsed.scenarioIdx % TT_SCENARIOS.length;
    }
  } catch(e) {}
}

function saveTTGameStats(){
  try {
    localStorage.setItem('token_tokens_tt_stats', JSON.stringify({
      bankroll: TT_STATE.bankroll,
      streak: TT_STATE.streak,
      bestStreak: TT_STATE.bestStreak,
      xp: TT_STATE.xp,
      scenarioIdx: TT_STATE.scenarioIdx
    }));
  } catch(e) {}
}

function getTTRank(xp, streak){
  if(streak >= 5 || xp >= 2500) return 'Market Wizard 🧙‍♂️';
  if(streak >= 3 || xp >= 1200) return 'Swing Sniper 🎯';
  if(streak >= 1 || xp >= 400)  return 'Chart Reader 📈';
  return 'Novice Trader 🌱';
}

function updateTTGameUI(){
  const bEl = document.getElementById('ttBankroll');
  const sEl = document.getElementById('ttStreak');
  const rEl = document.getElementById('ttRank');
  const xEl = document.getElementById('ttXP');
  if(bEl) bEl.textContent = '$' + fP(TT_STATE.bankroll);
  if(sEl) sEl.textContent = `${TT_STATE.streak} (Best: ${TT_STATE.bestStreak})`;
  if(rEl) rEl.textContent = getTTRank(TT_STATE.xp, TT_STATE.streak);
  if(xEl) xEl.textContent = `${TT_STATE.xp} XP`;

  const sc = TT_SCENARIOS[TT_STATE.scenarioIdx];
  const badge = document.getElementById('ttScenarioBadge');
  const state = document.getElementById('ttScenarioState');
  const title = document.getElementById('ttScenarioTitle');
  const desc  = document.getElementById('ttScenarioDesc');

  if(badge) badge.textContent = `🔒 MYSTERY MARKET #${sc.id} OF ${TT_SCENARIOS.length}`;
  if(state) state.textContent = TT_STATE.revealed ? 'Outcome Finalized' : (TT_STATE.isRevealing ? 'Revealing Market…' : 'Decision Pending');
  if(title) title.textContent = TT_STATE.revealed ? `🚀 ${sc.realAsset} — ${sc.realDate}` : sc.title;
  if(desc)  desc.textContent = sc.desc;
}

function openTimeTravelGame(mode){
  loadTTGameStats();
  const modal = document.getElementById('timeTravelModal');
  if(!modal) return;
  modal.classList.remove('hide');
  const body = modal.querySelector('.tt-body');
  if(body) body.scrollTop = 0;

  TT_STATE.revealed = false;
  TT_STATE.isRevealing = false;
  TT_STATE.revealStep = 0;
  TT_STATE.lastOutcome = null;
  if(TT_STATE.animTimer) clearInterval(TT_STATE.animTimer);

  const revealBtn = document.getElementById('ttRevealBtn');
  if(revealBtn){
    revealBtn.disabled = false;
    revealBtn.textContent = '⏩ REVEAL NEXT 10 DAYS';
  }

  const outBox = document.getElementById('ttOutcomeBox');
  if(outBox) outBox.style.display = 'none';

  const deck = document.getElementById('ttControlsDeck');
  if(deck) deck.style.display = 'flex';

  const pill = document.getElementById('ttLivePnLPill');
  if(pill) pill.style.display = 'none';

  if(typeof window.applyTTGameMode === 'function'){
    window.applyTTGameMode(mode || TT_STATE.mode || 'daily');
  } else {
    updateTTGameUI();
    setTTGameSide(TT_STATE.side);
    renderTTGameCanvas(0);
  }
}

function closeTimeTravelGame(){
  if(TT_STATE.animTimer) clearInterval(TT_STATE.animTimer);
  TT_STATE.isRevealing = false;
  const revealBtn = document.getElementById('ttRevealBtn');
  if(revealBtn){
    revealBtn.disabled = false;
    revealBtn.textContent = '⏩ REVEAL NEXT 10 DAYS';
  }
  document.getElementById('timeTravelModal')?.classList.add('hide');
}

function setTTGameSide(side){
  TT_STATE.side = side;
  const longBtn = document.getElementById('ttBtnLong');
  const shortBtn = document.getElementById('ttBtnShort');
  if(longBtn) longBtn.classList.toggle('selected', side === 'long');
  if(shortBtn) shortBtn.classList.toggle('selected', side === 'short');
  if(!TT_STATE.revealed && !TT_STATE.isRevealing){
    renderTTGameCanvas(0);
  }
}

function setTTGameBet(amount, btnEl){
  TT_STATE.bet = amount;
  const btns = document.querySelectorAll('.tt-bet-btn');
  btns.forEach(b => b.classList.remove('active'));
  if(btnEl) btnEl.classList.add('active');
}

function resetTTGameStats(){
  TT_STATE.bankroll = 10000;
  TT_STATE.streak = 0;
  TT_STATE.bestStreak = 0;
  TT_STATE.xp = 0;
  saveTTGameStats();
  updateTTGameUI();
  showToast('↺ Challenge Reset', 'Bankroll restored to $10,000 with 0 streak.', 'info', 2500);
}

function renderTTGameCanvas(revealCount = 0){
  const canvas = document.getElementById('ttGameCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const sc = TT_SCENARIOS[TT_STATE.scenarioIdx];
  const pre = generateTTCandles(sc.baseP, sc.preDeltas);
  const future = generateTTCandles(pre[pre.length - 1].c, sc.revealDeltas);
  const visible = pre.concat(future.slice(0, revealCount));

  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#060a14');
  bg.addColorStop(1, '#091020');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // High / low bounds
  let minP = Infinity, maxP = -Infinity;
  visible.forEach(c => {
    if(c.l < minP) minP = c.l;
    if(c.h > maxP) maxP = c.h;
  });
  // Also check remaining future candles to keep coordinate scale stable during reveal
  future.forEach(c => {
    if(c.l < minP) minP = c.l;
    if(c.h > maxP) maxP = c.h;
  });
  const pad = (maxP - minP) * 0.12 || 1;
  minP -= pad;
  maxP += pad;

  const PAD_L = 20, PAD_R = 75, PAD_T = 25, PAD_B = 40;
  const chartW = W - PAD_L - PAD_R;
  const chartH = H - PAD_T - PAD_B;

  const toY = p => PAD_T + chartH * (1 - (p - minP) / (maxP - minP));
  const totalSlots = pre.length + future.length;
  const slotW = chartW / totalSlots;
  const toX = idx => PAD_L + idx * slotW + slotW / 2;

  // Grid lines
  ctx.strokeStyle = 'rgba(26, 45, 74, 0.35)';
  ctx.lineWidth = 1;
  for(let i = 0; i <= 4; i++){
    const gy = PAD_T + (chartH / 4) * i;
    const gp = maxP - (maxP - minP) * (i / 4);
    ctx.beginPath(); ctx.moveTo(PAD_L, gy); ctx.lineTo(W - PAD_R, gy); ctx.stroke();
    ctx.fillStyle = '#617d9e';
    ctx.font = '600 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    ctx.textAlign = 'left';
    ctx.fillText('$' + fP(gp), W - PAD_R + 8, gy + 4);
  }

  // Pre-candles vs Future separator line
  const sepX = toX(pre.length - 1) + slotW / 2;
  ctx.strokeStyle = 'rgba(125,176,255, 0.4)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(sepX, PAD_T); ctx.lineTo(sepX, H - PAD_B); ctx.stroke();
  ctx.setLineDash([]);

  // Labels for Pre-market vs Future
  ctx.fillStyle = 'rgba(122, 156, 192, 0.8)';
  ctx.font = '600 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  ctx.textAlign = 'right';
  ctx.fillText('◄ 30-DAY PRICE ACTION', sepX - 10, PAD_T + 16);

  ctx.fillStyle = revealCount > 0 ? '#7DB0FF' : 'rgba(255, 200, 0, 0.7)';
  ctx.textAlign = 'left';
  ctx.fillText(revealCount >= 10 ? '10-DAY OUTCOME REVEALED ►' : '10-DAY REVEAL ZONE ►', sepX + 10, PAD_T + 16);

  // Entry price dashed line
  const entryP = pre[pre.length - 1].c;
  const entryY = toY(entryP);
  ctx.strokeStyle = TT_STATE.side === 'long' ? '#3FB950' : '#F05252';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 3]);
  ctx.beginPath(); ctx.moveTo(PAD_L, entryY); ctx.lineTo(W - PAD_R, entryY); ctx.stroke();
  ctx.setLineDash([]);

  // Entry badge
  ctx.fillStyle = TT_STATE.side === 'long' ? '#3FB950' : '#F05252';
  ctx.fillRect(W - PAD_R, entryY - 11, 70, 22);
  ctx.fillStyle = '#050810';
  ctx.font = '700 10px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  ctx.textAlign = 'center';
  ctx.fillText((TT_STATE.side === 'long' ? '▲ LONG' : '▼ SHORT'), W - PAD_R + 35, entryY + 4);

  // Draw Candlesticks
  const candleW = Math.max(3, slotW * 0.7);
  visible.forEach((c, i) => {
    const cx = toX(i);
    const cyOpen = toY(c.o);
    const cyClose = toY(c.c);
    const cyHigh = toY(c.h);
    const cyLow = toY(c.l);
    const isBull = c.c >= c.o;
    const color = isBull ? '#3FB950' : '#F05252';

    // Wick
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx, cyHigh); ctx.lineTo(cx, cyLow); ctx.stroke();

    // Body
    ctx.fillStyle = color;
    const bodyY = Math.min(cyOpen, cyClose);
    const bodyH = Math.max(2, Math.abs(cyClose - cyOpen));
    ctx.fillRect(cx - candleW / 2, bodyY, candleW, bodyH);

    // Glowing tip on newest candle during reveal
    if(i === visible.length - 1 && revealCount > 0){
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - candleW / 2 - 1, bodyY - 1, candleW + 2, bodyH + 2);
    }
  });

  // Floating PnL pill
  const pill = document.getElementById('ttLivePnLPill');
  if(pill){
    if(revealCount > 0){
      const curCandle = visible[visible.length - 1];
      const rawPct = ((curCandle.c - entryP) / entryP) * 100;
      const pnlPct = TT_STATE.side === 'long' ? rawPct : -rawPct;
      const betAmt = TT_STATE.bet === 'max' ? TT_STATE.bankroll : Math.min(TT_STATE.bet, TT_STATE.bankroll);
      const pnlUSD = (pnlPct / 100) * betAmt;
      const isPos = pnlUSD >= 0;

      pill.style.display = 'block';
      pill.style.color = isPos ? 'var(--green)' : 'var(--red)';
      pill.style.borderColor = isPos ? 'var(--green)' : 'var(--red)';
      pill.textContent = `${isPos ? '+' : '-'}$${fP(Math.abs(pnlUSD))} (${isPos ? '+' : ''}${pnlPct.toFixed(1)}%)`;
    } else {
      pill.style.display = 'none';
    }
  }
}

function runTTGameReveal(){
  if(TT_STATE.isRevealing || TT_STATE.revealed) return;
  TT_STATE.isRevealing = true;
  TT_STATE.revealStep = 0;

  const btn = document.getElementById('ttRevealBtn');
  if(btn){
    btn.disabled = true;
    btn.textContent = '⏳ REVEALING MARKET…';
  }

  TT_STATE.animTimer = setInterval(() => {
    TT_STATE.revealStep++;
    renderTTGameCanvas(TT_STATE.revealStep);

    if(TT_STATE.revealStep >= 10){
      clearInterval(TT_STATE.animTimer);
      finalizeTTGameOutcome();
    }
  }, 110);
}

function finalizeTTGameOutcome(){
  TT_STATE.isRevealing = false;
  TT_STATE.revealed = true;

  const sc = TT_SCENARIOS[TT_STATE.scenarioIdx];
  const pre = generateTTCandles(sc.baseP, sc.preDeltas);
  const future = generateTTCandles(pre[pre.length - 1].c, sc.revealDeltas);
  const entryP = pre[pre.length - 1].c;
  const exitP = future[future.length - 1].c;

  const rawPct = ((exitP - entryP) / entryP) * 100;
  const pnlPct = TT_STATE.side === 'long' ? rawPct : -rawPct;
  const betAmt = TT_STATE.bet === 'max' ? TT_STATE.bankroll : Math.min(TT_STATE.bet, TT_STATE.bankroll);
  const pnlUSD = (pnlPct / 100) * betAmt;
  const isWin = pnlUSD > 0;
  TT_STATE.lastOutcome = {
    sc,
    side: TT_STATE.side,
    entryP,
    exitP,
    pnlPct,
    pnlUSD,
    betAmt
  };

  // Update bankroll, streak, XP
  TT_STATE.bankroll = Math.max(100, TT_STATE.bankroll + pnlUSD);
  if(isWin){
    TT_STATE.streak++;
    if(TT_STATE.streak > TT_STATE.bestStreak) TT_STATE.bestStreak = TT_STATE.streak;
    TT_STATE.xp += 250 + Math.min(500, Math.round(pnlPct * 10));
  } else {
    TT_STATE.streak = 0;
    TT_STATE.xp += 50;
  }
  saveTTGameStats();
  updateTTGameUI();

  // Populate Outcome Container
  const outBox = document.getElementById('ttOutcomeBox');
  const badge = document.getElementById('ttOutcomeBadge');
  const pnlEl = document.getElementById('ttOutcomePnL');
  const title = document.getElementById('ttUnmaskTitle');
  const body = document.getElementById('ttTakeawayBody');
  const deck = document.getElementById('ttControlsDeck');

  if(badge){
    badge.className = 'tt-outcome-badge ' + (isWin ? 'win' : 'loss');
    badge.textContent = isWin ? `🎉 WINNER! +${pnlPct.toFixed(1)}%` : `🛑 STOPPED OUT! ${pnlPct.toFixed(1)}%`;
  }
  if(pnlEl){
    pnlEl.style.color = isWin ? 'var(--green)' : 'var(--red)';
    pnlEl.textContent = `${pnlUSD >= 0 ? '+' : '-'}$${fP(Math.abs(pnlUSD))} USD (Bankroll: $${fP(TT_STATE.bankroll)})`;
  }
  if(title) title.textContent = `🚀 UNMASKED ASSET: ${sc.realAsset} — ${sc.realDate}`;
  if(body)  body.innerHTML = `<b>Trader Takeaway:</b> ${escHtml(sc.takeaway)}`;

  if(deck) deck.style.display = 'none';
  if(outBox){
    outBox.style.display = 'flex';
    /* The pinned header leaves less room; finish the reveal at the result. */
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    outBox.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'});
  }

  const btn = document.getElementById('ttRevealBtn');
  if(btn){
    btn.disabled = false;
    btn.textContent = '⏩ REVEAL NEXT 10 DAYS';
  }

  showToast(
    isWin ? '🎉 Challenge Win!' : '🛑 Stopped Out',
    `Unmasked: ${sc.realAsset} · PnL: ${pnlUSD >= 0 ? '+' : '-'}$${fP(Math.abs(pnlUSD))} (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(1)}%)`,
    isWin ? 'success' : 'warn',
    4000
  );

  if(typeof window.onTTGameFinalized === 'function'){
    window.onTTGameFinalized(TT_STATE.lastOutcome);
  }
}

function nextTTGameScenario(){
  if(TT_STATE.mode === 'daily' && typeof window.setTTGameMode === 'function'){
    window.setTTGameMode('practice');
    return;
  }
  TT_STATE.scenarioIdx = (TT_STATE.scenarioIdx + 1) % TT_SCENARIOS.length;
  saveTTGameStats();

  TT_STATE.revealed = false;
  TT_STATE.isRevealing = false;
  TT_STATE.revealStep = 0;
  TT_STATE.lastOutcome = null;

  const outBox = document.getElementById('ttOutcomeBox');
  if(outBox) outBox.style.display = 'none';

  const deck = document.getElementById('ttControlsDeck');
  if(deck) deck.style.display = 'flex';

  const pill = document.getElementById('ttLivePnLPill');
  if(pill) pill.style.display = 'none';

  updateTTGameUI();
  renderTTGameCanvas(0);

  /* A new scenario starts at the top, not where the last result ended. */
  const body = document.querySelector('#timeTravelModal .tt-body');
  if(body) body.scrollTop = 0;
}

function shareTTGamePnL(){
  const out = TT_STATE.lastOutcome;
  const sc = out ? out.sc : TT_SCENARIOS[TT_STATE.scenarioIdx];
  let entryP, exitP, pnlPct, pnlUSD, betAmt, side;
  if(out){
    ({ entryP, exitP, pnlPct, pnlUSD, betAmt, side } = out);
  } else {
    const pre = generateTTCandles(sc.baseP, sc.preDeltas);
    const future = generateTTCandles(pre[pre.length - 1].c, sc.revealDeltas);
    entryP = pre[pre.length - 1].c;
    exitP = future[future.length - 1].c;
    const rawPct = ((exitP - entryP) / entryP) * 100;
    side = TT_STATE.side;
    pnlPct = side === 'long' ? rawPct : -rawPct;
    betAmt = TT_STATE.bet === 'max' ? TT_STATE.bankroll : Math.min(TT_STATE.bet, TT_STATE.bankroll);
    pnlUSD = (pnlPct / 100) * betAmt;
  }

  const challengeTrade = {
    symbol: sc.realAsset.split(' ')[0],
    name: `${sc.realAsset} (Time Travel Challenge #${sc.id})`,
    side,
    entryPrice: entryP,
    exitPrice: exitP,
    pnlPct,
    pnlUSD,
    amountUSD: betAmt
  };

  closeTimeTravelGame();
  openPnLModal(challengeTrade);
}

/* ══════════════════ PATTERN CHEAT SHEET & BIBLE ══════════════════ */
const PATTERN_GUIDE_DATA = [
  {
    id: 'golden-cross',
    name: 'Golden Cross',
    category: 'cross',
    tag: 'bullish',
    winRate: '72% Win Rate',
    timeframe: 'Daily / 4H',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="10" y1="70" x2="190" y2="20" stroke="var(--yellow)" stroke-width="2.5"/><line x1="10" y1="50" x2="190" y2="40" stroke="#7a9cc0" stroke-width="2" stroke-dasharray="4,4"/><circle cx="105" cy="45" r="5" fill="var(--green)"/><text x="115" y="42" fill="var(--green)" font-size="10" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">50 MA &gt; 200 MA</text></svg>`,
    desc: 'Occurs when the 50-period moving average crosses above the 200-period moving average. Signals a massive shift from long-term seller dominance to aggressive institutional accumulation.',
    entry: 'Enter long on the confirmed candle close after the 50 MA crosses above the 200 MA, or on a back-test retest of the cross.',
    stop: 'Place stop-loss 2% to 4% below the 200 MA support level.',
    target: 'Ride trend until 50 MA flattens or trailing stop under swing lows is hit.'
  },
  {
    id: 'death-cross',
    name: 'Death Cross',
    category: 'cross',
    tag: 'bearish',
    winRate: '69% Win Rate',
    timeframe: 'Daily / 4H',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="10" y1="20" x2="190" y2="70" stroke="var(--red)" stroke-width="2.5"/><line x1="10" y1="40" x2="190" y2="50" stroke="#7a9cc0" stroke-width="2" stroke-dasharray="4,4"/><circle cx="105" cy="45" r="5" fill="var(--red)"/><text x="115" y="55" fill="var(--red)" font-size="10" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">50 MA &lt; 200 MA</text></svg>`,
    desc: 'Occurs when the 50-period moving average crosses below the 200-period moving average. Signals that long-term momentum has deteriorated into a systemic bear trend.',
    entry: 'Enter short on confirmed daily close below the cross, or on relief rallies retesting the descending 50 MA.',
    stop: 'Place stop-loss above the 50 MA or previous swing high.',
    target: 'Next major historical horizontal support zone or multi-month liquidity pool.'
  },
  {
    id: 'bull-flag',
    name: 'Bull Flag',
    category: 'continuation',
    tag: 'bullish',
    winRate: '68% Win Rate',
    timeframe: '1H / 4H / Daily',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="25" y1="75" x2="65" y2="25" stroke="var(--green)" stroke-width="3"/><line x1="65" y1="25" x2="135" y2="45" stroke="var(--accent)" stroke-width="1.5"/><line x1="65" y1="45" x2="135" y2="65" stroke="var(--accent)" stroke-width="1.5"/><polyline points="135,45 175,15" stroke="var(--green)" stroke-width="2.5" stroke-dasharray="3,3"/><text x="120" y="20" fill="var(--green)" font-size="10" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">Breakout ▲</text></svg>`,
    desc: 'A sharp, near-vertical upward advance (the pole) followed by a calm, downward-sloping consolidation channel (the flag) on drying volume. Sellers cannot drive prices down, setting up a second explosive leg up.',
    entry: 'Buy on a decisive breakout candle close above the upper descending flag trendline with rising volume.',
    stop: 'Place stop-loss just below the lowest trough of the flag channel.',
    target: 'Measured move: Add the vertical distance of the flagpole to the breakout price.'
  },
  {
    id: 'bear-flag',
    name: 'Bear Flag',
    category: 'continuation',
    tag: 'bearish',
    winRate: '67% Win Rate',
    timeframe: '1H / 4H / Daily',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="25" y1="15" x2="65" y2="65" stroke="var(--red)" stroke-width="3"/><line x1="65" y1="65" x2="135" y2="45" stroke="var(--yellow)" stroke-width="1.5"/><line x1="65" y1="45" x2="135" y2="25" stroke="var(--yellow)" stroke-width="1.5"/><polyline points="135,45 175,75" stroke="var(--red)" stroke-width="2.5" stroke-dasharray="3,3"/><text x="120" y="80" fill="var(--red)" font-size="10" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">Breakdown ▼</text></svg>`,
    desc: 'A sharp downward selloff (flagpole) followed by a slow, upward-drifting consolidation channel on low volume. Bids are weak and hesitant, signaling an impending breakdown.',
    entry: 'Sell or short on a clean break and close below the lower ascending trendline.',
    stop: 'Place stop-loss above the highest crest of the flag channel.',
    target: 'Measured move: Subtract the flagpole height from the breakdown point.'
  },
  {
    id: 'double-bottom',
    name: 'Double Bottom (W-Pattern)',
    category: 'reversal',
    tag: 'bullish',
    winRate: '75% Win Rate',
    timeframe: '4H / Daily',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="15" y1="20" x2="55" y2="70" stroke="#7a9cc0" stroke-width="2"/><line x1="55" y1="70" x2="95" y2="35" stroke="#7a9cc0" stroke-width="2"/><line x1="95" y1="35" x2="135" y2="70" stroke="#7a9cc0" stroke-width="2"/><line x1="135" y1="70" x2="185" y2="20" stroke="var(--green)" stroke-width="2.5"/><line x1="30" y1="35" x2="190" y2="35" stroke="var(--yellow)" stroke-width="1" stroke-dasharray="3,3"/><text x="120" y="30" fill="var(--yellow)" font-size="9" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">Neckline</text></svg>`,
    desc: 'Price reaches a low, rebounds to a peak (neckline), drops back to test the low, and aggressively rejects lower prices. Signals strong buyer defense and a definitive momentum reversal.',
    entry: 'Enter on a breakout close above the neckline resistance, or on a successful pullback retest of the neckline.',
    stop: 'Place stop-loss below the second trough low or halfway down the pattern.',
    target: 'Project the vertical distance between the bottoms and the neckline above the breakout point.'
  },
  {
    id: 'double-top',
    name: 'Double Top (M-Pattern)',
    category: 'reversal',
    tag: 'bearish',
    winRate: '73% Win Rate',
    timeframe: '4H / Daily',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="15" y1="70" x2="55" y2="20" stroke="#7a9cc0" stroke-width="2"/><line x1="55" y1="20" x2="95" y2="55" stroke="#7a9cc0" stroke-width="2"/><line x1="95" y1="55" x2="135" y2="20" stroke="#7a9cc0" stroke-width="2"/><line x1="135" y1="20" x2="185" y2="70" stroke="var(--red)" stroke-width="2.5"/><line x1="30" y1="55" x2="190" y2="55" stroke="var(--yellow)" stroke-width="1" stroke-dasharray="3,3"/><text x="120" y="66" fill="var(--yellow)" font-size="9" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">Neckline</text></svg>`,
    desc: 'Price rallies to a resistance peak, pulls back to a neckline trough, tests the peak a second time, and fails with heavy selling volume. Signals buyer exhaustion and trend termination.',
    entry: 'Short on a decisive breakdown close below the neckline support.',
    stop: 'Place stop-loss above the second peak or neckline.',
    target: 'Measure height from peak to neckline and project downward from neckline breakdown.'
  },
  {
    id: 'head-shoulders',
    name: 'Head & Shoulders',
    category: 'reversal',
    tag: 'bearish',
    winRate: '78% Win Rate',
    timeframe: '4H / Daily / Weekly',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><polyline points="20,65 50,35 80,65 110,15 140,65 170,35 190,75" fill="none" stroke="var(--red)" stroke-width="2"/><line x1="30" y1="65" x2="180" y2="65" stroke="var(--yellow)" stroke-width="1" stroke-dasharray="3,3"/><text x="100" y="10" fill="var(--text)" font-size="8" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" text-anchor="middle">HEAD</text></svg>`,
    desc: 'Features a left shoulder peak, a higher head peak, and a lower right shoulder peak connected by a neckline support. Demonstrates buyers failing to create a higher high on the right shoulder.',
    entry: 'Enter short when price breaks and closes below the neckline support.',
    stop: 'Place stop-loss above the right shoulder high.',
    target: 'Measure vertical distance from top of head to neckline, and project downward from breakout.'
  },
  {
    id: 'inv-head-shoulders',
    name: 'Inverse Head & Shoulders',
    category: 'reversal',
    tag: 'bullish',
    winRate: '79% Win Rate',
    timeframe: '4H / Daily / Weekly',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><polyline points="20,25 50,55 80,25 110,75 140,25 170,55 190,15" fill="none" stroke="var(--green)" stroke-width="2"/><line x1="30" y1="25" x2="180" y2="25" stroke="var(--yellow)" stroke-width="1" stroke-dasharray="3,3"/><text x="100" y="85" fill="var(--text)" font-size="8" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" text-anchor="middle">HEAD</text></svg>`,
    desc: 'A bullish reversal pattern consisting of a left shoulder trough, a deeper head trough, and a higher right shoulder trough. Indicates sellers are completely exhausted and bulls are taking control.',
    entry: 'Buy when price breaks and closes above the neckline resistance.',
    stop: 'Place stop-loss below the right shoulder low.',
    target: 'Measure height from lowest head trough to neckline and project upward from breakout.'
  },
  {
    id: 'asc-triangle',
    name: 'Ascending Triangle',
    category: 'continuation',
    tag: 'bullish',
    winRate: '71% Win Rate',
    timeframe: '1H / 4H / Daily',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="30" y1="25" x2="170" y2="25" stroke="var(--red)" stroke-width="2"/><line x1="30" y1="75" x2="150" y2="25" stroke="var(--green)" stroke-width="2"/><polyline points="30,75 60,25 90,55 120,25 140,40 175,15" fill="none" stroke="var(--accent)" stroke-width="1.5"/><text x="145" y="15" fill="var(--green)" font-size="9" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">Break ▲</text></svg>`,
    desc: 'Formed by a flat horizontal resistance ceiling and an ascending lower trendline of higher lows. Buyers are stepping in earlier and earlier on every dip, pressuring supply at resistance.',
    entry: 'Buy on a high-volume candle close above the horizontal resistance.',
    stop: 'Place stop-loss below the most recent higher swing low.',
    target: 'Measure widest vertical distance of triangle and project upward from breakout.'
  },
  {
    id: 'desc-triangle',
    name: 'Descending Triangle',
    category: 'continuation',
    tag: 'bearish',
    winRate: '70% Win Rate',
    timeframe: '1H / 4H / Daily',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="30" y1="65" x2="170" y2="65" stroke="var(--green)" stroke-width="2"/><line x1="30" y1="15" x2="150" y2="65" stroke="var(--red)" stroke-width="2"/><polyline points="30,15 60,65 90,35 120,65 140,50 175,75" fill="none" stroke="var(--accent)" stroke-width="1.5"/><text x="145" y="85" fill="var(--red)" font-size="9" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">Break ▼</text></svg>`,
    desc: 'Formed by a flat horizontal support floor and a descending upper trendline of lower highs. Sellers are aggressively pushing rallies lower until floor support inevitably snaps.',
    entry: 'Short on a decisive close below the horizontal support line.',
    stop: 'Place stop-loss above the most recent lower swing high.',
    target: 'Measure widest vertical height of triangle and project downward from breakdown.'
  },
  {
    id: 'rsi-divergence',
    name: 'Bullish RSI Divergence',
    category: 'reversal',
    tag: 'bullish',
    winRate: '74% Win Rate',
    timeframe: '1H / 4H / Daily',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><line x1="30" y1="30" x2="160" y2="55" stroke="var(--red)" stroke-width="2"/><text x="165" y="55" fill="var(--red)" font-size="8" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">Price: Lower Low</text><line x1="30" y1="80" x2="160" y2="65" stroke="var(--green)" stroke-width="2"/><text x="165" y="75" fill="var(--green)" font-size="8" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">RSI: Higher Low</text></svg>`,
    desc: 'Price forms a lower low, but the Relative Strength Index (RSI) forms a higher low. This indicates that downside selling momentum is rapidly evaporating even as price momentarily dips.',
    entry: 'Enter long when RSI crosses back above 30 or 40 and price prints a bullish reversal candle.',
    stop: 'Place stop-loss below the recent price swing low wick.',
    target: 'Take profit at the 50 RSI midline or key horizontal resistance.'
  },
  {
    id: 'bb-squeeze',
    name: 'Bollinger Band Squeeze',
    category: 'volatility',
    tag: 'neutral',
    winRate: '76% Win Rate',
    timeframe: '1H / 4H / Daily',
    svg: `<svg viewBox="0 0 200 90" width="100%" height="90"><path d="M10,20 Q60,30 100,42 Q140,30 190,10" fill="none" stroke="var(--accent)" stroke-width="2"/><path d="M10,70 Q60,60 100,48 Q140,60 190,80" fill="none" stroke="var(--accent)" stroke-width="2"/><circle cx="100" cy="45" r="4" fill="var(--yellow)"/><text x="110" y="47" fill="var(--yellow)" font-size="9" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">SQUEEZE</text></svg>`,
    desc: 'Upper and lower Bollinger Bands contract to extreme narrowness, indicating historic volatility compression. In financial markets, periods of extreme calm are always followed by explosive volatility expansions.',
    entry: 'Enter in the direction of the candle that closes completely outside the contracting bands with volume.',
    stop: 'Place stop-loss on the opposite side of the 20-period middle moving average band.',
    target: 'Hold until band expansion reaches 2 standard deviations or begins re-curling inward.'
  }
];

let _activePatternFilter = 'all';
let _activePatternSearch = '';

function renderPatternGuide(filterCat = 'all', searchTerm = '', highlightId = ''){
  const grid = document.getElementById('patGuideGrid');
  if(!grid) return;

  /* New result set starts at the top instead of inheriting a deep scroll. */
  const scrollBody = grid.closest('.pat-guide-body');
  if(scrollBody) scrollBody.scrollTop = 0;

  const q = (searchTerm || '').toLowerCase().trim();
  const list = PATTERN_GUIDE_DATA.filter(p => {
    const matchCat = (filterCat === 'all') || (p.category === filterCat) || (p.tag === filterCat);
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.entry.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  if(!list.length){
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:40px 20px;color:var(--text3);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;">
        🔍 No chart patterns found matching "${escHtml(searchTerm)}". Try searching "Flag", "Cross", "Triangle", or "Reversal".
      </div>
    `;
    return;
  }

  grid.innerHTML = list.map(p => {
    const isHigh = highlightId && (p.id === highlightId || p.name.toLowerCase().includes(highlightId.toLowerCase()));
    return `
      <div class="pat-card ${isHigh ? 'highlighted' : ''}" id="patCard_${p.id}">
        <div class="pat-card-top">
          <span class="pat-card-badge ${p.tag}">${p.tag}</span>
          <span class="pat-card-winrate">Illustrative</span>
        </div>
        <div class="pat-card-name">${p.name}</div>
        <div class="pat-card-svg-wrap">
          ${p.svg}
        </div>
        <div class="pat-card-desc">${p.desc}</div>
        <div class="pat-card-rules">
          <div class="pat-rule-row entry"><b>🟢 Entry:</b> ${p.entry}</div>
          <div class="pat-rule-row stop"><b>🛑 Stop Loss:</b> ${p.stop}</div>
          <div class="pat-rule-row target"><b>🎯 Target:</b> ${p.target}</div>
        </div>
      </div>
    `;
  }).join('');

  if(highlightId){
    setTimeout(() => {
      const el = document.querySelector('.pat-card.highlighted');
      const body = el && el.closest('.pat-guide-body');
      if(!el) return;
      if(!body){
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      /* Align the card's top just below the sticky search/filter bar so its
         name is never hidden behind it, especially in short landscape. */
      const subbar = document.querySelector('.pat-guide-subbar');
      const top = body.scrollTop + el.getBoundingClientRect().top - body.getBoundingClientRect().top - (subbar ? subbar.offsetHeight : 0);
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      body.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
    }, 150);
  }
}

function openPatternGuideModal(searchOrId = ''){
  const modal = document.getElementById('patternGuideModal');
  if(!modal) return;
  modal.classList.remove('hide');
  const body = modal.querySelector('.pat-guide-body');
  if(body) body.scrollTop = 0;

  let cleanId = '';
  if(typeof searchOrId === 'string' && searchOrId.trim()){
    cleanId = searchOrId.replace(/^[🎯▲▼\s]+/, '').trim().toLowerCase();
    // Normalize cleanId against common pattern keywords
    if(cleanId.includes('gold')) cleanId = 'golden-cross';
    else if(cleanId.includes('death')) cleanId = 'death-cross';
    else if(cleanId.includes('bull flag')) cleanId = 'bull-flag';
    else if(cleanId.includes('bear flag')) cleanId = 'bear-flag';
    else if(cleanId.includes('double bottom')) cleanId = 'double-bottom';
    else if(cleanId.includes('double top')) cleanId = 'double-top';
    else if(cleanId.includes('head')) cleanId = cleanId.includes('inv') ? 'inv-head-shoulders' : 'head-shoulders';
    else if(cleanId.includes('triangle')) cleanId = cleanId.includes('desc') ? 'desc-triangle' : 'asc-triangle';
    else if(cleanId.includes('divergence') || cleanId.includes('rsi')) cleanId = 'rsi-divergence';
    else if(cleanId.includes('bollinger') || cleanId.includes('squeeze')) cleanId = 'bb-squeeze';
  }

  _activePatternFilter = 'all';
  _activePatternSearch = '';

  const sInput = document.getElementById('patGuideSearch');
  if(sInput) sInput.value = '';

  const pills = document.querySelectorAll('.pat-filter-pill');
  pills.forEach((p, idx) => p.classList.toggle('active', idx === 0));

  renderPatternGuide('all', '', cleanId);
}

function closePatternGuideModal(){
  document.getElementById('patternGuideModal')?.classList.add('hide');
}

function setPatternGuideFilter(cat, btnEl){
  _activePatternFilter = cat;
  const pills = document.querySelectorAll('.pat-filter-pill');
  pills.forEach(p => p.classList.remove('active'));
  if(btnEl) btnEl.classList.add('active');
  renderPatternGuide(_activePatternFilter, _activePatternSearch);
}

function filterPatternGuide(){
  const sInput = document.getElementById('patGuideSearch');
  _activePatternSearch = sInput ? sInput.value : '';
  renderPatternGuide(_activePatternFilter, _activePatternSearch);
}




window.sharePnLToTwitter = sharePnLToTwitter;
window.nativeSharePnLCard = nativeSharePnLCard;
window.openTimeTravelGame = openTimeTravelGame;
window.closeTimeTravelGame = closeTimeTravelGame;
window.setTTGameSide = setTTGameSide;
window.setTTGameBet = setTTGameBet;
window.runTTGameReveal = runTTGameReveal;
window.nextTTGameScenario = nextTTGameScenario;
window.shareTTGamePnL = shareTTGamePnL;
window.resetTTGameStats = resetTTGameStats;
window.openPatternGuideModal = openPatternGuideModal;
window.closePatternGuideModal = closePatternGuideModal;
window.setPatternGuideFilter = setPatternGuideFilter;
window.filterPatternGuide = filterPatternGuide;

window.ST = ST;

// ── Drawing Tools State (Per-Coin Storage) ──────────────────────────────────
const DRW = {
  tool:   null,        // 'line'|'hline'|'ray'|'rect'|'fib'|'note'|null
  color:  '#7DB0FF',   // active draw color
  byCoin: {},          // { [coinId]: [{type,color,...}] }
  drawings: [],        // active coin's completed drawings array
  pending: null,       // drawing in progress {type,color,p1:{gi,price},p2:{gi,price}|null}
};
window.DRW = DRW;

function syncDrawingsForCoin(coinId){
  const key = coinId || (ST.coin && ST.coin.id) || 'bitcoin';
  DRW.byCoin=Object.assign(Object.create(null),DRW.byCoin||{});
  if(!Array.isArray(DRW.byCoin[key])) DRW.byCoin[key] = [];
  DRW.drawings = DRW.byCoin[key];
  DRW.pending = null;
  if(typeof updateDrawCount === 'function') updateDrawCount();
}
window.syncDrawingsForCoin = syncDrawingsForCoin;

// Convert canvas pixel X → candle index (within visible range)
function pxToCandleIdx(mx, canvasW) {
  const vis = ST.candles.slice(Math.max(0,ST.zoom.s), Math.min(ST.candles.length,ST.zoom.s+ST.zoom.r));
  if(!vis.length) return null;
  const PAD_L = 8, PAD_R = 82;
  const cW = canvasW - PAD_L - PAD_R;
  const cw = cW / vis.length;
  // Fractional position relative to candles so drawings land with 100% precision exactly where clicked
  const fracVis = (mx - PAD_L) / cw - 0.5;
  const intIdx = Math.max(0, Math.min(vis.length - 1, Math.round(fracVis)));
  return {
    visIdx: intIdx,
    globalIdx: ST.zoom.s + fracVis,
    candle: vis[intIdx]
  };
}

// Convert canvas pixel Y → price
function pxToPrice(my, canvasH) {
  const vis = ST.candles.slice(Math.max(0,ST.zoom.s), Math.min(ST.candles.length,ST.zoom.s+ST.zoom.r));
  if(!vis.length) return null;
  const allPx = vis.flatMap(c=>[c.h,c.l]);
  const rawMn = Math.min(...allPx), rawMx = Math.max(...allPx);
  const rp = (rawMx-rawMn)*0.06||rawMn*0.02||1;
  const minP = rawMn-rp, maxP = rawMx+rp, pRange = maxP-minP;
  const PAD_T=18, PAD_B=22, cH=canvasH-PAD_T-PAD_B;
  const price = maxP - ((my-PAD_T)/cH)*pRange;
  return price;
}

// Convert price → canvas pixel Y (inverse)
function priceToY(price, canvasH) {
  const vis = ST.candles.slice(Math.max(0,ST.zoom.s), Math.min(ST.candles.length,ST.zoom.s+ST.zoom.r));
  if(!vis.length) return 0;
  const allPx = vis.flatMap(c=>[c.h,c.l]);
  const rawMn = Math.min(...allPx), rawMx = Math.max(...allPx);
  const rp = (rawMx-rawMn)*0.06||rawMn*0.02||1;
  const minP = rawMn-rp, maxP = rawMx+rp, pRange = maxP-minP;
  const PAD_T=18, PAD_B=22, cH=canvasH-PAD_T-PAD_B;
  return PAD_T + (1-(price-minP)/pRange)*cH;
}

// Convert global candle index → canvas pixel X
function candleToX(globalIdx, canvasW) {
  const visIdx = globalIdx - ST.zoom.s;
  const r      = ST.zoom.r;
  const PAD_L  = 8, PAD_R = 82;
  const cW     = canvasW - PAD_L - PAD_R;
  const cw     = cW / r;
  return PAD_L + (visIdx + 0.5) * cw;
}

function setDrawTool(tool) {
  if(beginnerChartMode && tool)return;
  DRW.tool    = tool;
  DRW.pending = null;
  // Update cursor
  const zone = document.getElementById('chartZone');
  if(zone){
    zone.className = 'chart-zone' + (tool ? ' drawing-'+tool : '');
  }
  // Clear all draw tool buttons (right panel + mobile draw panel)
  ['dtLine','dtHLine','dtRay','dtRect','dtFib','dtNote','dtPointer'].forEach(id=>{
    document.getElementById(id)?.classList.remove('on');
  });
  document.querySelectorAll('.rp-dtool').forEach(b=>b.classList.remove('on'));
  document.querySelectorAll('.dtool').forEach(b=>b.classList.remove('on'));
  if(tool){
    const toolMap = {
      'line': 'dtLine',
      'hline': 'dtHLine',
      'ray': 'dtRay',
      'rect': 'dtRect',
      'fib': 'dtFib',
      'note': 'dtNote'
    };
    const targetId = toolMap[tool] || ('dt' + tool.charAt(0).toUpperCase() + tool.slice(1));
    document.getElementById(targetId)?.classList.add('on');
    document.querySelectorAll('.draw-panel .dtool').forEach(b=>{
      if(b.getAttribute('onclick') === `setDrawTool('${tool}')`) b.classList.add('on');
    });
  } else {
    document.getElementById('dtPointer')?.classList.add('on');
    document.querySelectorAll('.draw-panel .dtool').forEach(b=>{
      if(b.getAttribute('onclick') === 'setDrawTool(null)') b.classList.add('on');
    });
  }
  updateDrawCount();
  renderChart();
}

function setDrawColor(color, btnId) {
  DRW.color = color;
  // Sync all color swatches — both .draw-color (mobile) and .rp-color (right panel)
  document.querySelectorAll('.draw-color,.rp-color').forEach(b=>b.classList.remove('on'));
  const baseId = (btnId || '').replace(/2$/, '');
  if(baseId){
    document.getElementById(baseId)?.classList.add('on');
    document.getElementById(baseId + '2')?.classList.add('on');
  }
  saveState();
}

function undoDraw() {
  DRW.drawings.pop();
  DRW.pending = null;
  updateDrawCount();
  renderChart();
  saveState();
}

function clearDrawings() {
  const key = (ST.coin && ST.coin.id) || 'bitcoin';
  DRW.byCoin[key] = [];
  DRW.drawings = DRW.byCoin[key];
  DRW.pending  = null;
  updateDrawCount();
  renderChart();
  saveState();
}

function updateDrawCount() {
  const txt = DRW.drawings.length ? DRW.drawings.length + (DRW.drawings.length === 1 ? ' drawing' : ' drawings') : '';
  const el = document.getElementById('drawCount');
  if(el) el.textContent = txt;
  const elMob = document.getElementById('drawCountMobile');
  if(elMob) elMob.textContent = txt;
}


/* ══════════════════ PRICES (MULTI-SOURCE RESILIENT) ══════════════════ */
const DEFAULT_WL = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH' },
  { id: 'solana', name: 'Solana', symbol: 'SOL' },
  { id: 'binancecoin', name: 'BNB', symbol: 'BNB' },
  { id: 'ripple', name: 'XRP', symbol: 'XRP' },
  { id: 'cardano', name: 'Cardano', symbol: 'ADA' },
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE' },
  { id: 'avalanche-2', name: 'Avalanche', symbol: 'AVAX' }
];

// Map CoinGecko coin ID → Ticker symbol
const CC_SYM = {
  'bitcoin':'BTC','ethereum':'ETH','solana':'SOL','binancecoin':'BNB',
  'ripple':'XRP','dogecoin':'DOGE','cardano':'ADA','polkadot':'DOT',
  'avalanche-2':'AVAX','chainlink':'LINK','polygon':'MATIC','uniswap':'UNI',
  'litecoin':'LTC','stellar':'XLM','cosmos':'ATOM','monero':'XMR',
  'tron':'TRX','ethereum-classic':'ETC','near':'NEAR','algorand':'ALGO',
  'fantom':'FTM','hedera-hashgraph':'HBAR','vechain':'VET','filecoin':'FIL',
  'aave':'AAVE','maker':'MKR','compound-governance-token':'COMP',
  'the-sandbox':'SAND','decentraland':'MANA','axie-infinity':'AXS',
  'shiba-inu':'SHIB','pepe':'PEPE','floki':'FLOKI','bonk':'BONK','wif':'WIF',
  'bitcoin-cash':'BCH','eos':'EOS','dash':'DASH','zcash':'ZEC',
  'the-open-network':'TON','sui':'SUI','aptos':'APT',
  'arbitrum':'ARB','optimism':'OP','injective-protocol':'INJ',
  'sei-network':'SEI','celestia':'TIA','worldcoin-wld':'WLD',
  'render-token':'RNDR','fetch-ai':'FET','singularitynet':'AGIX',
  'ocean-protocol':'OCEAN','gala':'GALA','immutable-x':'IMX',
  'flow':'FLOW','chiliz':'CHZ','enjincoin':'ENJ','blur':'BLUR',
  'lido-dao':'LDO','curve-dao-token':'CRV','synthetix-network-token':'SNX',
  'the-graph':'GRT','basic-attention-token':'BAT','0x':'ZRX',
  'decred':'DCR','qtum':'QTUM','zilliqa':'ZIL','icon':'ICX',
  'minswap':'MIN','sundaeswap':'SUNDAE','wingriders':'WRT',
  'liqwid-finance':'LQ','indigo-dao':'INDY','world-mobile-token':'WMT',
  'iagon':'IAG','snek':'SNEK','nmkr':'NMKR','genius-yield':'GENS',
  'empowa':'EMP','lenfi':'LENFI','hosky-token':'HOSKY','optim-finance':'OPTIM'
};

// Kraken pair mapping for keyless, 100% CORS multi-ticker queries
const KRAKEN_PAIRS = {
  'BTC': 'XXBTZUSD', 'XBT': 'XXBTZUSD',
  'ETH': 'XETHZUSD',
  'SOL': 'SOLUSD',
  'BNB': 'BNBUSD',
  'ADA': 'ADAUSD',
  'DOGE': 'XDGUSD',
  'XRP': 'XXRPZUSD',
  'AVAX': 'AVAXUSD',
  'DOT': 'DOTUSD',
  'LINK': 'LINKUSD',
  'POL': 'POLUSD',
  'MATIC': 'POLUSD',
  'LTC': 'XLTCZUSD',
  'UNI': 'UNIUSD',
  'SHIB': 'SHIBUSD',
  'PEPE': 'PEPEUSD',
  'NEAR': 'NEARUSD',
  'ATOM': 'ATOMUSD',
  'SUI': 'SUIUSD',
  'TRX': 'TRXUSD',
  'BCH': 'BCHUSD',
  'XLM': 'XXLMZUSD'
};

// Circulating supply reference map for instant, resilient market cap computation
const CIRCULATING_SUPPLIES = {
  'BTC': 19780000, 'XBT': 19780000,
  'ETH': 120400000,
  'SOL': 471000000,
  'BNB': 144500000,
  'XRP': 56900000000,
  'DOGE': 146800000000,
  'ADA': 35700000000,
  'AVAX': 406000000,
  'DOT': 1430000000,
  'LINK': 608000000,
  'POL': 10000000000, 'MATIC': 10000000000,
  'LTC': 75000000,
  'UNI': 600000000,
  'SHIB': 589260000000000,
  'PEPE': 420690000000000,
  'NEAR': 1220000000,
  'ATOM': 390000000,
  'SUI': 2850000000,
  'TRX': 86400000000,
  'BCH': 19780000,
  'XLM': 29800000000,
  'APT': 510000000,
  'ICP': 470000000,
  'FET': 2600000000,
  'RENDER': 518000000,
  'TAO': 7380000,
  'ARB': 4090000000,
  'OP': 1250000000,
  'KAS': 25000000000,
  'XMR': 18400000,
  'TON': 2540000000,
  'ETC': 149000000,
  'HBAR': 37600000000,
  'FIL': 598000000,
  'VET': 80900000000,
  'INJ': 100000000,
  'STX': 1500000000,
  'BONK': 75000000000000,
  'WIF': 998900000,
  'FLOKI': 9680000000000,
  'CRV': 1250000000,
  'AAVE': 14900000,
  'MKR': 920000
};

function getCoinSupply(sym, id) {
  const s = (sym || '').toUpperCase();
  if (knownExchangeAsset(id,s) && CIRCULATING_SUPPLIES[s]) return CIRCULATING_SUPPLIES[s];
  if (typeof CC_SYM !== 'undefined') {
    const byId = Object.keys(CC_SYM).find(k => k === id || k.toLowerCase() === (id||'').toLowerCase());
    if (byId && CC_SYM[byId] && CIRCULATING_SUPPLIES[CC_SYM[byId].toUpperCase()]) {
      return CIRCULATING_SUPPLIES[CC_SYM[byId].toUpperCase()];
    }
  }
  return 0;
}

function getCoinMcap(c) {
  if (!c) return 0;
  if (c.mcap && c.mcap > 0) return c.mcap;
  const sym = (c.symbol || '').toUpperCase();
  const id = c.id || '';
  
  // 1. Direct CoinPaprika cached tickers
  if (typeof FallbackMarketEngine !== 'undefined' && typeof FallbackMarketEngine.getMarketCap === 'function') {
    const pmc = FallbackMarketEngine.getMarketCap(sym, id);
    if (pmc > 0) return pmc;
  }
  
  // 2. Circulating supply * price
  let p = c.price || 0;
  if (!p && knownExchangeAsset(id,sym) && typeof LivePriceEngine !== 'undefined' && LivePriceEngine.prices && LivePriceEngine.prices[sym]) {
    p = LivePriceEngine.prices[sym];
  }
  if (!p && typeof ST !== 'undefined' && ST.coin && assetIdentity(ST.coin.id,ST.coin.symbol) === assetIdentity(id,sym)) {
    p = ST.coin.price || 0;
  }
  if (p > 0) {
    const supply = getCoinSupply(sym, id);
    if (supply > 0) return p * supply;
  }
  return 0;
}

// Precision-safe price calculator: protects low-priced altcoins (PEPE, SHIB, BONK) from rounding to zero
function calcMicroTickPrice(currentPrice, delta) {
  const p = currentPrice + delta;
  if (!p || isNaN(p) || p <= 0) return currentPrice;
  const a = Math.abs(p);
  if (a < 0.000001) return Number(p.toFixed(9));
  if (a < 0.0001) return Number(p.toFixed(8));
  if (a < 0.01) return Number(p.toFixed(6));
  if (a < 1) return Number(p.toFixed(5));
  return Number(p.toFixed(2));
}

/* ══════════════════ REAL-TIME LIVE PRICE STREAMING ENGINE ══════════════════ */
let _cbUsdPairsPromise = null;
function fetchMarketRequest(url){return fetch(url,{signal:AbortSignal.timeout(8000)});}
async function hasCoinbaseUSD(sym){
  const s = (sym || '').toUpperCase().split('-')[0];
  if(!s) return false;
  const cached = StorageCache.get('cb_usd_pairs_v1');
  if(Array.isArray(cached)) return cached.includes(s);
  if(!_cbUsdPairsPromise){
    _cbUsdPairsPromise = fetchMarketRequest('https://api.exchange.coinbase.com/products')
      .then(r => r.ok ? r.json() : [])
      .then(arr => {
        const list = Array.isArray(arr)
          ? [...new Set(arr.filter(p => p && p.quote_currency === 'USD' && !p.trading_disabled && p.status !== 'delisted').map(p => (p.base_currency || '').toUpperCase()))]
          : [];
        if(list.length) StorageCache.set('cb_usd_pairs_v1', list, 21600000);
        return list;
      })
      .catch(() => ['BTC','ETH','SOL','XRP','DOGE','ADA','AVAX','LINK','LTC','DOT','UNI','AAVE','NEAR','ATOM','SUI','APT','ARB','OP','MATIC','SHIB','PEPE','BONK','WIF'])
      .finally(()=>{_cbUsdPairsPromise=null;});
  }
  const list = await _cbUsdPairsPromise;
  return Array.isArray(list) ? list.includes(s) : false;
}

// Symbol-only exchange feeds are appropriate only for a confirmed asset ID.
function knownExchangeAsset(id, symbol){
  const key=String(id||'').toLowerCase();
  const sym=String(symbol||'').toUpperCase();
  if(!key || !sym) return false;
  return (Object.prototype.hasOwnProperty.call(CC_SYM,key) && CC_SYM[key] === sym)
    || Object.keys(CC_SYM).some(coinId=>CC_SYM[coinId]===sym && key===sym.toLowerCase()+'-'+coinId);
}

function assetIdentity(id,symbol) {
  const key=String(id||'').trim().toLowerCase(), sym=String(symbol||'').toUpperCase();
  if (!key) return '';
  if(knownExchangeAsset(key,sym)){
    const prefix=sym.toLowerCase()+'-';
    if(key.startsWith(prefix)&&Object.hasOwn(CC_SYM,key.slice(prefix.length))&&CC_SYM[key.slice(prefix.length)]===sym) return key.slice(prefix.length);
  }
  return key;
}
function exactAssetQuote(id,symbol) {
  const key=assetIdentity(id,symbol);
  return getFreshPaperQuote(key)||getFreshPaperQuote(id)||null;
}
function displayTickMatches(coin, symbol, meta){
  if(!coin || String(coin.symbol||'').toUpperCase()!==symbol) return false;
  return meta?.id ? assetIdentity(coin.id,coin.symbol)===assetIdentity(meta.id,symbol) : knownExchangeAsset(coin.id,symbol);
}

const LivePriceEngine = {
  cbWs: null,
  krakenWs: null,
  activeSym: 'BTC',
  subscribedCb: new Set(),
  subscribedKraken: new Set(),
  prices: {},
  open24Map: {},
  open24Priority: {},
  open24At: {},
  lastPrice: null,
  lastRealPrice: null,
  lastTickTime: 0,
  displayQuote: null,
  quoteConnecting: false,
  microTickTimer: null,
  fallbackTimer: null,
  wlPollTimer: null,
  reconnectAttempts: 0,
  reconnectTimer: null,
  krakenReconnectTimer: null,
  _lastCgWlPoll: 0,
  _wlPolling: false,
  _activePolling: false,
  isConnected: false,
  renderScheduled: false,

  coreSymbols: ['BTC', 'ETH', 'SOL', 'ADA', 'DOGE', 'AVAX', 'LINK', 'XRP', 'SUI', 'NEAR', 'SHIB', 'DOT', 'LTC', 'UNI', 'BNB'],

  _initialized: false,

  destroy(){
    if(this.microTickTimer) clearInterval(this.microTickTimer);
    if(this.fallbackTimer) clearInterval(this.fallbackTimer);
    if(this.wlPollTimer) clearInterval(this.wlPollTimer);
    if(this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if(this.krakenReconnectTimer) clearTimeout(this.krakenReconnectTimer);
    this.microTickTimer = null;
    this.fallbackTimer = null;
    this.wlPollTimer = null;
    this.reconnectTimer = null;
    this.krakenReconnectTimer = null;
    if(this.cbWs){
      try {
        this.cbWs.onopen = null;
        this.cbWs.onmessage = null;
        this.cbWs.onerror = null;
        this.cbWs.onclose = null;
        this.cbWs.close();
      } catch(e){}
      this.cbWs = null;
    }
    if(this.krakenWs){
      try {
        this.krakenWs.onopen = null;
        this.krakenWs.onmessage = null;
        this.krakenWs.onerror = null;
        this.krakenWs.onclose = null;
        this.krakenWs.close();
      } catch(e){}
      this.krakenWs = null;
    }
    this._initialized = false;
  },

  connect(){
    if(!this.cbWs || this.cbWs.readyState > 1){
      this.connectCoinbase();
    }
    if(!this.krakenWs || this.krakenWs.readyState > 1){
      this.connectKraken();
    }
    this.startMicroTicks();
    this.startFallbackMonitor();
    this.pollActiveCoin();
    this.pollWatchlist();

    // Subscribe any active paper trading positions loaded from storage
    if(window.SIM && Array.isArray(window.SIM.positions) && window.SIM.positions.length > 0){
      window.SIM.positions.forEach(p => {
        const sym = (p.symbol || '').toUpperCase();
        if(sym) this.subscribe(sym);
      });
    }
  },

  init(){
    // Prevent destructive duplicate re-initialization if already connected or connecting
    if(this._initialized && (this.cbWs && this.cbWs.readyState <= 1)){
      return;
    }
    this._initialized = true;

    if(window.LivePriceEngine && typeof window.LivePriceEngine.destroy === 'function' && window.LivePriceEngine !== this){
      try { window.LivePriceEngine.destroy(); } catch(e){}
    }
    this.destroy();
    this._initialized = true;

    const curSym = (ST.coin && ST.coin.symbol ? ST.coin.symbol : 'BTC').toUpperCase();
    this.activeSym = curSym;
    if(ST.coin && ST.coin.price > 0){
      this.lastPrice = ST.coin.price;
      this.lastRealPrice = ST.coin.price;
      this.lastTickTime = Date.now();
    }
    window.LivePriceEngine = this;
    this.connectCoinbase();
    this.connectKraken();
    this.startMicroTicks();
    this.startFallbackMonitor();
    this.pollActiveCoin();
    this.pollWatchlist();

    // Subscribe any active paper trading positions loaded from storage
    if(window.SIM && Array.isArray(window.SIM.positions) && window.SIM.positions.length > 0){
      window.SIM.positions.forEach(p => {
        const sym = (p.symbol || '').toUpperCase();
        if(sym) this.subscribe(sym);
      });
    }
  },

  connectCoinbase(){
    if(this.cbWs && (this.cbWs.readyState === WebSocket.OPEN || this.cbWs.readyState === WebSocket.CONNECTING)){
      return;
    }
    this.updateStatus('connecting');

    try {
      this.cbWs = new WebSocket('wss://ws-feed.exchange.coinbase.com');

      this.cbWs.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.updateStatus('live');

        const syms = new Set([...this.coreSymbols, this.activeSym]);
        if(window.SIM && Array.isArray(window.SIM.positions)){
          window.SIM.positions.forEach(p => { if(p.symbol) syms.add(p.symbol.toUpperCase()); });
        }
        if(ST.wl && ST.wl.length){
          ST.wl.forEach(c => {
            if(c.symbol) syms.add(c.symbol.toUpperCase());
          });
        }

        const productIds = Array.from(syms).map(s => `${s}-USD`);
        this.subscribedCb = new Set(productIds);

        this.cbWs.send(JSON.stringify({
          type: 'subscribe',
          product_ids: productIds,
          channels: ['ticker']
        }));
        if(typeof window.resubscribeLiveMarkets === 'function') window.resubscribeLiveMarkets();
      };

      this.cbWs.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if(data.type === 'ticker' && data.product_id && data.price != null){
            const sym = data.product_id.split('-')[0].toUpperCase();
            const price = parseFloat(data.price);
            const open24h = data.open_24h ? parseFloat(data.open_24h) : null;
            const vol24h = data.volume_24h ? parseFloat(data.volume_24h) : null;
            this.handleTick(sym, price, open24h, vol24h, true, 2, {kind:'stream', source:'Coinbase stream', at:Date.parse(data.time || '')});
          }
        } catch(e) {}
      };

      this.cbWs.onerror = () => {};

      this.cbWs.onclose = () => {
        this.isConnected = false;
        this.updateStatus('offline');
        this.scheduleReconnect();
      };

    } catch(err) {
      this.scheduleReconnect();
    }
  },

  connectKraken(){
    if(this.krakenWs && (this.krakenWs.readyState === WebSocket.OPEN || this.krakenWs.readyState === WebSocket.CONNECTING)){
      return;
    }
    try {
      this.krakenWs = new WebSocket('wss://ws.kraken.com');
      this.krakenWs.onopen = () => {
        const pairs = ['XBT/USD', 'ETH/USD', 'SOL/USD', 'ADA/USD', 'DOGE/USD', 'XRP/USD', 'DOT/USD', 'LTC/USD', 'AVAX/USD', 'LINK/USD'];
        this.krakenWs.send(JSON.stringify({
          event: 'subscribe',
          pair: pairs,
          subscription: { name: 'ticker' }
        }));
        this.subscribedKraken = new Set(pairs);
        if(typeof window.resubscribeLiveMarkets === 'function') window.resubscribeLiveMarkets();
      };
      this.krakenWs.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if(Array.isArray(data) && data[1] && data[1].c){
            const pair = data[3] || '';
            const rawBase = pair.split('/')[0].toUpperCase();
            const KRAKEN_BASE_MAP = { XBT: 'BTC', XXBT: 'BTC', XDG: 'DOGE', XETH: 'ETH', XXRP: 'XRP', XLTC: 'LTC', XXLM: 'XLM' };
            const sym = KRAKEN_BASE_MAP[rawBase] || rawBase;
            const p = parseFloat(data[1].c[0]);
            const o = parseFloat(data[1].o?.[1]);
            if(p > 0){
              this.handleTick(sym, p, o, null, true, 1, {kind:'stream'});
            }
          }
        } catch(e) {}
      };
      this.krakenWs.onerror = () => {};
      this.krakenWs.onclose = () => {
        if(!this._initialized) return;
        if(this.krakenReconnectTimer) clearTimeout(this.krakenReconnectTimer);
        this.krakenReconnectTimer = setTimeout(() => {
          this.krakenReconnectTimer = null;
          if(this._initialized) this.connectKraken();
        }, 6000);
      };
    } catch(e) {}
  },

  scheduleReconnect(){
    if(this.reconnectTimer) clearTimeout(this.reconnectTimer);
    const delay = Math.min(20000, 2000 * Math.pow(1.5, this.reconnectAttempts));
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => this.connectCoinbase(), delay);
  },

  setCoin(sym, price, id){
    if(!sym) return;
    const s = sym.toUpperCase();
    this.activeSym = s;
    this.refreshQuoteBadge();
    const productId = `${s}-USD`;

    // CRUCIAL: Immediately switch lastPrice to the new coin's price (prevents BTC leak!)
    if(typeof price === 'number' && price > 0){
      this.lastPrice = price;
      this.lastRealPrice = price;
      this.lastTickTime = Date.now();
    } else {
      const wlMatch = (ST.wl || []).find(c => c.id === id);
      if(wlMatch && wlMatch.price > 0){
        this.lastPrice = wlMatch.price;
        this.lastRealPrice = wlMatch.price;
        this.lastTickTime = Date.now();
      } else {
        this.lastPrice = null;
        this.lastRealPrice = null;
        this.lastTickTime = 0;
      }
    }


    const priceEl = document.getElementById('chPrice');
    if(this.lastPrice && this.lastPrice > 0){
      if(priceEl) priceEl.textContent = '$' + fP(this.lastPrice);
    } else {
      if(priceEl) priceEl.textContent = '$—';
    }

    if(this.cbWs && this.cbWs.readyState === WebSocket.OPEN && !this.subscribedCb.has(productId)){
      this.subscribedCb.add(productId);
      this.cbWs.send(JSON.stringify({
        type: 'subscribe',
        product_ids: [productId],
        channels: ['ticker']
      }));
    }
    this.pollActiveCoin();
  },

  getLivePrice(sym){
    if(!sym) return null;
    const s = sym.toUpperCase();
    const activeCurrentSym = (ST.coin && ST.coin.symbol ? ST.coin.symbol : this.activeSym || 'BTC').toUpperCase();
    if(s === activeCurrentSym && this.lastPrice && this.lastPrice > 0){
      return this.lastPrice;
    }
    if(this.prices && typeof this.prices[s] === 'number' && this.prices[s] > 0){
      return this.prices[s];
    }
    if(ST.wl && ST.wl.length){
      const wlMatch = ST.wl.find(c => (c.symbol||'').toUpperCase() === s);
      if(wlMatch && wlMatch.price > 0){
        this.prices[s] = wlMatch.price;
        return wlMatch.price;
      }
    }
    return null;
  },

  subscribe(sym){
    if(!sym) return;
    const s = sym.toUpperCase();
    const productId = `${s}-USD`;
    if(this.cbWs && this.cbWs.readyState === WebSocket.OPEN && !this.subscribedCb.has(productId)){
      this.subscribedCb.add(productId);
      try{
        this.cbWs.send(JSON.stringify({
          type: 'subscribe',
          product_ids: [productId],
          channels: ['ticker']
        }));
      }catch(e){}
    }
  },

  async subscribeBatch(symbols){
    if(!Array.isArray(symbols) || !symbols.length) return;
    const cleanSyms = [...new Set(symbols.map(s => String(s || '').toUpperCase()).filter(Boolean))];
    // 1. Coinbase Exchange WebSocket batch subscribe (filtered to valid USD pairs to avoid error disconnects)
    try {
      let cbList = StorageCache.get('cb_usd_pairs_v1');
      if(!Array.isArray(cbList) || !cbList.length){
        await hasCoinbaseUSD('BTC');
        cbList = StorageCache.get('cb_usd_pairs_v1') || [];
      }
      const cbSet = new Set(Array.isArray(cbList) ? cbList : []);
      const toSub = cleanSyms
        .filter(s => (cbSet.size === 0 || cbSet.has(s)) && !this.subscribedCb.has(`${s}-USD`))
        .slice(0, 60)
        .map(s => `${s}-USD`);
      if(toSub.length && this.cbWs && this.cbWs.readyState === WebSocket.OPEN){
        toSub.forEach(p => this.subscribedCb.add(p));
        this.cbWs.send(JSON.stringify({
          type: 'subscribe',
          product_ids: toSub,
          channels: ['ticker']
        }));
      }
    } catch(e){}

    // 2. Kraken WebSocket batch subscribe for high-cap pairs (covers TRX, TON, XMR, ZEC, etc.)
    try {
      const KRAKEN_WS_MAP = {
        BTC:'XBT/USD', ETH:'ETH/USD', SOL:'SOL/USD', XRP:'XRP/USD', DOGE:'XDG/USD', ADA:'ADA/USD',
        TRX:'TRX/USD', TON:'TON/USD', DOT:'DOT/USD', LTC:'LTC/USD', AVAX:'AVAX/USD', LINK:'LINK/USD',
        SUI:'SUI/USD', UNI:'UNI/USD', AAVE:'AAVE/USD', NEAR:'NEAR/USD', ATOM:'ATOM/USD', XMR:'XMR/USD',
        ZEC:'ZEC/USD', BCH:'BCH/USD', SHIB:'SHIB/USD', PEPE:'PEPE/USD', BONK:'BONK/USD', WIF:'WIF/USD',
        HBAR:'HBAR/USD', XLM:'XLM/USD', ALGO:'ALGO/USD', FIL:'FIL/USD', ICP:'ICP/USD', APT:'APT/USD',
        ARB:'ARB/USD', OP:'OP/USD', INJ:'INJ/USD', FET:'FET/USD', RENDER:'RENDER/USD', TAO:'TAO/USD',
        ONDO:'ONDO/USD', KAS:'KAS/USD', ETC:'ETC/USD', USDT:'USDT/USD', USDC:'USDC/USD'
      };
      const kToSub = cleanSyms
        .map(s => KRAKEN_WS_MAP[s])
        .filter(p => p && !this.subscribedKraken.has(p));
      if(kToSub.length && this.krakenWs && this.krakenWs.readyState === WebSocket.OPEN){
        kToSub.forEach(p => this.subscribedKraken.add(p));
        this.krakenWs.send(JSON.stringify({
          event: 'subscribe',
          pair: kToSub,
          subscription: { name: 'ticker' }
        }));
      }
    } catch(e){}
  },

  startMicroTicks(){
    if(this.microTickTimer) clearInterval(this.microTickTimer);
    // Honest real-time UI heartbeat: refresh live paper PnL from real streamed prices without fabricating fake ticks
    this.microTickTimer = setInterval(() => {
      if(window.SIM && Array.isArray(window.SIM.positions) && window.SIM.positions.length > 0){
        if(typeof updateSimUI === 'function') updateSimUI();
      }
    }, 1000);
  },

  animateWatchlist(){
    // Deprecated fake jitter intentionally kept as a no-op so displayed prices always reflect genuine market data
  },

  handleTick(sym, price, open24h, vol24h, isReal = true, openPriority = 2, feedQuote = null){
    if(!Number.isFinite(price) || price <= 0) return;
    const s = sym.toUpperCase();
    const activeMatches = displayTickMatches(ST.coin, s, feedQuote);
    if(isReal && feedQuote) recordVerifiedAlertQuote(s,price,feedQuote);
    // A slower polling response should not replace a recent streamed price.
    if(activeMatches && feedQuote?.kind!=='stream' && this.recentStream(ST.coin.id))return;
    const acrossSymbol = !feedQuote?.id ? true : knownExchangeAsset(feedQuote.id,s);
    if(acrossSymbol) this.prices[s] = price;

    // Untagged fallback ticks carry no verified rolling-open provenance.
    const rollingOpen = feedQuote?.kind && Number.isFinite(open24h) && open24h > 0 ? open24h : null;
    const now = Date.now();
    const openFresh = now-(this.open24At[s]||0)<=120000;
    if(acrossSymbol && rollingOpen && (!openFresh || openPriority>=(this.open24Priority[s]||0))){
      this.open24Map[s]=rollingOpen;
      this.open24Priority[s]=openPriority;
      this.open24At[s]=now;
    }
    const stableOpen24h = acrossSymbol && now-(this.open24At[s]||0)<=120000 ? this.open24Map[s] : rollingOpen;
    const paperQuote = isReal && feedQuote ? rememberPaperQuote(s, price, feedQuote) : null;
    if(paperQuote) checkSimTpSl(paperQuote);

    // 1. Update Watchlist entry and DOM (Live Watchlist Stream)
    if(ST.wl && ST.wl.length){
      for(const wlCoin of ST.wl.filter(c => displayTickMatches(c,s,feedQuote))){
        const oldWlP = wlCoin.price;
        wlCoin.price = price;
        if(stableOpen24h && stableOpen24h > 0){
          wlCoin.change = ((price - stableOpen24h) / stableOpen24h) * 100;
        }
        this.updateWLRow(wlCoin.id, price, wlCoin.change, oldWlP);
      }
    }

    // 2. Update Ticker items
    if(acrossSymbol) this.updateTickerItem(s, price, stableOpen24h);

    // 3. Update active paper trading positions holding this coin & check Auto TP / SL triggers
    if(window.SIM && Array.isArray(window.SIM.positions) && window.SIM.positions.some(p => (p.symbol||'').toUpperCase() === s)){
      if(typeof updateSimUI === 'function') updateSimUI();
    }

    // 3a. Notify private portfolio holdings live valuation (throttled inside handler)
    if(acrossSymbol && typeof window.onLivePortfolioTick === 'function'){
      window.onLivePortfolioTick(s, price);
    }

    // 3b. Stream live price ticks directly into Markets Explorer rows
    if(acrossSymbol && typeof window.onLiveMarketTick === 'function'){
      window.onLiveMarketTick(s, price, stableOpen24h, vol24h, feedQuote);
    }

    // 3b. Check price alerts in real time on live ticks
    if(acrossSymbol && isReal && typeof ALERTS !== 'undefined' && ALERTS.length > 0 && typeof checkAlerts === 'function'){
      checkAlerts();
    }

    // 4. Strict current coin guard:
    if(!activeMatches){
      return; // Never let a different asset sharing a ticker replace the selected quote.
    }
    if(feedQuote?.kind==='stream' || feedQuote?.kind==='snapshot'){
      const at = Number.isFinite(feedQuote.at) && feedQuote.at > 0 ? feedQuote.at : Date.now();
      this.displayQuote = {id:ST.coin.id, kind:feedQuote.kind, at, price};
    } else if(this.displayQuote?.id===ST.coin.id && this.displayQuote.price!==price){
      this.displayQuote = null;
    }

    if(isReal){
      this.lastTickTime = Date.now();
      this.lastRealPrice = price;
    }

    const oldPrice = this.lastPrice || ST.coin.price || price;
    ST.coin.price = price;
    this.lastPrice = price;
    window.LivePriceEngine.lastPrice = price;
    this.refreshQuoteBadge();

      // Update header price element with animated glowing flash
      const priceEl = document.getElementById('chPrice');
      if(priceEl){
        priceEl.textContent = '$' + fP(price);
        if(oldPrice && oldPrice !== price){
          priceEl.classList.remove('flash-up', 'flash-down');
          void priceEl.offsetWidth; // trigger reflow
          priceEl.classList.add(price > oldPrice ? 'flash-up' : 'flash-down');
        }
      }

      renderPaperQuote();

      // Update 24h change badge using stabilized open24h reference
      if(stableOpen24h && stableOpen24h > 0){
        const chg = ((price - stableOpen24h) / stableOpen24h) * 100;
        ST.coin.change = chg;
        const b = document.getElementById('chBadge');
        if(b){
          b.textContent = (chg >= 0 ? '+' : '') + chg.toFixed(2) + '%';
          b.className = 'ch-badge ' + (chg >= 0 ? 'pos' : 'neg');
        }
      }

      // Update volume display
      if(vol24h && vol24h > 0){
        ST.coin.vol = vol24h * price;
        const vEl = document.getElementById('chVol');
        if(vEl) vEl.textContent = 'Vol: $' + fL(ST.coin.vol);
      }

      // Update live market cap display dynamically as price streams
      if(ST.coin && (ST.coin.symbol||'').toUpperCase() === s){
        const liveMcap = getCoinMcap(ST.coin);
        if(liveMcap > 0){
          ST.coin.mcap = liveMcap;
          const mcEl = document.getElementById('chMcap');
          if(mcEl) mcEl.textContent = 'MCap: $' + fL(liveMcap);
        }
      }

      // A latest quote is not OHLC history. Do not overwrite the last provider candle.
      // Update floating Paper Trading PnL & Position
      if(SIM && SIM.position){
        updateSimUI();
      }

      // Coalesce live ticks: a full chart repaint is only useful a few times a
      // second, not on every animation frame. Interactions (pan/zoom/timeframe)
      // still call renderChart directly and stay immediate.
      if(!this.renderScheduled){
        this.renderScheduled = true;
        const LIVE_PAINT_MS = 160;
        const wait = Math.max(0, LIVE_PAINT_MS - (Date.now() - (this._lastLivePaintAt || 0)));
        const paint = () => {
          this.renderScheduled = false;
          this._lastLivePaintAt = Date.now();
          renderChart();
        };
        if(wait === 0) requestAnimationFrame(paint);
        else setTimeout(paint, wait);
      }
  },

  updateWLRow(id, price, chg, oldPrice){
    const row = Array.from(document.querySelectorAll('#wlList .cc')).find(e=>e.dataset.coinId===id);
    if(!row) return;
    const pEl = row.querySelector('.cc-price');
    const cEl = row.querySelector('.cc-chg');
    if(pEl){
      pEl.textContent = '$' + fP(price);
      if(oldPrice && oldPrice !== price){
        pEl.classList.remove('flash-up', 'flash-down');
        row.classList.remove('flash-up', 'flash-down');
        void pEl.offsetWidth;
        const cls = price > oldPrice ? 'flash-up' : 'flash-down';
        pEl.classList.add(cls);
        row.classList.add(cls);
        setTimeout(() => row.classList.remove('flash-up', 'flash-down'), 700);
      }
    }
    if(cEl && chg != null){
      cEl.textContent = (chg >= 0 ? '+' : '') + chg.toFixed(2) + '%';
      cEl.className = 'cc-chg ' + (chg >= 0 ? 'pos' : 'neg');
    }
  },

  updateTickerItem(sym, price, open24h){
    const items = document.querySelectorAll(`.ti[data-ticker-sym="${sym}"]`);
    if(!items.length) return;
    items.forEach(el => {
      const pStr = '$' + fP(price);
      let chgStr = '';
      if(open24h && open24h > 0){
        const chg = ((price - open24h) / open24h) * 100;
        const sign = chg >= 0 ? '+' : '';
        const cls = chg >= 0 ? 'pos' : 'neg';
        chgStr = `<span class="${cls}">${sign}${chg.toFixed(2)}%</span>`;
      } else {
        const existingSpan = el.querySelector('span');
        if(existingSpan) chgStr = existingSpan.outerHTML;
      }
      el.innerHTML = `<b>${sym}</b> ${pStr} ${chgStr}`;
    });
  },

  updateStatus(status){
    this.quoteConnecting = status === 'connecting';
    this.refreshQuoteBadge();
  },

  recentStream(id){
    const q=this.displayQuote;
    return q?.id===id&&q.kind==='stream'&&Math.abs(Date.now()-q.at)<=15000;
  },

  applyDisplaySnapshot(c, previous){
    if(c.id!==ST.coin.id || this.recentStream(c.id))return;
    Object.assign(ST.coin,c);
    if(c.price>0)this.displayQuote={id:c.id,kind:'snapshot',at:Date.now(),price:c.price};
    updateHdr(ST.coin,previous);
  },

  refreshQuoteBadge(){
    const badge=document.getElementById('chLiveBadge');
    if(!badge) return;
    const info=this.displayQuote?.id===ST.coin?.id ? this.displayQuote : null;
    const age=info ? Date.now()-info.at : Infinity;
    const fresh=age>=-5000 && age<=(info?.kind==='stream' ? 15000 : 60000);
    const stream=Boolean(fresh && info?.kind==='stream');
    const snapshot=Boolean(fresh && info?.kind==='snapshot');
    const known=ST.coin?.price>0;
    const label=stream?'STREAMING':snapshot?'LATEST QUOTE':known?'LAST KNOWN':this.quoteConnecting?'CONNECTING':'NO QUOTE';
    const statusClass=stream?'live':this.quoteConnecting&&!known?'connecting':'offline';
    const title=stream?'Streaming quotes for the selected asset':snapshot?'Recent price snapshot (not a live stream)':known?'Freshness is unverified; last known price':'No price is currently available for the selected asset';
    if(badge.dataset.label!==label){
      badge.dataset.label=label;
      badge.className='ch-live-badge '+statusClass;
      badge.innerHTML='<span class="ch-live-dot" aria-hidden="true"></span>'+label;
    }
    badge.title=title;
  },

  startFallbackMonitor(){
    if(this.fallbackTimer) clearInterval(this.fallbackTimer);
    this.fallbackTimer = setInterval(() => {
      if(document.hidden) return;
      this.refreshQuoteBadge();
      if(Date.now() - this.lastTickTime >= 3500){
        this.pollActiveCoin();
      }
    }, 3000);

    if(this.wlPollTimer) clearInterval(this.wlPollTimer);
    this.wlPollTimer = setInterval(() => {
      if(document.hidden) return;
      this.pollWatchlist();
    }, 8000);
  },

  async pollActiveCoin(){
    if(this._activePolling) return;
    const sym = (ST.coin.symbol || this.activeSym || 'BTC').toUpperCase();
    const coinId = ST.coin.id;
    if(!sym) return;
    this._activePolling = true;
    try {
      if(knownExchangeAsset(coinId,sym) && await hasCoinbaseUSD(sym)){
        const cbRes = await fetchMarketRequest(`https://api.coinbase.com/v2/prices/${sym}-USD/spot?t=${Date.now()}`).catch(()=>null);
        if(cbRes && cbRes.ok){
          const cbJson = await cbRes.json().catch(()=>null);
          if(cbJson && cbJson.data && cbJson.data.amount){
            const p = parseFloat(cbJson.data.amount);
            if(p > 0){
              this.handleTick(sym, p, null, null, true, 2, {id:coinId,kind:'snapshot'});
              return;
            }
          }
        }
      }
      const p = await fetchCCPrice(sym, coinId);
      if(p && p.price > 0){
        this.handleTick(sym, p.price, p.change ? (p.price / (1 + p.change / 100)) : null, null, true, 1);
      }
    } catch(e){}
    finally { this._activePolling = false; }
  },

  async pollWatchlist(){
    if(this._wlPolling || !ST.wl || !ST.wl.length) return;
    this._wlPolling = true;
    try {
      // 1. Separate coins into Kraken-supported coins vs other coins
      const krakenCoins = [];
      const otherCoins = [];

      ST.wl.forEach(c => {
        const sym = (CC_SYM[c.id] || c.symbol || '').toUpperCase();
        if(knownExchangeAsset(c.id,sym) && KRAKEN_PAIRS[sym]){
          krakenCoins.push({ coin: c, sym, pair: KRAKEN_PAIRS[sym] });
        } else {
          otherCoins.push(c);
        }
      });

      // 2. Query Kraken batch only with guaranteed valid pairs (openPriority=1 so Coinbase rolling 24h stays stable)
      if(krakenCoins.length > 0){
        try {
          const query = krakenCoins.map(k => k.pair).join(',');
          const res = await fetchMarketRequest(`https://api.kraken.com/0/public/Ticker?pair=${query}`);
          if(res.ok){
            const json = await res.json();
            const result = json.result || {};
            krakenCoins.forEach(({ coin: c, sym, pair }) => {
              const matchKey = Object.keys(result).find(k => k === pair || k.includes(sym));
              if(matchKey && result[matchKey]){
                const d = result[matchKey];
                const p = parseFloat(d.c[0]);
                if(p > 0){
                  this.handleTick(sym, p, null, null, true, 1, {kind:'snapshot'});
                }
              }
            });
          }
        } catch(e){}
      }

      // 3. For any non-Kraken coins, throttle CoinGecko batch polling to every 30s and respect rate-limit cooldown
      if(otherCoins.length > 0 && Date.now() > _cgCooldownUntil && (Date.now() - this._lastCgWlPoll >= 30000)){
        this._lastCgWlPoll = Date.now();
        try {
          const ids = otherCoins.map(c => c.id || Object.keys(CC_SYM).find(k => CC_SYM[k].toUpperCase() === (c.symbol||'').toUpperCase()) || c.symbol?.toLowerCase()).filter(Boolean).join(',');
          if(ids){
            const cgRes = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(ids)}&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true`);
            if(cgRes.status === 429){
              _cgCooldownUntil = Date.now() + 60000;
            } else if(cgRes.ok){
              const cgJson = await cgRes.json();
              otherCoins.forEach(c => {
                const id = c.id || Object.keys(CC_SYM).find(k => CC_SYM[k].toUpperCase() === (c.symbol||'').toUpperCase()) || c.symbol?.toLowerCase();
                if(cgJson[id] && cgJson[id].usd > 0){
                  const p = cgJson[id].usd;
                  const chg = cgJson[id].usd_24h_change || 0;
                  const sym = (c.symbol || '').toUpperCase();
                  const open24h = chg ? (p / (1 + chg / 100)) : null;
                  this.handleTick(sym, p, open24h, null, true, 1, {kind:'snapshot', source:'CoinGecko snapshot', id, at:Number(cgJson[id].last_updated_at)*1000});
                }
              });
            }
          }
        } catch(e){}
      }
    } finally {
      this._wlPolling = false;
    }
  }
};

// Multi-source live prices (Kraken + CoinGecko batch + Coinbase spot fallback — zero API keys required)
async function loadPrices(){
  try{
    if(!ST.wl || !ST.wl.length){
      ST.wl = [...DEFAULT_WL];
    }
    const prev = {};
    const received = new Set();
    ST.wl.forEach(c => prev[c.id] = c.price || 0);

    // 1. Primary: Kraken multi-ticker batch query for supported coins only
    const krakenCoins = [];
    const otherCoins = [];
    ST.wl.forEach(c => {
      const sym = (CC_SYM[c.id] || c.symbol || '').toUpperCase();
      if(knownExchangeAsset(c.id,sym) && KRAKEN_PAIRS[sym]){
        krakenCoins.push({ coin: c, sym, pair: KRAKEN_PAIRS[sym] });
      } else {
        otherCoins.push(c);
      }
    });

    if(krakenCoins.length > 0){
      try{
        const krakenQuery = krakenCoins.map(k => k.pair).join(',');
        const res = await fetchMarketRequest(`https://api.kraken.com/0/public/Ticker?pair=${krakenQuery}`);
        if(res.ok){
          const json = await res.json();
          const result = json.result || {};
          krakenCoins.forEach(({ coin: c, sym, pair }) => {
            const matchKey = Object.keys(result).find(k => k === pair || k.includes(sym));
            if(matchKey && result[matchKey]){
              const d = result[matchKey];
              const p = parseFloat(d.c?.[0]);
              if(!Number.isFinite(p)||p<=0)return;
              received.add(c.id);
              c.price  = p;
              c.high24 = parseFloat(d.h?.[1]) || 0;
              c.low24  = parseFloat(d.l?.[1]) || 0;
              c.vol    = (parseFloat(d.v?.[1]) || 0) * (p || 1);
              c.mcap   = getCoinMcap({ id: c.id, symbol: sym, price: p });
              if(!c.image) c.image = `https://assets.coincap.io/assets/icons/${sym.toLowerCase()}@2x.png`;
              if(c.id === ST.coin.id)LivePriceEngine.applyDisplaySnapshot(c,prev[c.id]);
            }
          });
        }
      }catch(krakenErr){
        console.warn('Kraken price feed notice:', krakenErr);
      }
    }

    // 2. CoinGecko simple price batch for coins not on Kraken or with price == 0
    const needCg = ST.wl.filter(c => !received.has(c.id));
    if(needCg.length > 0 && Date.now() > _cgCooldownUntil){
      try{
        const ids = needCg.map(c => c.id || Object.keys(CC_SYM).find(k => CC_SYM[k].toUpperCase() === (c.symbol||'').toUpperCase()) || c.symbol?.toLowerCase()).filter(Boolean).join(',');
        if(ids){
          const res = await fetchMarketRequest(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(ids)}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true`);
          if(res.status === 429){
            _cgCooldownUntil = Date.now() + 60000;
          } else if(res.ok){
            const json = await res.json();
            needCg.forEach(c => {
              const id = c.id || Object.keys(CC_SYM).find(k => CC_SYM[k].toUpperCase() === (c.symbol||'').toUpperCase()) || c.symbol?.toLowerCase();
              if(json[id] && json[id].usd > 0){
                const p = json[id].usd;
                const chg = Number.isFinite(json[id].usd_24h_change) ? json[id].usd_24h_change : null;
                received.add(c.id);
                c.price = p;
                c.change = chg;
                c.high24 = null;
                c.low24 = null;
                c.mcap = json[id].usd_market_cap || getCoinMcap({ id: c.id, symbol: c.symbol, price: p });
                if(json[id].usd_24h_vol) c.vol = json[id].usd_24h_vol;
                if(!c.image) c.image = `https://assets.coincap.io/assets/icons/${(c.symbol||'').toLowerCase()}@2x.png`;
                if(c.id === ST.coin.id)LivePriceEngine.applyDisplaySnapshot(c,prev[c.id]);
              }
            });
          }
        }
      }catch(cgErr){
        console.warn('CoinGecko fallback price notice:', cgErr);
      }
    }

    // 3. Fallback: Coinbase spot price for any remaining coin with price == 0 (only if listed on Coinbase USD)
    const missingCoins = ST.wl.filter(c => !received.has(c.id));
    if(missingCoins.length > 0){
      await Promise.allSettled(missingCoins.map(async c => {
        const sym = (CC_SYM[c.id] || c.symbol || '').toUpperCase();
        try{
          if(!knownExchangeAsset(c.id,sym) || !(await hasCoinbaseUSD(sym))) return;
          const r = await fetchMarketRequest(`https://api.coinbase.com/v2/prices/${sym}-USD/spot`);
          if(r.ok){
            const j = await r.json();
            const p = parseFloat(j.data?.amount);
            if(Number.isFinite(p) && p > 0){
              received.add(c.id);
              c.price = p;
              c.mcap = getCoinMcap({ id: c.id, symbol: sym, price: p });
              if(c.id === ST.coin.id)LivePriceEngine.applyDisplaySnapshot(c,prev[c.id]);
            }
          }
        }catch(e){}
      }));
    }

    setDot(received.size ? 'ok' : 'err');
    renderWL(prev);
    if(!document.querySelector('#tickerTrack [data-ticker-sym]')){
      loadTicker();
    }
    if(typeof checkAlerts === 'function') checkAlerts();
    return received.size>0;
  }catch(e){
    console.warn('loadPrices failed:', e);
    setDot('err');
    renderWL({});
    return false;
  }
}

// Fetch price + basic info for a single symbol
async function fetchCCPrice(sym, id){
  const s = (sym || '').toUpperCase();
  if(!s) throw new Error('invalid_symbol');

  const exchangeAsset=knownExchangeAsset(id,s);

  // 1. Try Kraken (its REST open is UTC midnight, not a rolling 24h open).
  if(exchangeAsset) try{
    const kPair = KRAKEN_PAIRS[s] || (s + 'USD');
    const r = await fetchMarketRequest(`https://api.kraken.com/0/public/Ticker?pair=${kPair}`);
    if(r.ok){
      const j = await r.json();
      const res = j.result || {};
      const key = Object.keys(res)[0];
      if(key && res[key]){
        const d = res[key];
        const p = parseFloat(d.c?.[0]);
        if(Number.isFinite(p) && p>0)return {
          price: p,
          change: null,
          high24: parseFloat(d.h?.[1]) || 0,
          low24: parseFloat(d.l?.[1]) || 0,
          vol: (parseFloat(d.v?.[1]) || 0) * (p || 1),
          mcap: getCoinMcap({ id, symbol: s, price: p }),
          image: `https://assets.coincap.io/assets/icons/${s.toLowerCase()}@2x.png`
        };
      }
    }
  }catch(e){}

  // 2. Try Coinbase Spot (only if listed on Coinbase USD)
  try{
    if(exchangeAsset && await hasCoinbaseUSD(s)){
      const r = await fetchMarketRequest(`https://api.coinbase.com/v2/prices/${s}-USD/spot`);
      if(r.ok){
        const j = await r.json();
        const p = parseFloat(j.data?.amount);
        if(p > 0){
          return {
            price: p,
            change: null,
            high24: null,
            low24: null,
            vol: 0,
            mcap: getCoinMcap({ id, symbol: s, price: p }),
            image: `https://assets.coincap.io/assets/icons/${s.toLowerCase()}@2x.png`
          };
        }
      }
    }
  }catch(e){}

  // 3. Try CoinGecko Simple Price (if not in cooldown)
  if (Date.now() > _cgCooldownUntil) {
    const coinId = id || Object.keys(CC_SYM).find(k => CC_SYM[k].toUpperCase() === s) || s.toLowerCase();
    if(coinId){
      try{
        const r = await fetchMarketRequest(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coinId)}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`);
        if(r.status === 429){
          _cgCooldownUntil = Date.now() + 60000;
        } else if(r.ok){
          const j = await r.json();
          if(j[coinId] && j[coinId].usd > 0){
            const p = j[coinId].usd;
            const chg = Number.isFinite(j[coinId].usd_24h_change) ? j[coinId].usd_24h_change : null;
            return {
              price: p,
              change: chg,
              high24: null,
              low24: null,
              vol: j[coinId].usd_24h_vol || 0,
              mcap: j[coinId].usd_market_cap || getCoinMcap({ id: coinId, symbol: s, price: p }),
              image: `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${s.toLowerCase()}.png`
            };
          }
        }
      }catch(e){}
    }
  }

  // 4. Try FallbackMarketEngine (CoinPaprika 2,000 tickers + single ticker)
  try {
    if(window.FallbackMarketEngine && typeof window.FallbackMarketEngine.getPrice === 'function'){
      const fb = await FallbackMarketEngine.getPrice(s, id);
      if(fb && fb.price > 0) return fb;
    }
  }catch(e){}

  throw new Error('price_unavailable');
}

/* ══════════════════ CHART DATA ══════════════════ */
const CG     = 'https://api.coingecko.com/api/v3';

// Coinbase candles granularity mapping in seconds
const CB_GRANULARITY = {
  '1': 300,       // 5m candles (24h)
  '7': 3600,      // 1h candles (7d)
  '30': 21600,    // 6h candles (30d)
  '90': 86400,    // 1d candles (90d)
  '365': 86400,   // 1d candles (350d)
  '1825': 86400,  // 1d candles
  'max': 86400    // 1d candles
};

// Kraken OHLC interval mapping in minutes
const KRAKEN_INTERVAL = {
  '1': 5,
  '7': 60,
  '30': 240,
  '90': 1440,
  '365': 1440,
  '1825': 10080,
  'max': 10080
};

function cleanChartCandles(rows, days, now=Date.now()){
  const range=Number(days);
  const cutoff=Number.isFinite(range)&&range>0 ? now-range*86400000 : 0;
  const out=new Map();
  for(const r of rows || []){
    if(!r) continue;
    const [t,o,h,l,c]=[r.t,r.o,r.h,r.l,r.c].map(Number);
    if(![t,o,h,l,c].every(Number.isFinite)||t<=0||t<cutoff||t>now||Math.min(o,h,l,c)<=0||l>Math.min(o,c)||h<Math.max(o,c))continue;
    out.set(t,{t,o,h,l,c,v:Number.isFinite(Number(r.v))&&Number(r.v)>0?Number(r.v):0});
  }
  return [...out.values()].sort((a,b)=>a.t-b.t);
}
function updateChartLoad(status){
  const el=document.getElementById('cLoad');
  if(!el)return;
  el.style.display=status?'flex':'none';
  document.getElementById('chartLoadSpin').hidden=status!=='loading';
  document.getElementById('chartRetry').hidden=status!=='error';
  document.getElementById('chartLoadMessage').textContent=status==='loading'?'Fetching chart data…':status==='error'?'Chart history is unavailable for this asset and time range.':'';
  refreshBeginnerChartStatus(status);
}

let _chartReqId = 0;
async function loadChart(id, days) {
  const reqId = ++_chartReqId;
  updateChartLoad('loading');
  ST.chartSource='';
  ST.chartAssetId=null;
  setChartSourceBadge('');
  ST.candles=[];
  window._hoverCursor=null;
  const tip=document.getElementById('cTip');
  if(tip)tip.style.opacity=0;
  ['oO','oH','oL','oC','oV','oDate'].forEach(id=>{
    const field=document.getElementById(id);
    if(field)field.textContent=id==='oDate'?'':'—';
  });
  renderChart();

  try {
    const sym = (CC_SYM[id] || (ST.wl.find(c => c.id === id)?.symbol) || (ST.coin && ST.coin.id === id ? ST.coin.symbol : '') || id).toUpperCase().split('-')[0];
    const exchangeAsset=knownExchangeAsset(id,sym);
    let candles = [];

    // Helper: Kraken OHLC fetch (supports weekly interval=10080 for multi-decade historical data)
    const fetchKraken = async (interval) => {
      if(!exchangeAsset)return [];
      try {
        const kPair = KRAKEN_PAIRS[sym] || (sym === 'DOGE' ? 'XDGUSD' : (sym === 'BTC' ? 'XXBTZUSD' : sym + 'USD'));
        const kUrl = `https://api.kraken.com/0/public/OHLC?pair=${kPair}&interval=${interval}`;
        const res = await fetchMarketRequest(kUrl);
        if(res.ok){
          const json = await res.json();
          const result = json.result || {};
          const key = Object.keys(result).find(k => k !== 'last');
          const raw = result[key];
          if(Array.isArray(raw) && raw.length > 0){
            return cleanChartCandles(raw.map(c => ({
              t: c[0] * 1000,
              o: parseFloat(c[1]),
              h: parseFloat(c[2]),
              l: parseFloat(c[3]),
              c: parseFloat(c[4]),
              v: parseFloat(c[6]) || 0
            })),days);
          }
        }
      } catch(kErr) {
        console.warn('Kraken OHLC fetch notice:', kErr);
      }
      return [];
    };

    const onCoinbase = exchangeAsset && await hasCoinbaseUSD(sym);

    // Helper: Coinbase multi-batch parallel fetch for deep multi-year history
    const fetchCoinbaseBatches = async (numBatches, gran = 86400) => {
      if (!onCoinbase) return [];
      try {
        const batchSize = 300;
        const nowSec = Math.floor(Date.now() / 1000);
        const spanSec = batchSize * gran;
        const promises = [];
        for (let b = 0; b < numBatches; b++) {
          const endSec = nowSec - b * spanSec;
          const startSec = Math.max(0, endSec - spanSec);
          const startIso = new Date(startSec * 1000).toISOString();
          const endIso = new Date(endSec * 1000).toISOString();
          const url = `https://api.exchange.coinbase.com/products/${sym}-USD/candles?granularity=${gran}&start=${startIso}&end=${endIso}`;
          promises.push(
            fetchMarketRequest(url)
              .then(r => r.ok ? r.json() : [])
              .catch(() => [])
          );
        }
        const batchResults = await Promise.all(promises);
        const all = batchResults.flat().filter(c => Array.isArray(c) && c.length >= 5 && c[4] > 0);
        const seen = new Set();
        const result = [];
        for (const c of all) {
          if (!seen.has(c[0])) {
            seen.add(c[0]);
            result.push({
              t: c[0] * 1000,
              l: parseFloat(c[1]),
              h: parseFloat(c[2]),
              o: parseFloat(c[3]),
              c: parseFloat(c[4]),
              v: parseFloat(c[5]) || 0
            });
          }
        }
        return cleanChartCandles(result,days);
      } catch(e) {
        console.warn('Coinbase multi-batch notice:', e);
        return [];
      }
    };

    // ── MULTI-YEAR & ALL-TIME ROUTING ENGINE ─────────────────
    let chartSource = '';
    if (days === 'max') {
      // MAX: Kraken weekly OHLC (interval 10080) delivers all-time history back to 2013 (13+ years for BTC)
      candles = await fetchKraken(10080);
      if (candles && candles.length) {
        chartSource = 'Kraken';
      } else {
        // Fallback: Coinbase 10 parallel batches (3,000 daily candles = ~8.2 years)
        candles = await fetchCoinbaseBatches(10, 86400);
        if (candles && candles.length) chartSource = 'Coinbase';
      }
    } else if (days === '1825') {
      // 5y: Coinbase 7 parallel batches of 300 daily candles (2,100 days = 5.7 full years)
      candles = await fetchCoinbaseBatches(7, 86400);
      if (candles && candles.length) chartSource = 'Coinbase';
      if (!candles || candles.length < 300) {
        // Fallback to Kraken weekly
        const kCandles = await fetchKraken(10080);
        if (kCandles.length) {
          candles = kCandles;
          chartSource = 'Kraken';
        }
      }
    } else if (days === '365') {
      // 1y: Coinbase 2 parallel batches (600 days, trimmed to 365)
      const batches = await fetchCoinbaseBatches(2, 86400);
      if (batches && batches.length) {
        const cutoff = Date.now() - 365 * 86400 * 1000;
        candles = batches.filter(c => c.t >= cutoff);
        // Do not pad this timeframe with candles outside the requested year.
        if (candles.length) chartSource = 'Coinbase';
      }
      if (!candles || !candles.length) {
        candles = await fetchKraken(1440);
        if (candles && candles.length) chartSource = 'Kraken';
      }
    } else {
      // 1d, 7d, 30d, 90d: standard single Coinbase request
      const gran = CB_GRANULARITY[days] || 86400;
      if (onCoinbase) {
        try {
          const cbUrl = `https://api.exchange.coinbase.com/products/${sym}-USD/candles?granularity=${gran}`;
          const res = await fetchMarketRequest(cbUrl);
          if(res.ok){
            const raw = await res.json();
            if(Array.isArray(raw) && raw.length > 0){
              candles = raw.map(c => ({
                t: c[0] * 1000,
                l: parseFloat(c[1]),
                h: parseFloat(c[2]),
                o: parseFloat(c[3]),
                c: parseFloat(c[4]),
                v: parseFloat(c[5]) || 0
              })).filter(c => c.c > 0);
              candles=cleanChartCandles(candles,days);
              if (candles.length) chartSource = 'Coinbase';
            }
          }
        } catch(cbErr) {
          console.warn('Coinbase candle fetch notice:', cbErr);
        }
      }

      if (!candles || !candles.length) {
        const interval = KRAKEN_INTERVAL[days] || 1440;
        candles = await fetchKraken(interval);
        if (candles.length) chartSource = 'Kraken';
      }
    }

    // ── MULTI-SOURCE FALLBACK FOR LONG-TAIL, SOLANA, & CARDANO TOKENS ─────────
    const isShortCbOrKr = !candles || !candles.length;

    // Helper: CryptoCompare OHLCV (free, high-limit, CORS-open)
    if (isShortCbOrKr && exchangeAsset && sym) {
      try {
        const ccCfg = {
          '1':    { ep: 'histominute', agg: 5,  limit: 288 },
          '7':    { ep: 'histohour',   agg: 1,  limit: 168 },
          '30':   { ep: 'histohour',   agg: 6,  limit: 120 },
          '90':   { ep: 'histoday',    agg: 1,  limit: 90  },
          '365':  { ep: 'histoday',    agg: 1,  limit: 365 },
          '1825': { ep: 'histoday',    agg: 1,  limit: 1825 },
          'max':  { ep: 'histoday',    agg: 1,  limit: 2000 }
        }[String(days)] || { ep: 'histoday', agg: 1, limit: 90 };
        const ccKey = `cc_ohlc_${sym}_${days}`;
        let ccRaw = StorageCache.get(ccKey);
        if (!ccRaw) {
          const ccUrl = `https://min-api.cryptocompare.com/data/v2/${ccCfg.ep}?fsym=${encodeURIComponent(sym)}&tsym=USD&limit=${ccCfg.limit}&aggregate=${ccCfg.agg}`;
          const res = await fetchMarketRequest(ccUrl);
          if (res.ok) {
            const j = await res.json();
            if (j.Response === 'Success' && j.Data && Array.isArray(j.Data.Data) && j.Data.Data.length >= 10) {
              ccRaw = j.Data.Data.filter(c => c.close > 0).map(c => ({
                t: c.time * 1000, o: c.open, h: c.high, l: c.low, c: c.close, v: c.volumeto || c.volumefrom || 0
              }));
              StorageCache.set(ccKey, ccRaw, 300000);
            }
          }
        }
        if (Array.isArray(ccRaw) && ccRaw.length >= 10) {
          candles = cleanChartCandles(ccRaw,days);
          if(candles.length)chartSource = 'CryptoCompare';
        }
      } catch(ccErr) { console.warn('CryptoCompare chart fallback notice:', ccErr); }
    }

    // Helper: CoinGecko /coins/{id}/ohlc and /market_chart fallback (ideal for Cardano CNTs, Solana memes & DEX coins)
    if ((!candles || !candles.length) && id && Date.now() > _cgCooldownUntil) {
      const cgChartKey = `cg_ohlc_${id}_${days}`;
      let cgCandles = StorageCache.get(cgChartKey);
      if (!cgCandles) {
        try {
          const cgDays = days === '1825' ? 'max' : String(days);
          const validOhlcDays = ['1','7','14','30','90','180','365'].includes(cgDays) ? cgDays : null;
          const rOhlc = validOhlcDays ? await cgFetch(`/coins/${encodeURIComponent(id)}/ohlc?vs_currency=usd&days=${validOhlcDays}`, 600000,AbortSignal.timeout(8000)).catch(()=>null) : null;
          if (Array.isArray(rOhlc) && rOhlc.length >= 8) {
            cgCandles = rOhlc.map(r => ({ t: r[0], o: r[1], h: r[2], l: r[3], c: r[4], v: 0 })).filter(c => c.c > 0);
          } else {
            const mcData = await cgFetch(`/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${cgDays}`, 600000,AbortSignal.timeout(8000)).catch(()=>null);
            if (mcData && Array.isArray(mcData.prices) && mcData.prices.length >= 8) {
              const rawPts = mcData.prices;
              // Group points cleanly into up to 96 OHLC bars
              const step = Math.max(1, Math.floor(rawPts.length / 96));
              cgCandles = [];
              for (let i = 0; i < rawPts.length; i += step) {
                const slice = rawPts.slice(i, i + step);
                const ps = slice.map(x => x[1]).filter(p => p > 0);
                if (!ps.length) continue;
                const o = ps[0];
                const c = ps[ps.length - 1];
                const h = Math.max(o, c, ...ps);
                const l = Math.min(o, c, ...ps);
                const v = 0; // Rolling reported market volume is not this candle's trade volume.
                cgCandles.push({ t: slice[slice.length - 1][0], o, h, l, c, v });
              }
            }
          }
          if (cgCandles && cgCandles.length >= 8) {
            StorageCache.set(cgChartKey, cgCandles, 600000);
          }
        } catch(cgChartErr) { console.warn('CoinGecko chart fallback notice:', cgChartErr); }
      }
      if (Array.isArray(cgCandles) && cgCandles.length >= 8) {
        candles = cleanChartCandles(cgCandles,days);
        if(candles.length)chartSource = 'CoinGecko';
      }
    }

    if (reqId !== _chartReqId) return;

    candles=cleanChartCandles(candles,days);
    if (!candles.length) {
      throw new Error('no_candles_returned');
    }

    ST.candles = candles;
    ST.chartAssetId = id;
    ST.chartSource = chartSource;
    setChartSourceBadge(ST.chartSource, false);
    setDot('ok');
    
    // Sync active mini chart highlight
    const tfMap2 = {'1':'mc1d','7':'mc1w','30':'mc1m','365':'mc1y'};
    document.querySelectorAll('.mc-item').forEach(b => b.classList.remove('active'));
    if(tfMap2[days]) document.getElementById(tfMap2[days])?.classList.add('active');

    // Only load mini charts if not already loaded for this coin
    if(!_miniChartsCache[id]){
      loadMiniCharts(id, sym);
    }

    // Display the entire loaded timeframe span across the canvas
    ST.zoom = { s: 0, r: ST.candles.length };
    renderChart();
    updateChartLoad('');
  } catch(err) {
    if (reqId !== _chartReqId) return;
    console.warn('Chart data unavailable:', err);
    ST.chartSource = 'Unavailable';
    setChartSourceBadge('History unavailable', true);
    updateChartLoad('error');
    renderChart();
  }
}

function setChartSourceBadge(label, isPreview = false){
  const el = document.getElementById('chartSourceBadge');
  if(!el) return;
  if(!label){ el.style.display = 'none'; el.textContent = ''; return; }
  el.style.display = 'inline-flex';
  el.textContent = isPreview ? '⚠ ' + label : '● ' + label;
  el.className = 'ch-src-badge ' + (isPreview ? 'preview' : 'real');
}

function resetChartZoom(){
  if(!ST.candles || !ST.candles.length) return;
  ST.zoom = { s: 0, r: ST.candles.length };
  renderChart();
}

/* ══════════════════ SEARCH ══════════════════ */
const POPULAR_TOKENS = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH' },
  { id: 'solana', name: 'Solana', symbol: 'SOL' },
  { id: 'cardano', name: 'Cardano', symbol: 'ADA' },
  { id: 'ripple', name: 'XRP', symbol: 'XRP' },
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE' },
  { id: 'binancecoin', name: 'BNB', symbol: 'BNB' },
  { id: 'avalanche-2', name: 'Avalanche', symbol: 'AVAX' },
  { id: 'polkadot', name: 'Polkadot', symbol: 'DOT' },
  { id: 'chainlink', name: 'Chainlink', symbol: 'LINK' },
  { id: 'shiba-inu', name: 'Shiba Inu', symbol: 'SHIB' },
  { id: 'pepe', name: 'Pepe', symbol: 'PEPE' },
  { id: 'snek', name: 'Snek', symbol: 'SNEK' },
  { id: 'minswap', name: 'Minswap', symbol: 'MIN' },
  { id: 'sundaeswap', name: 'SundaeSwap', symbol: 'SUNDAE' },
  { id: 'wingriders', name: 'WingRiders', symbol: 'WRT' },
  { id: 'liqwid-finance', name: 'Liqwid', symbol: 'LQ' },
  { id: 'indigo-dao', name: 'Indigo', symbol: 'INDY' },
  { id: 'world-mobile-token', name: 'World Mobile', symbol: 'WMT' },
  { id: 'iagon', name: 'Iagon', symbol: 'IAG' },
  { id: 'near', name: 'NEAR Protocol', symbol: 'NEAR' },
  { id: 'uniswap', name: 'Uniswap', symbol: 'UNI' },
  { id: 'litecoin', name: 'Litecoin', symbol: 'LTC' },
  { id: 'cosmos', name: 'Cosmos', symbol: 'ATOM' },
  { id: 'sui', name: 'Sui', symbol: 'SUI' },
  { id: 'aptos', name: 'Aptos', symbol: 'APT' },
  { id: 'arbitrum', name: 'Arbitrum', symbol: 'ARB' },
  { id: 'optimism', name: 'Optimism', symbol: 'OP' },
  { id: 'render-token', name: 'Render', symbol: 'RENDER' },
  { id: 'fetch-ai', name: 'Artificial Superintelligence Alliance', symbol: 'FET' }
];

// FallbackMarketEngine: multi-source decentralized market provider for 2,000+ tokens
// Ensures search, modal browsing, sorting, and live prices work even during CoinGecko rate limits
const FallbackMarketEngine = {
  _tickers: null,
  _fetchPromise: null,
  _lastFetch: 0,
  CATEGORY_MAP: {
    'layer-1': new Set(['BTC','ETH','SOL','BNB','ADA','AVAX','DOT','TRX','TON','SUI','APT','NEAR','ATOM','ALGO','FTM','HBAR','KAS','ICP','XLM','LTC','BCH','XMR','ETC','EOS','VET','FLOW','THETA','EGLD','KAVA','ROSE','ZEC','DASH','MINA','XTZ','NEO','IOTA','CFX','ONE']),
    'layer-2': new Set(['MATIC','POL','ARB','OP','STRK','MNT','METIS','BLAST','IMX','MANTA','ZK','SCROLL','STX','LRC','BOBA']),
    'solana-ecosystem': new Set(['SOL','JUP','RAY','PYTH','BONK','WIF','POPCAT','MEW','BOME','JTO','ORCA','RENDER','RNDR','HNT','MOBILE','IOT','TNSR','KMNO','DRIFT','PNUT','FARTCOIN','TRUMP']),
    'cardano-ecosystem': new Set(['ADA','SNEK','MIN','SUNDAE','WRT','LQ','INDY','WMT','WMTX','IAG','AGIX','COPI','LENFI','DED','NIGHT','NMKR','HOSKY','SHEN','DJED','NTX']),
    'decentralized-finance-defi': new Set(['UNI','AAVE','MKR','COMP','CRV','SNX','LDO','SUSHI','CAKE','PENDLE','JUP','RAY','RUNE','INJ','KAVA','BAL','DYDX','1INCH','YFI','RPL','CVX','GMX','OSMO','JOE','ORCA','LQ','MIN','SUNDAE','WRT','INDY','KMNO','DRIFT']),
    'meme-token': new Set(['DOGE','SHIB','PEPE','WIF','BONK','FLOKI','MEME','POPCAT','BRETT','MOG','BOME','MEW','TURBO','BABYDOGE','NEIRO','SNEK','PEPECOIN','COQ','MYRO','LADYS','WEN','SLERF','TOSHI']),
    'gaming': new Set(['SAND','MANA','AXS','GALA','IMX','ENJ','BEAM','RON','PIXEL','YGG','ILV','ALICE','MAGIC','PRIME','SUPER','PORTAL','HERO','WAXP','UOS']),
    'artificial-intelligence': new Set(['FET','RNDR','RENDER','NEAR','ICP','TAO','AGIX','OCEAN','AKT','GLM','PRIME','ROSE','ARKM','NMR','GRT','WLD','ALI','AIOZ','NOS','PAAL']),
    'stablecoins': new Set(['USDT','USDC','DAI','FDUSD','USDE','TUSD','USDD','PYUSD','USDP','FRAX','LUSD','BUSD','GUSD']),
    'real-world-assets-rwa': new Set(['ONDO','OM','CFG','MPL','PENDLE','GFI','CTC','TRU','POLYX','DUSK','PROPS','LTO','CPOOL']),
    'non-fungible-tokens-nft': new Set(['BLUR','LOOKS','SUPER','RARI','NFT','APE','RARE','X2Y2','PUDGY'])
  },

  async loadTickers(force = false) {
    if (!force && this._tickers && (Date.now() - this._lastFetch < 900000)) {
      return this._tickers;
    }
    if (this._fetchPromise) return this._fetchPromise;

    this._fetchPromise = (async () => {
      // Check localStorage first
      if (!force) {
        const cached = StorageCache.get('paprika_tickers');
        if (cached && Array.isArray(cached) && cached.length > 0) {
          this._tickers = cached;
          this._lastFetch = Date.now();
          return this._tickers;
        }
      }

      try {
        const res = await fetch('https://api.coinpaprika.com/v1/tickers');
        if (res.ok) {
          const rawData = await res.json();
          if (Array.isArray(rawData) && rawData.length > 0) {
            // Compact ticker entries before caching in localStorage to stay well under storage quota
            const data = rawData.map(t => {
              const u = t.quotes?.USD || {};
              return {
                id: t.id,
                name: t.name,
                symbol: t.symbol,
                rank: t.rank,
                total_supply: t.total_supply,
                max_supply: t.max_supply,
                first_data_at: t.first_data_at,
                quotes: {
                  USD: {
                    price: u.price,
                    percent_change_24h: u.percent_change_24h,
                    percent_change_7d: u.percent_change_7d,
                    percent_change_30d: u.percent_change_30d,
                    market_cap: u.market_cap,
                    volume_24h: u.volume_24h,
                    ath_price: u.ath_price,
                    ath_date: u.ath_date
                  }
                }
              };
            });
            this._tickers = data;
            this._lastFetch = Date.now();
            StorageCache.set('paprika_tickers', data, 1800000); // 30 min cache
            if (typeof ST !== 'undefined' && ST.coin && (!ST.coin.mcap || ST.coin.mcap <= 0)) {
              const liveMc = getCoinMcap(ST.coin);
              if (liveMc > 0) {
                ST.coin.mcap = liveMc;
                const mcEl = document.getElementById('chMcap');
                if (mcEl) mcEl.textContent = 'MCap: $' + fL(liveMc);
              }
            }
            return this._tickers;
          }
        }
      } catch (err) {
        console.warn('FallbackMarketEngine tickers fetch notice:', err);
      }

      // Stale cache fallback
      const stale = StorageCache.getStale('paprika_tickers');
      if (stale && Array.isArray(stale) && stale.length > 0) {
        this._tickers = stale;
        return this._tickers;
      }

      // Minimal popular tokens fallback if all else fails
      if (!this._tickers) {
        this._tickers = (POPULAR_TOKENS || []).map((p, idx) => ({
          id: p.id,
          name: p.name,
          symbol: p.symbol,
          rank: idx + 1,
          quotes: { USD: { price: 0, percent_change_24h: 0, market_cap: 0, volume_24h: 0 } }
        }));
      }
      return this._tickers;
    })();

    try {
      const res = await this._fetchPromise;
      return res;
    } finally {
      this._fetchPromise = null;
    }
  },

  getMarketCap(sym, id) {
    const s = (sym || '').toUpperCase();
    const tickers = this._tickers;
    if (!tickers || !Array.isArray(tickers)) return 0;
    const key=assetIdentity(id,s);
    const found=key ? tickers.find(t=>assetIdentity(t.id,t.symbol)===key) : null;
    return found?.quotes?.USD?.market_cap || 0;
  },

  async getMarketPage({ cat = '', sort = 'market_cap_desc', page = 1, per = 50, query = '' } = {}, signal = null) {
    const tickers = await this.loadTickers();
    let list = [...(tickers || [])];

    if (query && query.trim().length >= 2) {
      const q = query.toLowerCase().trim();
      list = list.filter(t => (t.name || '').toLowerCase().includes(q) || (t.symbol || '').toLowerCase().includes(q) || (t.id || '').toLowerCase().includes(q));
      
      // If query returned few results, try online search
      if (list.length < 5 && !signal?.aborted) {
        try {
          const sRes = await fetch(`https://api.coinpaprika.com/v1/search?q=${encodeURIComponent(q)}&c=currencies`, { signal });
          if (sRes.ok) {
            const sJson = await sRes.json();
            const curr = sJson.currencies || [];
            const seen = new Set(list.map(x => x.symbol?.toUpperCase()));
            curr.forEach(c => {
              const sym = c.symbol?.toUpperCase();
              if (sym && !seen.has(sym)) {
                seen.add(sym);
                list.push({
                  id: c.id,
                  name: c.name,
                  symbol: sym,
                  rank: c.rank || 9999,
                  quotes: { USD: { price: null, percent_change_24h: null, market_cap: null, volume_24h: null } }
                });
              }
            });
          }
        } catch(e) {}
      }
    } else if (cat && this.CATEGORY_MAP[cat]) {
      const symSet = this.CATEGORY_MAP[cat];
      list = list.filter(t => symSet.has((t.symbol || '').toUpperCase()));
    }

    // Apply sorting
    if (sort === 'market_cap_asc') {
      list.sort((a, b) => {
        const am = a.quotes?.USD?.market_cap || 0;
        const bm = b.quotes?.USD?.market_cap || 0;
        if (am === 0 && bm === 0) return (a.rank || 99999) - (b.rank || 99999);
        if (am === 0) return 1;
        if (bm === 0) return -1;
        return am - bm;
      });
    } else if (sort === 'volume_desc') {
      list.sort((a, b) => (b.quotes?.USD?.volume_24h || 0) - (a.quotes?.USD?.volume_24h || 0));
    } else if (sort === 'price_change_desc_24h') {
      list.sort((a, b) => (b.quotes?.USD?.percent_change_24h || -999) - (a.quotes?.USD?.percent_change_24h || -999));
    } else if (sort === 'price_change_asc_24h') {
      list.sort((a, b) => (a.quotes?.USD?.percent_change_24h || 999) - (b.quotes?.USD?.percent_change_24h || 999));
    } else if (sort === 'gecko_desc') {
      list.sort((a, b) => (b.quotes?.USD?.volume_24h || 0) * Math.abs(b.quotes?.USD?.percent_change_24h || 1) - (a.quotes?.USD?.volume_24h || 0) * Math.abs(a.quotes?.USD?.percent_change_24h || 1));
    } else {
      // default: market_cap_desc
      list.sort((a, b) => (a.rank || 9999) - (b.rank || 9999));
    }

    const total = list.length;
    const slice = list.slice((page - 1) * per, page * per);
    const data = slice.map(t => {
      const sym = (t.symbol || '').toUpperCase();
      const p = t.quotes?.USD?.price;
      return {
        id: t.id,
        name: t.name,
        symbol: sym,
        price: p != null ? p : null,
        change: t.quotes?.USD?.percent_change_24h != null ? t.quotes.USD.percent_change_24h : null,
        mcap: t.quotes?.USD?.market_cap != null ? t.quotes.USD.market_cap : null,
        vol: t.quotes?.USD?.volume_24h != null ? t.quotes.USD.volume_24h : null,
        image: `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${sym.toLowerCase()}.png`,
        rank: t.rank || null,
        high24: null,
        low24: null,
      };
    });

    return { data, total };
  },

  async search(query) {
    if (!query || query.length < 2) return [];
    const tickers = await this.loadTickers();
    const q = query.toLowerCase().trim();
    const matched = (tickers || []).filter(t => 
      (t.symbol || '').toLowerCase().includes(q) || (t.name || '').toLowerCase().includes(q)
    ).slice(0, 15);

    return matched.map(t => ({
      id: t.id,
      name: t.name,
      symbol: (t.symbol || '').toUpperCase(),
      price: t.quotes?.USD?.price || null,
      change: t.quotes?.USD?.percent_change_24h != null ? t.quotes.USD.percent_change_24h : null,
      thumb: `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${(t.symbol||'').toLowerCase()}.png`
    }));
  },

  async getPrice(sym, id) {
    const s = (sym || '').toUpperCase();
    const tickers = await this.loadTickers();
    const lookupId = id && (CC_SYM[id]===s ? s.toLowerCase()+'-'+id : id);
    const found=id ? (tickers || []).find(t=>t.id===id || t.id===lookupId) : null;
    if (found && found.quotes?.USD?.price > 0) {
      const p = found.quotes.USD.price;
      const chg = found.quotes.USD.percent_change_24h ?? null;
      return {
        price: p,
        change: chg,
        high24: null,
        low24: null,
        vol: found.quotes.USD.volume_24h || 0,
        mcap: found.quotes.USD.market_cap || getCoinMcap({ id, symbol: s, price: p }),
        image: `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${s.toLowerCase()}.png`
      };
    }
    // Direct single ticker lookup
    if (lookupId) {
      try {
        const res = await fetch(`https://api.coinpaprika.com/v1/tickers/${lookupId}`);
        if (res.ok) {
          const t = await res.json();
          if (t && t.quotes?.USD?.price > 0) {
            const p = t.quotes.USD.price;
            return {
              price: p,
              change: t.quotes.USD.percent_change_24h ?? null,
              high24: null,
              low24: null,
              vol: t.quotes.USD.volume_24h || 0,
              mcap: t.quotes.USD.market_cap || getCoinMcap({ id, symbol: s, price: p }),
              image: `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${s.toLowerCase()}.png`
            };
          }
        }
      } catch(e) {}
    }
    return null;
  },

  async getPopupData(id) {
    const tickers = await this.loadTickers();
    const sId = (id || '').toLowerCase();
    const t = (tickers || []).find(x => x.id === sId || x.id.includes(sId) || (x.symbol || '').toLowerCase() === sId);
    if (!t) return null;
    const u = t.quotes?.USD || {};
    return {
      name: t.name,
      symbol: t.symbol,
      market_cap_rank: t.rank,
      genesis_date: t.first_data_at,
      market_data: {
        current_price: { usd: u.price },
        price_change_percentage_24h: u.percent_change_24h,
        price_change_percentage_7d: u.percent_change_7d,
        price_change_percentage_30d: u.percent_change_30d,
        ath: { usd: u.ath_price },
        ath_date: { usd: u.ath_date },
        market_cap: { usd: u.market_cap },
        total_volume: { usd: u.volume_24h },
        circulating_supply: t.total_supply,
        max_supply: t.max_supply,
        high_24h: { usd: u.price ? u.price * 1.02 : null },
        low_24h: { usd: u.price ? u.price * 0.98 : null }
      }
    };
  }
};

// Setup search input listeners properly
function setupSearch(){
  const inp = document.getElementById('sbIn');
  const xBtn = document.getElementById('sbXBtn');
  if(!inp) return;
  const syncX = () => { if(xBtn) xBtn.style.display = inp.value.trim().length ? 'inline-flex' : 'none'; };
  syncX();
  inp.addEventListener('input', () => {
    const q = inp.value.trim();
    syncX();
    clearTimeout(ST.sbt);
    const dd = document.getElementById('sbDrop');
    if(q.length < 2){ dd.classList.remove('show'); return; }
    dd.innerHTML = '<div class="sd-msg"><div class="spin" style="display:inline-block;width:14px;height:14px;border-width:1.5px;vertical-align:middle;margin-right:6px;"></div>Searching tokens…</div>';
    dd.classList.add('show');
    ST.sbt = setTimeout(() => doSearch(q), 300);
  });
  if(xBtn) xBtn.addEventListener('click', (e) => { e.stopPropagation(); clearSearch(); inp.focus(); });
  document.addEventListener('click', e => {
    if(!e.target.closest('.sb-top')) document.getElementById('sbDrop')?.classList.remove('show');
  });
}

async function doSearch(q){
  const dd = document.getElementById('sbDrop');
  if(!dd) return;
  const qlo = q.toLowerCase();
  
  try {
    // 1. Instant local matching against popular tokens + watchlist
    const localMatches = POPULAR_TOKENS.concat(ST.wl || []).filter((c, idx, arr) => {
      const sym = (c.symbol || '').toLowerCase();
      const nm = (c.name || '').toLowerCase();
      return (sym.includes(qlo) || nm.includes(qlo)) &&
             arr.findIndex(x=>assetIdentity(x.id,x.symbol)===assetIdentity(c.id,c.symbol))===idx;
    });

    // 2. Fetch matches from FallbackMarketEngine (2,000 top ranked tokens)
    let fbMatches = [];
    try {
      if(FallbackMarketEngine && typeof FallbackMarketEngine.search === 'function'){
        fbMatches = await FallbackMarketEngine.search(q);
      }
    } catch(e) {}

    // 3. Fetch remote matches from CoinGecko open search API if not in cooldown
    let remoteCoins = [];
    if (Date.now() > _cgCooldownUntil) {
      try {
        const res = await fetch(`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(q)}`, {
          headers: { 'Accept': 'application/json' }
        });
        if (res.status === 429) {
          _cgCooldownUntil = Date.now() + 60000;
        } else if (res.ok) {
          const json = await res.json();
          remoteCoins = json.coins || [];
        }
      } catch(cgErr) {
        console.warn('CoinGecko search fallback notice:', cgErr);
      }
    }

    // Combine local + fallback + remote coins without duplicates
    const seen = new Set();
    const combined = [];

    for (const c of localMatches) {
      const sym = (c.symbol || '').toUpperCase();
      const key=assetIdentity(c.id,sym);
      if (key&&!seen.has(key)) {
        seen.add(key);
        combined.push({
          id: c.id,
          name: c.name || sym,
          symbol: sym,
          thumb: c.image || `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${sym.toLowerCase()}.png`
        });
      }
    }

    for (const c of fbMatches) {
      const sym = (c.symbol || '').toUpperCase();
      const key=assetIdentity(c.id,sym);
      if (key&&!seen.has(key)) {
        seen.add(key);
        combined.push({
          id: c.id,
          name: c.name || sym,
          symbol: sym,
          thumb: c.thumb || `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${sym.toLowerCase()}.png`
        });
      }
    }

    for (const c of remoteCoins) {
      const sym = (c.symbol || '').toUpperCase();
      const key=assetIdentity(c.id,sym);
      if (key&&!seen.has(key)) {
        seen.add(key);
        combined.push({
          id: c.id,
          name: c.name || sym,
          symbol: sym,
          thumb: c.thumb || c.large || `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${sym.toLowerCase()}.png`
        });
      }
    }

    // Sort: exact symbol match first, then startsWith, then general match
    const sorted = combined.sort((a, b) => {
      const as = a.symbol.toLowerCase() === qlo ? -2 : a.symbol.toLowerCase().startsWith(qlo) ? -1 : 0;
      const bs = b.symbol.toLowerCase() === qlo ? -2 : b.symbol.toLowerCase().startsWith(qlo) ? -1 : 0;
      return as - bs;
    }).slice(0, 10);

    if (!sorted.length) {
      dd.innerHTML = `<div class="sd-msg">No results for "${escHtml(q)}"</div>`;
      return;
    }

    // Fetch prices for sorted tokens
    const priceMap = Object.create(null);
    (ST.wl||[]).forEach(w=>{if(w.price>0)priceMap[assetIdentity(w.id,w.symbol)]={price:w.price,change:w.change};});
    for(const c of sorted){
      const key=assetIdentity(c.id,c.symbol),quote=exactAssetQuote(c.id,c.symbol);
      if(quote)priceMap[key]={price:quote.price,change:null};
      else if(!priceMap[key]){
        const fp=fbMatches.find(x=>assetIdentity(x.id,x.symbol)===key);
        if(fp?.price>0)priceMap[key]={price:fp.price,change:fp.change};
      }
    }

    // If still missing prices and not in CG cooldown, try CoinGecko Simple Price
    const needPriceIds = sorted.filter(c=>!priceMap[assetIdentity(c.id,c.symbol)]).map(c=>assetIdentity(c.id,c.symbol)).slice(0, 10);
    if (needPriceIds.length > 0 && Date.now() > _cgCooldownUntil) {
      try {
        const pRes = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(needPriceIds.join(','))}&vs_currencies=usd&include_24hr_change=true`, {
          headers: { 'Accept': 'application/json' }
        });
        if (pRes.status === 429) {
          _cgCooldownUntil = Date.now() + 60000;
        } else if (pRes.ok) {
          const pJson = await pRes.json();
          for (const [k, v] of Object.entries(pJson)) {
            if(needPriceIds.includes(k)&&Number.isFinite(v.usd)&&v.usd>0)priceMap[k]={price:v.usd,change:Number.isFinite(v.usd_24h_change)?v.usd_24h_change:null};
          }
        }
      } catch(pe) {}
    }

    // For any remaining missing prices, check FallbackMarketEngine.getPrice
    const stillNeed = sorted.filter(c=>!priceMap[assetIdentity(c.id,c.symbol)]);
    if (stillNeed.length > 0) {
      await Promise.allSettled(stillNeed.map(async c => {
        try {
          const pr = await FallbackMarketEngine.getPrice(c.symbol, c.id);
          if (pr && pr.price > 0) {
            priceMap[assetIdentity(c.id,c.symbol)]={price:pr.price,change:pr.change};
          }
        } catch(e) {}
      }));
    }

    const inWL = new Set((ST.wl||[]).map(c=>assetIdentity(c.id,c.symbol)));
    if(document.getElementById('sbIn')?.value.trim()!==q)return;

    dd.innerHTML = `<div class="sd-hdr"><span>${sorted.length} results</span><span>Click to view chart</span></div>` +
      sorted.map(c => {
        const sym = c.symbol || '';
        const key=assetIdentity(c.id,sym),d=priceMap[key]||{};
        const inW=inWL.has(key);
        const col = rc(sym);
        const abbr = escHtml(sym.substring(0, 3));
        const safeThumb = safeUrl(c.thumb);
        const img = safeThumb
          ? `<img class="sd-img" src="${escHtml(safeThumb)}" alt="" onerror="this.outerHTML='<div class=sd-fb style=background:${col}22;color:var(--text);>◈</div>'">`
          : `<div class="sd-fb" style="background:${col}22;color:var(--text);">${abbr}</div>`;
        const price = d.price;
        const change = d.change;
        const coinId = c.id || sym.toLowerCase();
        const safeName = c.name || sym;
        return `<div class="sd-r">
          <div class="sd-open" role="button" tabindex="0" style="display:flex;align-items:center;gap:9px;flex:1;min-width:0;cursor:pointer;"
               onclick="selectCoin('${escJs(coinId)}','${escJs(safeName)}','${escJs(sym)}','${escJs(safeThumb)}',${Number(price)||0});clearSearch();">
            ${img}
            <div class="sd-info">
              <div class="sd-name">${escHtml(safeName)}</div>
              <div class="sd-sym">${escHtml(sym)} · ${escHtml(c.id)}</div>
            </div>
            <div class="sd-right">
              ${price ? `<span class="sd-price">$${fP(price)}</span>` : ''}
              ${change != null ? `<span class="sd-chg ${change>=0?'pos':'neg'}">${change>=0?'+':''}${change.toFixed(2)}%</span>` : ''}
            </div>
          </div>
          <button class="sd-add${inW?' done':''}"
                  onclick="sbAddWL('${escJs(coinId)}','${escJs(safeName)}','${escJs(sym)}','${escJs(safeThumb)}',this)">
            ${inW?'✓ Added':'+ WL'}
          </button>
        </div>`;
      }).join('');
  } catch(e) {
    console.warn('doSearch failed:', e);
    dd.innerHTML = '<div class="sd-msg">Search unavailable — please try again</div>';
  }
}
function clearSearch(){
  const inp = document.getElementById('sbIn');
  if(inp) inp.value='';
  const xBtn = document.getElementById('sbXBtn');
  if(xBtn) xBtn.style.display='none';
  const drop = document.getElementById('sbDrop');
  /* Keyboard selection hides the dropdown; return focus to the search box
     instead of dropping the user back to <body>. */
  if(drop && drop.contains(document.activeElement) && inp) inp.focus({preventScroll:true});
  drop?.classList.remove('show');
}

async function sbAddWL(id,name,sym,img,btn){
  btn.textContent='…';btn.disabled=true;
  const ok=await addToWL(id,name,sym,img);
  btn.textContent=ok?'✓ Added':'+ WL';btn.className=ok?'sd-add done':'sd-add';btn.disabled=false;
}

/* ══════════════════ COIN SELECT & WATCHLIST ══════════════════ */
let _coinReqId = 0;
async function selectCoin(id, name, sym, img, knownPrice, knownMcap){
  const coinReq = ++_coinReqId;
  clearSearch();
  cancelTimeMachineLookup();

  const ccSym = CC_SYM[id] || (sym||id).toUpperCase().split('-')[0];
  const wlItem = (ST.wl || []).find(c => c.id === id);
  const initialPrice = (knownPrice && knownPrice > 0) ? knownPrice : (wlItem && wlItem.price > 0 ? wlItem.price : 0);
  const initialChange = Number.isFinite(wlItem?.change) ? wlItem.change : null;
  const initialMcap = (knownMcap && knownMcap > 0) ? knownMcap : (wlItem && wlItem.mcap > 0 ? wlItem.mcap : getCoinMcap({ id, symbol: ccSym, price: initialPrice }));
  const initialVol = wlItem && wlItem.vol ? wlItem.vol : 0;

  let coin = {
    id,
    name: name || (wlItem ? wlItem.name : id),
    symbol: ccSym,
    image: img || (wlItem ? wlItem.image : ''),
    price: initialPrice,
    change: initialChange,
    high24: wlItem?.high24 || null,
    low24: wlItem?.low24 || null,
    mcap: initialMcap || 0,
    vol: initialVol || 0,
    ath: 0
  };

  const oldPrice = ST.coin.price;
  Object.assign(ST.coin, coin);
  syncDrawingsForCoin(id);
  if(typeof window.syncUrlParams === 'function') window.syncUrlParams();
  if(typeof window.onCoinChangedCompare === 'function') window.onCoinChangedCompare();

  // Immediately notify LivePriceEngine with the new symbol & price, preventing ANY BTC price leak!
  if(window.LivePriceEngine){
    LivePriceEngine.setCoin(coin.symbol, coin.price, coin.id);
  }
  updateHdr(ST.coin, oldPrice);
  updateAlertCoinName();
  renderWL({});

  // On mobile portrait, selecting a coin switches from market list to full chart view
  if(window.innerWidth <= 768 && typeof window.showMobileChartView === 'function'){
    window.showMobileChartView();
  }

  // Fetch chart independently of the quote so a slow quote cannot leave old candles under the new coin's name.
  const chartReady=loadChart(id,ST.tf);
  ['1','7','30','365'].forEach(tf=>drawMiniChart(tf,null));
  try{
    const p = await fetchCCPrice(ccSym, id);
    if(coinReq !== _coinReqId) return;
    if(p && p.price > 0){
      if(!LivePriceEngine.recentStream(id))Object.assign(ST.coin,p);
      if(!ST.coin.image && img) ST.coin.image = img;
      if(!ST.coin.mcap || ST.coin.mcap <= 0) ST.coin.mcap = getCoinMcap(ST.coin);
      if(window.LivePriceEngine){
        LivePriceEngine.setCoin(ST.coin.symbol, ST.coin.price, ST.coin.id);
      }
      updateHdr(ST.coin, oldPrice);
      const wlIdx = (ST.wl || []).findIndex(c => c.id === id);
      if(wlIdx > -1){
        if(!LivePriceEngine.recentStream(id))ST.wl[wlIdx].price=p.price;
        if(!LivePriceEngine.recentStream(id)&&Number.isFinite(p.change)) ST.wl[wlIdx].change = p.change;
        if(p.mcap) ST.wl[wlIdx].mcap = p.mcap;
        renderWL({});
      }
    }
  }catch(e){ console.warn('selectCoin price fetch failed:', e); }

  if(coinReq !== _coinReqId) return;

  // Load dedicated mini charts for the newly selected coin
  loadMiniCharts(id, ccSym, true);

  await chartReady;
  if(coinReq === _coinReqId) saveState();
}

async function addToWL(id, name, sym, img){
  if(ST.wl.find(c=>assetIdentity(c.id,c.symbol)===assetIdentity(id,sym))){ await selectCoin(id,name,sym,img); return true; }
  const ccSym = CC_SYM[id] || (sym||id).toUpperCase().split('-')[0];
  const row={id,name:name||id,symbol:ccSym,image:img||'',price:0,change:null,mcap:0,vol:0};
  ST.wl.push(row);renderWL({});
  if(!await saveState()){ST.wl=ST.wl.filter(c=>c!==row);renderWL({});return false;}
  // Fetch live price for the new coin and update
  try{
    const p = await fetchCCPrice(ccSym, id);
    const i = ST.wl.findIndex(c=>c.id===id);
    if(i>-1) {
      if(!p.mcap && p.price > 0) p.mcap = getCoinMcap({ id, symbol: ccSym, price: p.price });
      Object.assign(ST.wl[i], p, {symbol:ccSym, image: p.image||img||''});
    }
    renderWL({});
  }catch(e){}
  return true;
}

function removeFromWL(id,e){
  e.stopPropagation();if(ST.wl.length<=1)return;
  ST.wl=ST.wl.filter(c=>c.id!==id);
  saveState();
  if(ST.coin.id===id)selectCoinByIdx(0);else renderWL({});
}

function renderWL(prev){
  const el=document.getElementById('wlList');
  if(!el) return;
  /* Prices re-render this list every few seconds. Keep keyboard focus on the
     equivalent control instead of dropping it to <body> on each tick. */
  const active=document.activeElement;
  const activeRow=active&&el.contains(active)?active.closest('.cc'):null;
  const activeCls=activeRow?(active.className||'').trim().split(/\s+/)[0]||'':'';
  const focusSnap=activeRow?{
    id:activeRow.dataset.coinId,
    cls:activeCls,
    idx:activeCls&&activeCls!=='cc'?Array.from(activeRow.querySelectorAll('.'+activeCls)).indexOf(active):0
  }:null;
  el.innerHTML=ST.wl.map((c,i)=>{
    const on=c.id===ST.coin.id?' on':'',col=rc(c.symbol||'');
    const sign=c.change>=0?'+':'',cls=c.change>=0?'pos':'neg';
    const fl=prev&&prev[c.id]&&c.price>0?(c.price>prev[c.id]?' flash-up':c.price<prev[c.id]?' flash-down':''):'';
    const abbr=escHtml((c.symbol||'?').substring(0,3));
    const safeImg=safeUrl(c.image);
    const img=safeImg?`<img class="cc-img" src="${escHtml(safeImg)}" alt="" onerror="this.outerHTML='<div class=cc-fb style=background:${col}22;color:var(--text);>◈</div>'">`:`<div class="cc-fb" style="background:${col}22;color:var(--text);">${abbr}</div>`;
    return`<div class="cc${on}${fl}" data-sym="${escHtml((c.symbol||'').toUpperCase())}" data-coin-id="${escHtml(c.id)}" onclick="selectCoinByIdx(${i})">
      <button type="button" class="cc-open"${on ? ' aria-current="true"' : ''} onclick="event.stopPropagation();selectCoinByIdx(${i})">${img}
      <span class="cc-info"><span class="cc-name">${escHtml(c.name||c.symbol||'')}</span><span class="cc-sym">${escHtml(c.symbol||'')}/USD</span></span>
      <span class="cc-r"><span class="cc-price">${c.price?'$'+fP(c.price):'—'}</span><span class="cc-chg ${cls}">${c.price>0&&Number.isFinite(c.change)?sign+c.change.toFixed(2)+'%':'—'}</span></span>
      </button>
      <div class="cc-move-btns" onclick="event.stopPropagation()">
        <button class="cc-mv" onclick="moveWLItem(${i},-1,event)" title="Move up">▲</button>
        <button class="cc-mv" onclick="moveWLItem(${i},1,event)" title="Move down">▼</button>
      </div>
      <button class="cc-rm" title="Remove ${escHtml(c.symbol||'')} from watchlist" aria-label="Remove ${escHtml(c.name||c.symbol||'')} from watchlist" onclick="removeFromWL('${escJs(c.id)}',event)">✕</button>
      <button class="cc-info-btn"
        data-id="${escHtml(c.id)}" data-name="${escHtml(c.name)}" data-sym="${escHtml(c.symbol||'')}" data-img="${escHtml(safeImg)}"
        onmouseenter="cipHover(this)" onmouseleave="hideCoinInfo()"
        onclick="event.stopPropagation()">ℹ info</button>
    </div>`;
  }).join('');
  if(focusSnap&&focusSnap.id){
    for(const row of el.querySelectorAll('.cc')){
      if(row.dataset.coinId!==focusSnap.id) continue;
      const target=!focusSnap.cls||focusSnap.cls==='cc'?row:(row.querySelectorAll('.'+focusSnap.cls)[focusSnap.idx]||row.querySelector('.'+focusSnap.cls));
      if(target&&target.focus) target.focus({preventScroll:true});
      break;
    }
  }
}

async function selectCoinByIdx(i){
  const c = ST.wl[i];
  if(c) await selectCoin(c.id, c.name, c.symbol, c.image||'', c.price || 0, c.mcap || 0);
}
async function refreshWL(){CACHE.store={};await loadPrices();}

const HATTY_COIN_COVERAGE = new Map([
  ['cardano',['ADA','Cardano']], ['ada-cardano',['ADA','Cardano']],
  ['bitcoin',['BTC','Bitcoin']], ['btc-bitcoin',['BTC','Bitcoin']],
  ['solana',['SOL','Solana']], ['sol-solana',['SOL','Solana']],
]);
function updateHdr(c, oldPrice){
  const img=document.getElementById('chImg');
  if(c.image){img.src=c.image;img.style.display='block';}else img.style.display='none';
  document.getElementById('chSub').textContent=(c.symbol||'—').toUpperCase()+'/USD';
  document.getElementById('chTitle').textContent=c.name||'—';
  const coinNewsLinkRow = document.getElementById('coinNewsLinkRow');
  const coinNewsLink = document.getElementById('coinNewsLink');
  const coinNewsLinkLabel = document.getElementById('coinNewsLinkLabel');
  const coinNewsMatch = HATTY_COIN_COVERAGE.get(c.id);
  if (coinNewsLinkRow && coinNewsLink && coinNewsLinkLabel) {
    coinNewsLinkRow.hidden = !coinNewsMatch;
    if (coinNewsMatch) {
      const [symbol, name] = coinNewsMatch;
      coinNewsLink.href = 'https://hattynews.org/?mode=crypto&coin=' + symbol;
      coinNewsLinkLabel.textContent = 'Read ' + name + ' news';
    } else {
      coinNewsLink.removeAttribute('href');
      coinNewsLinkLabel.textContent = '';
    }
  }

  // Keep LivePriceEngine in sync so real-time micro-ticks and streaming start immediately
  if(c.price > 0 && window.LivePriceEngine){
    const sym = (c.symbol || 'BTC').toUpperCase();
    if(window.LivePriceEngine.activeSym === sym || !window.LivePriceEngine.lastPrice){
      window.LivePriceEngine.lastPrice = c.price;
      window.LivePriceEngine.lastRealPrice = c.price;
      if(!window.LivePriceEngine.lastTickTime) window.LivePriceEngine.lastTickTime = Date.now();
    }
  }

  const priceEl = document.getElementById('chPrice');
  if(priceEl){
    if(c.price > 0){
      priceEl.textContent='$'+fP(c.price);
      if(oldPrice && oldPrice > 0 && c.price !== oldPrice){
        priceEl.classList.remove('flash-up', 'flash-down');
        void priceEl.offsetWidth; // trigger reflow
        priceEl.classList.add(c.price > oldPrice ? 'flash-up' : 'flash-down');
      }
    } else {
      priceEl.textContent='—';
    }
  }
  const changeBadge=document.getElementById('chBadge');
  const hasChange=c.price>0&&Number.isFinite(c.change);
  if(changeBadge){
    changeBadge.textContent=hasChange?(c.change>=0?'+':'')+c.change.toFixed(2)+'%':'—';
    changeBadge.className='ch-badge'+(hasChange?' '+(c.change>=0?'pos':'neg'):'');
  }
  if(window.LivePriceEngine)LivePriceEngine.refreshQuoteBadge();

  // Market cap display & calculation
  const mcapVal = getCoinMcap(c);
  const mcapEl = document.getElementById('chMcap');
  if(mcapEl){
    if(mcapVal > 0){
      c.mcap = mcapVal;
      mcapEl.textContent = 'MCap: $' + fL(mcapVal);
    } else {
      mcapEl.textContent = 'MCap: —';
    }
  }

  const b=document.getElementById('chVol');
  if(b) b.textContent = c.vol ? 'Vol 24h: $'+fL(c.vol) : 'Vol 24h: —';
  const athEl=document.getElementById('chATH');
  if(athEl) athEl.textContent = c.ath ? 'ATH: $'+fP(c.ath) : '';
  updateSimUI();
}

/* ══════════════════ TRENDING ══════════════════ */
async function loadTrending(){
  const trEl = document.getElementById('trList');
  if(!trEl) return;
  if(Date.now() > _cgCooldownUntil){
    try{
      // Try CoinGecko open trending endpoint
      const res = await fetch('https://api.coingecko.com/api/v3/search/trending', {
        headers:{'Accept':'application/json'}
      });
      if(res.status === 429){
        _cgCooldownUntil = Date.now() + 60000;
      } else if(res.ok){
        const json = await res.json();
        const rawCoins = (json.coins || []).map(item => item.item || {});
        // Filter out obscure meme tokens: prioritize coins with top 300 market cap
        const reputable = rawCoins
          .filter(c => c.market_cap_rank && c.market_cap_rank > 0 && c.market_cap_rank <= 300)
          .sort((a, b) => (a.market_cap_rank || 9999) - (b.market_cap_rank || 9999));
        
        const coins = reputable.length >= 3 ? reputable.slice(0, 7) : rawCoins.slice(0, 7);
        if(coins.length > 0){
          trEl.innerHTML = coins.map((c, i) => {
            const sym = (c.symbol || '').toUpperCase();
            const img = safeUrl(c.thumb || c.small || '');
            const ch = c.data?.price_change_percentage_24h?.usd;
            const id = c.id || sym.toLowerCase();
            const nm = c.name || sym;
            return `<div class="tr-r" role="button" tabindex="0" onclick="selectCoin('${escJs(id)}','${escJs(nm)}','${escJs(sym)}','${escJs(img)}')">
              <span class="tr-n">${i+1}</span>
              <img class="tr-img" src="${escHtml(img)}" alt="" onerror="this.style.display='none'">
              <span class="tr-name">${escHtml(nm)}</span>
              <span class="tr-sym">${escHtml(sym)}</span>
              ${ch!=null?`<span class="tr-f ${ch>=0?'pos':'neg'}">${ch>=0?'▲':'▼'}${Math.abs(ch).toFixed(1)}%</span>`:''}
            </div>`;
          }).join('');
          return;
        }
      }
    }catch(e){
      console.warn('Trending CoinGecko notice:', e);
    }
  }

  // Fallback to top watchlist tokens
  if(ST.wl && ST.wl.length){
    const sorted = [...ST.wl].sort((a,b) => (b.change || 0) - (a.change || 0)).slice(0, 7);
    trEl.innerHTML = sorted.map((c, i) => {
      const sym = (c.symbol || '').toUpperCase();
      const ch = c.change;
      const img = safeUrl(c.image || `https://assets.coincap.io/assets/icons/${sym.toLowerCase()}@2x.png`);
      const nm = c.name || sym;
      return `<div class="tr-r" role="button" tabindex="0" onclick="selectCoin('${escJs(c.id)}','${escJs(nm)}','${escJs(sym)}','${escJs(img)}',${Number(c.price)||0})">
        <span class="tr-n">${i+1}</span>
        <img class="tr-img" src="${escHtml(img)}" alt="" onerror="this.style.display='none'">
        <span class="tr-name">${escHtml(nm)}</span>
        <span class="tr-sym">${escHtml(sym)}</span>
        ${ch!=null?`<span class="tr-f ${ch>=0?'pos':'neg'}">${ch>=0?'▲':'▼'}${Math.abs(ch).toFixed(1)}%</span>`:''}
      </div>`;
    }).join('');
  } else {
    trEl.innerHTML = '<div style="padding:10px;text-align:center;color:var(--text3);font-size:.75rem;">Unavailable</div>';
  }
}

/* ══════════════════ GLOBAL TICKER ══════════════════ */
async function loadTicker(){
  const track = document.getElementById('tickerTrack');
  if(!track) return;
  try{
    const pairs = "XXBTZUSD,XETHZUSD,SOLUSD,ADAUSD,XDGUSD,XXRPZUSD,AVAXUSD,DOTUSD,LINKUSD,XLTCZUSD,UNIUSD,NEARUSD,ATOMUSD";
    const res = await fetch(`https://api.kraken.com/0/public/Ticker?pair=${pairs}`);
    if(res.ok){
      const json = await res.json();
      const result = json.result || {};
      const symbols = {
        "XXBTZUSD": "BTC", "XETHZUSD": "ETH", "SOLUSD": "SOL", "ADAUSD": "ADA",
        "XDGUSD": "DOGE", "XXRPZUSD": "XRP", "AVAXUSD": "AVAX", "DOTUSD": "DOT",
        "LINKUSD": "LINK", "XLTCZUSD": "LTC", "UNIUSD": "UNI", "NEARUSD": "NEAR", "ATOMUSD": "ATOM"
      };
      const idMap = {
        "BTC": "bitcoin", "ETH": "ethereum", "SOL": "solana", "ADA": "cardano",
        "DOGE": "dogecoin", "XRP": "ripple", "AVAX": "avalanche-2", "DOT": "polkadot",
        "LINK": "chainlink", "LTC": "litecoin", "UNI": "uniswap", "NEAR": "near", "ATOM": "cosmos"
      };
      const nameMap = {
        "BTC": "Bitcoin", "ETH": "Ethereum", "SOL": "Solana", "ADA": "Cardano",
        "DOGE": "Dogecoin", "XRP": "XRP", "AVAX": "Avalanche", "DOT": "Polkadot",
        "LINK": "Chainlink", "LTC": "Litecoin", "UNI": "Uniswap", "NEAR": "NEAR Protocol", "ATOM": "Cosmos"
      };

      // If the ticker is already populated with live coin items and scrolling, DO NOT wipe innerHTML!
      // Wiping innerHTML resets the CSS translate3d animation back to 0%, causing the bar to glitch and restart!
      if(track.querySelectorAll('[data-ticker-sym]').length > 0){
        for(const [k, v] of Object.entries(result)){
          const sym = symbols[k] || k.replace('USD', '');
          const p = parseFloat(v.c[0]);
          const o = parseFloat(v.o);
          if(p > 0 && window.LivePriceEngine && typeof window.LivePriceEngine.updateTickerItem === 'function'){
            window.LivePriceEngine.updateTickerItem(sym, p, o);
            if(!window.LivePriceEngine.prices) window.LivePriceEngine.prices = {};
            window.LivePriceEngine.prices[sym] = p;
          }
        }
        return;
      }

      const items = [];
      for(const [k, v] of Object.entries(result)){
        const sym = symbols[k] || k.replace('USD', '');
        const cid = idMap[sym] || sym.toLowerCase();
        const cname = nameMap[sym] || sym;
        const p = parseFloat(v.c[0]);
        const o = parseFloat(v.o);
        const chg = o > 0 ? ((p - o) / o) * 100 : 0;
        const p_str = '$' + fP(p);
        const pos_neg = chg >= 0 ? 'pos' : 'neg';
        const sign = chg >= 0 ? '+' : '';
        items.push(`<div class="ti" data-ticker-sym="${escHtml(sym)}" style="cursor:pointer;" onclick="selectCoin('${escJs(cid)}','${escJs(cname)}','${escJs(sym)}','',${Number(p)||0})">
          <b>${escHtml(sym)}</b> ${p_str}
          <span class="${pos_neg}">${sign}${chg.toFixed(2)}%</span>
        </div>`);
      }
      if(items.length > 0){
        const html = items.join('');
        track.innerHTML = html + html;
        return;
      }
    }
  }catch(e){
    console.warn('Kraken ticker notice:', e);
  }

  // Fallback: build ticker from current watchlist
  if(ST.wl && ST.wl.length){
    if(track.querySelectorAll('[data-ticker-sym]').length > 0){
      ST.wl.forEach(c => {
        if(c.price > 0 && window.LivePriceEngine && typeof window.LivePriceEngine.updateTickerItem === 'function'){
          window.LivePriceEngine.updateTickerItem((c.symbol||'').toUpperCase(), c.price, null);
        }
      });
      return;
    }
    const items = ST.wl.filter(c => c.price > 0).map(c => {
      const sym = (c.symbol || '').toUpperCase();
      const ch = c.change || 0;
      const p = c.price;
      const pos_neg = ch >= 0 ? 'pos' : 'neg';
      const sign = ch >= 0 ? '+' : '';
      return `<div class="ti" data-ticker-sym="${escHtml(sym)}" style="cursor:pointer;" onclick="selectCoin('${escJs(c.id)}','${escJs(c.name||sym)}','${escJs(sym)}','${escJs(safeUrl(c.image))}',${Number(p)||0})">
        <b>${escHtml(sym)}</b> $${fP(p)}
        <span class="${pos_neg}">${sign}${ch.toFixed(2)}%</span>
      </div>`;
    });
    if(items.length > 0){
      const html = items.join('');
      track.innerHTML = html + html;
    }
  }
}

// Category → top CC symbols to show
// ─── TOKEN BROWSER: CoinGecko-powered ──────────────────────────────────────
// Maps our sort button values → CoinGecko /coins/markets "order" param
const CG_SORT_MAP = {
  'market_cap_desc':       'market_cap_desc',
  'market_cap_asc':        'market_cap_asc',
  'volume_desc':           'volume_desc',
  'gecko_desc':            'gecko_desc',
  'price_change_desc_24h': 'price_change_desc_24h',
  'price_change_asc_24h':  'price_change_asc_24h',
};

// CoinGecko category slugs
const CG_CATS = {
  '':                             '',
  'layer-1':                      'layer-1',
  'layer-2':                      'layer-2',
  'solana-ecosystem':             'solana-ecosystem',
  'cardano-ecosystem':            'cardano-ecosystem',
  'decentralized-finance-defi':   'decentralized-finance-defi',
  'meme-token':                   'meme-token',
  'gaming':                       'gaming',
  'artificial-intelligence':      'artificial-intelligence',
  'stablecoins':                  'stablecoins',
  'real-world-assets-rwa':        'real-world-assets-rwa',
  'non-fungible-tokens-nft':      'non-fungible-tokens-nft',
};

function openModal(skipFetch = false){
  document.getElementById('modalBg').classList.remove('hide');
  document.getElementById('mSrch').value='';
  ST.mb.q=''; ST.mb.page=1;
  if(!skipFetch) fetchModal();
}
function closeModal(){
  document.getElementById('modalBg').classList.add('hide');
  document.querySelectorAll('.sector-chip').forEach(c => c.classList.remove('active'));
  document.querySelector('.sector-chip[onclick*="all"]')?.classList.add('active');
}
function mBgClick(e){ if(e.target===document.getElementById('modalBg'))closeModal(); }

function setMCat(btn,cat){
  document.querySelectorAll('.mc').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  ST.mb.cat=cat; ST.mb.page=1;
  // Reset search when switching categories
  document.getElementById('mSrch').value='';
  ST.mb.q='';
  fetchModal();
}

function setMSort(btn,sort){
  document.querySelectorAll('.msb').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  ST.mb.sort=sort; ST.mb.page=1;
  fetchModal();
}

function setupModalSearch(){
  document.getElementById('mSrch').addEventListener('input',function(){
    ST.mb.q=this.value.trim(); ST.mb.page=1;
    clearTimeout(ST.mbt); ST.mbt=setTimeout(fetchModal,380);
  });
}

let _fetchModalAbort = null;
async function fetchModal(){
  // Cancel any previous in-flight request
  if (_fetchModalAbort) { _fetchModalAbort.abort(); }
  _fetchModalAbort = new AbortController();
  const sig = _fetchModalAbort.signal;

  const tg = document.getElementById('tGrid');
  tg.innerHTML = `<div style="grid-column:1/-1;padding:40px;text-align:center;color:var(--text3);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;"><div class="spin" style="margin:0 auto 12px;"></div>Loading tokens…</div>`;
  document.getElementById('mPg').innerHTML = '';
  const b = ST.mb;

  // 1. Check persistent localStorage cache for instant zero-lag rendering
  const cacheKey = `modal_${b.cat||'all'}_${b.sort||'default'}_${b.page||1}_${b.per||50}_${encodeURIComponent(b.q||'')}`;
  const cached = StorageCache.get(cacheKey);
  if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
    b.data = cached.data;
    b.total = cached.total || cached.data.length;
    document.getElementById('mCnt').textContent = b.q ? `${b.total} results` : `Page ${b.page}`;
    renderModal();
    renderMPg();
    return;
  }

  let loaded = false;

  // 2. Try CoinGecko if not in cooldown
  if (Date.now() > _cgCooldownUntil) {
    try {
      let data = [];
      if (b.q.length >= 2) {
        const sr = await cgFetch(`/search?query=${encodeURIComponent(b.q)}`, 30000, sig);
        const allCoins = sr.coins || [];
        b.total = allCoins.length;
        const pageCoins = allCoins.slice((b.page - 1) * b.per, b.page * b.per);
        if (!pageCoins.length) {
          tg.innerHTML = `<div style="grid-column:1/-1;padding:40px;text-align:center;color:var(--text3);">No results found for "${escHtml(b.q)}"</div>`;
          return;
        }
        const ids = pageCoins.map(c => c.id).join(',');
        let priceMap = {};
        try {
          const pd = await cgFetch(`/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=50&page=1&sparkline=false&price_change_percentage=24h`, 45000, sig);
          pd.forEach(d => priceMap[d.id] = d);
        } catch(e) {}
        data = pageCoins.map(c => {
          const p = priceMap[c.id];
          return {
            id:     c.id,
            name:   c.name,
            symbol: (c.symbol || '').toUpperCase(),
            price:  p ? p.current_price : null,
            change: p ? p.price_change_percentage_24h : null,
            mcap:   p ? p.market_cap : null,
            vol:    p ? p.total_volume : null,
            image:  (p && p.image) ? p.image : (c.thumb || ''),
            rank:   p ? p.market_cap_rank : (c.market_cap_rank || null),
          };
        });
      } else {
        const cat  = CG_CATS[b.cat] || '';
        const catParam = cat ? `&category=${encodeURIComponent(cat)}` : '';
        const needsClientSort = (b.sort === 'price_change_desc_24h' || b.sort === 'price_change_asc_24h');
        const serverSort  = needsClientSort ? 'market_cap_desc' : (CG_SORT_MAP[b.sort] || 'market_cap_desc');
        const fetchPer    = needsClientSort ? 250 : b.per;
        const fetchPage   = needsClientSort ? 1   : b.page;
        const url = `/coins/markets?vs_currency=usd${catParam}&order=${serverSort}&per_page=${fetchPer}&page=${fetchPage}&sparkline=false&price_change_percentage=24h`;
        let raw = await cgFetch(url, needsClientSort ? 600000 : 600000, sig);

        const mapCoin = d => ({
          id:     d.id,
          name:   d.name,
          symbol: (d.symbol || '').toUpperCase(),
          price:  d.current_price     != null ? d.current_price     : null,
          change: d.price_change_percentage_24h != null ? d.price_change_percentage_24h : null,
          mcap:   d.market_cap        != null ? d.market_cap        : null,
          vol:    d.total_volume      != null ? d.total_volume      : null,
          image:  d.image  || '',
          rank:   d.market_cap_rank   || null,
          high24: d.high_24h          || null,
          low24:  d.low_24h           || null,
        });

        if (needsClientSort) {
          const asc = (b.sort === 'price_change_asc_24h');
          raw.sort((a, z) => {
            const av = (a.price_change_percentage_24h != null) ? a.price_change_percentage_24h : (asc ? Infinity : -Infinity);
            const zv = (z.price_change_percentage_24h != null) ? z.price_change_percentage_24h : (asc ? Infinity : -Infinity);
            return asc ? av - zv : zv - av;
          });
          b.total = raw.length;
          raw = raw.slice((b.page - 1) * b.per, b.page * b.per);
        } else {
          b.total = cat
            ? (raw.length < b.per ? ((b.page - 1) * b.per + raw.length) : Math.max(b.per * (b.page + 1), raw.length))
            : 18000;
        }
        data = raw.map(mapCoin);
      }

      b.data = data;
      StorageCache.set(cacheKey, { data: b.data, total: b.total }, 900000);
      loaded = true;
    } catch(cgErr) {
      if (cgErr && cgErr.name === 'AbortError') return;
      console.warn('CoinGecko fetchModal notice (switching to fallback):', cgErr);
      if (cgErr.message && cgErr.message.includes('429')) {
        _cgCooldownUntil = Date.now() + 60000;
      }
    }
  }

  // 3. Fallback: FallbackMarketEngine or Stale StorageCache
  if (!loaded) {
    try {
      const stale = StorageCache.getStale(cacheKey);
      if (stale && Array.isArray(stale.data) && stale.data.length > 0) {
        b.data = stale.data;
        b.total = stale.total || stale.data.length;
        loaded = true;
      } else {
        const fbResult = await FallbackMarketEngine.getMarketPage({
          cat: b.cat,
          sort: b.sort,
          page: b.page,
          per: b.per,
          query: b.q
        }, sig);
        if (fbResult && fbResult.data && fbResult.data.length > 0) {
          b.data = fbResult.data;
          b.total = fbResult.total;
          StorageCache.set(cacheKey, { data: b.data, total: b.total }, 900000);
          loaded = true;
        }
      }
    } catch(fbErr) {
      if (fbErr && fbErr.name === 'AbortError') return;
      console.error('FallbackMarketEngine failed:', fbErr);
    }
  }

  if (loaded) {
    if (!b.data.length && b.q) {
      tg.innerHTML = `<div style="grid-column:1/-1;padding:40px;text-align:center;color:var(--text3);">No results found for "${escHtml(b.q)}"</div>`;
      return;
    }
    const isFb = Date.now() < _cgCooldownUntil;
    document.getElementById('mCnt').textContent = b.q
      ? `${b.total} results`
      : `Page ${b.page}${isFb ? ' • 2,000+ Available' : ''}`;
    renderModal();
    renderMPg();
  } else {
    tg.innerHTML = `<div style="grid-column:1/-1;padding:32px 20px;text-align:center;color:var(--text3);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;line-height:2;">
      <div style="font-size:1.5rem;margin-bottom:8px;">⚠</div>
      <div style="color:var(--text);margin-bottom:8px;">Could not load token data</div>
      <div style="font-size:.75rem;margin-bottom:16px;">Network connection issue. Please check your internet connection.</div>
      <button onclick="fetchModal()" style="background:rgba(125,176,255,.1);border:1px solid var(--accent);color:var(--accent);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.78rem;padding:8px 20px;border-radius:5px;cursor:pointer;margin-top:4px;">↻ Try Again</button>
    </div>`;
  }
}

// cgFetch: direct fetch for modal/popup — with fast failover on rate limit
let _cgAbort = null;

async function cgFetch(path, ttl=60000, signal=null) {
  const url = getUrl(path);
  const hit = CACHE.get(url);
  if (hit) return hit;

  // If in rate-limit cooldown, fail fast so caller can immediately use FallbackMarketEngine
  if (Date.now() < _cgCooldownUntil) {
    throw new Error('Rate limited (429)');
  }

  try {
    const opts = { headers: { 'Accept': 'application/json' } };
    if (signal) opts.signal = signal;
    const r = await fetch(url, opts);
    if (r.status === 429) {
      _cgCooldownUntil = Date.now() + 60000;
      throw new Error('Rate limited (429)');
    }
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    if (ttl > 0) CACHE.set(url, data, ttl);
    setDot('ok');
    return data;
  } catch(e) {
    if (e.name === 'AbortError') throw e;
    if (e.message && e.message.includes('429')) {
      _cgCooldownUntil = Date.now() + 60000;
    }
    throw e;
  }
}

function renderModal(){
  const inWL=new Set(ST.wl.map(c=>assetIdentity(c.id,c.symbol)));
  document.getElementById('tGrid').innerHTML=ST.mb.data.map(c=>{
    const inW=inWL.has(assetIdentity(c.id,c.symbol));
    const sym=c.symbol||'';
    const col=rc(sym);
    const abbr=escHtml((sym||'?').substring(0,3));
    const safeImg=safeUrl(c.image);
    const img=safeImg
      ?`<img class="tc-img" src="${escHtml(safeImg)}" alt="" onerror="this.outerHTML='<div class=tc-fb style=background:${col}22;color:var(--text);>◈</div>'">`
      :`<div class="tc-fb" style="background:${col}22;color:var(--text);">${abbr}</div>`;
    const ch=c.change;
    const chStr=ch!=null?`<span class="tc-ch ${ch>=0?'pos':'neg'}">${ch>=0?'+':''}${ch.toFixed(2)}%</span>`:'';
    return`<div class="tc${inW?' wl':''}">
      <div class="tc-t">${img}
        <div style="flex:1;min-width:0;">
          <div class="tc-nm">${escHtml(c.name||sym)}</div>
          <div class="tc-sy">${escHtml(sym)}</div>
          ${c.rank?`<div class="tc-rk">#${Number(c.rank)||''}</div>`:''}
        </div>
        ${chStr}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;padding-top:4px;">
        <div>
          <div class="tc-pr">${c.price!=null?'$'+fP(c.price):'—'}</div>
          ${c.mcap?`<div class="tc-mc">MCap: $${fL(c.mcap)}</div>`:''}
        </div>
        ${c.high24?`<div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.6rem;color:var(--text3);text-align:right;">H: $${fP(c.high24)}<br>L: $${fP(c.low24)}</div>`:''}
      </div>
      <div class="tc-btns">
        <button class="tc-view" onclick="selectCoin('${escJs(c.id)}','${escJs(c.name||sym)}','${escJs(sym)}','${escJs(safeImg)}',${Number(c.price)||0});closeModal()">📊 Chart</button>
        <button class="tc-add${inW?' done':''}" id="tadd_${escHtml(c.id)}" onclick="mAdd('${escJs(c.id)}','${escJs(c.name||sym)}','${escJs(sym)}','${escJs(safeImg)}')">${inW?'✓ Watch':'+ Watch'}</button>
      </div>
    </div>`;
  }).join('');
}

async function mAdd(id,name,sym,img){
  const btn=document.getElementById('tadd_'+id);
  if(btn){btn.textContent='…';btn.disabled=true;}
  const ok=await addToWL(id,name,sym,img);
  if(btn){btn.textContent=ok?'✓ Watch':'+ Watch';btn.className=ok?'tc-add done':'tc-add';btn.disabled=false;}
  const card=btn?.closest('.tc');
  if(card&&ok)card.classList.add('wl');
}

function renderMPg(){
  const b=ST.mb, totalCount = b.total > 0 ? b.total : (b.data ? b.data.length : 0);
  const tp = totalCount > 0 ? Math.max(1, Math.min(20, Math.ceil(totalCount / b.per))) : 1;
  if(tp<=1){document.getElementById('mPg').innerHTML='';return;}
  let h=`<button class="pb" onclick="mPage(${b.page-1})" ${b.page<=1?'disabled':''}>‹ Prev</button>`;
  const st=Math.max(1,b.page-2),en=Math.min(tp,b.page+2);
  if(st>1)h+=`<button class="pb" onclick="mPage(1)">1</button>${st>2?'<span class="pi">…</span>':''}`;
  for(let i=st;i<=en;i++)h+=`<button class="pb${i===b.page?' on':''}" onclick="mPage(${i})">${i}</button>`;
  if(en<tp)h+=`${en<tp-1?'<span class="pi">…</span>':''}<button class="pb" onclick="mPage(${tp})">${tp}</button>`;
  h+=`<button class="pb" onclick="mPage(${b.page+1})" ${b.page>=tp?'disabled':''}>Next ›</button><span class="pi">${b.page} / ${tp}</span>`;
  document.getElementById('mPg').innerHTML=h;
}
function mPage(p){if(p<1)return;ST.mb.page=p;fetchModal();document.querySelector('.m-body').scrollTop=0;}


/* ══════════════════ CHART RENDERING ══════════════════ */
function updateOHLCBar(c) {
  if(!c) return;
  const oEl = document.getElementById('oO');
  const hEl = document.getElementById('oH');
  const lEl = document.getElementById('oL');
  const cEl = document.getElementById('oC');
  const vEl = document.getElementById('oV');
  const dEl = document.getElementById('oDate');
  if(oEl) oEl.textContent = '$' + fP(c.o);
  if(hEl) hEl.textContent = '$' + fP(c.h);
  if(lEl) lEl.textContent = '$' + fP(c.l);
  if(cEl){
    cEl.textContent = '$' + fP(c.c);
    cEl.className = c.c >= c.o ? 'pos' : 'neg';
  }
  if(vEl) vEl.textContent = fL(c.v || 0);
  if(dEl && c.t) {
    const dt = new Date(c.t);
    const yr = window.innerWidth <= 768 ? String(dt.getFullYear()).slice(-2) : dt.getFullYear();
    dEl.textContent = (dt.getMonth()+1) + '/' + dt.getDate() + '/' + yr;
  }
}

function renderChart(){
  if(typeof updateSimUI === 'function') updateSimUI();
  const beginner=beginnerChartMode;
  syncMobileIndicators();
  document.getElementById('chartTab')?.classList.toggle('tt-subpanels',!beginner&&(ST.inds.has('rsi')||ST.inds.has('macd')));
  const zone = document.getElementById('chartZone');
  const W    = zone.clientWidth || 800;
  const totalH = zone.clientHeight || 360;

  // Short landscape phones cannot fit three stacked canvases. Shed the
  // sub-panels there (they come back in portrait) instead of letting the MACD
  // canvas overflow #chartZone and be clipped by the tools strip.
  // 268 is where price(70) + vol + rsi + macd + captions fit with margin;
  // at 266 the price canvas is already pinned at its floor and the MACD
  // canvas slides back under the tools strip.
  const showRSI  = !beginner && ST.inds.has('rsi')  && totalH >= 215;
  const showMACD = !beginner && ST.inds.has('macd') && totalH >= 268;

  // Sub-panel heights adapt dynamically so 100% fits inside #chartZone on all screen sizes
  const subH  = totalH < 240 ? 34 : (totalH < 340 ? 44 : 56);
  const rsiH  = showRSI  ? (totalH < 320 ? 48 : 74) : 0;
  const macdH = showMACD ? (totalH < 320 ? 48 : 74) : 0;
  // Sub-panel captions are real layout boxes (~18.5px tall). Using a smaller
  // constant pushed the MACD canvas ~10px past the bottom of #chartZone, where
  // the mobile tools strip covered it.
  const volLblEl = document.getElementById('volLbl');
  const lblH  = (volLblEl && volLblEl.offsetHeight) || 19;
  const pH = Math.max(70,
    totalH - subH - lblH
           - (showRSI  ? rsiH  + lblH : 0)
           - (showMACD ? macdH + lblH : 0));

  // High-DPI / Retina Canvas scaling
  const dpr   = window.devicePixelRatio || 1;
  const pc    = document.getElementById('priceCanvas');
  const vc    = document.getElementById('volCanvas');
  const rsiC  = document.getElementById('rsiCanvas');
  const macdC = document.getElementById('macdCanvas');

  // Re-assigning canvas width/height reallocates its backing store, which is
  // expensive and happens on every live tick. Only resize when it changed.
  const sizeCanvas = (cv, cssW, cssH) => {
    const bw = Math.max(1, Math.round(cssW * dpr));
    const bh = Math.max(1, Math.round(cssH * dpr));
    if(cv.width !== bw || cv.height !== bh){ cv.width = bw; cv.height = bh; }
    cv.style.width  = cssW + 'px';
    cv.style.height = cssH + 'px';
  };

  sizeCanvas(pc, W, pH);

  sizeCanvas(vc, W, subH);
  vc.style.display = 'block';
  document.getElementById('volLbl').style.display = 'block';

  rsiC.style.display  = showRSI  ? 'block' : 'none';
  macdC.style.display = showMACD ? 'block' : 'none';
  document.getElementById('rsiLbl').style.display  = showRSI  ? 'block' : 'none';
  document.getElementById('macdLbl').style.display = showMACD ? 'block' : 'none';

  if(showRSI)  sizeCanvas(rsiC, W, rsiH);
  if(showMACD) sizeCanvas(macdC, W, macdH);

  const ctx = pc.getContext('2d');
  // setTransform (not scale) keeps the dpr mapping idempotent across frames.
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, pH);

  if(!ST.candles.length){
    for(const cv of [vc,rsiC,macdC]){
      const cc=cv.getContext('2d');
      cc.setTransform(1,0,0,1,0,0);
      cc.clearRect(0,0,cv.width,cv.height);
    }
    return;
  }
  const {s,r} = ST.zoom;
  const vis = ST.candles.slice(Math.max(0,s), Math.min(ST.candles.length,s+r));
  if(!vis.length) return;

  if(!window._hoverCursor && vis.length > 0){
    updateOHLCBar(vis[vis.length - 1]);
  }

  // Layout constants
  const PAD_T=18, PAD_B=22, PAD_L=8, PAD_R=82;
  const cW = W - PAD_L - PAD_R;
  const cH = pH - PAD_T - PAD_B;
  const cw = cW / vis.length;
  const toX = i => PAD_L + (i+0.5)*cw;

  // Price range with 6% breathing room
  const allPx = vis.flatMap(c=>[c.h,c.l]);
  const rawMn = Math.min(...allPx), rawMx = Math.max(...allPx);
  const rp    = (rawMx-rawMn)*0.06 || rawMn*0.02 || 1;
  const minP  = rawMn-rp, maxP = rawMx+rp, pRange = maxP-minP;
  const toY   = v => PAD_T + (1-(v-minP)/pRange)*cH;

  // ── Horizontal grid + price labels ──
  const isLight = lm || document.documentElement.getAttribute('data-theme') === 'light';
  const gridCol = isLight ? 'rgba(15,35,68,.12)' : 'rgba(36,43,54,.9)';
  const vGridCol = isLight ? 'rgba(15,35,68,.07)' : 'rgba(36,43,54,.6)';
  const axisTxtCol = isLight ? '#334e70' : 'rgba(147,160,180,.75)';
  const bullCol = isLight ? '#059669' : '#3FB950';
  const bearCol = isLight ? '#e11d48' : '#F05252';
  const accentHex = isLight ? '#0284c7' : '#7DB0FF';

  for(let g=0;g<=5;g++){
    const y = PAD_T + (g/5)*cH;
    const p = maxP - (g/5)*pRange;
    ctx.strokeStyle=gridCol; ctx.lineWidth=1; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(PAD_L,y); ctx.lineTo(W-PAD_R,y); ctx.stroke();
    ctx.fillStyle=axisTxtCol;
    ctx.font='9px ui-monospace'; ctx.textAlign='left';
    ctx.fillText('$'+fP(p), W-PAD_R+5, y+3.5);
  }
  // Vertical grid
  const isCompactW = W < 520;
  const maxTicks = isCompactW ? (W < 360 ? 3 : 4) : 6;
  const vgStep = Math.max(1,Math.floor(vis.length/maxTicks));
  ctx.strokeStyle=vGridCol; ctx.lineWidth=.5;
  for(let i=0;i<vis.length;i+=vgStep){
    const xPos = toX(i);
    if(xPos >= PAD_L && xPos <= W - PAD_R){
      ctx.beginPath(); ctx.moveTo(xPos,PAD_T); ctx.lineTo(xPos,PAD_T+cH); ctx.stroke();
    }
  }

  // ── Bollinger Bands ──
  if(!beginner && ST.inds.has('bb')){
    const P=20,M=2, upPts=[],loPts=[],midPts=[];
    for(let i=0; i<vis.length; i++){
      const gi = ST.zoom.s + i;
      let sl = [];
      for(let j=P-1; j>=0; j--){
         let idx = gi - j;
         sl.push(idx >= 0 ? ST.candles[idx] : ST.candles[0]);
      }
      const avg=sl.reduce((s,v)=>s+v.c,0)/P;
      const std=Math.sqrt(sl.reduce((s,v)=>s+(v.c-avg)**2,0)/P);
      upPts.push([toX(i),toY(avg+M*std)]);
      loPts.push([toX(i),toY(avg-M*std)]);
      midPts.push([toX(i),toY(avg)]);
    }
    if(upPts.length){
      ctx.beginPath();
      upPts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      [...loPts].reverse().forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.closePath(); ctx.fillStyle=isLight?'rgba(2,132,199,.07)':'rgba(100,200,255,.05)'; ctx.fill();
    }
    for(const pts of [upPts,loPts]){
      ctx.beginPath(); ctx.strokeStyle=isLight?'rgba(2,132,199,.65)':'rgba(100,200,255,.45)'; ctx.lineWidth=1; ctx.setLineDash([]);
      pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke();
    }
    ctx.beginPath(); ctx.strokeStyle=isLight?'rgba(2,132,199,.38)':'rgba(100,200,255,.2)'; ctx.lineWidth=.8; ctx.setLineDash([4,4]);
    midPts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke();
    ctx.setLineDash([]);
  }

  // ── MA(20) ──
  if(!beginner && ST.inds.has('ma')){
    const pts=[];
    const P = 20;
    for(let i=0; i<vis.length; i++){
      const gi = ST.zoom.s + i;
      let sum = 0;
      for (let j = 0; j < P; j++) {
        const idx = gi - j;
        sum += idx >= 0 ? ST.candles[idx].c : ST.candles[0].c;
      }
      pts.push([toX(i), toY(sum / P)]);
    }
    if(pts.length){
      ctx.beginPath(); ctx.strokeStyle=isLight?'rgba(217,119,6,.95)':'rgba(255,200,0,.88)'; ctx.lineWidth=1.8; ctx.setLineDash([]);
      pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke();
    }
  }

  // ── EMA(50) ──
  if(!beginner && ST.inds.has('ema')){
    let ema=ST.candles[0]?.c||0; const k=2/51, pts=[];
    for(let gi=0; gi<ST.candles.length; gi++){
      ema = ST.candles[gi].c * k + ema * (1 - k);
      const vi = gi - ST.zoom.s;
      if (vi >= 0 && vi < vis.length) pts.push([toX(vi), toY(ema)]);
    }
    if(pts.length){
      ctx.beginPath(); ctx.strokeStyle=isLight?'rgba(219,39,119,.92)':'rgba(255,100,200,.88)'; ctx.lineWidth=1.8; ctx.setLineDash([]);
      pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke();
    }
  }

  // ── VWAP ──
  if(!beginner && ST.inds.has('vwap')){
    let cv=0,cp=0; const pts=[];
    for(let gi=0; gi<ST.candles.length; gi++){
      const v=ST.candles[gi].v||1, tp=(ST.candles[gi].h+ST.candles[gi].l+ST.candles[gi].c)/3;
      cp+=tp*v; cv+=v;
      const vi = gi - ST.zoom.s;
      if (vi >= 0 && vi < vis.length) pts.push([toX(vi), toY(cp/cv)]);
    }
    if(pts.length){
      ctx.beginPath(); ctx.strokeStyle=isLight?'rgba(5,150,105,.9)':'rgba(63,185,80,.78)'; ctx.lineWidth=1.8; ctx.setLineDash([7,4]);
      pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Clean non-overlapping overlay legend (top-right inside plot so price axis labels stay legible)
  const activeOverlayLegend = [];
  if(!beginner && ST.inds.has('ma'))   activeOverlayLegend.push({ lbl: 'MA20',  col: isLight ? '#b45309' : '#ffc800' });
  if(!beginner && ST.inds.has('ema'))  activeOverlayLegend.push({ lbl: 'EMA50', col: isLight ? '#be185d' : '#ff64c8' });
  if(!beginner && ST.inds.has('bb'))   activeOverlayLegend.push({ lbl: 'BB',    col: isLight ? '#0284c7' : '#64c8ff' });
  if(!beginner && ST.inds.has('vwap')) activeOverlayLegend.push({ lbl: 'VWAP',  col: isLight ? '#047857' : '#3FB950' });
  if(activeOverlayLegend.length){
    ctx.save();
    ctx.font = 'bold 8.5px ui-monospace';
    ctx.textAlign = 'right';
    let lx = W - PAD_R - 6;
    const ly = PAD_T + 10;
    for(let i = activeOverlayLegend.length - 1; i >= 0; i--){
      const item = activeOverlayLegend[i];
      const txt = '● ' + item.lbl;
      ctx.fillStyle = item.col;
      ctx.fillText(txt, lx, ly);
      lx -= ctx.measureText(txt).width + 8;
    }
    ctx.restore();
  }

  // ── Price chart (Line or Candles) ──
  const goingUp = vis[vis.length-1].c >= vis[0].o;
  if(ST.ct==='line'){
    // Smooth filled area line — green if up, red if down
    const lineRGB = goingUp ? (isLight ? '5,150,105' : '0,255,136') : (isLight ? '225,29,72' : '255,51,102');
    // Fill
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(vis[0].c));
    for(let i=1;i<vis.length;i++) ctx.lineTo(toX(i),toY(vis[i].c));
    ctx.lineTo(toX(vis.length-1), PAD_T+cH);
    ctx.lineTo(toX(0),            PAD_T+cH);
    ctx.closePath();
    const gFill = ctx.createLinearGradient(0,PAD_T,0,PAD_T+cH);
    gFill.addColorStop(0,   `rgba(${lineRGB},.22)`);
    gFill.addColorStop(0.7, `rgba(${lineRGB},.05)`);
    gFill.addColorStop(1,   `rgba(${lineRGB},0)`);
    ctx.fillStyle=gFill; ctx.fill();
    // Line
    ctx.beginPath();
    for(let i=0;i<vis.length;i++) i===0?ctx.moveTo(toX(i),toY(vis[i].c)):ctx.lineTo(toX(i),toY(vis[i].c));
    ctx.strokeStyle=`rgba(${lineRGB},1)`; ctx.lineWidth=2.2; ctx.lineJoin='round'; ctx.setLineDash([]);
    ctx.stroke();
  } else {
    // Candlestick — adaptive sizing
    const bW = Math.max(1, Math.min(cw*0.72, 14));
    const wW = Math.max(.5, Math.min(1.5, cw*0.18));
    for(let i=0;i<vis.length;i++){
      const c=vis[i], x=toX(i), up=c.c>=c.o;
      ctx.strokeStyle = up?bullCol:bearCol; ctx.lineWidth=wW; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(x,toY(c.h)); ctx.lineTo(x,toY(c.l)); ctx.stroke();
      const bodyTop = toY(Math.max(c.o,c.c));
      const bodyH   = Math.max(1.5, Math.abs(toY(c.o)-toY(c.c)));
      ctx.fillStyle = up ? (isLight ? 'rgba(5,150,105,.9)' : 'rgba(63,185,80,.88)') : (isLight ? 'rgba(225,29,72,.9)' : 'rgba(240,82,82,.88)');
      ctx.fillRect(x-bW/2, bodyTop, bW, bodyH);
    }
  }

  // ── Coin-vs-Coin % Performance Comparison Overlay ──
  if(!beginner && typeof window.renderCompareOverlay === 'function'){
    window.renderCompareOverlay(ctx, vis, toX, toY, pH, PAD_T, PAD_B, PAD_L, PAD_R, W, isLight);
  }

  // ── Live price dashed line + tag ──
  const lc2 = vis[vis.length-1];
  const liveY = toY(lc2.c);
  ctx.setLineDash([5,4]); ctx.strokeStyle=isLight?'rgba(2,132,199,.55)':'rgba(125,176,255,.45)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(PAD_L,liveY); ctx.lineTo(W-PAD_R,liveY); ctx.stroke();
  ctx.setLineDash([]);
  // Glowing live tick node at edge of last candle
  ctx.save();
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(toX(vis.length - 1), liveY, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Axis badge
  ctx.fillStyle=isLight ? '#0284c7' : 'rgba(125,176,255,.95)';
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(W-PAD_R+1,liveY-9,PAD_R-2,18,3);
  else ctx.rect(W-PAD_R+1,liveY-9,PAD_R-2,18);
  ctx.fill();
  ctx.fillStyle=isLight ? '#ffffff' : '#050810'; ctx.font='bold 9px ui-monospace'; ctx.textAlign='center';
  ctx.fillText('$'+fP(lc2.c), W-PAD_R+1+(PAD_R-2)/2, liveY+4);

  // ── User Drawings ──────────────────────────────────────────────────
  ctx.save();
  const allDrawings = beginner ? [] : (DRW.pending ? [...DRW.drawings, DRW.pending] : DRW.drawings);
  for(const d of allDrawings){
    const alpha = d === DRW.pending ? 0.65 : 0.85;
    ctx.globalAlpha = alpha;
    ctx.setLineDash([]);
    ctx.strokeStyle = d.color || '#7DB0FF';
    ctx.fillStyle   = d.color || '#7DB0FF';
    ctx.lineWidth   = 1.8;

    if(d.type === 'hline' && d.p1 != null){
      // Horizontal line at a fixed price level
      const y = priceToY(d.p1.price, pH);
      ctx.strokeStyle = d.color;
      ctx.beginPath(); ctx.moveTo(PAD_L,y); ctx.lineTo(W-PAD_R,y); ctx.stroke();
      // Price label
      ctx.font='bold 9px ui-monospace'; ctx.textAlign='right'; ctx.fillStyle=d.color;
      ctx.fillText('$'+fP(d.p1.price), W-PAD_R-3, y-3);
      // Dot on left
      ctx.beginPath(); ctx.arc(PAD_L+6,y,3,0,Math.PI*2); ctx.fill();

    } else if((d.type === 'line' || d.type === 'ray') && d.p1 != null && d.p2 != null){
      const x1 = candleToX(d.p1.gi, W);
      const y1 = priceToY(d.p1.price, pH);
      const x2 = candleToX(d.p2.gi, W);
      const y2 = priceToY(d.p2.price, pH);
      ctx.beginPath();
      if(d.type === 'ray'){
        // Extend ray forward in its drawn direction (right if dx > 0, left if dx < 0)
        const dx = x2 - x1, dy = y2 - y1;
        if(Math.abs(dx) > 0.001){
          const targetX = dx > 0 ? (W - PAD_R) : PAD_L;
          const t = (targetX - x1) / dx;
          ctx.moveTo(x1, y1);
          ctx.lineTo(targetX, y1 + dy * t);
        } else {
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, dy >= 0 ? pH - PAD_B : PAD_T);
        }
      } else {
        ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
      }
      ctx.stroke();
      // End-point dots
      ctx.beginPath(); ctx.arc(x1,y1,3.5,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x2,y2,3.5,0,Math.PI*2); ctx.fill();
      // Price labels at both ends
      ctx.font='bold 9px ui-monospace'; ctx.textAlign='left'; ctx.fillStyle=d.color;
      ctx.fillText('$'+fP(d.p1.price), x1+6, y1-4);
      if(d.type==='line') ctx.fillText('$'+fP(d.p2.price), x2+6, y2-4);
      // Show % change between points
      if(d.p1.price && d.p2.price){
        const pct = ((d.p2.price-d.p1.price)/d.p1.price*100).toFixed(2);
        const mid = {x:(x1+x2)/2, y:(y1+y2)/2};
        ctx.font='bold 9px ui-monospace';
        ctx.fillStyle='rgba(0,0,0,.7)';
        ctx.fillRect(mid.x-22, mid.y-12, 44, 14);
        ctx.fillStyle=d.color;
        ctx.textAlign='center';
        ctx.fillText((pct>=0?'+':'')+pct+'%', mid.x, mid.y-1);
      }

    } else if(d.type === 'rect' && d.p1 != null && d.p2 != null){
      const x1 = candleToX(d.p1.gi, W);
      const y1 = priceToY(d.p1.price, pH);
      const x2 = candleToX(d.p2.gi, W);
      const y2 = priceToY(d.p2.price, pH);
      const rx  = Math.min(x1,x2), ry  = Math.min(y1,y2);
      const rw2 = Math.abs(x2-x1),  rh2 = Math.abs(y2-y1);
      // Filled zone
      const zoneColor = d.color;
      const r2=parseInt(zoneColor.slice(1,3),16),g2=parseInt(zoneColor.slice(3,5),16),b2=parseInt(zoneColor.slice(5,7),16);
      ctx.fillStyle=`rgba(${r2},${g2},${b2},0.08)`;
      ctx.fillRect(rx,ry,rw2,rh2);
      ctx.strokeRect(rx,ry,rw2,rh2);
      // Anchor dots at corners so Point 1 is always visible on first tap
      ctx.fillStyle=d.color;
      ctx.beginPath(); ctx.arc(x1,y1,3.5,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(x2,y2,3.5,0,Math.PI*2); ctx.fill();
      // Price labels top/bottom
      const hiP = d.p1.price > d.p2.price ? d.p1.price : d.p2.price;
      const loP = d.p1.price < d.p2.price ? d.p1.price : d.p2.price;
      ctx.font='bold 9px ui-monospace'; ctx.textAlign='left'; ctx.fillStyle=d.color;
      ctx.fillText('$'+fP(hiP), rx+4, ry+11);
      if(rh2 > 14) ctx.fillText('$'+fP(loP), rx+4, ry+rh2-3);
      // % range
      if(rw2 > 20 || rh2 > 14){
        const rangePct = loP > 0 ? Math.abs((hiP-loP)/loP*100).toFixed(2) : '0.00';
        ctx.textAlign='center';
        ctx.fillText(rangePct+'% range', rx+rw2/2, ry+rh2/2+4);
      }

    } else if(d.type === 'fib' && d.p1 != null && d.p2 != null){
      renderFibDrawing(ctx, d, vis, toX, priceToY, W, PAD_L, PAD_R, pH);

    } else if(d.type === 'note' && d.p1 != null && d.text){
      const nx  = candleToX(d.p1.gi, W);
      const ny  = priceToY(d.p1.price, pH);
      ctx.save();
      ctx.font = 'bold 9px ui-monospace';
      const tw  = ctx.measureText(d.text).width;
      const bw  = tw + 14, bh = 16;
      const bx  = Math.min(Math.max(nx-bw/2, PAD_L), W-PAD_R-bw);
      const hxN = (d.color||'#7DB0FF').replace('#','');
      const rN=parseInt(hxN.slice(0,2),16),gN=parseInt(hxN.slice(2,4),16),bN2=parseInt(hxN.slice(4,6),16);
      ctx.fillStyle=`rgba(${rN},${gN},${bN2},.18)`;
      ctx.beginPath();
      if(ctx.roundRect) ctx.roundRect(bx,ny-bh-4,bw,bh,3); else ctx.rect(bx,ny-bh-4,bw,bh);
      ctx.fill();
      ctx.strokeStyle=`rgba(${rN},${gN},${bN2},.85)`;
      ctx.lineWidth=1; ctx.setLineDash([]);
      ctx.beginPath();
      if(ctx.roundRect) ctx.roundRect(bx,ny-bh-4,bw,bh,3); else ctx.rect(bx,ny-bh-4,bw,bh);
      ctx.stroke();
      ctx.fillStyle=d.color||'#7DB0FF'; ctx.textAlign='center';
      ctx.fillText(d.text, bx+bw/2, ny-8);
      ctx.strokeStyle=`rgba(${rN},${gN},${bN2},.5)`;
      ctx.lineWidth=1; ctx.setLineDash([3,3]);
      ctx.beginPath(); ctx.moveTo(bx+bw/2,ny-4); ctx.lineTo(bx+bw/2,ny); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle=`rgba(${rN},${gN},${bN2},.9)`;
      ctx.beginPath(); ctx.arc(bx+bw/2,ny,3,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha=1; ctx.setLineDash([]);
  ctx.restore();

  // ── Pattern Recognition labels ──
  if(!beginner)renderPatterns(ctx, vis, toX, toY, pH, PAD_L, PAD_R, W);

  // ── Paper Trading Active Position Overlay ──
  if(!beginner)renderSimOverlay(ctx, vis, toX, toY, pH, PAD_L, PAD_R, W);

  // ── End Drawings ──────────────────────────────────────────────────────────

  // ── Time axis — year-aware labels ──
  const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const spanMs2  = vis.length>1?vis[vis.length-1].t-vis[0].t:0;
  const spanDays2= spanMs2/86400000;
  const isCompactW2 = W < 520;
  const maxTicks2 = isCompactW2 ? (W < 360 ? 3 : 4) : 7;
  const tStep    = Math.max(1,Math.floor(vis.length/maxTicks2));
  ctx.fillStyle=axisTxtCol; ctx.font=(isCompactW2?'8px':'9px')+' ui-monospace'; ctx.textAlign='center';
  ctx.setLineDash([]);
  for(let i=0;i<vis.length;i+=tStep){
    const t=new Date(vis[i].t); let lbl;
    if(isCompactW2){
      if(spanDays2>365*2)      lbl=MON[t.getUTCMonth()]+" '"+String(t.getUTCFullYear()).slice(2);
      else if(spanDays2>60)    lbl=MON[t.getUTCMonth()]+' '+t.getUTCDate();
      else if(spanDays2>2)     lbl=(t.getUTCMonth()+1)+'/'+t.getUTCDate();
      else                     lbl=String(t.getUTCHours()).padStart(2,'0')+':'+String(t.getUTCMinutes()).padStart(2,'0');
    } else {
      if(spanDays2>365*2)      lbl=MON[t.getUTCMonth()]+' '+t.getUTCFullYear();
      else if(spanDays2>60)    lbl=MON[t.getUTCMonth()]+' '+t.getUTCDate()+' '+t.getUTCFullYear();
      else if(spanDays2>2)     lbl=(t.getUTCMonth()+1)+'/'+t.getUTCDate()+'/'+(String(t.getUTCFullYear()).slice(2));
      else                     lbl=String(t.getUTCHours()).padStart(2,'0')+':'+String(t.getUTCMinutes()).padStart(2,'0');
    }
    const xPos = toX(i);
    if(xPos >= PAD_L + 12 && xPos <= W - PAD_R - 12){
      ctx.fillText(lbl, xPos, pH-5);
    }
  }

  // ── Interactive Crosshair Overlay ──
  if(window._hoverCursor && !DRW.tool){
    const { x, y } = window._hoverCursor;
    if(x >= PAD_L && x <= W - PAD_R && y >= PAD_T && y <= pH - PAD_B){
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.6)' : 'rgba(125,176,255, 0.45)';
      ctx.lineWidth = 1;

      // Horizontal crosshair line
      ctx.beginPath();
      ctx.moveTo(PAD_L, y);
      ctx.lineTo(W - PAD_R, y);
      ctx.stroke();

      // Vertical crosshair line
      ctx.beginPath();
      ctx.moveTo(x, PAD_T);
      ctx.lineTo(x, pH - PAD_B);
      ctx.stroke();

      // Price badge on right axis
      const hoverPrice = maxP - ((y - PAD_T) / cH) * pRange;
      ctx.setLineDash([]);
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      if(ctx.roundRect) ctx.roundRect(W - PAD_R + 1, y - 8, PAD_R - 2, 16, 3);
      else ctx.rect(W - PAD_R + 1, y - 8, PAD_R - 2, 16);
      ctx.fill();
      ctx.fillStyle = isLight ? '#ffffff' : '#050810';
      ctx.font = 'bold 8.5px ui-monospace';
      ctx.textAlign = 'center';
      ctx.fillText('$' + fP(hoverPrice), W - PAD_R + 1 + (PAD_R - 2)/2, y + 3.5);

      // Date badge on bottom axis
      const cIdx = Math.max(0, Math.min(vis.length - 1, Math.floor((x - PAD_L) / cw)));
      const cTime = vis[cIdx]?.t;
      if(cTime){
        const dt = new Date(cTime);
        const dateTag = (dt.getMonth()+1) + '/' + dt.getDate() + ' ' + String(dt.getHours()).padStart(2,'0') + ':' + String(dt.getMinutes()).padStart(2,'0');
        const badgeW = 76;
        ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(10, 18, 32, 0.95)';
        ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.8)' : 'rgba(125,176,255, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if(ctx.roundRect) ctx.roundRect(x - badgeW/2, pH - 18, badgeW, 16, 3);
        else ctx.rect(x - badgeW/2, pH - 18, badgeW, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = accentHex;
        ctx.font = '8px ui-monospace';
        ctx.textAlign = 'center';
        ctx.fillText(dateTag, x, pH - 6.5);
      }
      ctx.restore();
    }
  }

  // ── Volume sub-chart ──
  const vctx = vc.getContext('2d');
  vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  vctx.clearRect(0,0,W,subH);
  const maxVol = Math.max(...vis.map(c=>c.v||0),1);
  const vbW    = Math.max(1,Math.min(cw*0.72,14));
  for(let i=0;i<vis.length;i++){
    const c=vis[i], x=toX(i), vh=((c.v||0)/maxVol)*(subH-12);
    vctx.fillStyle=c.c>=c.o?(isLight?'rgba(5,150,105,.38)':'rgba(63,185,80,.35)'):(isLight?'rgba(225,29,72,.38)':'rgba(240,82,82,.35)');
    vctx.fillRect(x-vbW/2, subH-10-vh, vbW, vh);
  }
  vctx.fillStyle=axisTxtCol; vctx.font='8px ui-monospace'; vctx.textAlign='left';
  vctx.fillText('VOL  Max: '+fL(maxVol), 6, 10);

  // ── RSI sub-chart ──
  if(showRSI){
    const rctx  = rsiC.getContext('2d');
    rctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rctx.clearRect(0,0,W,rsiH);
    const rVals = calcRSI(ST.candles,14);
    const rv    = rVals.slice(Math.max(0,s), Math.min(rVals.length,s+r));
    const iH    = rsiH-14;
    const toRY  = v => 4+(1-(v/100))*iH;
    // Background zones
    rctx.fillStyle=isLight?'rgba(225,29,72,.08)':'rgba(240,82,82,.07)'; rctx.fillRect(0,toRY(70),W,toRY(100)-toRY(70));
    rctx.fillStyle=isLight?'rgba(5,150,105,.08)':'rgba(63,185,80,.07)';  rctx.fillRect(0,toRY(30),W,toRY(0)-toRY(30));
    // Level lines
    for(const lv of [30,50,70]){
      rctx.strokeStyle=lv===50?(isLight?'rgba(15,35,68,.18)':'rgba(122,156,192,.18)'):(isLight?'rgba(15,35,68,.32)':'rgba(122,156,192,.35)');
      rctx.lineWidth=.8; rctx.setLineDash(lv===50?[4,4]:[]);
      rctx.beginPath(); rctx.moveTo(0,toRY(lv)); rctx.lineTo(W,toRY(lv)); rctx.stroke();
      rctx.setLineDash([]);
      rctx.fillStyle=axisTxtCol; rctx.font='8px ui-monospace'; rctx.textAlign='left';
      rctx.fillText(lv,3,toRY(lv)-2);
    }
    // RSI line
    if(rv.length>1){
      rctx.lineWidth=1.8; rctx.setLineDash([]);
      for(let i=1;i<rv.length;i++){
        if(rv[i]==null) continue;
        rctx.beginPath(); rctx.moveTo(toX(i-1),toRY(rv[i-1]??50)); rctx.lineTo(toX(i),toRY(rv[i]));
        rctx.strokeStyle=rv[i]>70?(isLight?'rgba(225,29,72,.95)':'rgba(240,82,82,.9)'):rv[i]<30?(isLight?'rgba(5,150,105,.95)':'rgba(63,185,80,.9)'):(isLight?'rgba(217,119,6,.95)':'rgba(255,150,0,.85)');
        rctx.stroke();
      }
      const cur=rv[rv.length-1];
      if(cur!=null){
        const by=toRY(cur);
        const bc=cur>70?(isLight?'rgba(225,29,72,.95)':'rgba(240,82,82,.9)'):cur<30?(isLight?'rgba(5,150,105,.95)':'rgba(63,185,80,.9)'):(isLight?'rgba(217,119,6,.95)':'rgba(255,150,0,.9)');
        rctx.fillStyle=bc;
        rctx.beginPath();
        if(rctx.roundRect) rctx.roundRect(W-PAD_R+1,by-8,PAD_R-2,16,3); else rctx.rect(W-PAD_R+1,by-8,PAD_R-2,16);
        rctx.fill();
        rctx.fillStyle=isLight?'#ffffff':'#050810'; rctx.font='bold 9px ui-monospace'; rctx.textAlign='center';
        rctx.fillText(cur.toFixed(1), W-PAD_R+1+(PAD_R-2)/2, by+4);
      }
    }
  }

  // ── MACD sub-chart ──
  if(showMACD){
    const mctx = macdC.getContext('2d');
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mctx.clearRect(0,0,W,macdH);
    const {ml,sig,hist} = calcMACD(ST.candles,12,26,9);
    const mV = ml.slice(Math.max(0,s),Math.min(ml.length,s+r));
    const sV = sig.slice(Math.max(0,s),Math.min(sig.length,s+r));
    const hV = hist.slice(Math.max(0,s),Math.min(hist.length,s+r));
    const all= [...mV,...sV,...hV].filter(v=>v!=null&&isFinite(v));
    if(!all.length) return;
    const mMn=Math.min(...all), mMx=Math.max(...all), mRng=mMx-mMn||1;
    const mIH=macdH-12;
    const toMY=v=>4+(1-((v-mMn)/mRng))*mIH;
    // Zero line
    mctx.strokeStyle=isLight?'rgba(15,35,68,.24)':'rgba(122,156,192,.28)'; mctx.lineWidth=.8; mctx.setLineDash([]);
    mctx.beginPath(); mctx.moveTo(0,toMY(0)); mctx.lineTo(W,toMY(0)); mctx.stroke();
    // Histogram
    const hbW=Math.max(1,Math.min(cw*0.65,12));
    for(let i=0;i<hV.length;i++){
      if(hV[i]==null)continue;
      const x=toX(i),zy=toMY(0),hy=toMY(hV[i]),bh=Math.abs(zy-hy);
      mctx.fillStyle=hV[i]>=0?(isLight?'rgba(5,150,105,.45)':'rgba(63,185,80,.42)'):(isLight?'rgba(225,29,72,.45)':'rgba(240,82,82,.42)');
      mctx.fillRect(x-hbW/2,Math.min(zy,hy),hbW,bh);
    }
    // MACD line
    mctx.beginPath(); mctx.strokeStyle=isLight?'rgba(124,58,237,.95)':'rgba(150,100,255,.9)'; mctx.lineWidth=1.6; mctx.setLineDash([]);
    let s0=false; for(let i=0;i<mV.length;i++){if(mV[i]==null)continue; s0?mctx.lineTo(toX(i),toMY(mV[i])):mctx.moveTo(toX(i),toMY(mV[i])); s0=true;} mctx.stroke();
    // Signal line
    mctx.beginPath(); mctx.strokeStyle=isLight?'rgba(217,119,6,.95)':'rgba(255,150,0,.9)'; mctx.lineWidth=1.4; mctx.setLineDash([]);
    s0=false; for(let i=0;i<sV.length;i++){if(sV[i]==null)continue; s0?mctx.lineTo(toX(i),toMY(sV[i])):mctx.moveTo(toX(i),toMY(sV[i])); s0=true;} mctx.stroke();
    // Labels
    mctx.fillStyle=isLight?'#6d28d9':'rgba(150,100,255,.8)'; mctx.font='8px ui-monospace'; mctx.textAlign='left'; mctx.fillText('MACD',5,11);
    mctx.fillStyle=isLight?'#b45309':'rgba(255,150,0,.8)'; mctx.fillText('Signal',38,11);
  }
}

/* ══════════════════ INDICATOR MATH ══════════════════ */
function calcRSI(candles,p){
  const cl=candles.map(c=>c.c),res=new Array(cl.length).fill(null);
  if(cl.length<p+1)return res;
  let ag=0,al=0;
  for(let i=1;i<=p;i++){const d=cl[i]-cl[i-1];if(d>0)ag+=d;else al-=d;}
  ag/=p;al/=p;
  res[p]=al===0?(ag===0?50:100):100-(100/(1+ag/al));
  for(let i=p+1;i<cl.length;i++){const d=cl[i]-cl[i-1],g=d>0?d:0,l=d<0?-d:0;ag=(ag*(p-1)+g)/p;al=(al*(p-1)+l)/p;res[i]=al===0?(ag===0?50:100):100-(100/(1+ag/al));}
  return res;
}

function calcEMA(data,p){
  const k=2/(p+1),res=new Array(data.length).fill(null);
  const first=data.findIndex(v=>v!=null);if(first<0||first+p>data.length)return res;
  let e=data.slice(first,first+p).reduce((a,b)=>a+(b||0),0)/p;res[first+p-1]=e;
  for(let i=first+p;i<data.length;i++){if(data[i]==null)continue;e=data[i]*k+e*(1-k);res[i]=e;}
  return res;
}

function calcMACD(candles,fast,slow,sig){
  const cl=candles.map(c=>c.c);
  const eF=calcEMA(cl,fast),eS=calcEMA(cl,slow);
  const ml=cl.map((_,i)=>eF[i]!=null&&eS[i]!=null?eF[i]-eS[i]:null);
  const clean=ml.filter(v=>v!=null);
  const sigArr=calcEMA(clean,sig);
  const sigFull=new Array(cl.length).fill(null);
  let si=0;for(let i=0;i<ml.length;i++){if(ml[i]!=null){sigFull[i]=sigArr[si]??null;si++;}}
  const hist=ml.map((v,i)=>v!=null&&sigFull[i]!=null?v-sigFull[i]:null);
  return{ml,sig:sigFull,hist};
}


/* ══════════════════ FEAR & GREED ══════════════════════ */
let _lastFG = { score: 50, col: '#ffc800' };
async function loadFearGreed(){
  try{
    const res = await fetch('https://api.alternative.me/fng/?limit=2&format=json&t='+Date.now());
    if(!res.ok) throw new Error(res.status);
    const json = await res.json();
    const cur  = json.data[0];
    const prev = json.data[1];
    const score = parseInt(cur.value);
    const label = cur.value_classification;
    const date  = new Date(parseInt(cur.timestamp)*1000);
    const dateStr = date.toLocaleDateString('en-US',{month:'short',day:'numeric'});

    // Color based on score
    const col = score<=25?'#F05252':score<=45?'#ff9600':score<=55?'#ffc800':score<=75?'#a8e063':'#3FB950';
    /* Canvas needs concrete colours; text uses tokens so light mode stays readable. */
    const textCol = score<=25?'var(--score-fear)':score<=45?'var(--score-caution)':score<=55?'var(--score-neutral)':score<=75?'var(--score-greed)':'var(--score-extreme)';
    _lastFG = { score, col, textCol };

    // Update text elements
    const scoreEl=document.getElementById('fgScore');
    const labelEl=document.getElementById('fgLabel');
    const updEl  =document.getElementById('fgUpdated');
    const prevEl =document.getElementById('fgPrev');
    const insEl  =document.getElementById('fgInsight');
    if(scoreEl){scoreEl.textContent=score;scoreEl.style.color=textCol;}
    if(labelEl){labelEl.textContent=label;labelEl.style.color=textCol;}
    if(updEl)   updEl.textContent='Updated '+dateStr;
    if(prevEl&&prev){
      const ps=parseInt(prev.value),diff=score-ps;
      prevEl.textContent='Yesterday: '+ps+' '+(diff>=0?'▲':'▼')+Math.abs(diff);
      prevEl.style.color=diff>=0?'var(--green)':'var(--red)';
    }
    if(insEl){
      insEl.textContent =
        score<=25 ? 'Panic phase: long-term investors watch strong support for reversals.'
      : score<=45 ? 'Cautious market: wait for volume confirmation before big entries.'
      : score<=55 ? 'Balanced sentiment: breakouts follow key trendline & volume shifts.'
      : score<=75 ? 'Bullish appetite: ride trend strength & protect gains with stops.'
      : 'Euphoric mood: watch for overbought RSI & potential profit-taking.';
    }

    // Draw canvas gauge
    drawFGGauge(score, col);

  }catch(e){
    console.warn('Fear & Greed load failed:',e);
    const labelEl=document.getElementById('fgLabel');
    if(labelEl) labelEl.textContent='Unavailable';
    drawFGGauge(50,'#ffc800'); // show neutral as fallback
  }
}

function drawFGGauge(score, needleCol){
  const canvas = document.getElementById('fgCanvas');
  if(!canvas) return;
  const isLight = lm || document.documentElement.getAttribute('data-theme') === 'light';
  const dpr = window.devicePixelRatio||1;
  const W=160, H=90;
  canvas.width  = W*dpr;
  canvas.height = H*dpr;
  canvas.style.width  = W+'px';
  canvas.style.height = H+'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0,0,W,H);

  const cx=W/2, cy=H-14, R=62, arcW=10;
  // ── Draw colored zone segments ──
  const zones=[
    {from:0,   to:25,  col:isLight?'#e11d48':'#F05252'},   // Extreme Fear
    {from:25,  to:47,  col:isLight?'#ea580c':'#ff9600'},   // Fear
    {from:47,  to:53,  col:isLight?'#d97706':'#ffc800'},   // Neutral
    {from:53,  to:75,  col:isLight?'#65a30d':'#a8e063'},   // Greed
    {from:75,  to:100, col:isLight?'#059669':'#3FB950'},   // Extreme Greed
  ];
  // Background track
  ctx.beginPath();
  ctx.arc(cx, cy, R, Math.PI, 0, false);
  ctx.strokeStyle=isLight?'rgba(15,23,42,.1)':'rgba(255,255,255,.07)';
  ctx.lineWidth=arcW;
  ctx.lineCap='round';
  ctx.stroke();

  // Colored segments
  zones.forEach(z=>{
    const a1 = Math.PI + (z.from/100)*Math.PI;
    const a2 = Math.PI + (z.to  /100)*Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a1, a2, false);
    ctx.strokeStyle=z.col;
    ctx.lineWidth=arcW;
    ctx.lineCap='butt';
    ctx.stroke();
  });

  // ── Zone tick marks ──
  [0,25,50,75,100].forEach(v=>{
    const ang = Math.PI + (v/100)*Math.PI;
    const ix  = cx + (R-arcW/2)*Math.cos(ang);
    const iy  = cy + (R-arcW/2)*Math.sin(ang);
    const ox  = cx + (R+arcW/2+2)*Math.cos(ang);
    const oy  = cy + (R+arcW/2+2)*Math.sin(ang);
    ctx.beginPath(); ctx.moveTo(ix,iy); ctx.lineTo(ox,oy);
    ctx.strokeStyle=isLight?'rgba(15,23,42,.35)':'rgba(255,255,255,.35)'; ctx.lineWidth=1.5; ctx.lineCap='round'; ctx.stroke();
    // Labels
    const lx = cx + (R+arcW/2+10)*Math.cos(ang);
    const ly = cy + (R+arcW/2+10)*Math.sin(ang);
    ctx.fillStyle=isLight?'#475569':'rgba(122,156,192,.6)'; ctx.font=`bold ${v===50?8:7}px ui-monospace`;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(v, lx, ly);
  });

  // ── Needle ──
  const needleAngle = Math.PI + (score/100)*Math.PI;
  const needleLen   = R-6;
  const nx = cx + needleLen * Math.cos(needleAngle);
  const ny = cy + needleLen * Math.sin(needleAngle);
  const drawCol = isLight ? (score<=25?'#e11d48':score<=45?'#ea580c':score<=55?'#d97706':score<=75?'#65a30d':'#059669') : needleCol;

  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny);
  ctx.strokeStyle = isLight ? '#0f172a' : '#fff'; ctx.lineWidth=2.5; ctx.lineCap='round'; ctx.stroke();

  // Needle base dot
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI*2);
  ctx.fillStyle=isLight?'#0f172a':'#fff'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI*2);
  ctx.fillStyle=drawCol; ctx.fill();

  // ── Score text in gauge ──
  ctx.fillStyle=drawCol; ctx.font='bold 11px system-ui, ui-monospace';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(score, cx, cy-22);
}

/* ══════════════════ MINI CHARTS (INDEPENDENT TIMEFRAMES) ══════════════════ */
const _miniChartsCache = {};

async function loadMiniCharts(coinId, symbol, force = false){
  const sym = (symbol || CC_SYM[coinId] || (ST.wl.find(c => c.id === coinId)?.symbol) || (ST.coin?.symbol) || 'BTC').toUpperCase();
  if(!sym || !knownExchangeAsset(coinId,sym)) return;

  // 1. If already cached for this asset ID and not forcing reload, draw cached independent curves immediately
  if(!force && _miniChartsCache[coinId]){
    const c = _miniChartsCache[coinId];
    if(ST.coin?.id===coinId)Object.keys(c).forEach(tf=>drawMiniChart(tf,c[tf]));
    return;
  }

  // 2. Fetch independent true timeframes (1D hourly, 7D/30D/365D daily)
  try{
    let hCandles = null;
    let dCandles = null;

    // Strategy A: Coinbase Exchange Candles (only if pair is listed on Coinbase USD)
    if(await hasCoinbaseUSD(sym)){
      try {
        const [hRes, dRes] = await Promise.all([
          fetch(`https://api.exchange.coinbase.com/products/${sym}-USD/candles?granularity=3600`).catch(()=>null),
          fetch(`https://api.exchange.coinbase.com/products/${sym}-USD/candles?granularity=86400`).catch(()=>null)
        ]);

        if(hRes && hRes.ok){
          const rawH = await hRes.json().catch(()=>null);
          if(Array.isArray(rawH) && rawH.length >= 2){
            hCandles = rawH.map(c => ({ t: c[0] * 1000, c: parseFloat(c[4]) })).filter(c => c.c > 0).sort((a,b) => a.t - b.t);
          }
        }

        if(dRes && dRes.ok){
          const rawD = await dRes.json().catch(()=>null);
          if(Array.isArray(rawD) && rawD.length >= 2){
            dCandles = rawD.map(c => ({ t: c[0] * 1000, c: parseFloat(c[4]) })).filter(c => c.c > 0).sort((a,b) => a.t - b.t);
          }
        }
      } catch(cbErr) {
        console.warn('Coinbase mini charts notice:', cbErr);
      }
    }

    // Strategy B: Kraken OHLC fallback if Coinbase didn't return data
    if(!hCandles || !dCandles){
      const kPair = KRAKEN_PAIRS[sym] || (sym + 'USD');
      try {
        const [kHRes, kDRes] = await Promise.all([
          (!hCandles ? fetch(`https://api.kraken.com/0/public/OHLC?pair=${kPair}&interval=60`).catch(()=>null) : null),
          (!dCandles ? fetch(`https://api.kraken.com/0/public/OHLC?pair=${kPair}&interval=1440`).catch(()=>null) : null)
        ]);

        if(kHRes && kHRes.ok){
          const jH = await kHRes.json().catch(()=>null);
          const keyH = Object.keys(jH?.result || {}).find(k => k !== 'last');
          const rawH = jH?.result?.[keyH];
          if(Array.isArray(rawH) && rawH.length >= 2){
            hCandles = rawH.map(c => ({ t: c[0] * 1000, c: parseFloat(c[4]) })).filter(c => c.c > 0).sort((a,b) => a.t - b.t);
          }
        }

        if(kDRes && kDRes.ok){
          const jD = await kDRes.json().catch(()=>null);
          const keyD = Object.keys(jD?.result || {}).find(k => k !== 'last');
          const rawD = jD?.result?.[keyD];
          if(Array.isArray(rawD) && rawD.length >= 2){
            dCandles = rawD.map(c => ({ t: c[0] * 1000, c: parseFloat(c[4]) })).filter(c => c.c > 0).sort((a,b) => a.t - b.t);
          }
        }
      } catch(kErr) {
        console.warn('Kraken mini charts notice:', kErr);
      }
    }

    // Strategy B2: CryptoCompare sparklines for BNB / TRX / Solana / long-tail tokens
    if((!hCandles || !dCandles) && sym){
      try {
        const [ccHRes, ccDRes] = await Promise.all([
          (!hCandles ? fetch(`https://min-api.cryptocompare.com/data/v2/histohour?fsym=${encodeURIComponent(sym)}&tsym=USD&limit=24`).catch(()=>null) : null),
          (!dCandles ? fetch(`https://min-api.cryptocompare.com/data/v2/histoday?fsym=${encodeURIComponent(sym)}&tsym=USD&limit=365`).catch(()=>null) : null)
        ]);
        if(ccHRes && ccHRes.ok){
          const jH = await ccHRes.json().catch(()=>null);
          const arrH = jH?.Response === 'Success' ? jH.Data?.Data : null;
          if(Array.isArray(arrH) && arrH.length >= 2){
            hCandles = arrH.filter(c => c.close > 0).map(c => ({ t: c.time * 1000, c: c.close }));
          }
        }
        if(ccDRes && ccDRes.ok){
          const jD = await ccDRes.json().catch(()=>null);
          const arrD = jD?.Response === 'Success' ? jD.Data?.Data : null;
          if(Array.isArray(arrD) && arrD.length >= 2){
            dCandles = arrD.filter(c => c.close > 0).map(c => ({ t: c.time * 1000, c: c.close }));
          }
        }
      } catch(ccMiniErr){}
    }

    // Cache only provider points in the requested time window.
    const points=(rows,days)=>(rows||[]).filter(c=>Number.isFinite(c.t)&&Number.isFinite(c.c)&&c.c>0&&c.t>=Date.now()-days*86400000&&c.t<=Date.now()).sort((a,b)=>a.t-b.t);
    const results={
      '1':points(hCandles,1),
      '7':points(dCandles||hCandles,7),
      '30':points(dCandles||hCandles,30),
      '365':points(dCandles,365)
    };
    if(Object.values(results).some(c=>c.length>=2))_miniChartsCache[coinId]=results;
    if(ST.coin?.id===coinId)Object.keys(results).forEach(tf=>drawMiniChart(tf,results[tf]));
  }catch(e){
    console.warn('loadMiniCharts notice:', e);
  }
}

function drawMiniChart(tf, data){
  const canvasId = `mc${tf}dCanvas`;
  const pctId    = `mc${tf}dPct`;
  const canvas   = document.getElementById(canvasId);
  const pctEl    = document.getElementById(pctId);
  if(pctEl){pctEl.textContent='—';pctEl.style.color='';}
  if(!canvas)return;
  if(!Array.isArray(data)||data.length<2){
    const ctx=canvas.getContext('2d');
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    return;
  }

  const W = canvas.clientWidth || canvas.offsetWidth || 120;
  const H = canvas.clientHeight || 36;
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width  = '100%';
  canvas.style.height = H+'px';

  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  ctx.clearRect(0,0,W,H);

  const prices = data.map(d => (d && d.c !== undefined ? d.c : (d && d.close !== undefined ? d.close : d))).filter(p => typeof p === 'number' && !isNaN(p) && p > 0);
  if(prices.length < 2) return;

  const mn = Math.min(...prices), mx = Math.max(...prices);
  const range = mx-mn||1;
  const toY   = v => 2 + (1-(v-mn)/range)*(H-4);
  const toX   = i => (i/(prices.length-1))*(W-1);

  const isLight = lm || document.documentElement.getAttribute('data-theme') === 'light';
  const up = prices[prices.length-1] >= prices[0];
  const col= up ? (isLight?'#059669':'#3FB950') : (isLight?'#e11d48':'#F05252');

  // Fill
  const grad = ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,   up?(isLight?'rgba(5,150,105,.22)':'rgba(63,185,80,.25)'):(isLight?'rgba(225,29,72,.22)':'rgba(240,82,82,.25)'));
  grad.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.moveTo(toX(0), toY(prices[0]));
  for(let i=1;i<prices.length;i++) ctx.lineTo(toX(i),toY(prices[i]));
  ctx.lineTo(toX(prices.length-1),H);
  ctx.lineTo(0,H); ctx.closePath();
  ctx.fillStyle=grad; ctx.fill();

  // Line
  ctx.beginPath();
  for(let i=0;i<prices.length;i++) i?ctx.lineTo(toX(i),toY(prices[i])):ctx.moveTo(toX(i),toY(prices[i]));
  ctx.strokeStyle=col; ctx.lineWidth=1.5; ctx.lineJoin='round'; ctx.stroke();

  // % change label
  if(pctEl){
    const pct = ((prices[prices.length-1]-prices[0])/prices[0]*100).toFixed(1);
    pctEl.textContent = (pct>=0?'+':'')+pct+'%';
    pctEl.style.color = col;
  }
}

function setTFFromMini(el, tf){
  // Highlight active mini chart
  document.querySelectorAll('.mc-item').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  // Also update main TF buttons
  document.querySelectorAll('.tf').forEach(b=>b.classList.remove('on'));
  // Map tf to button text
  const tfMap={'1':'1d','7':'7d','30':'30d','90':'90d','365':'1y','1825':'5y','max':'MAX'};
  document.querySelectorAll('.tf').forEach(b=>{ if(b.textContent===tfMap[tf]) b.classList.add('on'); });
  ST.tf=tf;
  loadChart(ST.coin.id, tf).then(()=>{ saveState(); });
}

/* ══════════════════ AI PATTERN SCANNER & CONFLUENCE ENGINE ════════════════ */
function togglePatternScanner(){
  if(beginnerChartMode)return;
  ST.showPatterns = !ST.showPatterns;
  const btn = document.getElementById('patternBtn');
  const banner = document.getElementById('patternBanner');
  const smToggle = document.getElementById('smPatternToggle');
  if(btn) btn.classList.toggle('on', ST.showPatterns);
  if(banner){
    banner.classList.toggle('show', ST.showPatterns);
    banner.style.display = ST.showPatterns ? 'flex' : 'none';
  }
  if(smToggle) smToggle.checked = ST.showPatterns;
  renderChart();
  saveState();
  if(ST.showPatterns){
    showToast('🎯 Sentry Scanner Active', 'Scanning candles for institutional patterns & confluence signals…', 'success', 2500);
  }
  if(typeof window.syncUrlParams === 'function') window.syncUrlParams();
}

function detectPatterns(candles, opts){
  const patterns = [];
  if(!candles || candles.length < 20){
    return {
      patterns: [],
      confluence: {
        score: 50,
        signal: 'RANGE CONSOLIDATION',
        badgeText: 'NEUTRAL · RANGE',
        sigClass: 'neutral'
      }
    };
  }

  const n = candles.length;
  const lastC = candles[n - 1];
  const curPrice = lastC ? lastC.c : 0;
  let hiAll = -Infinity, loAll = Infinity;
  for(let i=0; i<n; i++){
    if(candles[i].h > hiAll) hiAll = candles[i].h;
    if(candles[i].l < loAll) loAll = candles[i].l;
  }
  const rangePct = (hiAll - loAll) / (loAll || 1);

  // Adaptive thresholds scale naturally between intraday (1d) and multi-month (30d/90d) windows
  const win = n < 40 ? 2 : Math.max(3, Math.min(6, Math.round(n / 45)));
  const minGap = n < 40 ? 6 : Math.max(10, Math.min(24, Math.round(n * 0.075)));
  const maxGap = Math.max(minGap + 18, Math.round(n * 0.45));
  const maxSymmetryDiff = Math.max(0.014, Math.min(0.036, rangePct * 0.24));
  const minRetrace = Math.max(0.010, Math.min(0.036, rangePct * 0.18));
  const minRecentIdx = Math.floor(n * 0.25);

  const isInvalidatedAfter = (fromIdx, bias, stop) => {
    if(!stop) return false;
    for(let k = fromIdx + 1; k < n; k++){
      if(bias === 'bullish' && candles[k].c < stop * 0.988) return true;
      if(bias === 'bearish' && candles[k].c > stop * 1.012) return true;
    }
    return false;
  };

  // 1. Moving Average Crosses (Golden Cross / Death Cross) using running prefix sums
  const pref = new Float64Array(n + 1);
  for(let i=0; i<n; i++) pref[i + 1] = pref[i] + candles[i].c;
  const ma20at = (i) => i >= 19 ? (pref[i + 1] - pref[i - 19]) / 20 : null;
  const ma50at = (i) => i >= 49 ? (pref[i + 1] - pref[i - 49]) / 50 : null;

  for(let idx = Math.max(50, minRecentIdx); idx < n; idx++){
    const prev20 = ma20at(idx - 1), cur20 = ma20at(idx);
    const prev50 = ma50at(idx - 1), cur50 = ma50at(idx);
    if(prev20 === null || cur20 === null || prev50 === null || cur50 === null) continue;
    if(prev20 <= prev50 && cur20 > cur50){
      const stop = cur20 * 0.95;
      const target = Math.max(curPrice * 1.05, cur20 * 1.08);
      if(!isInvalidatedAfter(idx, 'bullish', stop)){
        patterns.push({
          type: 'Golden Cross', idx, color: '#ffc800', pos: 'above', emoji: '✨', bias: 'bullish',
          crossPrice: cur20, target, stop, winRate: '72%', confidence: 82, confirmed: true,
          desc: '20-MA crossed above 50-MA · bullish trend shift'
        });
      }
    } else if(prev20 >= prev50 && cur20 < cur50){
      const stop = cur20 * 1.05;
      const target = Math.max(loAll * 0.25, Math.min(curPrice * 0.95, cur20 * 0.92));
      if(!isInvalidatedAfter(idx, 'bearish', stop)){
        patterns.push({
          type: 'Death Cross', idx, color: '#F05252', pos: 'below', emoji: '💀', bias: 'bearish',
          crossPrice: cur20, target, stop, winRate: '69%', confidence: 80, confirmed: true,
          desc: '20-MA crossed below 50-MA · bearish trend shift'
        });
      }
    }
  }

  // 2. Clean Extrema Swings (deduplicates neighboring flat/plateau candles within win)
  const localMaxes = [], localMins = [];
  for(let i = win; i < n - win; i++){
    let isMax = true, isMin = true;
    for(let k = i - win; k <= i + win; k++){
      if(candles[k].h > candles[i].h) isMax = false;
      if(candles[k].l < candles[i].l) isMin = false;
    }
    if(isMax){
      const prev = localMaxes[localMaxes.length - 1];
      if(prev && i - prev.i < win){
        if(candles[i].h > prev.h) localMaxes[localMaxes.length - 1] = { i, h: candles[i].h };
      } else {
        localMaxes.push({ i, h: candles[i].h });
      }
    }
    if(isMin){
      const prev = localMins[localMins.length - 1];
      if(prev && i - prev.i < win){
        if(candles[i].l < prev.l) localMins[localMins.length - 1] = { i, l: candles[i].l };
      } else {
        localMins.push({ i, l: candles[i].l });
      }
    }
  }

  // Double Bottoms (Bullish W)
  for(let a = 0; a < localMins.length - 1; a++){
    for(let b = a + 1; b < localMins.length; b++){
      const p1 = localMins[a], p2 = localMins[b];
      if(p2.i < minRecentIdx) continue;
      const gap = p2.i - p1.i;
      if(gap < minGap || gap > maxGap) continue;
      const lowVal = Math.min(p1.l, p2.l);
      const diff = Math.abs(p1.l - p2.l) / (Math.max(p1.l, p2.l) || 1);
      if(diff > maxSymmetryDiff) continue;

      let midMax = -Infinity, midMaxIdx = -1, midMinBetween = Infinity;
      for(let k = p1.i + 1; k < p2.i; k++){
        if(candles[k].h > midMax){ midMax = candles[k].h; midMaxIdx = k; }
        if(candles[k].l < midMinBetween) midMinBetween = candles[k].l;
      }
      if(midMaxIdx < 0 || midMinBetween < lowVal * 0.992) continue;

      const retrace = (midMax - lowVal) / (midMax || 1);
      if(retrace >= minRetrace){
        const height = midMax - lowVal;
        const target = midMax + height;
        const stop = lowVal * 0.985;
        if(isInvalidatedAfter(p2.i, 'bullish', stop)) continue;
        const confirmed = candles.slice(p2.i + 1).some(c => c.c > midMax);
        const symScore = Math.max(0, 1 - diff / maxSymmetryDiff);
        const conf = Math.min(95, Math.max(78, Math.round(80 + symScore * 11 + (confirmed ? 4 : 0))));
        patterns.push({
          type: 'Double Bottom', idx: p2.i, bias: 'bullish',
          p1: { idx: p1.i, val: p1.l },
          mid: { idx: midMaxIdx, val: midMax },
          p2: { idx: p2.i, val: p2.l },
          neckline: midMax, color: '#3FB950', pos: 'below', emoji: '🏔',
          target, stop, winRate: '78%', confidence: conf, confirmed,
          desc: confirmed
            ? 'Neckline broken upward · W-bottom breakout active'
            : 'Twin support lows · watch breakout above neckline'
        });
        a = b;
        break;
      }
    }
  }

  // Double Tops (Bearish M)
  for(let a = 0; a < localMaxes.length - 1; a++){
    for(let b = a + 1; b < localMaxes.length; b++){
      const p1 = localMaxes[a], p2 = localMaxes[b];
      if(p2.i < minRecentIdx) continue;
      const gap = p2.i - p1.i;
      if(gap < minGap || gap > maxGap) continue;
      const highVal = Math.max(p1.h, p2.h);
      const diff = Math.abs(p1.h - p2.h) / (highVal || 1);
      if(diff > maxSymmetryDiff) continue;

      let midMin = Infinity, midMinIdx = -1, midMaxBetween = -Infinity;
      for(let k = p1.i + 1; k < p2.i; k++){
        if(candles[k].l < midMin){ midMin = candles[k].l; midMinIdx = k; }
        if(candles[k].h > midMaxBetween) midMaxBetween = candles[k].h;
      }
      if(midMinIdx < 0 || midMaxBetween > highVal * 1.008) continue;

      const retrace = (Math.min(p1.h, p2.h) - midMin) / (highVal || 1);
      if(retrace >= minRetrace){
        const height = highVal - midMin;
        const target = Math.max(loAll * 0.25, midMin - height);
        const stop = highVal * 1.015;
        if(isInvalidatedAfter(p2.i, 'bearish', stop)) continue;
        const confirmed = candles.slice(p2.i + 1).some(c => c.c < midMin);
        const symScore = Math.max(0, 1 - diff / maxSymmetryDiff);
        const conf = Math.min(94, Math.max(76, Math.round(78 + symScore * 11 + (confirmed ? 4 : 0))));
        patterns.push({
          type: 'Double Top', idx: p2.i, bias: 'bearish',
          p1: { idx: p1.i, val: p1.h },
          mid: { idx: midMinIdx, val: midMin },
          p2: { idx: p2.i, val: p2.h },
          neckline: midMin, color: '#F05252', pos: 'above', emoji: '⛰',
          target, stop, winRate: '75%', confidence: conf, confirmed,
          desc: confirmed
            ? 'Neckline breached · M-top breakdown active'
            : 'Two failed peaks at resistance · watch neckline break'
        });
        a = b;
        break;
      }
    }
  }

  // 3. Flags (Bull Flag & Bear Flag)
  const poleLen = Math.max(3, Math.min(6, Math.round(n / 40)));
  const minImpulse = Math.max(0.032, Math.min(0.085, rangePct * 0.28));
  for(let i = poleLen + 2; i < n - 3; i++){
    if(i < minRecentIdx) continue;
    const baseC = candles[i - poleLen].c || 1;
    const bullMove = (candles[i].c - baseC) / baseC;
    const bearMove = (baseC - candles[i].c) / baseC;
    if(bullMove > minImpulse){
      const slice = candles.slice(i + 1, Math.min(n, i + 7));
      if(slice.length >= 3){
        const maxCons = Math.max(...slice.map(c => c.h));
        const minCons = Math.min(...slice.map(c => c.l));
        const consBand = (maxCons - minCons) / (candles[i].c || 1);
        if(consBand <= Math.max(0.018, bullMove * 0.55) && minCons > baseC * 0.99){
          const poleH = candles[i].c - baseC;
          const endIdx = i + slice.length;
          const stop = minCons * 0.985;
          if(!isInvalidatedAfter(endIdx, 'bullish', stop)){
            patterns.push({
              type: 'Bull Flag', idx: endIdx, color: '#7DB0FF', pos: 'above', emoji: '🚩', bias: 'bullish',
              pole: { startIdx: i - poleLen, startVal: baseC, endIdx: i, endVal: candles[i].c },
              channel: { startIdx: i, endIdx, upper: maxCons, lower: minCons },
              target: maxCons + poleH, stop, winRate: '74%', confidence: 84,
              confirmed: curPrice > maxCons,
              desc: 'Sharp impulse + tight pause · upside continuation bias'
            });
            i = endIdx;
          }
        }
      }
    } else if(bearMove > minImpulse){
      const slice = candles.slice(i + 1, Math.min(n, i + 7));
      if(slice.length >= 3){
        const maxCons = Math.max(...slice.map(c => c.h));
        const minCons = Math.min(...slice.map(c => c.l));
        const consBand = (maxCons - minCons) / (candles[i].c || 1);
        if(consBand <= Math.max(0.018, bearMove * 0.55) && maxCons < baseC * 1.01){
          const poleH = baseC - candles[i].c;
          const endIdx = i + slice.length;
          const stop = maxCons * 1.015;
          if(!isInvalidatedAfter(endIdx, 'bearish', stop)){
            patterns.push({
              type: 'Bear Flag', idx: endIdx, color: '#F05252', pos: 'below', emoji: '🏴', bias: 'bearish',
              pole: { startIdx: i - poleLen, startVal: baseC, endIdx: i, endVal: candles[i].c },
              channel: { startIdx: i, endIdx, upper: maxCons, lower: minCons },
              target: Math.max(loAll * 0.25, minCons - poleH), stop, winRate: '71%', confidence: 82,
              confirmed: curPrice < minCons,
              desc: 'Downward impulse + weak bounce · breakdown risk'
            });
            i = endIdx;
          }
        }
      }
    }
  }

  // 4. Conflict Resolution & Deduplication:
  // Macro multi-candle reversals override micro-flags inside their span,
  // and structural chart patterns (W/M/Flag) take precedence over lagging MA crosses when present in view
  const macro = patterns.filter(p => p.type === 'Double Bottom' || p.type === 'Double Top');
  const flags = patterns.filter(p => p.type === 'Bull Flag' || p.type === 'Bear Flag').filter(p => {
    for(const m of macro){
      const sIdx = Math.min(m.p1.idx, m.p2.idx) - 3;
      const eIdx = Math.max(m.p1.idx, m.p2.idx) + 10;
      if(p.idx >= sIdx && p.idx <= eIdx) return false;
    }
    return true;
  });
  const structural = [...macro, ...flags];
  structural.sort((a, b) => a.idx - b.idx);

  const crosses = patterns.filter(p => p.type === 'Golden Cross' || p.type === 'Death Cross');

  // Filter to visible zoom window when provided, gracefully falling back if zoomed tightly
  const visStart = opts && Number.isFinite(opts.visStart) ? opts.visStart : 0;
  const visEnd = opts && Number.isFinite(opts.visEnd) ? opts.visEnd : n - 1;
  const structInView = structural.filter(p => p.idx >= visStart - 4 && p.idx <= visEnd + 2);
  const crossesInView = crosses.filter(p => p.idx >= visStart - 4 && p.idx <= visEnd + 2);
  const pool = structInView.length ? structInView : (crossesInView.length ? crossesInView : (structural.length ? structural : crosses));

  const minSep = Math.max(16, Math.round(n * 0.12));
  const cleanPatterns = [];
  for(let i = 0; i < pool.length; i++){
    const p = pool[i];
    const prev = cleanPatterns[cleanPatterns.length - 1];
    if(prev && Math.abs(p.idx - prev.idx) < minSep){
      cleanPatterns[cleanPatterns.length - 1] = p;
    } else {
      cleanPatterns.push(p);
    }
  }
  const finalPatterns = cleanPatterns.slice(-2);
  const activePattern = finalPatterns.length ? finalPatterns[finalPatterns.length - 1] : null;

  // 5. Clear, Unambiguous Confluence Signal
  let score = 50;
  let signal = 'RANGE CONSOLIDATION';
  let badgeText = 'NEUTRAL · RANGE';
  let sigClass = 'neutral';

  if(activePattern){
    const isBull = activePattern.bias === 'bullish';
    const targetHit = activePattern.target
      ? (isBull ? curPrice >= activePattern.target * 0.995 : curPrice <= activePattern.target * 1.005)
      : false;
    const confPct = Math.round(activePattern.confidence || 82);
    if(isBull){
      score = Math.min(96, Math.max(82, confPct));
      signal = `${activePattern.type.toUpperCase()} BULLISH`;
      badgeText = targetHit ? `TARGET HIT · ${confPct}%` : (activePattern.confirmed ? `BULLISH BREAKOUT · ${confPct}%` : `BULLISH SETUP · ${confPct}%`);
      sigClass = 'strong-buy';
    } else {
      score = Math.max(8, Math.min(22, Math.round(100 - confPct)));
      signal = `${activePattern.type.toUpperCase()} BEARISH`;
      badgeText = targetHit ? `TARGET HIT · ${confPct}%` : (activePattern.confirmed ? `BEARISH BREAK · ${confPct}%` : `BEARISH SETUP · ${confPct}%`);
      sigClass = 'strong-sell';
    }
  } else {
    const lastMa20 = ma20at(n - 1);
    if(lastC.c > lastC.o) score += 6; else score -= 6;
    if(lastMa20 !== null && lastC.c > lastMa20) score += 8; else score -= 8;
    if(score >= 60){ signal = 'BULLISH MOMENTUM'; badgeText = 'BULLISH BIAS'; sigClass = 'buy'; }
    else if(score <= 40){ signal = 'BEARISH MOMENTUM'; badgeText = 'BEARISH BIAS'; sigClass = 'sell'; }
    else { signal = 'RANGE CONSOLIDATION'; badgeText = 'NEUTRAL · RANGE'; sigClass = 'neutral'; }
  }

  return { patterns: finalPatterns, confluence: { score, signal, badgeText, sigClass } };
}

function renderPatterns(ctx, vis, toX, toY, pH, PAD_L, PAD_R, W){
  // The scanner is opt-in. When it is off there is no overlay to draw and no
  // banner to update, so skip the expensive full-history pattern detection
  // that would otherwise run on every live repaint.
  if(!ST.showPatterns){
    window._latestActivePattern = null;
    const offBtn = document.getElementById('patTradeBtn');
    if(offBtn && offBtn.style.display !== 'none') offBtn.style.display = 'none';
    return;
  }
  const s = ST.zoom.s;
  const r = ST.zoom.r;
  // Never infer patterns from synthesised placeholder candles.
  const isSyntheticPreview = ST.chartSource === 'Est. Preview';
  const { patterns, confluence } = isSyntheticPreview
    ? { patterns: [], confluence: { score: 50, signal: 'NO LIVE DATA', badgeText: 'NO LIVE DATA', sigClass: 'neutral' } }
    : detectPatterns(ST.candles, { visStart: s, visEnd: s + r - 1 });

  const banner = document.getElementById('patternBanner');
  const active = patterns.length ? patterns[patterns.length - 1] : null;
  window._latestActivePattern = active;
  const tradeSetupBtn = document.getElementById('patTradeBtn');
  if(tradeSetupBtn){
    tradeSetupBtn.style.display = (ST.showPatterns && active && (active.target || active.stop)) ? 'inline-flex' : 'none';
  }
  const lastC  = (vis && vis.length) ? vis[vis.length - 1] : null;
  const curPrice = lastC ? lastC.c : (ST.coin ? ST.coin.price || 0 : 0);

  const fmtCompactPrice = (v) => {
    if(v === null || v === undefined || isNaN(v)) return '—';
    if(v >= 1000) return Math.round(v).toLocaleString('en-US');
    return fP(v);
  };

  // Update top banner with clear, non-truncated institutional & educational details
  if(banner && ST.showPatterns){
    const nameEl = document.getElementById('patName');
    const confEl = document.getElementById('patConfidence');
    const targEl = document.getElementById('patTarget');
    const ratEl  = document.getElementById('patRationale');
    const sigEl  = document.getElementById('patSignal');

    if(active){
      const isBull = active.bias === 'bullish';
      const isMobileBanner = window.innerWidth <= 520;
      if(nameEl){
        nameEl.className = 'pat-tag ' + (isBull ? 'bullish' : 'bearish');
        nameEl.textContent = `${active.emoji} ${active.type.toUpperCase()}`;
      }
      if(confEl){
        confEl.textContent = isMobileBanner ? 'Pattern' : (isBull ? 'Bullish pattern' : 'Bearish pattern');
      }

      const pGainPct = curPrice > 0 && active.target ? ((active.target - curPrice) / curPrice) * 100 : 0;
      const pStopPct = curPrice > 0 && active.stop ? ((active.stop - curPrice) / curPrice) * 100 : 0;
      const rawRR = Math.abs(pStopPct) > 0.05 ? Math.abs(pGainPct / pStopPct) : 0;
      const rrTag = (!isMobileBanner && rawRR >= 0.2 && rawRR <= 25) ? ` · R:R ${rawRR.toFixed(1)}x` : '';
      const pctFmt = Math.abs(pGainPct) < 0.05 ? '0.0%' : `${pGainPct > 0 ? '+' : ''}${pGainPct.toFixed(1)}%`;

      if(targEl){
        if(active.target){
          const shortTgt = (isMobileBanner && active.target >= 10000)
            ? '$' + (active.target / 1000).toFixed(1) + 'K'
            : '$' + fmtCompactPrice(active.target);
          targEl.textContent = isMobileBanner
            ? `🎯 ${shortTgt} (${pctFmt})`
            : `🎯 ${shortTgt} (${pctFmt})${rrTag}`;
          targEl.title = active.stop ? `Target $${fP(active.target)} | Stop/Invalidation $${fP(active.stop)}` : '';
        } else {
          targEl.textContent = 'Target: Open Range';
          targEl.title = '';
        }
      }
      if(ratEl){
        ratEl.textContent = active.desc || 'Confirmed swing structure';
        ratEl.title = active.desc || '';
      }
    } else if(isSyntheticPreview){
      if(nameEl){
        nameEl.className = 'pat-tag bearish';
        nameEl.textContent = '⚠ NO LIVE CANDLES';
      }
      if(confEl) confEl.textContent = 'Preview data';
      if(targEl){
        targEl.textContent = 'Target: —';
        targEl.title = '';
      }
      if(ratEl) ratEl.textContent = 'Live candles unavailable for this token — pattern detection is paused so estimated data is never read as a setup.';
    } else {
      if(nameEl){
        nameEl.className = 'pat-tag bullish';
        nameEl.textContent = '🎯 SCANNING SWINGS';
      }
      if(confEl) confEl.textContent = `${ST.tf || '30d'} Chart`;
      if(targEl){
        targEl.textContent = `Live: $${fmtCompactPrice(curPrice)}`;
        targEl.title = '';
      }
      if(ratEl) ratEl.textContent = 'No major reversal or flag structure active in view';
    }

    if(sigEl){
      sigEl.className = 'pat-signal ' + confluence.sigClass;
      sigEl.textContent = confluence.badgeText || confluence.signal;
    }
  }

  if(!ST.showPatterns || !patterns.length) return;

  const isLight = lm || document.documentElement.getAttribute('data-theme') === 'light';
  const isLineMode = (ST.ct === 'line');
  const isCompact = W < 560;
  const plotLeft = PAD_L + 4;
  const plotRight = W - PAD_R - 6;
  const plotTop = 18;
  const plotBot = pH - 26;
  if(plotBot - plotTop < 48 || plotRight - plotLeft < 80) return;

  const palette = {
    bull: isLight ? '#047857' : '#3FB950',
    bear: isLight ? '#be123c' : '#F05252',
    neck: isLight ? '#b45309' : '#ffc800',
    flag: isLight ? '#0369a1' : '#7DB0FF',
    dotCore: isLight ? '#ffffff' : '#050810',
    pillBg: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(7,12,22,0.93)',
    pillInk: isLight ? '#0f1b2d' : '#e6f1ff'
  };
  const resolveColor = (p) => {
    if(p.type === 'Bull Flag') return palette.flag;
    if(p.type === 'Golden Cross') return palette.neck;
    return p.bias === 'bullish' ? palette.bull : palette.bear;
  };
  const hexToRgb = (hex) => {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 212, parseInt(h.slice(4, 6), 16) || 255];
  };
  const clampPlotY = (y) => Math.max(plotTop + 10, Math.min(plotBot - 10, y));
  const fmtChartPrice = (v) => {
    if(v === null || v === undefined || isNaN(v)) return '—';
    if(isCompact && v >= 10000) return '$' + (v / 1000).toFixed(1) + 'K';
    if(v >= 1000) return '$' + Math.round(v).toLocaleString('en-US');
    return '$' + fP(v);
  };
  const ptPrice = (idx, fallbackVal) => {
    const vIdx = idx - s;
    if(isLineMode && vIdx >= 0 && vIdx < vis.length && vis[vIdx]) return vis[vIdx].c;
    return fallbackVal;
  };

  // Shared 2D collision registry across all tags drawn on this frame
  const placed = [];
  const rightLevelX = lastC ? Math.max(plotLeft + 90, Math.min(plotRight, toX(vis.length - 1) - 10)) : plotRight;
  const overlaps = (a, b, pad = 4) => (
    a.x < b.x + b.w + pad && a.x + a.w + pad > b.x &&
    a.y < b.y + b.h + pad && a.y + a.h + pad > b.y
  );
  const fitsFree = (box) => (
    box.x >= plotLeft && box.x + box.w <= plotRight &&
    box.y >= plotTop && box.y + box.h <= plotBot &&
    !placed.some(b => overlaps(box, b, 4))
  );

  const drawTag = (text, anchorX, anchorY, borderCol, opts = {}) => {
    const font = opts.font || (isCompact ? 'bold 8.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace' : 'bold 9.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace');
    const h = opts.h || (isCompact ? 16 : 18);
    const padX = opts.padX || 6;
    const extraL = opts.stripe ? 4 : 0;
    ctx.font = font;
    const tw = ctx.measureText(text).width;
    const bw = Math.min(plotRight - plotLeft, tw + padX * 2 + extraL);
    const align = opts.align || 'center';
    let baseX = align === 'right' ? (anchorX - bw) : (align === 'left' ? anchorX : anchorX - bw / 2);
    baseX = Math.max(plotLeft, Math.min(plotRight - bw, baseX));

    const dir = opts.preferDir ?? -1; // -1 above anchor, 1 below anchor, 0 centered
    const step = h + 4;
    const offsets = dir === 0
      ? [-h / 2, -h / 2 - step, -h / 2 + step, -h / 2 - step * 2, -h / 2 + step * 2, -h / 2 - step * 3, -h / 2 + step * 3]
      : dir < 0
        ? [-h - 6, 8, -h - 6 - step, 8 + step, -h - 6 - step * 2, 8 + step * 2]
        : [8, -h - 6, 8 + step, -h - 6 - step, 8 + step * 2, -h - 6 - step * 2];

    let chosen = null;
    for(const dy of offsets){
      const candY = Math.max(plotTop + 1, Math.min(plotBot - h - 1, anchorY + dy));
      const cand = { x: baseX, y: candY, w: bw, h };
      if(fitsFree(cand)){ chosen = cand; break; }
    }
    if(!chosen && !opts.strict){
      const xShifts = align === 'right' ? [-bw * 0.55, -bw * 1.1] : [-bw * 0.65, bw * 0.65, -bw * 1.25, bw * 1.25];
      for(const dx of xShifts){
        const sx = Math.max(plotLeft, Math.min(plotRight - bw, baseX + dx));
        for(const dy of offsets.slice(0, 4)){
          const sy = Math.max(plotTop + 1, Math.min(plotBot - h - 1, anchorY + dy));
          const cand = { x: sx, y: sy, w: bw, h };
          if(fitsFree(cand)){ chosen = cand; break; }
        }
        if(chosen) break;
      }
    }
    if(!chosen){
      if(opts.skipIfCrowded) return null;
      const fbY = Math.max(plotTop + 1, Math.min(plotBot - h - 1, anchorY + offsets[0]));
      chosen = { x: baseX, y: fbY, w: bw, h };
    }
    placed.push(chosen);

    const cy = chosen.y + h / 2;
    if(opts.leader && (anchorY < chosen.y - 3 || anchorY > chosen.y + h + 3 || anchorX < chosen.x - 2 || anchorX > chosen.x + bw + 2)){
      const lx = Math.max(chosen.x + 5, Math.min(chosen.x + bw - 5, anchorX));
      const ly = cy > anchorY ? chosen.y : chosen.y + h;
      ctx.save();
      ctx.strokeStyle = borderCol;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(Math.max(plotLeft, Math.min(plotRight, anchorX)), Math.max(plotTop, Math.min(plotBot, anchorY)));
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = palette.pillBg;
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = opts.borderW || 1.1;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(chosen.x, chosen.y, bw, h, 4);
    else ctx.rect(chosen.x, chosen.y, bw, h);
    ctx.fill();
    ctx.stroke();

    if(opts.stripe){
      ctx.fillStyle = borderCol;
      ctx.fillRect(chosen.x + 1.5, chosen.y + 3, 2.5, h - 6);
    }

    ctx.font = font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = opts.textCol || borderCol;
    ctx.fillText(text, chosen.x + padX + extraL, cy + 0.5);
    ctx.restore();
    return chosen;
  };

  const drawVertexDot = (px, py, col) => {
    if(px < PAD_L - 6 || px > W - PAD_R + 6 || py < plotTop - 8 || py > plotBot + 8) return;
    ctx.save();
    ctx.fillStyle = palette.dotCore;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawRightLevel = (priceVal, labelPrefix, col, startX, isTarget) => {
    if(!priceVal || priceVal <= 0) return;
    const rawY = toY(priceVal);
    const inBounds = rawY >= plotTop - 1 && rawY <= plotBot + 1;
    const pctNum = curPrice > 0 ? ((priceVal - curPrice) / curPrice * 100) : 0;
    const pctStr = Math.abs(pctNum) < 0.05 ? '(0.0%)' : `(${pctNum > 0 ? '+' : ''}${pctNum.toFixed(1)}%)`;
    const arrow = rawY < plotTop ? '↑ ' : (rawY > plotBot ? '↓ ' : '');
    const text = isCompact
      ? `${arrow}${labelPrefix} ${fmtChartPrice(priceVal)}`
      : `${arrow}${labelPrefix} ${fmtChartPrice(priceVal)} ${pctStr}`;

    if(inBounds){
      ctx.save();
      ctx.beginPath();
      ctx.rect(PAD_L, plotTop - 2, W - PAD_R - PAD_L, plotBot - plotTop + 4);
      ctx.clip();
      ctx.strokeStyle = col;
      ctx.globalAlpha = isTarget ? 0.85 : 0.68;
      ctx.lineWidth = isTarget ? 1.3 : 1.05;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(Math.max(PAD_L, startX), rawY);
      ctx.lineTo(W - PAD_R, rawY);
      ctx.stroke();
      ctx.restore();
    }

    drawTag(text, rightLevelX, clampPlotY(rawY), col, {
      align: 'right',
      preferDir: 0,
      stripe: true,
      leader: true,
      borderW: isTarget ? 1.3 : 1.0,
      strict: false
    });
  };

  const drawReversalPattern = (p, isActive) => {
    const isBottom = (p.type === 'Double Bottom');
    const col = resolveColor(p);
    const [r2, g2, b2] = hexToRgb(col);

    const x1 = toX(p.p1.idx - s);
    const p1Price = ptPrice(p.p1.idx, p.p1.val);
    const y1 = toY(p1Price);

    const xM = toX(p.mid.idx - s);
    const midPrice = ptPrice(p.mid.idx, p.mid.val);
    const yM = toY(midPrice);

    const x2 = toX(p.p2.idx - s);
    const p2Price = ptPrice(p.p2.idx, p.p2.val);
    const y2 = toY(p2Price);

    const confirmIdx = Math.min(ST.candles.length - 1, p.p2.idx + Math.max(4, Math.round((p.p2.idx - p.p1.idx) * 0.38)));
    const x3 = Math.min(plotRight, Math.max(x2 + 10, toX(confirmIdx - s)));
    const y3 = yM; // Land cleanly onto horizontal Neckline

    if(!isActive){
      ctx.save();
      ctx.beginPath();
      ctx.rect(PAD_L, plotTop - 2, W - PAD_R - PAD_L, plotBot - plotTop + 4);
      ctx.clip();
      ctx.strokeStyle = `rgba(${r2},${g2},${b2},0.34)`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(xM, yM);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Clipped geometric fill, neckline, and glowing W/M polyline
    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD_L, plotTop - 2, W - PAD_R - PAD_L, plotBot - plotTop + 4);
    ctx.clip();

    // Soft silhouette fill inside the M or W
    ctx.fillStyle = `rgba(${r2},${g2},${b2},${isLight ? 0.08 : 0.09})`;
    ctx.beginPath();
    ctx.moveTo(x1, yM);
    ctx.lineTo(x1, y1);
    ctx.lineTo(xM, yM);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();

    // Subtle shaded projection zone from Neckline toward Target
    if(p.target){
      const yTgtRaw = toY(p.target);
      const yTgtClamped = Math.max(plotTop, Math.min(plotBot, yTgtRaw));
      const yNeckClamped = Math.max(plotTop, Math.min(plotBot, yM));
      const zoneL = Math.max(PAD_L, Math.min(xM, x2));
      const zoneR = W - PAD_R;
      if(Math.abs(yTgtClamped - yNeckClamped) > 4 && zoneR > zoneL){
        const grad = ctx.createLinearGradient(0, yNeckClamped, 0, yTgtClamped);
        grad.addColorStop(0, `rgba(${r2},${g2},${b2},0.01)`);
        grad.addColorStop(1, `rgba(${r2},${g2},${b2},${isLight ? 0.11 : 0.13})`);
        ctx.fillStyle = grad;
        ctx.fillRect(zoneL, Math.min(yTgtClamped, yNeckClamped), zoneR - zoneL, Math.abs(yTgtClamped - yNeckClamped));
      }
    }

    // Horizontal Neckline dashed guide
    ctx.strokeStyle = palette.neck;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 1.15;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(Math.max(PAD_L, x1), yM);
    ctx.lineTo(W - PAD_R, yM);
    ctx.stroke();
    ctx.setLineDash([]);

    // Luminous M/W skeleton line
    ctx.globalAlpha = 1;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(xM, yM);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
    ctx.restore();

    // Glowing vertex dots
    drawVertexDot(x1, y1, col);
    drawVertexDot(xM, yM, palette.neck);
    drawVertexDot(x2, y2, col);

    // Draw Vertex Pins first cleanly, then dock right-edge Target & Stop levels
    const spanPx = Math.abs(x2 - x1);
    const v1Txt = (spanPx >= 135 && !isCompact)
      ? `${isBottom ? 'Low 1' : 'Peak 1'} · ${fmtChartPrice(p1Price)}`
      : `1 · ${fmtChartPrice(p1Price)}`;
    const v2Txt = (spanPx >= 135 && !isCompact)
      ? `${isBottom ? 'Low 2' : 'Peak 2'} · ${fmtChartPrice(p2Price)}`
      : `2 · ${fmtChartPrice(p2Price)}`;
    const neckTxt = (spanPx >= 120 && !isCompact)
      ? `Neck · ${fmtChartPrice(midPrice)}`
      : `Neck`;

    if(x2 >= plotLeft - 4 && x2 <= plotRight + 4){
      drawTag(v2Txt, x2, clampPlotY(y2), col, {
        preferDir: isBottom ? 1 : -1,
        leader: true
      });
    }
    if(x1 >= plotLeft - 4 && x1 <= plotRight + 4){
      drawTag(v1Txt, x1, clampPlotY(y1), col, {
        preferDir: isBottom ? 1 : -1,
        leader: true
      });
    }
    if(xM >= plotLeft - 4 && xM <= plotRight + 4){
      drawTag(neckTxt, xM, clampPlotY(yM), palette.neck, {
        preferDir: isBottom ? -1 : 1,
        leader: true,
        skipIfCrowded: spanPx < 55
      });
    }

    if(p.target) drawRightLevel(p.target, '🎯 TARGET', col, Math.max(xM, x2), true);
    if(p.stop){
      const stopCol = isBottom ? palette.bear : palette.bull;
      drawRightLevel(p.stop, '🛑 STOP', stopCol, Math.min(x1, x2), false);
    }
  };

  const drawFlagPattern = (p, isActive) => {
    const col = resolveColor(p);
    const [r2, g2, b2] = hexToRgb(col);
    const xPoleS = toX(p.pole.startIdx - s);
    const yPoleS = toY(ptPrice(p.pole.startIdx, p.pole.startVal));
    const xPoleE = toX(p.pole.endIdx - s);
    const yPoleE = toY(ptPrice(p.pole.endIdx, p.pole.endVal));
    const xChanS = toX(p.channel.startIdx - s);
    const xChanE = toX(p.channel.endIdx - s);
    const yChanU = toY(p.channel.upper);
    const yChanL = toY(p.channel.lower);

    if(!isActive){
      ctx.save();
      ctx.beginPath();
      ctx.rect(PAD_L, plotTop - 2, W - PAD_R - PAD_L, plotBot - plotTop + 4);
      ctx.clip();
      ctx.strokeStyle = `rgba(${r2},${g2},${b2},0.35)`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(xPoleS, yPoleS);
      ctx.lineTo(xPoleE, yPoleE);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD_L, plotTop - 2, W - PAD_R - PAD_L, plotBot - plotTop + 4);
    ctx.clip();

    // Shaded consolidation channel + rails
    const cLeft = Math.max(PAD_L, Math.min(xChanS, xChanE));
    const cW = Math.max(12, Math.abs(xChanE - xChanS));
    const cTop = Math.min(yChanU, yChanL);
    const cH = Math.max(8, Math.abs(yChanL - yChanU));
    ctx.fillStyle = `rgba(${r2},${g2},${b2},${isLight ? 0.08 : 0.1})`;
    ctx.fillRect(cLeft, cTop, cW, cH);

    ctx.strokeStyle = col;
    ctx.lineWidth = 1.35;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cLeft, yChanU); ctx.lineTo(cLeft + cW, yChanU);
    ctx.moveTo(cLeft, yChanL); ctx.lineTo(cLeft + cW, yChanL);
    ctx.stroke();
    ctx.setLineDash([]);

    // Flagpole line
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(xPoleS, yPoleS);
    ctx.lineTo(xPoleE, yPoleE);
    ctx.stroke();
    ctx.restore();

    drawVertexDot(xPoleS, yPoleS, col);
    drawVertexDot(xPoleE, yPoleE, col);

    const midChanX = cLeft + cW / 2;
    const isBullFlag = (p.type === 'Bull Flag');
    if(midChanX >= plotLeft - 4 && midChanX <= plotRight + 4){
      drawTag(`${p.emoji} ${p.type.toUpperCase()}`, midChanX, clampPlotY(isBullFlag ? yChanU : yChanL), col, {
        preferDir: isBullFlag ? -1 : 1,
        leader: true
      });
    }
    if(p.target) drawRightLevel(p.target, '🎯 TARGET', col, cLeft + cW, true);
    if(p.stop) drawRightLevel(p.stop, '🛑 STOP', isBullFlag ? palette.bear : palette.bull, cLeft, false);
  };

  const drawCrossPattern = (p, isActive) => {
    const visIdx = p.idx - s;
    if(visIdx < 0 || visIdx >= r) return;
    const col = resolveColor(p);
    const x = toX(visIdx);
    const crossPrice = p.crossPrice || curPrice;
    const y = clampPlotY(toY(crossPrice));

    ctx.save();
    ctx.strokeStyle = col;
    ctx.globalAlpha = isActive ? 0.72 : 0.35;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x, plotTop);
    ctx.lineTo(x, plotBot);
    ctx.stroke();
    ctx.restore();

    drawVertexDot(x, y, col);
    if(isActive){
      drawTag(`${p.emoji} ${p.type.toUpperCase()}`, x, y, col, {
        preferDir: p.bias === 'bullish' ? -1 : 1,
        leader: true
      });
    }

    if(isActive && p.target){
      drawRightLevel(p.target, '🎯 TARGET', col, x, true);
    }
  };

  // Render historical pattern quietly first so the active pattern reserves tag positions with priority
  const ordered = [...patterns].sort((a, b) => (a === active ? 1 : 0) - (b === active ? 1 : 0));
  for(const p of ordered){
    const isCurrentActive = (p === active);
    if((p.type === 'Double Bottom' || p.type === 'Double Top') && p.p1 && p.mid && p.p2){
      drawReversalPattern(p, isCurrentActive);
    } else if((p.type === 'Bull Flag' || p.type === 'Bear Flag') && p.pole && p.channel){
      drawFlagPattern(p, isCurrentActive);
    } else if(p.type === 'Golden Cross' || p.type === 'Death Cross'){
      drawCrossPattern(p, isCurrentActive);
    }
  }
}

/* ══════════════════ PAPER TRADING TERMINAL ══════════════════ */
const SIM = window.SIM = window.SIM || {
  active: true,
  balance: 10000.0,
  positions: [],
  position: null,
  history: []
};

const paperQuotes = new Map();
const paperQuoteRequests = new Map();
let paperQuoteCooldownUntil = 0;
let paperQuoteUiTimer = null;
let lastPaperTargetPoll = 0;
let paperWalletVersion = 0;
let paperTicket = null;
let paperTicketPending = false;
let paperReviewSubmitting = false;
let paperLoadedRaw;
let paperLedgerListening = false;
let paperLastAutoSaveWarning = 0;
const PAPER_WALLET_KEY = 'tt_paper_wallet';
const PAPER_HISTORY_LIMIT = 250;
const PAPER_REVIEW_MOVE = 0.005;

function paperQuoteIsFresh(quote) {
  if (!quote || navigator.onLine === false) return false;
  const age = Date.now() - quote.at;
  return age >= -5000 && age <= (quote.kind === 'stream' ? 30000 : 90000);
}

function paperCoinKey(id) {
  const key=String(id||'').toLowerCase();
  const known=Object.keys(CC_SYM).find(c=>key===c||key===CC_SYM[c].toLowerCase()+'-'+c);
  return known||key;
}
function getFreshPaperQuote(coinId) {
  const quote = paperQuotes.get(paperCoinKey(coinId));
  return paperQuoteIsFresh(quote) ? quote : null;
}

function rememberPaperQuote(symbol, price, quote) {
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(quote?.at) || navigator.onLine === false) return null;
  const coinId = paperCoinKey(quote.id || (quote.kind === 'stream' ? Object.keys(CC_SYM).find(id => CC_SYM[id] === symbol) : ''));
  const age = Date.now() - quote.at;
  if (!coinId || age < -5000 || age > (quote.kind === 'stream' ? 30000 : 90000)) return null;
  if ((paperQuotes.get(coinId)?.at || 0) >= quote.at) return null;
  const executable = {coinId, price, at:quote.at, kind:quote.kind,
    source:quote.source || (quote.kind === 'stream' ? 'Exchange stream' : 'Market snapshot')};
  paperQuotes.set(coinId, executable);
  return executable;
}

async function fetchPaperQuote(coin) {
  if (!coin?.id || navigator.onLine === false || Date.now() < paperQuoteCooldownUntil) return null;
  const key=paperCoinKey(coin.id);
  if (paperQuoteRequests.has(key)) return paperQuoteRequests.get(key);
  const request = (async () => {
    try {
      const response = await fetch(`${CG}/simple/price?ids=${encodeURIComponent(key)}&vs_currencies=usd&include_last_updated_at=true`,
        {cache:'no-store', signal:AbortSignal.timeout(4500)});
      if (response.status === 429) paperQuoteCooldownUntil = Date.now() + 60000;
      if (!response.ok) return null;
      const entry = (await response.json())?.[key];
      const quote = rememberPaperQuote((coin.symbol || '').toUpperCase(), entry?.usd, {
        kind:'snapshot', source:'CoinGecko snapshot', id:key, at:Number(entry?.last_updated_at)*1000
      });
      if (quote) checkSimTpSl(quote);
    } catch {}
    finally { paperQuoteRequests.delete(key); }
    return getFreshPaperQuote(coin.id);
  })();
  paperQuoteRequests.set(key, request);
  return request;
}

function renderPaperQuote() {
  const ticker = document.getElementById('ptLiveTicker');
  const label = document.getElementById('ptQuoteStatus');
  const value = document.getElementById('ptLivePrice');
  const symbol = document.getElementById('ptLiveSym');
  if (!ticker || !value || !label || !symbol) return;
  const quote = getFreshPaperQuote(ST.coin?.id);
  const status = quote ? (quote.kind === 'stream' ? 'LIVE' : 'RECENT') : 'WAITING FOR PRICE';
  const price = quote ? '$' + fP(quote.price) : '$—';
  if (label.textContent !== status) label.textContent = status;
  if (value.textContent !== price) value.textContent = price;
  symbol.textContent = (ST.coin?.symbol || '').toUpperCase();
  ticker.title = quote ? 'Timestamped quote used for simulated trades only.' : 'Simulated trades wait for a fresh price.';
}

function initPaperTrading(){
  ++paperWalletVersion;
  initPaperReview();
  initPracticeNotes();
  if (!paperQuoteUiTimer) paperQuoteUiTimer = setInterval(() => {
    if (document.hidden) return;
    if (SIM.active) updateSimUI();
    const now = Date.now();
    if (navigator.onLine === false || now - lastPaperTargetPoll < 30000) return;
    lastPaperTargetPoll = now;
    const targets = new Map();
    for (const pos of SIM.positions) {
      if (!pos.coinId || !(pos.tpPrice || pos.slPrice)) continue;
      const last = getFreshPaperQuote(pos.coinId);
      if (!last || now - last.at >= 25000) targets.set(pos.coinId, {id:pos.coinId, symbol:pos.symbol});
    }
    for (const coin of targets.values()) fetchPaperQuote(coin);
  }, 3000);
  try{
    refreshPaperWallet();
    const isMobPT = window.innerWidth <= 768;
    const act = isMobPT
      ? localStorage.getItem('tt_paper_active_mobile')
      : localStorage.getItem('tt_paper_active');
    // Keep chart clean & decluttered by default; auto-open if user enabled it or has active open positions
    const hasOpenPos = Array.isArray(SIM.positions) && SIM.positions.length > 0;
    SIM.active = isMobPT ? (act === '1') : (act === '1' || (act === null && hasOpenPos));
  }catch(e){}
  const bar = document.getElementById('paperTradeBar');
  const btn = document.getElementById('tradeBtn');
  const qBtn = document.getElementById('tradeQuickBtn');
  const navBtn = document.getElementById('navTradeBtn');
  const dtBtn = document.getElementById('dtTrade');
  if(bar){
    bar.classList.toggle('hidden', !SIM.active);
    bar.classList.toggle('show', SIM.active);
    bar.classList.toggle('mobile-open', SIM.active);
    bar.style.display = SIM.active ? 'flex' : 'none';
  }
  if(btn) btn.classList.toggle('on', SIM.active);
  if(qBtn) qBtn.classList.toggle('on', SIM.active);
  if(navBtn) navBtn.classList.toggle('on', SIM.active);
  if(dtBtn) dtBtn.classList.toggle('active', SIM.active);
  const shareBtn = document.getElementById('ptLastShareBtn');
  if(shareBtn && SIM.history && SIM.history.length > 0){
    shareBtn.style.display = 'inline-flex';
    const count = Math.min(3, SIM.history.length);
    shareBtn.textContent = count > 1 ? `📸 Past Cards (${count})` : '📸 Last Card';
  }

  // Auto-subscribe all active positions to LivePriceEngine
  if(Array.isArray(SIM.positions) && SIM.positions.length > 0){
    SIM.positions.forEach(p => {
      const sym = (p.symbol || '').toUpperCase();
      if(sym && window.LivePriceEngine && typeof window.LivePriceEngine.subscribe === 'function'){
        window.LivePriceEngine.subscribe(sym);
      }
    });
  }

  if (!paperLedgerListening) {
    paperLedgerListening = true;
    window.addEventListener('storage', (event) => {
      if (event.key !== PAPER_WALLET_KEY && event.key !== null) return;
      try {
        if (refreshPaperWallet()) renderPaperLedger();
      } catch {}
    });
  }
  updateSimUI();
}

function readPaperWallet(raw) {
  if (raw === null) return {balance:10000, positions:[], history:[]};
  const saved = JSON.parse(raw);
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)
      || !Number.isFinite(saved.balance) || saved.balance < 0) {
    throw new Error('The saved practice wallet needs a valid backup. No changes were made.');
  }
  const validTrade = p => p && typeof p.id === 'string' && p.id.length && typeof p.symbol === 'string'
    && ['long','short'].includes(p.side) && Number.isFinite(p.entryPrice) && p.entryPrice > 0
    && Number.isFinite(p.amountUSD) && p.amountUSD > 0;
  const positions = Array.isArray(saved.positions) ? saved.positions : saved.position ? [saved.position] : [];
  const history = Array.isArray(saved.history) ? saved.history : [];
  const ids = new Set();
  if ([...positions, ...history].some(p => {
    if (!validTrade(p) || ids.has(p.id)) return true;
    ids.add(p.id);
    return false;
  }) || history.some(p => !Number.isFinite(p.pnlUSD) || !Number.isFinite(p.pnlPct)
                         || !Number.isFinite(p.exitPrice) || p.exitPrice <= 0)) {
    throw new Error('The saved practice trades could not be read. Your previous data was not replaced.');
  }
  return {balance:saved.balance, positions, history};
}

function publishPaperWallet(wallet, raw) {
  SIM.balance = wallet.balance;
  SIM.positions = wallet.positions;
  SIM.position = wallet.positions[0] || null;
  SIM.history = wallet.history;
  _lastPnLTrade = SIM.history[SIM.history.length - 1] || null;
  window._lastPnLTrade = _lastPnLTrade;
  paperLoadedRaw = raw;
  ++paperWalletVersion;

}

function refreshPaperWallet(raw = localStorage.getItem(PAPER_WALLET_KEY)) {
  if (raw === paperLoadedRaw) return false;
  publishPaperWallet(readPaperWallet(raw), raw);
  return true;
}

function renderPaperLedger() {
  for (const pos of SIM.positions) window.LivePriceEngine?.subscribe?.(pos.symbol);
  const share = document.getElementById('ptLastShareBtn');
  if (share) {
    const count = Math.min(3, SIM.history.length);
    share.style.display = count ? 'inline-flex' : 'none';
    share.textContent = count > 1 ? `📸 Past Cards (${count})` : '📸 Last Card';
  }
  updateSimUI();
  if (typeof window.renderPortfolioWorkspace === 'function') window.renderPortfolioWorkspace();
  if (document.getElementById('ptHistoryModal')?.classList.contains('hide') === false) openTradeHistoryModal();
  renderChart();
}

async function transactPaperWallet(mutate, {replaceUnreadable=false, remove=false, quiet=false} = {}) {
  if (typeof navigator.locks?.request !== 'function') {
    if (!quiet) showToast('Practice change not saved', 'This browser cannot safely coordinate practice changes across tabs.', 'warn', 4000);
    return {ok:false,storageError:true};
  }
  try {
    return await navigator.locks.request(PAPER_WALLET_KEY, {mode:'exclusive'}, () => {
      const raw = localStorage.getItem(PAPER_WALLET_KEY);
      if (!replaceUnreadable && refreshPaperWallet(raw)) {
        try { renderPaperLedger(); } catch (error) { console.warn('Practice wallet display:', error); }
      }
      const wallet = replaceUnreadable ? {balance:10000, positions:[], history:[]} : readPaperWallet(raw);
      const result = mutate(wallet);
      if (!result) return {ok:false};
      const next = result.wallet || wallet;
      next.history = next.history.slice(-PAPER_HISTORY_LIMIT);
      const serialized = remove ? null : JSON.stringify({...next, position:next.positions[0] || null});
      if (remove) localStorage.removeItem(PAPER_WALLET_KEY);
      else localStorage.setItem(PAPER_WALLET_KEY, serialized);
      publishPaperWallet(next, serialized);
      try { renderPaperLedger(); } catch (error) { console.warn('Practice wallet display:', error); }
      return {ok:true, ...result};
    });
  } catch (error) {
    if (!quiet) showToast('Practice change not saved',
      error?.name === 'QuotaExceededError' ? 'Browser storage is full. Free space, then try again.'
        : error?.message?.startsWith('The saved practice') ? error.message
          : 'This browser could not save the practice wallet. No trade or note was changed.', 'warn', 4500);
    return {ok:false,storageError:true};
  }
}

function syncPaperBeforeReview() {
  try {
    if (refreshPaperWallet()) renderPaperLedger();
    return true;
  } catch (error) {
    showToast('Practice wallet unavailable', error?.message?.startsWith('The saved practice') ? error.message
      : 'Browser storage is unavailable. No practice trade was submitted.', 'warn', 4500);
    return false;
  }
}

function togglePaperTrading(){
  SIM.active = !SIM.active;
  try{
    localStorage.setItem(window.innerWidth <= 768 ? 'tt_paper_active_mobile' : 'tt_paper_active', SIM.active ? '1' : '0');
  }catch(e){}
  const bar = document.getElementById('paperTradeBar');
  const btn = document.getElementById('tradeBtn');
  const qBtn = document.getElementById('tradeQuickBtn');
  const navBtn = document.getElementById('navTradeBtn');
  if(bar){
    bar.classList.toggle('hidden', !SIM.active);
    bar.classList.toggle('show', SIM.active);
    bar.classList.toggle('mobile-open', SIM.active);
    bar.style.display = SIM.active ? 'flex' : 'none';
  }
  if(btn) btn.classList.toggle('on', SIM.active);
  if(qBtn) qBtn.classList.toggle('on', SIM.active);
  if(navBtn) navBtn.classList.toggle('on', SIM.active);
  updateSimUI();
  renderChart();
}

function setPTAmount(val){
  const inp = document.getElementById('ptAmountIn');
  if(!inp) return;
  if(typeof val === 'number'){
    inp.value = val;
  } else if(typeof val === 'string' && val.endsWith('%')){
    const pct = parseInt(val) / 100;
    const bal = Number.isFinite(SIM.balance) ? SIM.balance : 0;
    const calc = Math.floor(bal * pct * 100) / 100;
    inp.value = calc;
  }
}

async function openSimPosition(side, customOpts = null){
  if (paperTicket || paperTicketPending || paperReviewSubmitting || !['long', 'short'].includes(side) || !syncPaperBeforeReview()) return;
  if(!Array.isArray(SIM.positions)){
    SIM.positions = SIM.position ? [SIM.position] : [];
  }

  // Enforce max 3 concurrent paper trade positions
  if(SIM.positions.length >= 3){
    showToast('Position Limit Reached', 'You can hold up to 3 active trades simultaneously. Close an existing position first.', 'warn', 3500);
    return;
  }

  const inp = document.getElementById('ptAmountIn');
  const amount = customOpts?.amountUSD ?? Number(inp?.value ?? 1000);
  if(!Number.isFinite(amount) || amount < 10 || Math.abs(amount - Math.round(amount * 100) / 100) > 1e-10){
    showToast('Trade amount not accepted', 'Enter at least $10 of simulated funds with no more than two decimal places.', 'warn', 3200);
    return;
  }

  if(!Number.isFinite(SIM.balance) || SIM.balance < 10){
    showToast('Insufficient Funds', 'Simulated balance is too low to open a trade. Close a position or reset your wallet to continue.', 'warn', 3500);
    return;
  }
  if(amount > SIM.balance){
    showToast('Insufficient simulated funds', 'Enter an amount no higher than the available balance.', 'warn', 3200);
    return;
  }

  const tpInput=document.getElementById('ptTpIn')?.value||'',slInput=document.getElementById('ptSlIn')?.value||'';
  if((tpInput!==''&&(!Number.isFinite(Number(tpInput))||Number(tpInput)<0.5||Number(tpInput)>500))||
     (slInput!==''&&(!Number.isFinite(Number(slInput))||Number(slInput)<0.5||Number(slInput)>95))){
    showToast('Check your simulated targets','Enter TP between 0.5% and 500% and SL between 0.5% and 95%, or leave blank.','warn');return;
  }
  const order = {
    action:'open',
    coin:{...ST.coin},
    side,
    amount,
    walletVersion:paperWalletVersion,
    walletSnapshot:paperWalletSnapshot(),
    inputStamp:paperFormStamp(),
    tpPrice:customOpts?.tpPrice > 0 ? customOpts.tpPrice : null,
    slPrice:customOpts?.slPrice > 0 ? customOpts.slPrice : null,
    tpPct:Number(document.getElementById('ptTpIn')?.value),
    slPct:Number(document.getElementById('ptSlIn')?.value),
    patternSource:customOpts?.patternSource || null
  };
  await showPaperReview(order);
}

function paperTargetsFor(order, price) {
  let {tpPrice, slPrice, tpPct, slPct, side} = order;
  if(!tpPrice && Number.isFinite(tpPct) && tpPct > 0) {
    tpPrice = side === 'long' ? price * (1 + tpPct/100) : price * (1 - tpPct/100);
  }
  if(!slPrice && Number.isFinite(slPct) && slPct > 0) {
    slPrice = side === 'long' ? price * (1 - slPct/100) : price * (1 + slPct/100);
  }
  if(tpPrice != null && (!Number.isFinite(tpPrice) || tpPrice <= 0 || (side === 'long' ? tpPrice <= price : tpPrice >= price))) tpPrice = null;
  if(slPrice != null && (!Number.isFinite(slPrice) || slPrice <= 0 || (side === 'long' ? slPrice >= price : slPrice <= price))) slPrice = null;
  return {tpPrice, slPrice};
}

async function fillReviewedPaperOpen(ticket) {
  const {coin, side, amount, patternSource} = ticket.order;
  const price = ticket.quote.price;
  const {tpPrice, slPrice} = ticket.targets;
  const qty = amount / price;
  const sym = (coin.symbol || '').toUpperCase();
  const newPos = {
    id: 'pos_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
    coinId: coin.id, symbol: sym, name: coin.name || sym, side, amountUSD:amount,
    entryPrice:price, tpPrice, slPrice, patternSource, qty, timestamp:Date.now()
  };
  const result = await transactPaperWallet(wallet => {
    const issue = paperTicketIssue(ticket);
    if (issue) {
      showToast('Practice trade not submitted', issue.message, 'warn', 4000);
      return null;
    }
    wallet.balance -= amount;
    wallet.positions.unshift(newPos);
    return {};
  });
  if (!result.ok) return false;
  const tpIn = document.getElementById('ptTpIn');
  const slIn = document.getElementById('ptSlIn');
  if(tpIn) tpIn.value = '';
  if(slIn) slIn.value = '';
  const tpslNote = (tpPrice || slPrice)
    ? ` · ${tpPrice ? 'TP $' + fP(tpPrice) : ''}${tpPrice && slPrice ? ' / ' : ''}${slPrice ? 'SL $' + fP(slPrice) : ''}`
    : '';
  showToast(
    (side === 'long' ? '🟢 LONG OPENED' : '🔴 SHORT OPENED'),
    `${side.toUpperCase()} ${qty.toFixed(4)} ${newPos.symbol} @ $${fP(price)} ($${fP(amount)})${tpslNote}`,
    'success',
    3800
  );
  return true;
}

async function checkSimTpSl(quote){
  if (!paperQuoteIsFresh(quote)) return;
  const target = (pos) => {
    if (paperCoinKey(pos.coinId) !== quote.coinId || quote.at < pos.timestamp) return null;
    const tp = pos.tpPrice > 0 && (pos.side === 'long' ? quote.price >= pos.tpPrice : quote.price <= pos.tpPrice);
    if (tp) return {tp:true,target:pos.tpPrice};
    const sl = pos.slPrice > 0 && (pos.side === 'long' ? quote.price <= pos.slPrice : quote.price >= pos.slPrice);
    return sl ? {tp:false,target:pos.slPrice} : null;
  };
  if (!SIM.positions.some(target)) return; // Only queue a lock after a target is actually crossed.
  const settled = await transactPaperWallet(wallet => {
    if (!paperQuoteIsFresh(quote)) return null;
    const triggered = [];
    for (const pos of [...wallet.positions]) {
      const hit = target(pos);
      if (!hit) continue;
      triggered.push({...hit, record:settlePaperTrade(wallet, pos, quote.price)});
    }
    return triggered.length ? {triggered} : null;
  }, {quiet:true});
  if (!settled.ok) {
    if (settled.storageError && Date.now() - paperLastAutoSaveWarning > 30000) {
      paperLastAutoSaveWarning = Date.now();
      showToast('Automatic practice close not saved', 'Browser storage was unavailable. The position is still open.', 'warn', 4500);
    }
    return;
  }
  for (const {record,tp,target} of settled.triggered) {
    showToast(
      tp ? `🎯 TAKE PROFIT HIT (${record.symbol})` : `🛑 STOP LOSS TRIGGERED (${record.symbol})`,
      `Auto-closed at $${fP(quote.price)} (target $${fP(target)}). Balance: $${fP(SIM.balance)}`,
      tp ? 'success' : 'warn', 4500
    );
    if (typeof playAlertDing === 'function') playAlertDing();
  }
}
window.checkSimTpSl = checkSimTpSl;

async function closeSimPosition(posId){
  if (paperTicket || paperTicketPending || paperReviewSubmitting || !syncPaperBeforeReview()) return;
  const pos = (SIM.positions || []).find(p => p.id === posId);
  if (!pos) return;
  await showPaperReview({
    action:'close',
    coin:{id:pos.coinId, name:pos.name, symbol:pos.symbol},
    side:pos.side,
    amount:pos.amountUSD,
    position:pos,
    positionStamp:paperPositionStamp(pos),
    walletVersion:paperWalletVersion,
    walletSnapshot:paperWalletSnapshot()
  });
}

function paperFormStamp() {
  return JSON.stringify(['ptAmountIn','ptTpIn','ptSlIn'].map(id=>document.getElementById(id)?.value ?? ''));
}

function paperWalletSnapshot() {
  try { return localStorage.getItem('tt_paper_wallet'); }
  catch { return undefined; }
}

function paperPositionStamp(pos) {
  return JSON.stringify([pos.id,pos.coinId,pos.side,pos.qty,pos.entryPrice,pos.amountUSD,pos.tpPrice,pos.slPrice]);
}

function paperOrderIssue(order) {
  if (order.walletVersion !== paperWalletVersion || paperLoadedRaw !== order.walletSnapshot
      || paperWalletSnapshot() !== order.walletSnapshot) {
    return 'The virtual wallet changed. Cancel this review and start again.';
  }
  if (order.action === 'open') {
    if (ST.coin?.id !== order.coin.id || paperFormStamp() !== order.inputStamp) return 'The coin or inputs changed. Cancel this review and start again.';
    if (!Number.isFinite(SIM.balance) || SIM.positions.length >= 3 || order.amount > SIM.balance) {
      return 'The virtual balance or open-position limit changed. Cancel this review and start again.';
    }
  } else if (!SIM.positions.includes(order.position) || paperPositionStamp(order.position) !== order.positionStamp) {
    return 'This position is no longer open or changed. Cancel this review and start again.';
  }
  return '';
}

function paperTicketIssue(ticket) {
  const orderIssue = paperOrderIssue(ticket.order);
  if (orderIssue) return {message:orderIssue, refresh:false};
  if(ticket.order.action==='open'&&
      ((ticket.order.tpPrice||ticket.order.tpPct>0)&&!ticket.targets?.tpPrice ||
       (ticket.order.slPrice||ticket.order.slPct>0)&&!ticket.targets?.slPrice)){
    return {message:'A requested target is not valid for this side and quote. Cancel and review the target settings.',refresh:false};
  }
  if(ticket.order.action==='open'&&!Number.isFinite(ticket.order.amount/ticket.quote.price))return {message:'Virtual units exceed a safe numeric range. Reduce the amount.',refresh:false};
  const latest = getFreshPaperQuote(ticket.order.coin.id);
  if (!paperQuoteIsFresh(ticket.quote) || !latest) return {message:'This quote is no longer fresh. Review a new quote to continue.', refresh:true};
  if (Math.abs(latest.price / ticket.quote.price - 1) + Number.EPSILON >= PAPER_REVIEW_MOVE) {
    return {message:'The price moved by at least 0.5%. Review the new quote before confirming.', refresh:true};
  }
  return null;
}

function setPaperReviewText(id, value) {
  const node = document.getElementById(id);
  if (node && node.textContent !== value) node.textContent = value;
}

function formatReviewedPrice(price) {
  const str = price.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:20});
  return Number(str.replace(/,/g, '')) === price ? str : String(price);
}

function practiceRiskPlan(order,price,targets) {
  if(order.action!=='open'||!Number.isFinite(price)||price<=0)return null;
  const pos={side:order.side,entryPrice:price,amountUSD:order.amount};
  const stop=targets?.slPrice?Math.abs(Math.min(0,paperCloseAmounts(pos,targets.slPrice).pnlUSD)):null;
  const target=targets?.tpPrice?Math.max(0,paperCloseAmounts(pos,targets.tpPrice).pnlUSD):null;
  return {maximum:order.amount,stop,target,ratio:stop>0&&target!==null?target/stop:null};
}

function renderPaperTicket() {
  const ticket = paperTicket;
  if (!ticket) return;
  const {order, quote, targets} = ticket;
  const units = order.action === 'open' ? order.amount / quote.price : order.position.amountUSD / order.position.entryPrice;
  const action = order.action === 'open' ? 'Open' : 'Close';
  const side = order.side === 'short' ? 'short' : 'long';
  const symbol = (order.coin.symbol || '').toUpperCase();
  const name = order.coin.name && order.coin.name !== symbol ? `${order.coin.name} (${symbol})` : symbol;
  const age = Math.max(0, Math.floor((Date.now() - quote.at) / 1000));
  const issue = paperTicketIssue(ticket);
  setPaperReviewText('paperReviewSide', `${action} ${side} · ${name}`);
  setPaperReviewText('paperReviewAmountLabel', order.action === 'open' ? 'Virtual amount' : 'Virtual funds returned');
  const returned = order.action === 'close' ? paperCloseAmounts(order.position, quote.price).returnTotal : order.amount;
  setPaperReviewText('paperReviewAmount', '$' + fP(returned));
  setPaperReviewText('paperReviewPrice', '$' + formatReviewedPrice(quote.price));
  setPaperReviewText('paperReviewSource', `${quote.source} · ${age}s ago`);
  setPaperReviewText('paperReviewUnits', `${Number(units).toLocaleString('en-US', {maximumSignificantDigits:10})} ${symbol}`);
  const settings = order.action === 'close'
    ? 'Closes the full simulated position.'
    : [targets.tpPrice ? 'Take profit at $' + fP(targets.tpPrice) : '', targets.slPrice ? 'Stop loss at $' + fP(targets.slPrice) : ''].filter(Boolean).join(' · ') || 'No automatic close targets.';
  setPaperReviewText('paperReviewTargets', settings);
  const plan=practiceRiskPlan(order,quote.price,targets);
  document.getElementById('paperPlanRisk').hidden=!plan;
  setPaperReviewText('paperReviewTitle',plan?'Practice trade planner':'Review simulated close');
  if(plan){
    setPaperReviewText('paperPlanMaxLoss','$'+fP(plan.maximum));
    setPaperReviewText('paperPlanStop',plan.stop===null?'No stop set':'−$'+fP(plan.stop));
    setPaperReviewText('paperPlanTarget',plan.target===null?'No target set':'+$'+fP(plan.target));
    setPaperReviewText('paperPlanRatio',plan.ratio===null?'Set both targets to compare':Number(plan.ratio.toFixed(2))+':1 estimated');
  }
  setPaperReviewText('paperReviewStatus', ticket.loading ? 'Checking for a new quote…' : issue?.message || ticket.note || '');
  document.getElementById('paperReviewConfirm').disabled = !!issue || ticket.loading;
  const refresh = document.getElementById('paperReviewRefresh');
  refresh.hidden = !issue?.refresh;
  refresh.disabled = !!ticket.loading;
}

function makePaperTicket(order, quote, note = '') {
  return {order, quote, note, loading:false, targets:order.action === 'open' ? paperTargetsFor(order, quote.price) : null};
}

async function showPaperReview(order) {
  if (paperTicket || paperTicketPending) return;
  const dialog = document.getElementById('paperReviewDialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  paperTicketPending = true;
  try {
    if (!getFreshPaperQuote(order.coin.id)) await fetchPaperQuote(order.coin, false);
    const issue = paperOrderIssue(order);
    if (issue) {
      showToast('Paper trade not submitted', issue, 'warn', 4000);
      return;
    }
    const quote = getFreshPaperQuote(order.coin.id);
    if (!quote) {
      renderPaperQuote();
      showToast(order.action === 'open' ? 'Trade not placed' : 'Position left open', 'A fresh price for this coin is unavailable. Try again when a recent quote is available.', 'warn', 4000);
      return;
    }
    paperTicket = makePaperTicket(order, quote);
    renderPaperTicket();
    dialog.showModal();
  } finally { paperTicketPending = false; }
}

function clearPaperReview() {
  paperTicket = null;
  const dialog = document.getElementById('paperReviewDialog');
  if (dialog?.open) dialog.close();
}

async function refreshPaperReview() {
  const held = paperTicket;
  if (!held || held.loading || !paperTicketIssue(held)?.refresh) return;
  held.loading = true;
  held.note = '';
  renderPaperTicket();
  await fetchPaperQuote(held.order.coin, false);
  if (paperTicket !== held) return;
  held.loading = false;
  const latest = getFreshPaperQuote(held.order.coin.id);
  if (paperOrderIssue(held.order)) {
    renderPaperTicket();
    return;
  }
  if (latest && latest.at > held.quote.at) {
    paperTicket = makePaperTicket(held.order, latest, 'Quote updated. Check these details before confirming.');
  } else {
    held.note = 'A newer price is not available yet. Nothing was submitted.';
  }
  renderPaperTicket();
  if (paperTicket !== held) document.getElementById('paperReviewCancel')?.focus();
}

async function confirmPaperReview() {
  const ticket = paperTicket;
  if (!ticket || ticket.loading || paperReviewSubmitting) return;
  ticket.note = '';
  if (paperTicketIssue(ticket)) {
    renderPaperTicket();
    return;
  }
  // Consume the draft before any UI or wallet effects. A second click cannot replay it.
  paperReviewSubmitting = true;
  clearPaperReview();
  try {
    if (ticket.order.action === 'open') await fillReviewedPaperOpen(ticket);
    else await finalizePaperClose(ticket.order.position.id, ticket.quote, ticket);
  } finally {
    paperReviewSubmitting = false;
  }
}

function initPaperReview() {
  const dialog = document.getElementById('paperReviewDialog');
  if (!dialog || dialog.dataset.bound) return;
  dialog.dataset.bound = 'true';
  // The native dialog handles Tab/Escape above any already-open history modal.
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key === 'Escape') event.stopPropagation();
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    clearPaperReview();
  });
  document.getElementById('paperReviewConfirm').addEventListener('click', confirmPaperReview);
  document.getElementById('paperReviewCancel').addEventListener('click', clearPaperReview);
  document.getElementById('paperReviewRefresh').addEventListener('click', refreshPaperReview);
  setInterval(() => { if (dialog.open) renderPaperTicket(); }, 1000);
}

function paperCloseAmounts(pos, exitPrice) {
  const pnlPct = Math.max(-100, pos.side === 'long'
    ? ((exitPrice - pos.entryPrice) / pos.entryPrice) * 100
    : ((pos.entryPrice - exitPrice) / pos.entryPrice) * 100);
  const pnlUSD = (pnlPct / 100) * pos.amountUSD;
  return {pnlPct, pnlUSD, returnTotal: Math.max(0, pos.amountUSD + pnlUSD)};
}

function paperMark(pos) {
  const quote = getFreshPaperQuote(pos.coinId);
  const price = quote?.price || pos.entryPrice;
  return {price, quote, ...paperCloseAmounts(pos, price)};
}

function settlePaperTrade(wallet, pos, exitPrice) {
  const {pnlPct,pnlUSD,returnTotal} = paperCloseAmounts(pos, exitPrice);
  const record = {...pos, exitPrice, exitTime:Date.now(), pnlPct, pnlUSD};
  wallet.balance += returnTotal;
  wallet.history.push(record);
  wallet.positions = wallet.positions.filter(p => p.id !== pos.id);
  return record;
}

async function finalizePaperClose(posId, quote, reviewed) {
  const result = await transactPaperWallet(wallet => {
    const pos = wallet.positions.find(p => p.id === posId);
    const issue = paperTicketIssue(reviewed);
    if (issue || !pos || paperCoinKey(pos.coinId) !== quote.coinId || reviewed.quote !== quote) {
      showToast('Practice trade not submitted', issue?.message || 'This practice position is no longer open.', 'warn', 4000);
      return null;
    }
    return {record:settlePaperTrade(wallet, pos, quote.price)};
  });
  if (!result.ok) return false;
  const tradeRecord = result.record;
  const {pnlPct,pnlUSD} = tradeRecord;
  showToast(pnlUSD > 0 ? '🎉 PROFIT CLOSED! Flex Card Ready' : pnlUSD === 0 ? 'Practice trade closed at break-even' : '🛑 TRADE CLOSED',
    `${tradeRecord.symbol} PnL: ${pnlUSD >= 0 ? '+' : '-'}$${fP(Math.abs(pnlUSD))} (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%) · Balance: $${fP(SIM.balance)}`,
    pnlUSD >= 0 ? 'success' : 'warn', 3500);
  if (pnlUSD > 0) setTimeout(() => {
    if (SIM.history.some(t => t.id === tradeRecord.id)) openPnLModal(tradeRecord);
  }, 750);
  return true;
}

async function resetSimWallet() {
  if (!confirm('Start a new practice account? This removes all open positions, closed trades, and journal notes, then restores $10,000 in virtual cash.')) return;
  const result = await transactPaperWallet(() => ({wallet:{balance:10000,positions:[],history:[]}}), {replaceUnreadable:true});
  if (result.ok) showToast('↺ Practice wallet reset', 'New ledger started with $10,000 in virtual cash.', 'info', 2500);
}

let paperNote = null;

function openPracticeNote(id) {
  if (!syncPaperBeforeReview() || paperNote?.saving) return;
  const trade = [...SIM.positions, ...SIM.history].find(p => p.id === id);
  const dialog = document.getElementById('practiceNoteDialog');
  if (!trade || !dialog || dialog.open) return;
  const previous = typeof trade.practiceNote === 'string' ? trade.practiceNote.slice(0,1000) : '';
  const input = document.getElementById('practiceNoteText');
  paperNote = {id, previous, saving:false};
  document.getElementById('practiceNoteTrade').textContent = trade.symbol + ' · ' + (trade.side === 'short' ? 'Short' : 'Long');
  document.getElementById('practiceNoteStatus').textContent = '';
  input.value = previous;
  dialog.showModal();
  input.focus();
}

async function savePracticeNote() {
  const note = paperNote;
  if (!note || note.saving) return;
  const status = document.getElementById('practiceNoteStatus');
  const input = document.getElementById('practiceNoteText');
  const save = document.getElementById('practiceNoteSave');
  const close = document.getElementById('practiceNoteClose');
  note.saving = true;
  save.disabled = close.disabled = true;
  input.readOnly = true;
  const value = input.value.trim().slice(0,1000);
  let rejected = '';
  const result = await transactPaperWallet(wallet => {
    const trade = [...wallet.positions, ...wallet.history].find(p => p.id === note.id);
    if (!trade) {
      rejected = 'This trade is no longer in your practice wallet.';
      return null;
    }
    if ((trade.practiceNote || '') !== note.previous) {
      rejected = 'This note changed in another tab. Copy these edits, then reopen the latest note.';
      return null;
    }
    if (value) trade.practiceNote = value;
    else delete trade.practiceNote;
    return {};
  }, {quiet:true});
  note.saving = false;
  save.disabled = close.disabled = false;
  input.readOnly = false;
  if (!result.ok) {
    status.textContent = rejected || 'Note not saved. Browser storage is unavailable. You can still copy your note.';
    return;
  }
  note.previous = value;
  status.textContent = value ? 'Saved on this browser.' : 'Note removed from this browser.';
}

function initPracticeNotes() {
  const dialog = document.getElementById('practiceNoteDialog');
  if (!dialog || dialog.dataset.bound) return;
  dialog.dataset.bound = '1';
  document.getElementById('practiceNoteSave').addEventListener('click', savePracticeNote);
  document.getElementById('practiceNoteClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key === 'Escape') event.stopPropagation();
  });
  dialog.addEventListener('cancel', event => { if (paperNote?.saving) event.preventDefault(); });
  dialog.addEventListener('close', () => {
    const id = paperNote?.id;
    paperNote = null;
    const row = [...document.querySelectorAll('[data-practice-note-id]')].find(el => el.dataset.practiceNoteId === id);
    row?.focus();
  });
}

async function restorePaperBackup(backup) {
  const wallet = readPaperWallet(JSON.stringify(backup));
  return (await transactPaperWallet(() => ({wallet}), {replaceUnreadable:true})).ok;
}

function getDailyStreak() {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const lastDay = localStorage.getItem('tt_last_streak_day');
    let streak = parseInt(localStorage.getItem('tt_streak_count') || '1', 10);
    if (!lastDay) {
      localStorage.setItem('tt_last_streak_day', todayStr);
      localStorage.setItem('tt_streak_count', '1');
      return 1;
    }
    if (lastDay === todayStr) {
      return streak;
    }
    const lastDate = new Date(lastDay);
    const todayDate = new Date(todayStr);
    const diffDays = Math.round((todayDate - lastDate) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak += 1;
      localStorage.setItem('tt_streak_count', String(streak));
      localStorage.setItem('tt_last_streak_day', todayStr);
    } else if (diffDays > 1) {
      streak = 1;
      localStorage.setItem('tt_streak_count', '1');
      localStorage.setItem('tt_last_streak_day', todayStr);
    }
    return streak;
  } catch(e) {
    return 1;
  }
}

function filterWatchlistSector(btn, sector) {
  document.querySelectorAll('.sector-chip').forEach(c => c.classList.remove('active'));
  if(btn) btn.classList.add('active');
  const catMap = {
    'all': '',
    'ai': 'artificial-intelligence',
    'meme': 'meme-token',
    'solana': 'solana-ecosystem',
    'cardano': 'cardano-ecosystem',
    'l1': 'layer-1',
    'defi': 'decentralized-finance-defi'
  };
  if(sector === 'all') {
    ST.mb.cat = '';
    return;
  }
  const cat = catMap[sector] || '';
  if(typeof window.openMarketsWithCat === 'function'){
    window.openMarketsWithCat(cat);
    return;
  }
  if(typeof openModal === 'function') openModal(true);
  const catBtn = Array.from(document.querySelectorAll('.m-cats .mc')).find(b => b.getAttribute('onclick')?.includes(cat));
  if(catBtn && typeof setMCat === 'function') setMCat(catBtn, cat);
  else if(typeof fetchModal === 'function') fetchModal();
}

function paperOutcomeStats(history) {
  const wins=history.filter(t=>t.pnlUSD>0).length;
  const losses=history.filter(t=>t.pnlUSD<0).length;
  const flat=history.length-wins-losses;
  return {wins,losses,flat,winRate:history.length?wins/history.length*100:0};
}
function openTradeHistoryModal(){
  const modal = document.getElementById('ptHistoryModal');
  const statsEl = document.getElementById('ptHistStats');
  const listEl = document.getElementById('ptHistList');
  if(!modal || !statsEl || !listEl) return;

  const history = Array.isArray(SIM.history) ? SIM.history : [];
  const openPos = Array.isArray(SIM.positions) ? SIM.positions : [];
  const {winRate, wins, losses, flat} = paperOutcomeStats(history);
  const realized = history.reduce((a, b) => a + (b.pnlUSD || 0), 0);
  const openEquity = openPos.reduce((sum, p) => sum + paperMark(p).returnTotal, 0);
  const totalEquity = (SIM.balance || 0) + openEquity;
  const totalReturnPct = ((totalEquity - 10000) / 10000) * 100;

  statsEl.innerHTML = `
    <div class="tt-stat"><div class="tt-st-l">PORTFOLIO</div><div class="tt-st-v">$${fP(totalEquity)}</div></div>
    <div class="tt-stat"><div class="tt-st-l">NET RETURN</div><div class="tt-st-v ${totalReturnPct>=0?'pos':'neg'}">${totalReturnPct>=0?'+':''}${totalReturnPct.toFixed(1)}%</div></div>
    <div class="tt-stat"><div class="tt-st-l">WIN RATE</div><div class="tt-st-v">${history.length ? Math.round(winRate)+'%' : '—'}</div><div class="tt-st-l">${wins}W · ${losses}L · ${flat} flat</div></div>
    <div class="tt-stat"><div class="tt-st-l">REALIZED PNL</div><div class="tt-st-v ${realized>=0?'pos':'neg'}">${realized>=0?'+':'-'}$${fP(Math.abs(realized))}</div></div>
  `;

  if(!history.length && !openPos.length){
    listEl.innerHTML = `<div class="pt-hist-empty">No paper trades yet! Open a simulated <strong>Long</strong> or <strong>Short</strong> on any coin to test strategies risk-free with your $10,000 paper account.</div>`;
  } else {
    let html = '';
    if(openPos.length){
      html += `<div class="pt-hist-sub">ACTIVE POSITIONS (${openPos.length})</div>`;
      html += openPos.map(p => {
        const {pnlPct:pct,pnlUSD:usd} = paperMark(p);
        return `<div class="pt-hist-row">
          <div class="pt-hr-left"><span class="pt-hr-side ${p.side==='short'?'short':'long'}">${escHtml((p.side||'long').toUpperCase())}</span><strong>${escHtml(p.symbol)}</strong> <span class="pt-hr-meta">$${fP(p.amountUSD)} @ $${fP(p.entryPrice)}</span></div>
          <div class="pt-hr-right"><span class="${usd>=0?'pos':'neg'}">${usd>=0?'+':'-'}$${fP(Math.abs(usd))} (${pct>=0?'+':''}${pct.toFixed(2)}%)</span><button class="pt-hr-close" onclick="closeSimPosition('${escJs(p.id)}')">Review close</button></div>
        </div>`;
      }).join('');
    }
    if(history.length){
      html += `<div class="pt-hist-sub" style="margin-top:6px;">CLOSED TRADES (${history.length})</div>`;
      html += history.slice().reverse().map(t => {
        const dt = t.exitTime ? new Date(t.exitTime).toLocaleDateString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : '';
        const win = (t.pnlUSD || 0) >= 0;
        return `<div class="pt-hist-row">
          <div class="pt-hr-left"><span class="pt-hr-side ${t.side==='short'?'short':'long'}">${escHtml((t.side||'long').toUpperCase())}</span><strong>${escHtml(t.symbol)}</strong> <span class="pt-hr-meta">$${fP(t.entryPrice)} → $${fP(t.exitPrice)} · ${escHtml(dt)}</span></div>
          <div class="pt-hr-right"><span class="${win?'pos':'neg'}">${win?'+':'-'}$${fP(Math.abs(t.pnlUSD||0))} (${(t.pnlPct||0)>=0?'+':''}${(t.pnlPct||0).toFixed(2)}%)</span><button class="pt-hr-card" onclick="closeTradeHistoryModal();openPnLModalById('${escJs(t.id)}');">📸</button></div>
        </div>`;
      }).join('');
    }
    listEl.innerHTML = html;
  }
  modal.classList.remove('hide');
  listEl.scrollTop = 0;
}
function closeTradeHistoryModal(){
  document.getElementById('ptHistoryModal')?.classList.add('hide');
}

function updateSimUI(){
  const balEl = document.getElementById('ptBalance');
  if(balEl) balEl.textContent = '$' + fP(SIM.balance);

  const streakEl = document.getElementById('ptStreakVal');
  if(streakEl){
    const s = getDailyStreak();
    streakEl.textContent = s > 1 ? `${s}-Day Streak` : '1-Day Streak';
  }

  renderPaperQuote();

  const wrap = document.getElementById('ptPositionsWrap');
  const legacyCard = document.getElementById('ptPosCard');
  const positions = (SIM.positions && Array.isArray(SIM.positions)) ? SIM.positions : (SIM.position ? [SIM.position] : []);

  if(wrap){
    if(!positions.length){
      wrap.innerHTML = '';
      return;
    }

    // 1. Remove cards for positions that are no longer active
    const activeIds = new Set(positions.map(p => p.id));
    Array.from(wrap.children).forEach(child => {
      const cardId = child.getAttribute('data-id');
      if(!activeIds.has(cardId)){
        child.remove();
      }
    });

    // 2. Insert new cards or update existing cards in-place without destroying DOM nodes
    positions.forEach((pos, index) => {
      const {price:curPrice, quote, pnlPct, pnlUSD} = paperMark(pos);
      const isProfit = pnlUSD >= 0;

      let card = wrap.querySelector(`.pt-pos-card[data-id="${pos.id}"]`);
      if(!card){
        card = document.createElement('div');
        card.className = 'pt-pos-card';
        card.id = `ptCard_${pos.id}`;
        card.setAttribute('data-id', pos.id);
        const tpslHtml = (pos.tpPrice || pos.slPrice)
          ? `<span class="pt-tpsl-tags">${pos.tpPrice ? `<span class="pt-tp-tag">TP $${fP(pos.tpPrice)}</span>` : ''}${pos.slPrice ? `<span class="pt-sl-tag">SL $${fP(pos.slPrice)}</span>` : ''}</span>`
          : '';
        card.innerHTML = `
          <span class="pt-pos-side ${pos.side==='short'?'short':'long'}">${escHtml((pos.side||'long').toUpperCase())}</span>
          <div style="display:flex;flex-direction:column;gap:1px;">
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="pt-pos-info" style="font-size:.65rem;color:var(--text3);">${escHtml(pos.symbol)} @ $${fP(pos.entryPrice)}</span>
              <span class="pt-pos-now" style="font-size:.65rem;color:#7DB0FF;font-weight:700;">${quote ? 'NOW' : 'ENTRY (no fresh price)'}: $${fP(curPrice)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="pt-pnl ${isProfit ? 'pos' : 'neg'}">${fPnL(pnlUSD, pnlPct)}</span>
              ${tpslHtml}
            </div>
          </div>
          <button type="button" class="pt-btn-close" onclick="closeSimPosition('${escJs(pos.id)}')" title="Review closing this simulated position">✕ Close</button>
          <button type="button" class="pt-btn-share" onclick="openPnLModalById('${escJs(pos.id)}')" title="Share PnL card">📸</button>
        `;
        const refNode = wrap.children[index] || null;
        wrap.insertBefore(card, refNode);
      } else {
        const nowEl = card.querySelector('.pt-pos-now');
        if(nowEl) nowEl.textContent = `${quote ? 'NOW' : 'ENTRY (no fresh price)'}: $${fP(curPrice)}`;
        const pnlEl = card.querySelector('.pt-pnl');
        if(pnlEl){
          pnlEl.className = `pt-pnl ${isProfit ? 'pos' : 'neg'}`;
          pnlEl.textContent = fPnL(pnlUSD, pnlPct);
        }
      }
    });
    return;
  }

  // Fallback for legacy static card
  if(!legacyCard) return;
  if(!positions.length){
    legacyCard.style.display = 'none';
    return;
  }
  legacyCard.style.display = 'flex';
  const pos = positions[0];
  const sideEl = document.getElementById('ptPosSide');
  const infoEl = document.getElementById('ptPosInfo');
  const nowEl  = document.getElementById('ptPosNow');
  const pnlEl  = document.getElementById('ptPosPnL');

  if(sideEl){
    sideEl.className = 'pt-pos-side ' + pos.side;
    sideEl.textContent = pos.side.toUpperCase();
  }

  const {price:curPrice, quote, pnlPct, pnlUSD} = paperMark(pos);

  if(infoEl) infoEl.textContent = `${pos.symbol} @ $${fP(pos.entryPrice)}`;
  if(nowEl) nowEl.textContent = `${quote ? 'NOW' : 'ENTRY (no fresh price)'}: $${fP(curPrice)}`;
  if(pnlEl){
    pnlEl.className = 'pt-pnl ' + (pnlUSD >= 0 ? 'pos' : 'neg');
    pnlEl.textContent = fPnL(pnlUSD, pnlPct);
  }
}

function openPnLModalById(posId){
  const positions = (SIM.positions && Array.isArray(SIM.positions)) ? SIM.positions : (SIM.position ? [SIM.position] : []);
  const pos = positions.find(p => p.id === posId);
  if(pos){
    const {price:curPrice, pnlPct, pnlUSD} = paperMark(pos);
    openPnLModal({
      ...pos,
      exitPrice: curPrice,
      pnlPct,
      pnlUSD
    });
    return;
  }
  const history = Array.isArray(SIM.history) ? SIM.history : [];
  const closedTrade = history.find(t => t.id === posId);
  if(closedTrade){
    openPnLModal(closedTrade);
    return;
  }
  openPnLModal();
}

function renderSimOverlay(ctx, vis, toX, toY, pH, PAD_L, PAD_R, W){
  const positions = (SIM.positions && Array.isArray(SIM.positions) && SIM.positions.length) ? SIM.positions : (SIM.position ? [SIM.position] : []);
  if(!positions.length || !vis.length) return;

  const curCoinId = ST.coin ? ST.coin.id : null;
  const curSym = (ST.coin && ST.coin.symbol ? ST.coin.symbol : '').toUpperCase();
  const matching = positions.filter(p => p.coinId ? p.coinId === curCoinId : (p.symbol || '').toUpperCase() === curSym);
  if(!matching.length) return;

  const lastC = vis[vis.length - 1];

  matching.forEach((pos, idx) => {
    const y = toY(pos.entryPrice);
    if(y < 0 || y > pH) return;

    const pnlPct = pos.side === 'long'
      ? ((lastC.c - pos.entryPrice) / pos.entryPrice) * 100
      : ((pos.entryPrice - lastC.c) / pos.entryPrice) * 100;
    const pnlUSD = (pnlPct / 100) * pos.amountUSD;
    const isPos = pnlUSD >= 0;
    const col = pos.side === 'long' ? '#3FB950' : '#F05252';

    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(PAD_L, y);
    ctx.lineTo(W - PAD_R, y);
    ctx.stroke();
    ctx.setLineDash([]);

    const tag = `${pos.side === 'long' ? '🟢 LONG' : '🔴 SHORT'} $${fP(pos.entryPrice)} | ${isPos ? '+' : ''}${pnlPct.toFixed(1)}%`;
    ctx.font = 'bold 9px ui-monospace';
    const tw = ctx.measureText(tag).width;
    const bw = tw + 14, bh = 18;
    const bx = W - PAD_R - bw - 4 - (idx * 14);

    ctx.fillStyle = pos.side === 'long' ? 'rgba(63,185,80,.22)' : 'rgba(240,82,82,.22)';
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(bx, y - bh/2, bw, bh, 3);
    else ctx.rect(bx, y - bh/2, bw, bh);
    ctx.fill();

    ctx.strokeStyle = col;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(bx, y - bh/2, bw, bh, 3);
    else ctx.rect(bx, y - bh/2, bw, bh);
    ctx.stroke();

    ctx.fillStyle = (lm || document.documentElement.getAttribute('data-theme') === 'light') ? '#0a1020' : '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(tag, bx + bw/2, y + 3.5);

    // Optional Auto Take-Profit & Stop-Loss horizontal lines
    const drawLimitLine = (lvlPrice, label, lineCol) => {
      if(!lvlPrice || lvlPrice <= 0) return;
      const ly = toY(lvlPrice);
      if(ly < 4 || ly > pH - 18) return;
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(PAD_L, ly);
      ctx.lineTo(W - PAD_R, ly);
      ctx.stroke();
      ctx.setLineDash([]);
      const lt = `${label} $${fP(lvlPrice)}`;
      ctx.font = 'bold 8.5px ui-monospace';
      const ltw = ctx.measureText(lt).width + 10;
      const lbx = PAD_L + 6;
      ctx.fillStyle = (lm || document.documentElement.getAttribute('data-theme') === 'light') ? 'rgba(255,255,255,.92)' : 'rgba(6,10,20,.88)';
      ctx.fillRect(lbx, ly - 8, ltw, 15);
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1;
      ctx.strokeRect(lbx, ly - 8, ltw, 15);
      ctx.fillStyle = lineCol;
      ctx.textAlign = 'left';
      ctx.fillText(lt, lbx + 5, ly + 2.5);
    };
    const isLt = (lm || document.documentElement.getAttribute('data-theme') === 'light');
    drawLimitLine(pos.tpPrice, '🎯 TP', isLt ? '#059669' : '#3FB950');
    drawLimitLine(pos.slPrice, '🛑 SL', isLt ? '#e11d48' : '#F05252');
    ctx.restore();
  });
}

/* ══════════════════ CYBERPUNK PNL SHARE CARD GENERATOR ══════════════════ */
let _lastPnLTrade = null;
let _pnlCardList = [];
let _activePnLCardIndex = 0;

function openPnLModal(trade){
  const history = (SIM && Array.isArray(SIM.history)) ? SIM.history : [];
  const pastClosed = history.slice(-3).reverse();

  if(trade){
    const others = pastClosed.filter(t => t.id !== trade.id);
    _pnlCardList = [trade, ...others].slice(0, 3);
  } else if(pastClosed.length > 0){
    _pnlCardList = pastClosed;
  } else if(SIM.positions && SIM.positions.length > 0){
    _pnlCardList = SIM.positions.slice(0, 3).map(pos => {
      const {price:curP, pnlPct, pnlUSD} = paperMark(pos);
      return {
        ...pos,
        exitPrice: curP,
        pnlPct,
        pnlUSD
      };
    });
  } else {
    _pnlCardList = [{
      symbol: (ST.coin.symbol || 'BTC').toUpperCase(),
      name: ST.coin.name || 'Bitcoin',
      side: 'long',
      entryPrice: ST.coin.price || 84200,
      exitPrice: (ST.coin.price || 84200) * 1.054,
      pnlPct: 5.4,
      pnlUSD: 54.00,
      amountUSD: 1000
    }];
  }

  _activePnLCardIndex = 0;
  _lastPnLTrade = _pnlCardList[0];

  const modal = document.getElementById('pnlModal');
  if(!modal) return;

  renderPnLModalTabs();
  renderActivePnLCard();

  modal.classList.remove('hide');
  const body = modal.querySelector('.pnl-body');
  if(body) body.scrollTop = 0;
}

function selectPnLCard(index){
  if(index < 0 || index >= _pnlCardList.length) return;
  _activePnLCardIndex = index;
  _lastPnLTrade = _pnlCardList[index];
  renderPnLModalTabs();
  renderActivePnLCard();
}

function renderPnLModalTabs(){
  const nav = document.getElementById('pnlTabsBar');
  if(!nav) return;
  if(!_pnlCardList || _pnlCardList.length <= 1){
    nav.style.display = 'none';
    return;
  }
  nav.style.display = 'flex';
  nav.innerHTML = _pnlCardList.map((t, i) => {
    const isAct = i === _activePnLCardIndex;
    const usdVal = t.pnlUSD || 0;
    const pctVal = t.pnlPct || 0;
    const isProfit = usdVal >= 0;
    const pnlStr = `${isProfit ? '+' : '-'}$${fP(Math.abs(usdVal))} (${pctVal >= 0 ? '+' : ''}${pctVal.toFixed(2)}%)`;
    return `
      <button type="button" class="pnl-tab ${isAct ? 'active' : ''}" onclick="selectPnLCard(${i})" title="View Past Card #${i+1}">
        <span class="pnl-tab-idx">#${i+1}</span>
        <span class="pnl-tab-side ${t.side === 'short' ? 'short' : 'long'}">${escHtml((t.side || 'long').toUpperCase())}</span>
        <span class="pnl-tab-sym">${escHtml(t.symbol || 'BTC')}</span>
        <span class="pnl-tab-pnl ${isProfit ? 'pos' : 'neg'}">${pnlStr}</span>
      </button>
    `;
  }).join('');
}

function renderActivePnLCard(){
  const canvas = document.getElementById('pnlCardCanvas');
  if(!canvas) return;
  const trade = _pnlCardList[_activePnLCardIndex] || _lastPnLTrade;
  if(trade) drawPnLCard(canvas, trade);
}

function closePnLModal(){
  document.getElementById('pnlModal')?.classList.add('hide');
}

function drawPnLCard(canvas, trade){
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#050810');
  bg.addColorStop(0.5, '#0a1020');
  bg.addColorStop(1, '#0d1628');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Isometric cyber grid
  ctx.strokeStyle = 'rgba(125,176,255, 0.06)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  for(let x = 0; x < W; x += gridSize){
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for(let y = 0; y < H; y += gridSize){
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Glowing borders
  ctx.strokeStyle = 'rgba(125,176,255, 0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  // Corner tech ticks
  const drawCorner = (x, y, dx, dy) => {
    ctx.strokeStyle = '#7DB0FF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y + dy * 24);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * 24, y);
    ctx.stroke();
  };
  drawCorner(18, 18, 1, 1);
  drawCorner(W - 18, 18, -1, 1);
  drawCorner(18, H - 18, 1, -1);
  drawCorner(W - 18, H - 18, -1, -1);

  // Header branding
  ctx.fillStyle = '#7a9cc0';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('⚡ TOKEN-TOKENS TERMINAL', 60, 75);

  ctx.fillStyle = '#7DB0FF';
  ctx.font = '600 16px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  ctx.textAlign = 'right';
  ctx.fillText('BY HATTYHATS · CYBER TRADER SIM', W - 60, 75);

  // Coin info (clean left header)
  const sym = (trade.symbol || 'BTC').toUpperCase();
  ctx.fillStyle = '#e0eeff';
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(sym + ' / USD', 60, 160);

  // Dedicated Trade Direction Badge in Top-Right (No overlap with coin symbol)
  const isLong = trade.side === 'long';
  const badgeText = isLong ? '▲ LONG' : '▼ SHORT';
  const badgeColor = isLong ? '#3FB950' : '#F05252';
  const badgeBg = isLong ? 'rgba(63,185,80,.14)' : 'rgba(240,82,82,.14)';
  const badgeW = 160, badgeH = 44;
  const badgeX = W - 60 - badgeW, badgeY = 120;

  ctx.save();
  ctx.fillStyle = badgeBg;
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 8);
  else ctx.rect(badgeX, badgeY, badgeW, badgeH);
  ctx.fill();

  ctx.strokeStyle = badgeColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 8);
  else ctx.rect(badgeX, badgeY, badgeW, badgeH);
  ctx.stroke();

  ctx.fillStyle = badgeColor;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText + ' POSITION', badgeX + badgeW / 2, badgeY + badgeH / 2);
  ctx.restore();

  // Main PnL Percentage (Massive Glowing)
  const isProfit = (trade.pnlPct || 0) >= 0;
  const pnlColor = isProfit ? '#3FB950' : '#F05252';
  const pnlSign = isProfit ? '+' : '';
  const pnlStr = pnlSign + (trade.pnlPct || 0).toFixed(2) + '%';

  ctx.save();
  ctx.fillStyle = pnlColor;
  ctx.font = '900 100px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(pnlStr, 60, 305);
  ctx.restore();

  // Metrics Grid Card
  const cardX = 60, cardY = 355, cardW = W - 120, cardH = 175;
  ctx.fillStyle = 'rgba(10, 16, 32, 0.7)';
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(cardX, cardY, cardW, cardH, 12);
  else ctx.rect(cardX, cardY, cardW, cardH);
  ctx.fill();

  ctx.strokeStyle = 'rgba(26, 45, 74, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(cardX, cardY, cardW, cardH, 12);
  else ctx.rect(cardX, cardY, cardW, cardH);
  ctx.stroke();

  // Metric Columns (4-column layout including Trade Side)
  const colW = cardW / 4;
  const usdPnL = trade.pnlUSD || 0;
  const metrics = [
    { label: 'TRADE SIDE', val: isLong ? '▲ LONG' : '▼ SHORT', color: badgeColor },
    { label: 'ENTRY PRICE', val: '$' + fP(trade.entryPrice || 0) },
    { label: 'EXIT / MARK PRICE', val: '$' + fP(trade.exitPrice || trade.entryPrice || 0) },
    { label: 'NET PROFIT', val: (usdPnL >= 0 ? '+' : '-') + '$' + fP(Math.abs(usdPnL)) + ' USD', color: pnlColor }
  ];

  metrics.forEach((m, i) => {
    const mx = cardX + i * colW + 24;
    ctx.fillStyle = '#7a9cc0';
    ctx.font = '600 15px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
    ctx.textAlign = 'left';
    ctx.fillText(m.label, mx, cardY + 55);

    ctx.fillStyle = m.color || '#e0eeff';
    ctx.font = m.val.length > 15 ? '700 18px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace' : (m.val.length > 12 ? '700 21px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace' : '700 26px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace');
    ctx.fillText(m.val, mx, cardY + 115);
  });

  // Footer Watermark & Timestamp
  const now = new Date();
  const dateStr = now.toUTCString().replace('GMT', 'UTC');
  ctx.fillStyle = '#3a5a80';
  ctx.font = '500 15px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  ctx.textAlign = 'left';
  ctx.fillText('📅 ' + dateStr + ' · Real-Time Crypto Intelligence Terminal', 60, H - 45);

  ctx.fillStyle = '#7DB0FF';
  ctx.textAlign = 'right';
  ctx.fillText('🔗 https://token-tokens.org/', W - 60, H - 45);
}

function downloadPnLCard(){
  const canvas = document.getElementById('pnlCardCanvas');
  if(!canvas) return;
  const link = document.createElement('a');
  link.download = `token-tokens-${(_lastPnLTrade?.symbol||'trade').toLowerCase()}-pnl.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('💾 Image Saved', 'Trade PnL Card downloaded successfully.', 'success', 2500);
}

async function copyPnLCard(){
  const canvas = document.getElementById('pnlCardCanvas');
  if(!canvas) return;
  if(!navigator.clipboard || typeof navigator.clipboard.write !== 'function' || typeof ClipboardItem === 'undefined'){
    showToast('Copy Note', 'Right click and choose "Copy image" from the canvas.', 'warn', 2500);
    return;
  }
  canvas.toBlob(async blob => {
    try {
      if(!blob) throw new Error('empty_blob');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      showToast('📋 Copied to Clipboard', 'PnL Card image copied to your clipboard!', 'success', 2500);
    } catch(e) {
      showToast('Copy Note', 'Right click and choose "Copy image" from the canvas.', 'warn', 2500);
    }
  }, 'image/png');
}

function sharePnLToTwitter(){
  const trade = _pnlCardList[_activePnLCardIndex] || _lastPnLTrade;
  if(!trade) return;
  const isProfit = (trade.pnlUSD || 0) >= 0;
  const sym = (trade.symbol || 'CRYPTO').toUpperCase();
  const sign = isProfit ? '+' : '';
  const pct = (trade.pnlPct || 0).toFixed(1);
  const side = (trade.side || 'long').toUpperCase();
  const emoji = isProfit ? '🚀' : '📉';

  const text = `${emoji} Just closed a ${sign}${pct}% ${side} trade on $${sym} with @token_tokens live paper trading!\n\nCan you beat my streak? Free real-time crypto charts & sim trading:\nhttps://token-tokens.org/`;

  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function nativeSharePnLCard(){
  const canvas = document.getElementById('pnlCardCanvas');
  const trade = _pnlCardList[_activePnLCardIndex] || _lastPnLTrade;
  if(!canvas) return;

  const sym = (trade?.symbol || 'CRYPTO').toUpperCase();
  const isProfit = (trade?.pnlUSD || 0) >= 0;
  const pct = (trade?.pnlPct || 0).toFixed(1);
  const shareText = `Check out my ${isProfit ? '+' : ''}${pct}% crypto trade on $${sym} with Token-Tokens! Free real-time charts & paper trading: https://token-tokens.org/`;

  if(navigator.share){
    try {
      if(canvas.toBlob){
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if(!blob){
          await navigator.share({ title: 'Token-Tokens PnL Flex Card', text: shareText, url: 'https://token-tokens.org/' });
          return;
        }
        const file = new File([blob], `token-tokens-${sym.toLowerCase()}-pnl.png`, { type: 'image/png' });
        if(navigator.canShare && navigator.canShare({ files: [file] })){
          await navigator.share({
            title: 'Token-Tokens PnL Flex Card',
            text: shareText,
            files: [file]
          });
          showToast('🚀 Shared!', 'PnL Card shared successfully.', 'success', 2500);
        } else {
          await navigator.share({
            title: 'Token-Tokens PnL Flex Card',
            text: shareText,
            url: 'https://token-tokens.org/'
          });
        }
        return;
      } else {
        await navigator.share({ title: 'Token-Tokens PnL Flex Card', text: shareText, url: 'https://token-tokens.org/' });
        return;
      }
    } catch(err) {
      if(err && err.name === 'AbortError') return;
      console.warn('Native share fallback:', err);
    }
  }

  copyPnLCard();
}

/* ══════════════════ FIBONACCI RENDERING ════════════════ */
function renderFibDrawing(ctx, d, vis, toX, priceToYfn, W, PAD_L, PAD_R, pH){
  if(!d.p1 || !d.p2) return;
  const FIB_LEVELS = [
    {r:0,     label:'0%',     col:'rgba(150,100,255,.7)'},
    {r:0.236, label:'23.6%',  col:'rgba(125,176,255,.7)'},
    {r:0.382, label:'38.2%',  col:'rgba(63,185,80,.8)'},
    {r:0.5,   label:'50%',    col:'rgba(255,200,0,.8)'},
    {r:0.618, label:'61.8%',  col:'rgba(255,150,0,.85)'},
    {r:0.786, label:'78.6%',  col:'rgba(255,80,80,.8)'},
    {r:1,     label:'100%',   col:'rgba(150,100,255,.7)'},
  ];
  const hiP = Math.max(d.p1.price, d.p2.price);
  const loP = Math.min(d.p1.price, d.p2.price);
  const range = hiP - loP;

  const x1 = candleToX(d.p1.gi, W);
  const x2 = candleToX(d.p2.gi, W);
  if(range <= 0){
    const y1 = priceToYfn(d.p1.price, pH);
    ctx.save();
    ctx.fillStyle = d.color || 'rgba(150,100,255,.95)';
    ctx.beginPath(); ctx.arc(x1, y1, 4, 0, Math.PI*2); ctx.fill();
    ctx.font = 'bold 9px ui-monospace';
    ctx.textAlign = 'left';
    ctx.fillText('$' + fP(d.p1.price), x1 + 6, y1 - 4);
    ctx.restore();
    return;
  }
  const xL  = Math.min(x1, x2, PAD_L);
  const xR  = Math.max(x1, x2, W-PAD_R);

  ctx.save();
  ctx.font = 'bold 9px ui-monospace';

  for(const lv of FIB_LEVELS){
    const price = hiP - lv.r * range;
    const y     = priceToYfn(price, pH);
    if(y < 0 || y > pH) continue;

    // Fill band between adjacent levels (subtle)
    const idx = FIB_LEVELS.indexOf(lv);
    if(idx < FIB_LEVELS.length-1){
      const nextPrice = hiP - FIB_LEVELS[idx+1].r * range;
      const y2 = priceToYfn(nextPrice, pH);
      const hx = lv.col.match(/[\d.]+/g);
      if(hx && hx.length>=3){
        ctx.fillStyle=`rgba(${hx[0]},${hx[1]},${hx[2]},0.04)`;
        ctx.fillRect(xL, Math.min(y,y2), xR-xL, Math.abs(y2-y));
      }
    }

    // Horizontal level line
    ctx.strokeStyle = lv.col;
    ctx.lineWidth   = lv.r===0.618 ? 1.8 : 1.2; // emphasize golden ratio
    ctx.setLineDash(lv.r===0.5?[6,4]:[]);
    ctx.beginPath(); ctx.moveTo(xL,y); ctx.lineTo(xR,y); ctx.stroke();
    ctx.setLineDash([]);

    // Label on right
    ctx.fillStyle   = lv.col;
    ctx.textAlign   = 'left';
    ctx.fillText(`${lv.label}  $${fP(price)}`, W-PAD_R+4, y+3.5);
  }

  // Anchor dots at p1 and p2
  ctx.fillStyle = 'rgba(150,100,255,.9)';
  ctx.beginPath(); ctx.arc(x1, priceToYfn(d.p1.price,pH), 4, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x2, priceToYfn(d.p2.price,pH), 4, 0, Math.PI*2); ctx.fill();

  ctx.restore();
}

/* ══════════════════ NOTE / LABEL TOOL ══════════════════ */
let _notePending = null; // {gi, price, x_screen, y_screen}

function commitNoteInput(){
  const wrap = document.getElementById('noteInputWrap');
  const inp  = document.getElementById('noteInputBox');
  if(!wrap || !inp) return;
  const text = inp.value.trim();
  if(text && _notePending){
    DRW.drawings.push({
      type:'note', color:DRW.color,
      p1:{gi:_notePending.gi, price:_notePending.price},
      text
    });
    updateDrawCount(); renderChart(); saveState();
  }
  wrap.style.display = 'none';
  _notePending = null;
}

function cancelNoteInput(){
  const wrap = document.getElementById('noteInputWrap');
  if(wrap) wrap.style.display = 'none';
  _notePending = null;
}

function showNoteInput(gi, price, screenX, screenY){
  initNoteInputListeners();
  _notePending = {gi, price};
  const wrap = document.getElementById('noteInputWrap');
  const inp  = document.getElementById('noteInputBox');
  if(!wrap || !inp) return;
  wrap.style.display = 'flex';
  wrap.style.left    = Math.min(window.innerWidth - 290, Math.max(8, screenX - 40)) + 'px';
  wrap.style.top     = Math.max(8, Math.min(window.innerHeight - 60, screenY - 46)) + 'px';
  inp.value = '';
  inp.focus();
  setTimeout(() => inp.focus(), 20);
}

function initNoteInputListeners(){
  const inp = document.getElementById('noteInputBox');
  if(!inp || inp._noteBound) return;
  inp._noteBound = true;
  inp.addEventListener('keydown', e=>{
    if(e.key==='Enter'){
      e.preventDefault();
      commitNoteInput();
    } else if(e.key==='Escape'){
      cancelNoteInput();
    }
  });
  const addBtn = document.getElementById('noteAddBtn');
  if(addBtn){
    addBtn.addEventListener('click', e=>{ e.preventDefault(); e.stopPropagation(); commitNoteInput(); });
    addBtn.addEventListener('touchend', e=>{ e.preventDefault(); e.stopPropagation(); commitNoteInput(); }, {passive:false});
  }
  const cancelBtn = document.getElementById('noteCancelBtn');
  if(cancelBtn){
    cancelBtn.addEventListener('click', e=>{ e.preventDefault(); e.stopPropagation(); cancelNoteInput(); });
    cancelBtn.addEventListener('touchend', e=>{ e.preventDefault(); e.stopPropagation(); cancelNoteInput(); }, {passive:false});
  }
  // Click or touch outside dismisses
  const dismissOutside = e=>{
    const wrap = document.getElementById('noteInputWrap');
    const pc   = document.getElementById('priceCanvas');
    if(!wrap || wrap.style.display==='none') return;
    if(wrap.contains(e.target)) return;
    if(pc && pc.contains(e.target) && DRW.tool === 'note') return;
    cancelNoteInput();
  };
  document.addEventListener('mousedown', dismissOutside, true);
  document.addEventListener('touchstart', dismissOutside, {capture:true, passive:true});
}
initNoteInputListeners();


/* ══════════════════ LOCAL STORAGE PERSISTENCE ══════════════ */
// Everything saved under 'tt_' prefix to avoid conflicts
const LS_KEY = 'tt_v1';

// All preference/state saves use a per-origin lock. The baseline is the
// local view, not the most recent remote record: unchanged stale data can
// never overwrite a newer change by another tab.
let ttStateBase = null, ttStateQueue = Promise.resolve(), ttStateReadFailed = false, ttStateWarnAt = 0, ttStateGeneration=0;
const ttOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
const ttSame=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function ttMap(value) { return Object.assign(Object.create(null), value && typeof value==='object' && !Array.isArray(value)?value:{}); }
function ttWithLocks(keys, task) {
  if(typeof navigator.locks?.request!=='function') return Promise.reject(new Error('Browser does not support safe multi-tab saves.'));
  const run=i=>i===keys.length?task():navigator.locks.request(keys[i],{mode:'exclusive'},()=>run(i+1));
  return run(0);
}
function ttStateSnapshot() {
  const coin=ST.coin;
  const wl=c=>({id:c.id,name:c.name,symbol:c.symbol,image:c.image||''});
  const watchlists=Object.create(null);
  for(const [name,list] of Object.entries(ST.watchlists||{}))if(Array.isArray(list))watchlists[name]=list.map(wl);
  watchlists[ST.activeWlName||'Main']=ST.wl.map(wl);
  const drawingsByCoin=ttMap(DRW.byCoin);
  if(coin?.id) drawingsByCoin[coin.id]=DRW.drawings;
  return JSON.parse(JSON.stringify({wl:ST.wl.map(wl),watchlists,activeWlName:ST.activeWlName||'Main',
    coin:wl(coin),tf:ST.tf,ct:ST.ct,inds:[...ST.inds],showPatterns:ST.showPatterns,
    theme:document.documentElement.getAttribute('data-theme')||'dark',alerts:ALERTS,
    drawings:DRW.drawings,drawingsByCoin,drawColor:DRW.color}));
}
function ttWriteBundle(entries) {
  const before=new Map(entries.map(([key])=>[key,localStorage.getItem(key)])), changed=[];
  try {
    for(const [key,value] of entries){
      if(before.get(key)===value)continue;
      if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);
      changed.push(key);
    }
  } catch(error){
    let rollbackFailed=false;
    for(const key of changed.reverse()){
      try{const old=before.get(key);if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);}
      catch{rollbackFailed=true;}
    }
    if(rollbackFailed)throw Error('Storage rollback could not be completed. Keep your backup and check browser storage.');
    throw Error('Storage write failed; the previous data was restored.');
  }
}
function ttCanonicalState(data) {
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid saved workspace.');
  const result={...data};
  result.watchlists=ttMap(data.watchlists);
  if(!Object.keys(result.watchlists).length&&Array.isArray(data.wl))result.watchlists[data.activeWlName||'Main']=data.wl;
  result.drawingsByCoin=ttMap(data.drawingsByCoin);
  if(!Object.keys(result.drawingsByCoin).length&&Array.isArray(data.drawings)&&data.coin?.id)result.drawingsByCoin[data.coin.id]=data.drawings;
  result.alerts=Array.isArray(data.alerts)?data.alerts:[];
  return result;
}
function ttMergeMap(base,local,remote,what) {
  const out=ttMap(remote), a=ttMap(base),b=ttMap(local);
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
    if(ttOwn(a,k)===ttOwn(b,k)&&ttSame(a[k],b[k]))continue;
    const untouched=ttOwn(a,k)===ttOwn(out,k)&&ttSame(a[k],out[k]);
    const already=ttOwn(b,k)===ttOwn(out,k)&&ttSame(b[k],out[k]);
    if(!untouched&&!already)throw Error('Another tab changed the same '+what+'. Your newer saved data was kept; reload before editing it.');
    if(ttOwn(b,k))out[k]=b[k]; else delete out[k];
  }
  return out;
}
function ttMergeState(base,local,remote) {
  base=ttCanonicalState(base);local=ttCanonicalState(local);remote=ttCanonicalState(remote);
  const result={...remote};
  for(const k of ['activeWlName','coin','tf','ct','inds','showPatterns','theme','drawColor']){
    if(!ttSame(base[k],local[k]))result[k]=local[k];
  }
  result.watchlists=ttMergeMap(base.watchlists,local.watchlists,remote.watchlists,'watchlist');
  result.drawingsByCoin=ttMergeMap(base.drawingsByCoin,local.drawingsByCoin,remote.drawingsByCoin,'drawing set');
  const mapAlerts=arr=>Object.fromEntries(arr.map(a=>[String(a.id),a]));
  result.alerts=Object.values(ttMergeMap(mapAlerts(base.alerts),mapAlerts(local.alerts),mapAlerts(remote.alerts),'alert'));
  if(!ttOwn(result.watchlists,result.activeWlName))result.activeWlName=Object.keys(result.watchlists)[0]||'Main';
  result.wl=result.watchlists[result.activeWlName]||[];
  result.drawings=result.drawingsByCoin[result.coin?.id]||[];
  return result;
}
function saveState(){
  let snap;
  try{snap=ttStateSnapshot();}catch(e){return Promise.resolve(false);}
  const generation=ttStateGeneration;
  const operation=()=>ttWithLocks([LS_KEY],()=>{
    if(generation!==ttStateGeneration)return false;
    if(ttStateReadFailed)throw Error('Saved workspace is unreadable. Restore a valid backup before saving.');
    const raw=localStorage.getItem(LS_KEY);
    const base=ttStateBase||snap;
    if(ttSame(base,snap)&&raw!==null)return true;
    // If another tab explicitly cleared its storage, do not recreate it from a stale tab.
    if(raw===null&&ttStateBase&&ttStateHadStorage)throw Error('Saved workspace was cleared in another tab. Reload before saving.');
    const next=raw===null?snap:ttMergeState(base,snap,JSON.parse(raw));
    localStorage.setItem(LS_KEY,JSON.stringify(next));
    ttStateBase=snap;ttStateHadStorage=true;return true;
  }).catch(err=>{
    if(Date.now()-ttStateWarnAt>5000){ttStateWarnAt=Date.now();showToast('Settings not saved',err?.message?.startsWith('Another tab')||err?.message?.startsWith('Saved workspace')?err.message:'Browser storage could not safely save your settings. Existing saved data was kept.','warn',5500);}
    return false;
  });
  const result=ttStateQueue.then(operation,operation);ttStateQueue=result;return result;
}
let ttStateHadStorage=false;

function loadState(){
  ++ttStateGeneration;
  try{
    const raw = localStorage.getItem(LS_KEY);
    ttStateHadStorage=raw!==null;
    if(!raw){ttStateBase=ttStateSnapshot();ttStateReadFailed=false;return false;}
    const data = ttCanonicalState(JSON.parse(raw));

    // Restore multi-watchlists + active watchlist
    if(data.watchlists && typeof data.watchlists === 'object' && Object.keys(data.watchlists).length){
      ST.watchlists = Object.create(null);
      Object.entries(data.watchlists).forEach(([k, arr]) => {
        if(Array.isArray(arr)){
          ST.watchlists[k] = arr.map(c=>({...c, price:0, change:null, mcap:0, vol:0}));
        }
      });
      const actName = (data.activeWlName && ttOwn(ST.watchlists,data.activeWlName)) ? data.activeWlName : Object.keys(ST.watchlists)[0];
      if(actName){
        ST.activeWlName = actName;
        ST.wl = ST.watchlists[actName];
      }
    } else if(data.wl && data.wl.length){
      ST.wl = data.wl.map(c=>({...c, price:0, change:0, mcap:0, vol:0}));
      ST.activeWlName = 'Main';
      ST.watchlists = { Main: ST.wl };
    }
    // Restore active coin
    if(data.coin && data.coin.id){
      Object.assign(ST.coin,{price:0,change:null,mcap:0,vol:0,high24:null,low24:null,ath:0},data.coin);
    }
    // Restore timeframe + chart type
    if(data.tf) ST.tf = data.tf;
    if(data.ct) ST.ct = data.ct;
    // Restore indicators
    ST.inds=new Set();
    if(Array.isArray(data.inds)) data.inds.filter(i=>['ma','ema','bb','vwap','rsi','macd'].includes(i)).forEach(i=>ST.inds.add(i));
    // Restore pattern markers toggle
    if(data.showPatterns !== undefined) ST.showPatterns = !!data.showPatterns;
    // Restore per-coin drawings (with clean migration from legacy single array)
    if(data.drawingsByCoin && typeof data.drawingsByCoin === 'object'){
      DRW.byCoin = ttMap(data.drawingsByCoin);
    } else if(Array.isArray(data.drawings) && data.drawings.length){
      DRW.byCoin = { [ST.coin.id || 'bitcoin']: data.drawings };
    } else {
      DRW.byCoin = {};
    }
    syncDrawingsForCoin(ST.coin.id || 'bitcoin');
    if(data.drawColor) DRW.color = data.drawColor;
    // Restore alerts
    if(data.alerts) ALERTS = data.alerts;
    // Restore theme without triggering redundant saveState during boot
    if(data.theme === 'light'){
      lm = false; toggleTheme(true);
    }
    ttStateBase=ttStateSnapshot();ttStateReadFailed=false;return true;
  }catch(e){
    ttStateReadFailed=true;
    console.warn('loadState failed:',e);
    return false;
  }
}

async function clearSavedState(){
  await ttStateQueue;
  try{
    await ttWithLocks([LS_KEY,'tt_holdings_v1','token-tokens.saved-chart-views.v1',PAPER_WALLET_KEY,'tt_daily_v1'],()=>{
      ttWriteBundle([LS_KEY,'tt_paper_active','tt_paper_active_mobile','tt_checklist_v1','tt_holdings_v1','tt_daily_v1','token-tokens.saved-chart-views.v1',PAPER_WALLET_KEY].map(key=>[key,null]));
      ++ttStateGeneration;
    });
    refreshPaperWallet();
  }catch(error){showToast('Data not cleared',error.message,'warn',4500);return false;}
  ST.wl=DEFAULT_WL.map(c=>({...c}));ST.watchlists=Object.create(null);ST.activeWlName='Main';ST.watchlists.Main=ST.wl;
  document.querySelectorAll('#sec-checklist .ls-cl-item.done').forEach(el => el.classList.remove('done'));
  if(typeof updateChecklistBadge === 'function') updateChecklistBadge();
  DRW.byCoin = {};
  DRW.drawings = [];
  DRW.pending = null;
  ALERTS = [];
  const shareBtn = document.getElementById('ptLastShareBtn');
  if(shareBtn) shareBtn.style.display = 'none';
  updateDrawCount();
  renderAlerts();
  if(typeof updateSimUI === 'function') updateSimUI();
  if(typeof window.renderPortfolioWorkspace === 'function') window.renderPortfolioWorkspace();
  renderChart();
  ttStateHadStorage=false;ttStateReadFailed=false;ttStateBase=ttStateSnapshot();
  window.renderWLTabs?.();renderWL({});
  showToast('🗑 Settings Cleared','Your saved watchlist, holdings, alerts, paper trades, and drawings have been cleared.','info');
  return true;
}

/* ══════════════════ PRICE ALERTS ══════════════════════════ */
let ALERTS = []; // [{id, coinId, symbol, dir:'above'|'below', price, active:true, triggered:false}]
let ALERT_CHECK_INTERVAL = null;
const verifiedAlertQuotes = new Map();
let alertQuotesPending = false;
let alertQuotesCheckedAt = -Infinity;
let alertQuoteCooldownUntil = 0;
let alertQuotePage = 0;

function recordVerifiedAlertQuote(symbol, price, quote) {
  const at = Number(quote?.at);
  const kind = quote?.kind;
  if (!quote || !['stream','snapshot'].includes(kind) || !Number.isFinite(at)
      || !Number.isFinite(price) || price<=0 || navigator.onLine===false) return false;
  const age = Date.now()-at;
  if (age < -5000 || age > (kind==='stream' ? 30000 : 90000)) return false;
  let id = quote.id;
  if (!id && kind==='stream') {
    const ids = Object.keys(CC_SYM).filter(key => CC_SYM[key] === String(symbol).toUpperCase());
    if(ids.length===1)id=ids[0];
  }
  id=paperCoinKey(id);
  if(!id) return false;
  const old=verifiedAlertQuotes.get(id);
  if (old && (old.at > at || (old.at===at && old.kind==='stream'))) return false;
  verifiedAlertQuotes.set(id,{price,at,kind});
  return true;
}

function getVerifiedAlertQuote(coinId) {
  if(navigator.onLine===false)return null;
  const q=verifiedAlertQuotes.get(paperCoinKey(coinId));
  if(!q)return null;
  const age=Date.now()-q.at;
  return age>=-5000 && age<=(q.kind==='stream'?30000:90000) ? q : null;
}

async function pollAlertQuotes() {
  if(alertQuotesPending || document.hidden || navigator.onLine===false ||
      Date.now()<alertQuoteCooldownUntil || Date.now()-alertQuotesCheckedAt<30000)return;
  const ids=[...new Set(ALERTS.filter(a=>a.active&&!a.triggered&&!getVerifiedAlertQuote(a.coinId)).map(a=>paperCoinKey(a.coinId)))]
    .filter(id=>typeof id==='string' && /^[a-z0-9._-]{1,128}$/i.test(id));
  if(!ids.length)return;
  const pageCount=Math.ceil(ids.length/80);
  const offset=(alertQuotePage++%pageCount)*80;
  const batch=ids.slice(offset,offset+80);
  alertQuotesPending=true;
  alertQuotesCheckedAt=Date.now();
  try {
    const query = new URLSearchParams({ids:batch.join(','),vs_currencies:'usd',include_last_updated_at:'true'});
    const response=await fetch(CG+'/simple/price?'+query, {cache:'no-store',signal:AbortSignal.timeout(6000)});
    if(response.status===429)alertQuoteCooldownUntil=Date.now()+60000;
    if(!response.ok)return;
    const data=await response.json();
    for(const id of batch){
      const entry=data?.[id];
      if(entry)recordVerifiedAlertQuote('',entry.usd,{id,kind:'snapshot',at:Number(entry.last_updated_at)*1000});
    }
    checkAlerts(false);
  }catch(_){}
  finally{alertQuotesPending=false;}
}

function toggleAlertPanel(){
  const body = document.getElementById('alertBody');
  const tog  = document.getElementById('alertToggle');
  const hdr  = document.getElementById('alertPanel')?.querySelector('.alert-panel-hdr');
  if(!body) return;
  const open = body.classList.toggle('open');
  if(tog) tog.classList.toggle('open', open);
  if(hdr) hdr.classList.toggle('open', open);
  requestAnimationFrame(() => renderChart());
}

document.addEventListener('click', (e) => {
  const panel = document.getElementById('alertPanel');
  const body = document.getElementById('alertBody');
  if(panel && body && body.classList.contains('open') && !panel.contains(e.target)){
    body.classList.remove('open');
    document.getElementById('alertToggle')?.classList.remove('open');
    panel.querySelector('.alert-panel-hdr')?.classList.remove('open');
  }
});

function updateAlertCoinName(){
  const el = document.getElementById('alertCoinName');
  if(el) el.textContent = ST.coin.symbol || 'BTC';
}

function addAlert(){
  const priceIn = document.getElementById('alertPrice');
  const dirIn   = document.getElementById('alertDir');
  const targetPrice = parseFloat(priceIn.value);
  if(!targetPrice || targetPrice <= 0){ showToast('⚠ Invalid Price','Please enter a valid price greater than 0.','warn'); return; }

  const alert = {
    id:       Date.now()*1000+Math.floor(Math.random()*1000),
    coinId:   ST.coin.id,
    symbol:   ST.coin.symbol || ST.coin.name,
    name:     ST.coin.name,
    dir:      dirIn.value,
    price:    targetPrice,
    active:   true,
    triggered:false,
  };

  // Check if price is already past target
  const cur = getVerifiedAlertQuote(alert.coinId)?.price;
  if(cur > 0){
    if(alert.dir === 'above' && cur >= targetPrice){
      showToast('⚠ Already Above','Current price ($'+fP(cur)+') is already above your target.','warn'); return;
    }
    if(alert.dir === 'below' && cur <= targetPrice){
      showToast('⚠ Already Below','Current price ($'+fP(cur)+') is already below your target.','warn'); return;
    }
  }

  ALERTS.push(alert);
  priceIn.value = '';
  renderAlerts();
  saveState();
  // Request notification permission if not already granted
  if('Notification' in window && Notification.permission === 'default'){
    Notification.requestPermission();
  }
  showToast('🔔 Alert set','Checks fresh quotes for '+alert.symbol+' while Token-Tokens is open.','success');
  checkAlerts();
}

function deleteAlert(id){
  ALERTS = ALERTS.filter(a=>a.id!==id);
  renderAlerts();
  saveState();
}

function renderAlerts(){
  const list    = document.getElementById('alertList');
  const badge   = document.getElementById('alertBadge');
  const active  = ALERTS.filter(a=>a.active && !a.triggered).length;
  if(badge){ badge.textContent = ALERTS.length; badge.style.display = ALERTS.length?'inline':'none'; badge.classList.toggle('has-alerts', ALERTS.filter(a=>a.active&&!a.triggered).length>0); }
  if(!ALERTS.length){
    list.innerHTML = '<div class="alert-empty">No alerts set. Add one above!</div>';
    return;
  }
  list.innerHTML = ALERTS.map(a=>`
    <div class="alert-item${a.triggered?' triggered':''}">
      <span class="alert-item-dir ${a.dir==='above'?'above':'below'}">${a.dir==='above'?'↑':'↓'}</span>
      <span class="alert-item-sym">${escHtml(a.symbol)}</span>
      <span class="alert-item-price">$${fP(a.price)}</span>
      <span style="flex:1;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.63rem;color:var(--text3);">${escHtml(a.name||'')}</span>
      <span class="alert-item-status ${a.triggered?'hit':'active'}">${a.triggered?'✓ TRIGGERED':getVerifiedAlertQuote(a.coinId)?'ACTIVE':'WAITING FOR PRICE'}</span>
      <button class="alert-del" onclick="deleteAlert(${Number(a.id)||0})" title="Remove alert">✕</button>
    </div>
  `).join('');
}

function checkAlerts(shouldPoll = true){
  if(!ALERTS.length) return;
  let changed=false;
  for(const alert of ALERTS){
    if(!alert.active||alert.triggered)continue;
    const cur=getVerifiedAlertQuote(alert.coinId)?.price;
    if(!cur)continue;
    if ((alert.dir==='above' && cur>=alert.price) || (alert.dir==='below' && cur<=alert.price)){
      alert.triggered=true;
      changed=true;
      triggerAlert(alert,cur);
    }
  }
  if(changed)saveState();
  // Refresh only if labels changed; keep keyboard focus in Alert actions.
  const statuses=document.querySelectorAll('#alertList .alert-item-status');
  if(changed || ALERTS.some((alert,i)=>statuses[i]?.textContent!==
       (alert.triggered?'✓ TRIGGERED':getVerifiedAlertQuote(alert.coinId)?'ACTIVE':'WAITING FOR PRICE'))){
    const current=document.activeElement;
    if(!current?.closest('#alertList') || changed)renderAlerts();
  }
  if(shouldPoll)pollAlertQuotes();
}

// playAlertDing defined below (single canonical version)

function playAlertDing(){
  try{
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    // Three-note ascending ding: G5 → B5 → D6  (major chord, bright & clear)
    const notes = [
      {freq:784.0, start:0.00, dur:0.30},
      {freq:987.8, start:0.14, dur:0.30},
      {freq:1174.7,start:0.28, dur:0.50},
    ];

    notes.forEach(({freq, start, dur})=>{
      const osc  = ctx.createOscillator();
      const gn   = ctx.createGain();
      osc.connect(gn);
      gn.connect(gain);

      osc.type      = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);

      // Attack → sustain → release envelope
      const t0 = ctx.currentTime + start;
      gn.gain.setValueAtTime(0, t0);
      gn.gain.linearRampToValueAtTime(0.35, t0 + 0.015);   // fast attack
      gn.gain.setValueAtTime(0.35, t0 + dur * 0.4);         // sustain
      gn.gain.exponentialRampToValueAtTime(0.001, t0 + dur); // smooth release

      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    });

    // Auto-close context after sound finishes
    setTimeout(()=>ctx.close(), 1200);
  }catch(e){
    console.warn('Alert sound failed:', e);
  }
}

function triggerAlert(alert, currentPrice){
  const msg = `${alert.symbol} is now ${alert.dir} $${fP(alert.price)}! Current: $${fP(currentPrice)}`;

  // Play ding sound
  playAlertDing();

  // Browser notification
  if('Notification' in window && Notification.permission === 'granted'){
    try { new Notification('🔔 Token-Tokens Alert', {
      body: msg,
      icon: './icon-192.png',
      tag:  'tt-alert-'+alert.id,
    }); } catch (_) {}
  }
  // In-app toast
  showToast(
    `🔔 ${alert.symbol} Alert Triggered!`,
    `Price ${alert.dir === 'above' ? 'crossed above' : 'dropped below'} $${fP(alert.price)}\nCurrent: $${fP(currentPrice)}`,
    'success'
  );
}

/* ══════════════════ TOAST SYSTEM ════════════════════════════ */
let _toastSeq = 0;
function showToast(title, msg, type='info', duration=5000){
  const container = document.getElementById('toastContainer');
  if(!container) return;
  const safeType = (type === 'ok') ? 'success' : (['success','warn','info'].includes(type) ? type : 'info');
  const id   = 'toast_' + Date.now() + '_' + (++_toastSeq);
  const div  = document.createElement('div');
  div.className = `toast ${safeType}`;
  div.id = id;
  const icons = {success:'✅', warn:'⚠️', info:'ℹ️'};
  div.innerHTML = `
    <span class="toast-icon">${icons[safeType]||'ℹ️'}</span>
    <div class="toast-body">
      <div class="toast-title">${escHtml(title)}</div>
      <div class="toast-msg">${escHtml(String(msg || '')).replace(/\n/g,'<br>')}</div>
    </div>
    <span class="toast-close" onclick="closeToast('${id}')">✕</span>
  `;
  container.appendChild(div);
  if(duration > 0){
    setTimeout(()=>closeToast(id), duration);
  }
}

function closeToast(id){
  const el = document.getElementById(id);
  if(!el) return;
  el.style.animation = 'toastOut .25s ease forwards';
  setTimeout(()=>el.remove(), 260);
}

/* ══════════════════ SETTINGS TOAST ══════════════════════════ */
function openSettings(){
  const modal = document.getElementById('settingsModal');
  if(!modal) return;
  // Populate live values
  const saved = localStorage.getItem(LS_KEY) || '';
  const savedPt = localStorage.getItem('tt_paper_wallet') || '';
  const savedHold = localStorage.getItem('tt_holdings_v1') || '';
  const savedDaily = localStorage.getItem('tt_daily_v1') || '';
  const savedKB = ((saved.length + savedPt.length + savedHold.length + savedDaily.length) / 1024).toFixed(1);
  const el = (id,val)=>{ const e=document.getElementById(id); if(e) e.textContent=val; };
  const wlCount = (ST.watchlists && typeof ST.watchlists === 'object') ? Object.keys(ST.watchlists).length : 1;
  el('smWlCount', `${ST.wl.length} tokens${wlCount > 1 ? ` (${wlCount} lists)` : ''}`);
  const ptPositions = (window.SIM && Array.isArray(window.SIM.positions)) ? window.SIM.positions.length : 0;
  const ptBal = (window.SIM && typeof window.SIM.balance === 'number') ? window.SIM.balance : 10000;
  el('smPtCount', `${ptPositions} active · $${fP(ptBal)}`);
  el('smAlCount', ALERTS.length + ' alerts');
  const totalDrw = DRW.byCoin ? Object.values(DRW.byCoin).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0) : (DRW.drawings || []).length;
  el('smDrwCount', `${totalDrw} total (${(DRW.drawings||[]).length} on ${ST.coin?.symbol||'coin'})`);
  el('smStorageKB', savedKB + ' KB');
  // Theme toggle state
  const tog = document.getElementById('smThemeToggle');
  if(tog) tog.checked = lm;
  const pat = document.getElementById('smPatternToggle');
  if(pat) pat.checked = ST.showPatterns;
  modal.classList.remove('hide');
  const smBody = modal.querySelector('.sm-body');
  if(smBody) smBody.scrollTop = 0;
}
function closeSettings(){
  const modal = document.getElementById('settingsModal');
  if(modal) modal.classList.add('hide');
}
function smBgClick(e){
  if(e.target === document.getElementById('settingsModal')) closeSettings();
}
function smToggleTheme(cb){ toggleTheme(); }
function smTogglePatterns(cb){
  ST.showPatterns = !!cb.checked;
  const btn = document.getElementById('patternBtn');
  const banner = document.getElementById('patternBanner');
  if(btn) btn.classList.toggle('on', ST.showPatterns);
  if(banner){
    banner.classList.toggle('show', ST.showPatterns);
    banner.style.display = ST.showPatterns ? 'flex' : 'none';
  }
  saveState();
  renderChart();
  showToast('Chart','Pattern markers ' + (ST.showPatterns ? 'enabled' : 'hidden') + '.','info');
}
async function smExportData(){
  await ttStateQueue;
  let payload;
  try {
    payload=await ttWithLocks([LS_KEY,'tt_paper_wallet','tt_holdings_v1','tt_daily_v1',TTChartViews.key],()=>{
      const read=(key,fallback)=>JSON.parse(localStorage.getItem(key)||fallback);
      const baseData=read(LS_KEY,'{}'),ptData=read('tt_paper_wallet','{}'),holdingsData=read('tt_holdings_v1','[]'),dailyData=read('tt_daily_v1','{}');
      const savedChartViews=TTChartViews.validateBackup(read(TTChartViews.key,'[]'));
      if(!baseData||typeof baseData!=='object'||Array.isArray(baseData)||!ptData||typeof ptData!=='object'||Array.isArray(ptData)||!Array.isArray(holdingsData)||!dailyData||typeof dailyData!=='object'||Array.isArray(dailyData))throw Error('Invalid saved data');
      if(Object.keys(ptData).length)readPaperWallet(JSON.stringify(ptData));
      return JSON.stringify({...baseData,paperTrading:ptData,holdings:holdingsData,dailyChallenge:dailyData,savedChartViews,exportedAt:new Date().toISOString()},null,2);
    });
  }catch(e){showToast('Backup not exported','Saved data could not be read safely. No incomplete backup was created.','warn');return;}
  const blob = new Blob([payload], {type:'application/json'});
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = 'token-tokens-data.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
  showToast('💾 Exported','Your data (watchlists, holdings, paper trades, drawings & alerts) has been downloaded as JSON.','success');
}
function smClearDrawings(){
  DRW.byCoin={}; DRW.drawings=[]; DRW.pending=null; updateDrawCount(); renderChart(); saveState();
  openSettings();
  showToast('✏️ Cleared','All drawings across all coins removed.','info');
}
function smClearAlerts(){
  ALERTS=[]; renderAlerts(); saveState();
  openSettings();
  showToast('🔔 Cleared','All alerts removed.','info');
}
async function smClearEverything(){
  if(!confirm('Reset ALL data? This cannot be undone.')) return;
  if (!await clearSavedState()) return;
  closeSettings();
  showToast('⚠️ Reset','All data cleared. Refresh to start fresh.','warn',6000);
}
// Legacy alias
function showSettingsToast(){ openSettings(); }

/* ══════════════════ CHART INTERACTION ══════════════════ */
// Focal Cursor-Anchored Zoom: zooms directly into whatever part of the chart the user is hovering over or pinching
function zoomChartAtPoint(clientX, zoomIn, factor) {
  if(!ST.candles || ST.candles.length < 5) return;
  const pc = document.getElementById('priceCanvas');
  if(!pc) return;
  const rect = pc.getBoundingClientRect();
  const PAD_L = 8, PAD_R = 82;
  const cW = Math.max(10, rect.width - PAD_L - PAD_R);

  // Calculate horizontal mouse position relative to the candle drawing area
  const mouseX = (clientX != null && !isNaN(clientX)) ? (clientX - rect.left) : (PAD_L + cW / 2);
  // Fraction across visible candle range (0.0 at PAD_L, 1.0 at right edge)
  const frac = Math.max(0, Math.min(1, (mouseX - PAD_L) / cW));

  const oldR = ST.zoom.r;
  const oldS = ST.zoom.s;
  // Pinpoint the exact global candle index directly under the pointer
  const pinnedIdx = oldS + frac * oldR;

  // Calculate new candle range
  const mult = (typeof factor === 'number' && !isNaN(factor) && factor > 0)
    ? factor
    : (zoomIn ? 0.85 : 1.18);

  const minCandles = Math.min(ST.candles.length, 8);
  const maxCandles = ST.candles.length;
  const newR = Math.min(maxCandles, Math.max(minCandles, Math.round(oldR * mult)));

  // Shift start position so pinnedIdx stays anchored under the cursor
  let newS = Math.round(pinnedIdx - frac * newR);
  newS = Math.max(0, Math.min(ST.candles.length - newR, newS));

  if(newR !== oldR || newS !== oldS){
    ST.zoom.r = newR;
    ST.zoom.s = newS;
    renderChart();
  }
}

const attachChartWheel = el => {
  if(!el) return;
  el.addEventListener('wheel', e => {
    e.preventDefault();
    if(DRW.tool) return; // don't zoom while drawing

    // 2-finger horizontal swipe on trackpad pans the chart left/right
    if(Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2){
      const pc = document.getElementById('priceCanvas');
      if(pc){
        const rect = pc.getBoundingClientRect();
        const PAD_L = 8, PAD_R = 82;
        const cW = Math.max(10, rect.width - PAD_L - PAD_R);
        const cw = cW / ST.zoom.r;
        const shift = Math.round(e.deltaX / (cw * 1.2));
        if(shift !== 0){
          ST.zoom.s = Math.max(0, Math.min(ST.candles.length - ST.zoom.r, ST.zoom.s + shift));
          renderChart();
        }
      }
      return;
    }

    // Vertical wheel or trackpad pinch zooms directly into the mouse cursor position
    let mult;
    if(Math.abs(e.deltaY) < 35){
      // Smooth trackpad scroll / pinch
      mult = Math.exp(e.deltaY * 0.0035);
    } else {
      // Standard mouse wheel notch
      mult = e.deltaY > 0 ? 1.16 : 0.86;
    }
    zoomChartAtPoint(e.clientX, e.deltaY < 0, mult);
  }, { passive: false });
};

attachChartWheel(document.getElementById('priceCanvas'));
['volCanvas', 'rsiCanvas', 'macdCanvas'].forEach(id => attachChartWheel(document.getElementById(id)));

/* ── Unified Touch, Stylus & Mouse Interaction for #priceCanvas ──
 * Supports:
 * 1. When DRW.tool is active ('hline', 'note', 'line', 'ray', 'rect', 'fib'):
 *    - Single-tap / click for 'hline' and 'note'
 *    - Both Touch/Click-and-Drag AND Two-Tap / Two-Click for 2-point tools ('line', 'ray', 'rect', 'fib')
 * 2. When DRW.tool is null (Pointer mode):
 *    - 1-finger swipe / mouse drag to pan chart
 *    - 2-finger pinch to zoom chart
 */
(()=>{
  const pc = document.getElementById('priceCanvas');
  let lastTouchX = 0, lastTouchDist = 0, touchPanStart = 0;
  let _lastTouchTs = 0;
  let _lastPenTs = 0;
  let _drawGesture = null; // {startX, startY, lastX, lastY, wasPendingBeforeDown, active}

  function getCanvasCoords(clientX, clientY){
    const rect = pc.getBoundingClientRect();
    if(!rect.width || !rect.height) return null;
    const mx = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const my = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const ci = pxToCandleIdx(mx, rect.width);
    const price = pxToPrice(my, rect.height);
    if(!ci || price == null) return null;
    return { gi: ci.globalIdx, price, clientX, clientY };
  }

  function handleDrawStart(clientX, clientY, origEvent){
    const pt = getCanvasCoords(clientX, clientY);
    if(!pt) return;

    if(DRW.tool === 'hline'){
      DRW.drawings.push({type:'hline', color:DRW.color, p1:{gi:pt.gi, price:pt.price}});
      DRW.pending = null;
      _drawGesture = null;
      updateDrawCount(); renderChart(); saveState();
      return;
    }

    if(DRW.tool === 'note'){
      if(origEvent && origEvent.cancelable) origEvent.preventDefault();
      showNoteInput(pt.gi, pt.price, clientX, clientY);
      _drawGesture = null;
      return;
    }

    const wasPending = !!DRW.pending;
    if(!wasPending){
      // First point (Tap 1 or start of Drag)
      DRW.pending = {
        type: DRW.tool,
        color: DRW.color,
        p1: {gi: pt.gi, price: pt.price},
        p2: {gi: pt.gi, price: pt.price}
      };
    } else {
      // Second tap/press — update p2 to this new location
      DRW.pending.p2 = {gi: pt.gi, price: pt.price};
    }
    _drawGesture = {
      startX: clientX,
      startY: clientY,
      lastX: clientX,
      lastY: clientY,
      wasPendingBeforeDown: wasPending,
      active: true
    };
    renderChart();
  }

  function handleDrawMove(clientX, clientY){
    if(!DRW.tool || !DRW.pending) return;
    if(_drawGesture){
      _drawGesture.lastX = clientX;
      _drawGesture.lastY = clientY;
    }
    const pt = getCanvasCoords(clientX, clientY);
    if(pt){
      DRW.pending.p2 = {gi: pt.gi, price: pt.price};
      renderChart();
    }
  }

  function handleDrawEnd(clientX, clientY){
    if(!DRW.tool || !DRW.pending || !_drawGesture || !_drawGesture.active){
      _drawGesture = null;
      return;
    }
    const endX = clientX != null ? clientX : _drawGesture.lastX;
    const endY = clientY != null ? clientY : _drawGesture.lastY;
    const pt = getCanvasCoords(endX, endY);
    if(pt){
      DRW.pending.p2 = {gi: pt.gi, price: pt.price};
    }
    const dist = Math.hypot(endX - _drawGesture.startX, endY - _drawGesture.startY);
    // Complete drawing if user dragged (>= 8px) OR if this was the 2nd tap of a two-tap gesture
    if(_drawGesture.wasPendingBeforeDown || dist >= 8){
      DRW.drawings.push({
        type: DRW.pending.type,
        color: DRW.pending.color,
        p1: {...DRW.pending.p1},
        p2: {...DRW.pending.p2}
      });
      DRW.pending = null;
      updateDrawCount();
      renderChart();
      saveState();
    } else {
      // Short first tap (< 8px): keep DRW.pending alive so user can tap Point 2
      renderChart();
    }
    _drawGesture = null;
  }

  pc.addEventListener('touchstart', e=>{
    if(Date.now() - _lastPenTs < 500) return;
    _lastTouchTs = Date.now();
    if(e.touches.length === 2){
      // 2-finger pinch zoom always works (cancel any accidental 1-finger pending start from this gesture)
      if(_drawGesture && !_drawGesture.wasPendingBeforeDown){
        DRW.pending = null;
        renderChart();
      }
      _drawGesture = null;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastTouchDist = Math.sqrt(dx*dx + dy*dy);
      if(e.cancelable) e.preventDefault();
      return;
    }
    if(e.touches.length === 1){
      const t = e.touches[0];
      if(DRW.tool){
        if(e.cancelable) e.preventDefault();
        handleDrawStart(t.clientX, t.clientY, e);
      } else {
        lastTouchX = t.clientX;
        touchPanStart = ST.zoom.s;
        if(e.cancelable) e.preventDefault();
      }
    }
  }, {passive:false});

  pc.addEventListener('touchmove', e=>{
    if(Date.now() - _lastPenTs < 500) return;
    _lastTouchTs = Date.now();
    if(e.cancelable) e.preventDefault();
    if(e.touches.length === 2){
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if(lastTouchDist > 0 && Math.abs(dist - lastTouchDist) > 1.5){
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const scale = lastTouchDist / dist;
        zoomChartAtPoint(midX, scale < 1, scale);
        lastTouchDist = dist;
      }
      return;
    }
    if(e.touches.length === 1){
      const t = e.touches[0];
      if(DRW.tool){
        handleDrawMove(t.clientX, t.clientY);
      } else {
        const dx = t.clientX - lastTouchX;
        const cw = (pc.clientWidth - 8 - 82) / ST.zoom.r;
        const shift = Math.round(-dx / cw);
        ST.zoom.s = Math.max(0, Math.min(ST.candles.length - ST.zoom.r, touchPanStart + shift));
        renderChart();
      }
    }
  }, {passive:false});

  pc.addEventListener('touchend', e=>{
    if(Date.now() - _lastPenTs < 500) return;
    _lastTouchTs = Date.now();
    if(DRW.tool && _drawGesture && _drawGesture.active){
      const t = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0] : null;
      handleDrawEnd(t ? t.clientX : null, t ? t.clientY : null);
    }
    if(e.touches.length === 0){
      lastTouchDist = 0;
    }
  }, {passive:false});

  pc.addEventListener('touchcancel', ()=>{
    _drawGesture = null;
    lastTouchDist = 0;
  }, {passive:true});

  // Stylus / Apple Pencil / S-Pen support via Pointer Events
  pc.addEventListener('pointerdown', e=>{
    if(e.pointerType !== 'pen') return;
    _lastPenTs = Date.now();
    if(e.cancelable) e.preventDefault();
    try { pc.setPointerCapture(e.pointerId); } catch(_){}
    if(!DRW.tool){
      ST.drag = {on:true, x:e.clientX, s:ST.zoom.s};
      return;
    }
    handleDrawStart(e.clientX, e.clientY, e);
  });

  pc.addEventListener('pointermove', e=>{
    if(e.pointerType !== 'pen') return;
    _lastPenTs = Date.now();
    if(!DRW.tool && ST.drag.on){
      const rect = pc.getBoundingClientRect();
      const cw = (rect.width - 8 - 82) / ST.zoom.r;
      const sh = Math.round(-(e.clientX - ST.drag.x) / cw);
      ST.zoom.s = Math.max(0, Math.min(ST.candles.length - ST.zoom.r, ST.drag.s + sh));
      renderChart();
      return;
    }
    if(DRW.tool && DRW.pending){
      handleDrawMove(e.clientX, e.clientY);
    }
  });

  pc.addEventListener('pointerup', e=>{
    if(e.pointerType !== 'pen') return;
    _lastPenTs = Date.now();
    ST.drag.on = false;
    if(DRW.tool && _drawGesture && _drawGesture.active){
      handleDrawEnd(e.clientX, e.clientY);
    }
  });

  pc.addEventListener('mousedown', e=>{
    // Ignore synthetic mouse events fired immediately after touch or pen on mobile/tablets
    if(Date.now() - _lastTouchTs < 650 || Date.now() - _lastPenTs < 650) return;
    if(e.button !== 0) return;

    if(!DRW.tool){
      ST.drag = {on:true, x:e.clientX, s:ST.zoom.s};
      return;
    }
    handleDrawStart(e.clientX, e.clientY, e);
  });

  document.addEventListener('mousemove', e=>{
    if(Date.now() - _lastTouchTs < 650 || Date.now() - _lastPenTs < 650) return;
    if(!pc) return;

    if(!DRW.tool && ST.drag.on){
      const rect = pc.getBoundingClientRect();
      const PAD_L = 8, PAD_R = 82;
      const cw = (rect.width - PAD_L - PAD_R) / ST.zoom.r;
      const sh = Math.round(-(e.clientX - ST.drag.x) / cw);
      ST.zoom.s = Math.max(0, Math.min(ST.candles.length - ST.zoom.r, ST.drag.s + sh));
      renderChart();
      return;
    }

    if(DRW.tool && DRW.pending){
      handleDrawMove(e.clientX, e.clientY);
    }
  });

  document.addEventListener('mouseup', e=>{
    if(Date.now() - _lastTouchTs < 650 || Date.now() - _lastPenTs < 650) return;
    ST.drag.on = false;
    if(DRW.tool && _drawGesture && _drawGesture.active){
      handleDrawEnd(e.clientX, e.clientY);
    }
  });
})();

// Right-click on chart to cancel pending drawing
document.getElementById('priceCanvas').addEventListener('contextmenu',e=>{
  if(DRW.pending){ e.preventDefault(); DRW.pending=null; renderChart(); }
});

document.getElementById('priceCanvas').addEventListener('mousemove',function(e){
  const rect=this.getBoundingClientRect(),mx=e.clientX-rect.left,my=e.clientY-rect.top;
  window._hoverCursor = { x: mx, y: my };
  const vis=ST.candles.slice(Math.max(0,ST.zoom.s),Math.min(ST.candles.length,ST.zoom.s+ST.zoom.r));
  if(!vis.length)return;
  const PAD_L=8, PAD_R=82;
  const cW = rect.width - PAD_L - PAD_R;
  const cw = cW / vis.length;
  const idx = Math.max(0, Math.min(vis.length-1, Math.floor((mx - PAD_L)/cw)));
  const c=vis[idx],t=new Date(c.t),tt=document.getElementById('cTip');
  // Full datetime string
  const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const spanMs=vis.length>1?vis[vis.length-1].t-vis[0].t:0;
  const spanDays=spanMs/86400000;
  const dateStr=MON[t.getMonth()]+' '+t.getDate()+', '+t.getFullYear()+(spanDays<=2?' '+t.getHours().toString().padStart(2,'0')+':'+t.getMinutes().toString().padStart(2,'0'):'');
  // Change from open
  const chg=c.o>0?((c.c-c.o)/c.o*100):0;
  const chgStr=(chg>=0?'+':'')+chg.toFixed(2)+'%';
  tt.innerHTML=`
    <div class="tr"><span class="tl">📅 Date</span><span class="tv" style="font-size:.68rem">${dateStr}</span></div>
    <div class="tr"><span class="tl">Open</span><span class="tv">$${fP(c.o)}</span></div>
    <div class="tr"><span class="tl" style="color:var(--green)">High</span><span class="tv">$${fP(c.h)}</span></div>
    <div class="tr"><span class="tl" style="color:var(--red)">Low</span><span class="tv">$${fP(c.l)}</span></div>
    <div class="tr"><span class="tl">Close</span><span class="tv">$${fP(c.c)}</span></div>
    <div class="tr"><span class="tl">Change</span><span class="tv ${chg>=0?'pos':'neg'}">${chgStr}</span></div>
    <div class="tr"><span class="tl">Vol</span><span class="tv">${fL(c.v)}</span></div>`;
  tt.style.opacity=1;
  let lx=mx+14, ly=my-10;
  if(lx+185>rect.width) lx=mx-195;
  ly=Math.max(0,Math.min(rect.height-155,ly));
  tt.style.left=lx+'px';
  tt.style.top=ly+'px';
  // Full date in OHLC bar
  document.getElementById('oO').textContent='$'+fP(c.o);document.getElementById('oH').textContent='$'+fP(c.h);document.getElementById('oL').textContent='$'+fP(c.l);document.getElementById('oC').textContent='$'+fP(c.c);document.getElementById('oV').textContent=fL(c.v);
  // Update OHLC bar date display
  const dateEl=document.getElementById('oDate');if(dateEl)dateEl.textContent=dateStr;

  if(!DRW.tool && !ST.drag.on){
    renderChart();
  }
});
document.getElementById('priceCanvas').addEventListener('mouseleave',()=>{
  document.getElementById('cTip').style.opacity=0;
  window._hoverCursor = null;
  if(ST.candles && ST.candles.length > 0){
    const vis = ST.candles.slice(Math.max(0,ST.zoom.s), Math.min(ST.candles.length,ST.zoom.s+ST.zoom.r));
    if(vis.length) updateOHLCBar(vis[vis.length - 1]);
  }
  if(!DRW.tool) renderChart();
});

/* ══════════════════ CONTROLS ══════════════════ */
async function setTF(btn,tf,{skipLoad=false}={}){
  if(typeof btn === 'string' && tf === undefined){
    tf = btn;
    btn = Array.from(document.querySelectorAll('.tf')).find(b => b.textContent.trim().toLowerCase() === tf.toLowerCase() || (b.getAttribute('onclick') && b.getAttribute('onclick').includes("'" + tf + "'")));
  }
  document.querySelectorAll('.tf').forEach(b=>b.classList.remove('on'));
  if(btn && btn.classList) btn.classList.add('on');
  ST.tf=tf;
  if(skipLoad) return;
  if(typeof window.syncUrlParams === 'function') window.syncUrlParams();
  await loadChart(ST.coin.id,tf);
  if(typeof window.onCoinChangedCompare === 'function') window.onCoinChangedCompare();
  saveState();
}
function setCT(t){ST.ct=t;document.getElementById('candleBtn').classList.toggle('on',t==='candle');document.getElementById('lineBtn').classList.toggle('on',t==='line');renderChart();saveState();}
function toggleInd(n){
  ST.inds.has(n)?ST.inds.delete(n):ST.inds.add(n);
  const on=ST.inds.has(n);
  // Sync right panel button
  const rpBtn=document.getElementById('i'+n.toUpperCase());
  if(rpBtn)rpBtn.classList.toggle('on',on);
  // Sync mobile panel buttons (they don't have IDs, match by onclick)
  document.querySelectorAll('.ind-panel .ind').forEach(b=>{
    if(b.getAttribute('onclick')&&b.getAttribute('onclick').includes("'"+n+"'")){b.classList.toggle('on',on);}
  });
  renderChart();saveState();
}
async function doRefresh(){
  // CryptoCompare chart data is fetched fresh each time (no cache for chart data)
  await loadChart(ST.coin.id, ST.tf);
}

/* indicator info tooltips */
const IT={
  ma:{h:'MA(20) — Moving Average',p:'The average closing price over the last 20 candles. Smooths out noise to reveal the true trend direction. Simple and widely used.',s:'<b>Price above MA</b> = bullish trend &nbsp;|&nbsp; <s>Price below MA</s> = bearish<br>Golden Cross: fast MA crosses above slow MA = major buy signal'},
  ema:{h:'EMA(50) — Exponential MA',p:'Like MA but gives more weight to recent prices, so it reacts faster to price changes. Better for catching trend shifts early.',s:'<b>Price above EMA</b> = uptrend &nbsp;|&nbsp; <s>Price below EMA</s> = downtrend<br>EMA crossovers are popular momentum signals'},
  bb:{h:'Bollinger Bands',p:'Three lines: 20-period MA center with upper/lower bands set 2 standard deviations apart. They expand when volatile, contract when calm.',s:'<b>Near upper band</b> = overbought<br><s>Near lower band</s> = oversold<br>Band squeeze → big move coming!'},
  vwap:{h:'VWAP — Volume Weighted Avg Price',p:'The average price weighted by volume. Used by institutional traders as a key benchmark throughout the trading day.',s:'<b>Price above VWAP</b> = bullish day sentiment<br><s>Price below VWAP</s> = bearish day sentiment'},
  rsi:{h:'RSI(14) — Relative Strength Index',p:'Measures price momentum on a 0–100 scale over 14 periods. Shows when assets are statistically overbought or oversold.',s:'<s>RSI above 70</s> = Overbought (potential pullback)<br><b>RSI below 30</b> = Oversold (potential bounce)<br>Watch for RSI divergence from price!'},
  macd:{h:'MACD (12,26,9)',p:'Shows momentum shifts via two EMAs. The MACD line (purple) crossing the signal line (orange) generates signals. Histogram shows strength.',s:'<b>MACD crosses above signal</b> = bullish<br><s>MACD crosses below signal</s> = bearish<br>Shrinking histogram = trend losing momentum'},
};
function showIT(e,n){const t=document.getElementById('iTip'),i=IT[n];if(!i)return;document.getElementById('itH').textContent=i.h;document.getElementById('itP').textContent=i.p;document.getElementById('itS').innerHTML=i.s;t.style.display='block';const r=e.target.getBoundingClientRect();t.style.left=Math.min(r.left,innerWidth-275)+'px';t.style.top=(r.bottom+8)+'px';}
function hideIT(){document.getElementById('iTip').style.display='none';}

/* ══════════════════ TIME MACHINE ══════════════════ */
function initTimeMachine(){
  const inp=document.getElementById('tmDate');
  const today=new Date();
  inp.max=today.toISOString().slice(0,10);
  // Default to 2 years ago
  const ago=new Date(today);ago.setFullYear(ago.getFullYear()-2);
  inp.value=ago.toISOString().slice(0,10);
  for(const id of ['tmDate','tmMode','tmAmt'])document.getElementById(id)?.addEventListener('input',cancelTimeMachineLookup);
}

let tmLookupSequence=0;
function cancelTimeMachineLookup(){
  tmLookupSequence++;
  const res=document.getElementById('tmResult');
  if(res){ res.classList.remove('show'); res.replaceChildren(); }
  document.getElementById('tmLoading')?.classList.remove('show');
  window._lastTMResult=null;
}

function tmDateLabel(time) {
  return new Date(time).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
}

function tmCurrentQuote(id) {
  return getFreshPaperQuote(id) || getVerifiedAlertQuote(id) || null;
}

async function runTimeMachine() {
  cancelTimeMachineLookup();
  const request=tmLookupSequence;
  const date=document.getElementById('tmDate')?.value || '';
  const mode=document.getElementById('tmMode')?.value || 'lump';
  const coin={...ST.coin};
  const current=()=>request===tmLookupSequence && ST.coin.id===coin.id &&
    document.getElementById('tmDate')?.value===date && (document.getElementById('tmMode')?.value||'lump')===mode;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){showTMError('Please pick a valid date.');return;}
  const start=Date.parse(date+'T00:00:00Z');
  const day=86400000;
  const now=Date.now();
  if(!Number.isFinite(start)||new Date(start).toISOString().slice(0,10)!==date){
    showTMError('Please enter a valid date.');return;
  }
  if(start>now){showTMError('Cannot look up a future date.');return;}
  if(start<Date.UTC(2010,0,1)){showTMError('Price data is not available before 2010.');return;}
  const displayDate=tmDateLabel(start);
  const amount=Number(document.getElementById('tmAmt')?.value);
  if(!Number.isFinite(amount)||amount<=0){showTMError('Enter a positive practice amount.');return;}
  const load=document.getElementById('tmLoading');
  load?.classList.add('show');
  const candleSnapshot=ST.chartAssetId===coin.id ? ST.candles.slice() : [];
  const capturedChartSource=ST.chartSource,capturedChartRange=ST.tf;
  const context={coin,current,candles:candleSnapshot,currentQuote:tmCurrentQuote(coin.id),now};
  try{
    if(mode==='dca'){
      const handled = typeof window.runTimeMachineDCA==='function'&&
        await window.runTimeMachineDCA(start,displayDate,amount,context);
      if(current()&&!handled)showTMError('Not enough dated price history to calculate weekly practice buys for this period.');
      return;
    }

    const end=start+day;
    const symbol=String(coin.symbol||'').toUpperCase();
    const show=(price,source,details={})=>{
      if(current())showTMSuccess(price,displayDate,coin,amount,context.currentQuote,source,details);
    };
    if(knownExchangeAsset(coin.id,symbol)){
      try {
        const onExchange=await hasCoinbaseUSD(symbol);
        if(!current())return;
        if(onExchange && end<=now){
          const q=new URLSearchParams({start:new Date(start).toISOString(),end:new Date(end).toISOString(),granularity:'86400'});
          const response=await fetchMarketRequest(`https://api.exchange.coinbase.com/products/${encodeURIComponent(symbol)}-USD/candles?${q}`);
          if(response.ok){
            const rows=await response.json();
            if(!current())return;
            const row=Array.isArray(rows) && rows.find(r=>Number(r[0])*1000===start && Number.isFinite(Number(r[4])) && Number(r[4])>0);
            if(row){show(Number(row[4]),'Coinbase daily close · UTC');return;}
          }
        }
      }catch(_){}
    }
    if(!current())return;

    // Exact-ID provider snapshot. Do not feed replacement ticker history into a long-tail token.
    try{
      const [yyyy,mm,dd]=date.split('-');
      const histUrl=`${CG}/coins/${encodeURIComponent(coin.id)}/history?date=${dd}-${mm}-${yyyy}`;
      const r=await fetchMarketRequest(histUrl);
      if(r.ok){
        const data=await r.json();
        if(!current())return;
        const price=Number(data?.market_data?.current_price?.usd);
        if(Number.isFinite(price)&&price>0){show(price,'CoinGecko dated snapshot',{mcap:data?.market_data?.market_cap?.usd});return;}
      }
    }catch(_){}
    if(!current())return;

    // Display a dated bar only if it actually belongs to that UTC day.
    // Weekly bars aggregate across dates and are not day-price substitutes.
    const isWeekly=capturedChartRange==='max'||capturedChartRange==='1825';
    const onDay=isWeekly?null:candleSnapshot
      .filter(c=>c.t>=start&&c.t<end&&c.t<=now&&Number.isFinite(c.c)&&c.c>0)
      .sort((a,b)=>b.t-a.t)[0];
    if(onDay){
      const source=capturedChartSource&&capturedChartSource!=='Unavailable'?capturedChartSource:'Chart data';
      show(onDay.c,`${source} chart bar · ${new Date(onDay.t).toISOString().slice(11,16)} UTC`);
      return;
    }
    showTMError(`No exact-date price found for ${displayDate} (UTC). Try another date.`);
  }finally{
    if(current())load?.classList.remove('show');
  }
}

function showTMSuccess(price,dateStr,coin,investAmt,currentQuote,source,{mcap}={}){
  const resEl=document.getElementById('tmResult');
  const nowPrice=currentQuote?.price>0?currentQuote.price:null;
  const whatIf=nowPrice!=null?investAmt*nowPrice/price:null;
  const change=whatIf!=null?(whatIf/investAmt-1)*100:null;
  const pctClass=change==null?'':change>=0?'pos':'neg';
  const pctText=change==null?'':(change>=0?'+':'')+change.toFixed(2)+'%';
  window._lastTMResult=whatIf==null?null:{
    mode:'lump',symbol:coin.symbol,name:coin.name,dateStr,entryPrice:price,
    exitPrice:nowPrice,invested:investAmt,currentVal:whatIf,pnlPct:change,pnlUSD:whatIf-investAmt,source
  };
  resEl.innerHTML=`
    <span class="tm-r-coin">${escHtml(coin.name)} <span style="color:var(--text3);font-size:.7rem;">${escHtml(coin.symbol)}</span></span>
    <span class="tm-r-date">📅 ${escHtml(dateStr)} (UTC)</span>
    <span class="tm-r-price">$${fP(price)}</span>
    ${whatIf!=null?`<span class="tm-r-whatif">💵 $${fP(investAmt)} then → <strong class="${pctClass}">$${fP(whatIf)}</strong> at the latest quote <span class="tm-r-change ${pctClass}">(${pctText})</span></span>`:
    '<span class="tm-r-note">Waiting for a fresh quote to estimate the change since then.</span>'}
    ${mcap?`<span class="tm-r-note">MCap $${fL(mcap)}</span>`:''}
    <span class="tm-r-note">via ${escHtml(source)}</span>
    ${whatIf!=null?'<button type="button" class="tm-share-btn" onclick="shareTimeMachineCard()">📸 Flex Card</button>':''}`;
  resEl.classList.add('show');
}

function showTMError(msg){
  const loadEl=document.getElementById('tmLoading'),resEl=document.getElementById('tmResult');
  loadEl.classList.remove('show');
  resEl.innerHTML=`<span class="tm-error">⚠ ${escHtml(msg)}</span>`;
  resEl.classList.add('show');
}

function scrollChartToDate(targetTs){
  if(!ST.candles.length)return;
  // Find closest candle
  let best=0,bestDist=Infinity;
  ST.candles.forEach((c,i)=>{const d=Math.abs(c.t-targetTs);if(d<bestDist){bestDist=d;best=i;}});
  // Center view around it
  const half=Math.floor(ST.zoom.r/2);
  ST.zoom.s=Math.max(0,Math.min(ST.candles.length-ST.zoom.r,best-half));
  renderChart();
  // Draw Time Machine marker
  setTimeout(()=>drawTMMarker(best),50);
}

function drawTMMarker(candleIdx){
  const pc=document.getElementById('priceCanvas');
  if(!pc)return;
  const ctx=pc.getContext('2d');
  const dpr=window.devicePixelRatio||1;
  const{s,r}=ST.zoom;
  const visIdx=candleIdx-s;
  if(visIdx<0||visIdx>=r)return;
  const pL=8,pR=82,W=pc.clientWidth||pc.width/dpr,pH=pc.clientHeight||pc.height/dpr;
  const cW=W-pL-pR,cw=cW/r,x=pL+(visIdx+.5)*cw;
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.scale(dpr,dpr);
  // Glowing vertical line
  ctx.strokeStyle='rgba(123,47,255,.9)';ctx.lineWidth=2;ctx.setLineDash([6,4]);
  ctx.beginPath();ctx.moveTo(x,12);ctx.lineTo(x,pH-20);ctx.stroke();
  ctx.setLineDash([]);
  // Label pill
  ctx.font='bold 8px ui-monospace';
  const label='⏳ TIME MACHINE';const lw=ctx.measureText(label).width+16;
  const bx=Math.max(pL,Math.min(W-pR-lw,x-lw/2));
  ctx.fillStyle='rgba(123,47,255,.92)';
  ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,3,lw,13,3):ctx.rect(bx,3,lw,13);
  ctx.fill();
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(label,bx+lw/2,12);
  ctx.restore();
  setTimeout(()=>renderChart(),4500);
}
function fP(p){if(p==null||!isFinite(p))return'—';if(p===0)return'0.00';const a=Math.abs(p);if(a<.000001)return p.toFixed(9);if(a<.00001)return p.toFixed(8);if(a<.001)return p.toFixed(6);if(a<.1)return p.toFixed(5);if(a<1)return p.toFixed(4);return p.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
function fPnL(pnlUSD, pnlPct){if(pnlUSD==null||!isFinite(pnlUSD))return'+$0.00 (+0.00%)';const sign=pnlUSD>=0?'+':'-';const usdStr=Math.abs(pnlUSD).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});const pctSign=pnlPct>=0?'+':'';const pctStr=(pnlPct||0).toFixed(2);return `${sign}$${usdStr} (${pctSign}${pctStr}%)`;}
function fL(n){if(!n||!isFinite(n)||n<=0)return'—';if(n>=1e12)return(n/1e12).toFixed(2)+'T';if(n>=1e9)return(n/1e9).toFixed(2)+'B';if(n>=1e6)return(n/1e6).toFixed(2)+'M';if(n>=1e3)return(n/1e3).toFixed(1)+'K';return n.toFixed(2);}
function escHtml(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function escapeHTML(s){return escHtml(s);}
function escJs(s){return escHtml(String(s??'').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\r|\n|\u2028|\u2029/g,' '));}
function safeUrl(u){const s=String(u||'').trim();if(!s)return'';if(/^https?:\/\//i.test(s)||s.startsWith('./')||s.startsWith('/'))return s;return'';}
function esc(s){return escJs(s);}
function rc(s){const cols=['#f7931a','#627eea','#9945ff','#0033ad','#c2a633','#7DB0FF','#ff6b35','#3FB950','#e84142','#26a17b','#2775ca','#f0b90b'];let h=0;for(let i=0;i<(s||'').length;i++)h=(h*31+s.charCodeAt(i))%cols.length;return cols[h];}


/* ══════════════════ LEARN SECTION HELPERS ══════════════════ */
function scrollLearn(id){
  const el=document.getElementById(id);
  if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
}
function updateChecklistBadge(){
  const items = Array.from(document.querySelectorAll('#sec-checklist .ls-cl-item'));
  const doneCount = items.filter(it => it.classList.contains('done')).length;
  const badge = document.getElementById('lsProgressBadge');
  if(badge){
    badge.textContent = doneCount >= items.length && items.length > 0
      ? `✓ ${doneCount} / ${items.length} Mastered!`
      : `${doneCount} / ${items.length} Complete`;
    badge.classList.toggle('mastered', items.length > 0 && doneCount >= items.length);
  }
}
function restoreChecklist(){
  try{
    const saved = JSON.parse(localStorage.getItem('tt_checklist_v1') || '[]');
    if(Array.isArray(saved)){
      const items = document.querySelectorAll('#sec-checklist .ls-cl-item');
      saved.forEach(idx => { if(items[idx]) items[idx].classList.add('done'); });
    }
  }catch(e){}
  updateChecklistBadge();
}
function lsCk(el){
  el.classList.toggle('done');
  try{
    const items = Array.from(document.querySelectorAll('#sec-checklist .ls-cl-item'));
    const doneIdx = items.map((it, i) => it.classList.contains('done') ? i : -1).filter(i => i >= 0);
    localStorage.setItem('tt_checklist_v1', JSON.stringify(doneIdx));
  }catch(e){}
  updateChecklistBadge();
}
function activateIndicator(name){
  // Switch to chart tab and enable the indicator
  showTab('chart');
  if(!ST.inds.has(name)){
    ST.inds.add(name);
    const btn=document.getElementById('i'+name.toUpperCase());
    if(btn) btn.classList.add('on');
    document.querySelectorAll('.ind-panel .ind').forEach(b=>{
      if(b.getAttribute('onclick')&&b.getAttribute('onclick').includes("'"+name+"'")){b.classList.add('on');}
    });
    renderChart();
    saveState();
  }
}

/* ══════════════════ TABS / THEME / CHECKLIST ══════════════════ */
let _lastMobileView = 'market';
/* One owner for the header's selected section: class and aria-current move together. */
function setNavOn(btn, on){
  if(!btn) return;
  btn.classList.toggle('on', !!on);
  if(on) btn.setAttribute('aria-current', 'page');
  else btn.removeAttribute('aria-current');
}

function showMobileMarketView(){
  _lastMobileView = 'market';
  showTab('chart');
  const layout = document.querySelector('.layout');
  if(layout){
    layout.classList.add('mobile-view-market');
    layout.classList.remove('mobile-view-chart');
  }
  setNavOn(document.getElementById('navMarketBtn'), true);
  setNavOn(document.getElementById('navChartBtn'), false);
}
window.showMobileMarketView = showMobileMarketView;

function showMobileChartView(){
  _lastMobileView = 'chart';
  showTab('chart');
  const layout = document.querySelector('.layout');
  if(layout){
    layout.classList.remove('mobile-view-market');
    layout.classList.add('mobile-view-chart');
  }
  setNavOn(document.getElementById('navMarketBtn'), false);
  setNavOn(document.getElementById('navChartBtn'), true);
  setTimeout(()=>{
    if(typeof renderChart === 'function') renderChart();
  }, 60);
}
window.showMobileChartView = showMobileChartView;

// View-only mode: reuse the same selected asset, timeframe, and market data.
var beginnerChartMode=false;
(() => {
  const chart=document.getElementById('chartTab'),button=document.getElementById('mobileChartToolsToggle');
  if(!chart||!button)return;
  let expanded=false;
  try{expanded=localStorage.getItem('tt_mobile_chart_details')==='1';}catch{}
  const paint=()=>{
    chart.classList.toggle('tt-mobile-compact',!expanded);
    button.setAttribute('aria-expanded',String(expanded));
    button.setAttribute('aria-label',expanded?'Hide extra chart tools and details':'Show more chart tools and details');
    button.textContent=expanded?'Less ▴':'More ▾';
    if(typeof _initAppCalled!=='undefined'&&_initAppCalled)requestAnimationFrame(()=>renderChart());
  };
  button.addEventListener('click',()=>{expanded=!expanded;try{localStorage.setItem('tt_mobile_chart_details',expanded?'1':'0');}catch{}paint();});
  paint();
})();
// Independent quick indicator controls: do not require opening More or scrolling past the chart.
function syncMobileIndicators(){
  const trigger=document.getElementById('mobileIndicatorsBtn');
  if(!trigger)return;
  const count=ST.inds.size, expanded=trigger.getAttribute('aria-expanded')==='true';
  const label='Indicators'+(count?' ('+count+')':'')+(expanded?' ▴':' ▾');
  if(trigger.textContent!==label)trigger.textContent=label;
  document.querySelectorAll('[data-mobile-indicator]').forEach(btn=>{
    const active=ST.inds.has(btn.dataset.mobileIndicator),pressed=String(active);
    btn.classList.toggle('on',active);
    if(btn.getAttribute('aria-pressed')!==pressed)btn.setAttribute('aria-pressed',pressed);
  });
}
(() => {
  const trigger=document.getElementById('mobileIndicatorsBtn'),panel=document.getElementById('mobileIndicatorPanel');
  if(!trigger||!panel)return;
  trigger.addEventListener('click',()=>{
    panel.hidden=!panel.hidden;
    trigger.setAttribute('aria-expanded',String(!panel.hidden));
    syncMobileIndicators();requestAnimationFrame(renderChart);
  });
  panel.addEventListener('click',event=>{
    const btn=event.target.closest('[data-mobile-indicator]');
    if(!btn||!panel.contains(btn))return;
    toggleInd(btn.dataset.mobileIndicator);
  });
})();
let beginnerDrawingBefore=null;
function refreshBeginnerChartStatus(status){
  const el=document.getElementById('beginnerChartData');
  if(!el||!beginnerChartMode)return;
  const last=ST.candles.at(-1);
  const msg=status==='loading'?'Loading chart history…'
    :status==='error'||!last||ST.chartSource==='Unavailable'?'Chart history unavailable'
    :'History from '+ST.chartSource+' · last bar '+new Date(last.t).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  if(el.textContent!==msg)el.textContent=msg;
}
// Read a snapshot of actual, visible market bars; do not modify canvas interactions.
(() => {
  const byId = id => document.getElementById(id);
  const guideOpen = byId('beginnerGuideOpen');
  const candleOpen = byId('explainCandleOpen');
  const guide = byId('beginnerChartGuide');
  const dialog = byId('explainCandleDialog');
  if(!guideOpen || !candleOpen || !guide || !dialog) return;
  const prev = byId('explainCandlePrev');
  const next = byId('explainCandleNext');
  const time = new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'});
  const number = new Intl.NumberFormat(undefined,{maximumSignificantDigits:8});
  const usd = value => '$' + number.format(value);
  let bars = [], cursor = 0, source = '', pair = '';

  function paint(){
    const bar = bars[cursor];
    const meta = byId('explainCandleMeta');
    const summary = byId('explainCandleSummary');
    prev.setAttribute('aria-disabled', String(!bar || cursor === 0));
    next.setAttribute('aria-disabled', String(!bar || cursor === bars.length - 1));
    byId('explainCandleValues').hidden = !bar;
    if(!bar){
      meta.textContent = pair;
      summary.textContent = 'No market candle to explain yet. Close this panel and wait for history, or use Retry chart if it is unavailable.';
      return;
    }
    meta.textContent = pair + ' · ' + time.format(bar.t) + ' UTC · ' + source
      + ' · Bar ' + (cursor + 1) + ' of ' + bars.length;
    const change = bar.c - bar.o;
    const pct = number.format(Math.abs(change / bar.o) * 100) + '%';
    const move = change > 0 ? 'up ' + pct : change < 0 ? 'down ' + pct : 'unchanged';
    summary.textContent = 'The price opened at ' + usd(bar.o) + ' and closed at ' + usd(bar.c)
      + ' (' + move + '). The observed price ranged from ' + usd(bar.l) + ' to ' + usd(bar.h) + '.'
      + (source === 'CoinGecko' ? ' CoinGecko chart bars may summarize sampled prices rather than exchange trades.' : '');
    for(const k of ['o','c','l','h']) byId('explainCandlePrice'+k.toUpperCase()).textContent = usd(bar[k]);
    byId('explainCandleVol').textContent = source === 'CoinGecko' ? 'Not supplied per bar'
      : bar.v > 0 ? number.format(bar.v) + (source === 'CryptoCompare' ? ' (provider units)' : ' ' + pair.split('/')[0])
      : 'No positive volume reported';
  }

  function step(dir){
    const target = cursor + dir;
    if(target >= 0 && target < bars.length){
      cursor = target;
      paint();
    }
  }

  for(const modal of [guide, dialog]){
    modal.querySelector('[data-chart-learning-close]').addEventListener('click', () => modal.close());
    modal.addEventListener('keydown', e => {
      // Native dialog still handles Tab, Escape and button activation.
      e.stopPropagation();
      if(modal === dialog && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')){
        e.preventDefault();
        step(e.key === 'ArrowLeft' ? -1 : 1);
      }
    });
  }
  guideOpen.addEventListener('click', () => guide.showModal());
  candleOpen.addEventListener('click', () => {
    pair = ST.coin.symbol + '/USD';
    source = ST.chartSource;
    const {s,r} = ST.zoom;
    const start = Math.max(0,s);
    const end = Math.min(ST.candles.length,s+r);
    bars = source && source !== 'Unavailable' && source !== 'Est. Preview'
      ? ST.candles.slice(start,end).filter(bar => [bar.t,bar.o,bar.h,bar.l,bar.c].every(value=>Number.isFinite(value)&&value>0)).map(bar=>({...bar}))
      : [];
    cursor = Math.max(0,bars.length-1);
    paint();
    dialog.showModal();
  });
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  dialog.addEventListener('close', () => { bars = []; });
})();

function setBeginnerChart(on = !beginnerChartMode){
  const chart=document.getElementById('chartTab');
  const button=document.getElementById('beginnerChartToggle');
  const content=document.getElementById('beginnerChartContent');
  if(!chart||!button||!content||Boolean(on)===beginnerChartMode)return;

  if(on){
    beginnerDrawingBefore={coin:ST.coin.id,tool:DRW.tool,pending:DRW.pending};
    setDrawTool(null);
    if(typeof window.closeShareMenu==='function')window.closeShareMenu();
    if(typeof window.closeComparePopover==='function')window.closeComparePopover();
    if(typeof cancelNoteInput==='function')cancelNoteInput();
  }

  beginnerChartMode=Boolean(on);
  chart.classList.toggle('beginner-chart-mode',beginnerChartMode);
  content.hidden=!beginnerChartMode;
  button.setAttribute('aria-expanded',String(beginnerChartMode));
  button.textContent=beginnerChartMode?'Full dashboard':'Beginner view';

  if(beginnerChartMode){
    const state=document.getElementById('cLoad');
    refreshBeginnerChartStatus(state?.style.display==='flex'&&document.getElementById('chartRetry')?.hidden?'loading':'');
  } else if(beginnerDrawingBefore){
    if(beginnerDrawingBefore.coin===ST.coin.id){
      setDrawTool(beginnerDrawingBefore.tool);
      DRW.pending=beginnerDrawingBefore.pending;
    }
    beginnerDrawingBefore=null;
  }
  if(document.activeElement!==button && chart.contains(document.activeElement))button.focus({preventScroll:true});
  requestAnimationFrame(renderChart);
}
window.setBeginnerChart=setBeginnerChart;

function showTab(n){
  const chartEl = document.getElementById('chartTab');
  const learnEl = document.getElementById('learnSec');
  const mktEl   = document.getElementById('marketsSec');
  const pfEl    = document.getElementById('portfolioSec');
  if(chartEl) chartEl.style.display = n==='chart' ? 'flex' : 'none';
  if(learnEl) learnEl.style.display = n==='learn' ? 'flex' : 'none';
  if(mktEl)   mktEl.style.display   = n==='markets' ? 'block' : 'none';
  if(pfEl)    pfEl.style.display    = n==='portfolio' ? 'block' : 'none';

  const layout = document.querySelector('.layout');
  const isMobMarket = window.innerWidth <= 768 && layout?.classList.contains('mobile-view-market');
  // Sync nav buttons accurately on Desktop, Tablet, and Mobile
  document.querySelectorAll('.hdr-nav .nb').forEach(b=>{
    if(b.id === 'navMarketBtn'){
      setNavOn(b, n === 'chart' && isMobMarket);
      return;
    }
    if(b.id === 'navExploreBtn'){
      setNavOn(b, n === 'markets');
      return;
    }
    if(b.id === 'navChartBtn'){
      setNavOn(b, n === 'chart' && !isMobMarket);
      return;
    }
    if(b.id === 'navPortfolioBtn'){
      setNavOn(b, n === 'portfolio');
      return;
    }
    if(b.id === 'navTradeBtn') return;
    if(b.id === 'navLearnBtn' || (b.textContent||'').includes('Learn')){
      setNavOn(b, n === 'learn');
    }
  });
  if(n==='chart') setTimeout(renderChart,50);
  if(n==='markets' && typeof window.loadMarketsWorkspace === 'function') window.loadMarketsWorkspace();
  if(typeof window.onMarketsVisibilityChange === 'function') window.onMarketsVisibilityChange(n === 'markets');
  if(n==='portfolio' && typeof window.renderPortfolioWorkspace === 'function') window.renderPortfolioWorkspace();
}
function ck(li){li.classList.toggle('done');li.querySelector('.ck').textContent=li.classList.contains('done')?'✓':'';}
let lm=false;
function toggleTheme(skipSave = false){
  lm=!lm;
  /* Colours live in style.css (:root and [data-theme="light"]); this only flips the attribute,
     so there is one owner for the palette (Pass 1). */
  document.documentElement.setAttribute('data-theme', lm?'light':'dark');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if(metaTheme) metaTheme.setAttribute('content', lm ? '#f0f4fa' : '#0B0D11');
  const tbtn = document.querySelector('.theme-btn');
  if(tbtn){
    tbtn.setAttribute('aria-pressed', lm ? 'true' : 'false');
    tbtn.setAttribute('title', lm ? 'Switch to Dark Mode' : 'Switch to Light Mode');
  }
  const tog = document.getElementById('smThemeToggle');
  if(tog) tog.checked = lm;
  if(typeof _lastFG === 'object' && _lastFG) drawFGGauge(_lastFG.score, _lastFG.col);
  if(typeof _miniChartsCache === 'object' && ST.coin && _miniChartsCache[ST.coin.symbol]){
    const mc = _miniChartsCache[ST.coin.symbol];
    Object.keys(mc).forEach(tf => drawMiniChart(tf, mc[tf]));
  }
  renderChart();
  if(typeof window.renderPortfolioWorkspace === 'function'){
    const pfSec = document.getElementById('portfolioSec');
    if(pfSec && pfSec.style.display !== 'none') window.renderPortfolioWorkspace();
  }
  if(!skipSave) saveState();
}

/* resize & orientation */
(() => {
  const zone = document.getElementById('chartZone');
  if(!zone || typeof ResizeObserver === 'undefined') return;
  let raf = 0;
  new ResizeObserver(() => {
    // Coalesce a burst of resize callbacks into one paint per frame.
    if(raf) return;
    raf = requestAnimationFrame(() => { raf = 0; renderChart(); });
  }).observe(zone);
})();
window.addEventListener('orientationchange', () => setTimeout(renderChart, 150));
window.addEventListener('resize', () => {
  const layout = document.querySelector('.layout');
  if(!layout) return;
  if(window.innerWidth > 768 && window.innerHeight > 520){
    layout.classList.remove('mobile-view-market');
    layout.classList.remove('mobile-view-chart');
  } else if(window.innerWidth <= 768 && window.innerHeight > window.innerWidth){
    if(!layout.classList.contains('mobile-view-market') && !layout.classList.contains('mobile-view-chart')){
      layout.classList.add(_lastMobileView === 'chart' ? 'mobile-view-chart' : 'mobile-view-market');
    }
  }
});

/* ══════════════════ INIT APP ══════════════════ */
async function initApp(){
  // ── Restore saved state first ───────────────────────────
  const hadSaved = loadState();
  if(ST.coin){
    const initMc = getCoinMcap(ST.coin);
    if(initMc > 0) ST.coin.mcap = initMc;
    updateHdr(ST.coin);
  }

  // Show chart tab by default
  showTab('chart');

  // On mobile portrait, start in clean Market Watchlist view
  if(window.innerWidth <= 768 && window.innerHeight > window.innerWidth){
    showMobileMarketView();
  }

  setupSearch();
  setupModalSearch();
  // Preload token tickers in the background to ensure instantaneous browsing & zero rate limit delay
  if(window.FallbackMarketEngine && typeof window.FallbackMarketEngine.loadTickers === 'function'){
    FallbackMarketEngine.loadTickers().catch(()=>{});
  }
  initCoinInfoPopup();
  initTimeMachine();
  updateAlertCoinName();
  renderAlerts();
  initPaperTrading();
  restoreChecklist();

  if(ST.showPatterns) {
    document.getElementById('patternBtn')?.classList.add('on');
    const banner = document.getElementById('patternBanner');
    if(banner){
      banner.classList.add('show');
      banner.style.display = 'flex';
    }
    const smToggle = document.getElementById('smPatternToggle');
    if(smToggle) smToggle.checked = true;
  }

  // Sync UI to restored state
  document.querySelectorAll('.tf').forEach(b=>{
    const tfMap={'1':'1d','7':'7d','30':'30d','90':'90d','365':'1y','1825':'5y','max':'MAX'};
    b.classList.toggle('on', b.textContent === (tfMap[ST.tf]||'30d'));
  });
  document.getElementById('candleBtn')?.classList.toggle('on', ST.ct==='candle');
  document.getElementById('lineBtn')?.classList.toggle('on',   ST.ct==='line');
  // Sync all indicator buttons (right panel rp-ind + mobile ind-panel)
  ST.inds.forEach(n=>{
    document.getElementById('i'+n.toUpperCase())?.classList.add('on');
    document.querySelectorAll('.ind-panel .ind').forEach(b=>{
      if(b.getAttribute('onclick')&&b.getAttribute('onclick').includes("'"+n+"'")){b.classList.add('on');}
    });
  });
  // Restore draw color
  if(DRW.color){
    const colorMap={'#7DB0FF':'dcAqua','#3FB950':'dcGreen','#F05252':'dcRed','#ffc800':'dcYellow','#9664ff':'dcPurple'};
    const btnId=colorMap[DRW.color];
    if(btnId) setDrawColor(DRW.color,btnId);
  }
  // Default pointer active
  document.getElementById('dtPointer')?.classList.add('on');

  // Draw placeholder gauge while loading
  drawFGGauge(50,'#ffc800');
  setDot('wait');

  // Initialize Real-Time Live Price Streaming Engine IMMEDIATELY
  try { LivePriceEngine.init(); } catch(e) { console.warn('LivePriceEngine init notice:', e); }

  try { await loadPrices(); } catch(e) { console.warn('loadPrices notice:', e); }
  await sleep(150);
  try { await loadTrending(); } catch(e) { console.warn('loadTrending notice:', e); }
  await sleep(150);
  try { loadTicker(); } catch(e) { console.warn('loadTicker notice:', e); }
  await sleep(150);
  try { await loadChart(ST.coin.id, ST.tf); } catch(e) { console.warn('loadChart notice:', e); }

  // ── Auto-save + polling — staggered so they don't all fire at once ─────
  // Intervals are paused when tab is hidden to reduce CPU burn and
  // prevent the browser's document_idle from never settling.
  let _ivSave, _ivPrices, _ivTicker, _ivAlerts, _ivFG;
  let _ivTimeouts = [];
  function startIntervals(){
    stopIntervals();
    _ivSave = setInterval(saveState, 30000);
    _ivTimeouts.push(setTimeout(()=>{ if(!document.hidden) _ivPrices = setInterval(loadPrices, 90000); }, 5000));
    _ivTimeouts.push(setTimeout(()=>{ if(!document.hidden) _ivTicker = setInterval(loadTicker, 240000); }, 12000));
    _ivTimeouts.push(setTimeout(()=>{ if(!document.hidden) _ivAlerts = setInterval(checkAlerts, 15000); }, 3000));
    _ivTimeouts.push(setTimeout(()=>{ if(!document.hidden) _ivFG = setInterval(loadFearGreed, 3600000); }, 20000));
  }
  function stopIntervals(){
    _ivTimeouts.forEach(id=>clearTimeout(id));
    _ivTimeouts = [];
    [_ivSave,_ivPrices,_ivTicker,_ivAlerts,_ivFG].forEach(id=>clearInterval(id));
    _ivSave = _ivPrices = _ivTicker = _ivAlerts = _ivFG = null;
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){ stopIntervals(); }
    else { stopIntervals(); startIntervals(); loadPrices(); LivePriceEngine.connect(); }
  });
  startIntervals();

  // ── Fear & Greed ────────────────────────────────────────
  loadFearGreed();

  // ── Initialize v10.0 Pro Workspaces, Multi-Watchlist, Deep Links & Daily Challenge ──
  if(typeof window.initV10Features === 'function'){
    try { await window.initV10Features(); } catch(e) { console.warn('initV10Features notice:', e); }
  }

  if(hadSaved){
    showToast('👋 Welcome back!',
      `Restored your ${ST.wl.length} watchlist tokens and ${ALERTS.length} alert${ALERTS.length!==1?'s':''}.`,
      'info', 3500);
  }
}

/* ══════════════════ COIN INFO POPUP ══════════════════════ */
let _cipTimeout=null, _cipHideTimeout=null, _cipCurrentId=null;


// cipHover: read data-* attrs from button and call showCoinInfo safely
function cipHover(btn){
  showCoinInfo(
    {target:btn, stopPropagation:()=>{}},
    btn.dataset.id,
    btn.dataset.name,
    btn.dataset.sym,
    btn.dataset.img
  );
}
async function showCoinInfo(e, id, name, symbol, image){
  e.stopPropagation();
  clearTimeout(_cipHideTimeout);
  clearTimeout(_cipTimeout);

  const popup = document.getElementById('coinInfoPopup');
  if(!popup) return;

  // If same coin already loaded and visible, just keep it open
  if(_cipCurrentId === id && popup.classList.contains('show')) return;

  // Position the popup next to the hovered button
  const rect = e.target.getBoundingClientRect();
  const pw = 288, ph = 400;
  let left = rect.right + 12;
  let top  = rect.top - 10;
  if(left + pw > window.innerWidth  - 8) left = rect.left - pw - 8;
  if(left < 8) left = 8;
  if(top + ph > window.innerHeight - 8) top = window.innerHeight - ph - 8;
  if(top < 8) top = 8;
  popup.style.left = left + 'px';
  popup.style.top  = top  + 'px';

  // Update header — use innerHTML on wrapper, never outerHTML
  const col = rc(symbol || '');
  const wrap = document.getElementById('cipImgWrap');
  if(wrap){
    const abbr = escHtml((symbol||'?').substring(0,3));
    const safeImg = safeUrl(image);
    if(safeImg){
      wrap.innerHTML = `<img class="cip-img" src="${escHtml(safeImg)}" alt=""
        onerror="this.outerHTML='<div class=cip-img-fb style=background:${col}22;color:var(--text);border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:.48rem;font-weight:900;>◈</div>'">`;
    } else {
      wrap.innerHTML = `<div class="cip-img-fb" style="background:${col}22;color:var(--text);">${abbr}</div>`;
    }
  }
  const nameEl = document.getElementById('cipName');
  const symEl  = document.getElementById('cipSym');
  const body   = document.getElementById('cipBody');
  const footer = document.getElementById('cipFooter');
  if(nameEl) nameEl.textContent = name || '—';
  if(symEl)  symEl.textContent  = (symbol||'—') + ' / USD';
  if(body)   body.innerHTML = '<div class="cip-loading"><div class="spin" style="display:inline-block;width:12px;height:12px;border-width:1.5px;vertical-align:middle;margin-right:6px;"></div>Loading info…</div>';
  if(footer) footer.textContent = 'Hover away to close';

  _cipCurrentId = id;
  popup.classList.add('show');

  // Fetch full coin data — 5 min cache so repeated hovers are instant
  _cipTimeout = setTimeout(async () => {
    if(_cipCurrentId !== id) return;
    try {
      const data = await cgFetch(
        `/coins/${encodeURIComponent(id)}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
        300000
      );
      if(_cipCurrentId !== id) return;
      renderCoinInfoPopup(data);
    } catch(err) {
      if(_cipCurrentId !== id) return;
      try {
        if(window.FallbackMarketEngine && typeof window.FallbackMarketEngine.getPopupData === 'function'){
          const fallbackData = await FallbackMarketEngine.getPopupData(id);
          if(fallbackData && _cipCurrentId === id){
            renderCoinInfoPopup(fallbackData);
            return;
          }
        }
      } catch(fe) {}
      if(body) body.innerHTML = '<div class="cip-loading" style="color:var(--red);">⚠ Could not load — check connection</div>';
    }
  }, 250);
}

function renderCoinInfoPopup(d){
  const m=d.market_data||{};
  const price=m.current_price?.usd;
  const change24=m.price_change_percentage_24h;
  const change7=m.price_change_percentage_7d;
  const change30=m.price_change_percentage_30d;
  const ath=m.ath?.usd;
  const athDate=m.ath_date?.usd;
  const atl=m.atl?.usd;
  const mcap=m.market_cap?.usd;
  const vol=m.total_volume?.usd;
  const supply=m.circulating_supply;
  const maxSupply=m.max_supply;
  const rank=d.market_cap_rank;
  const genesis=d.genesis_date;
  const desc=(d.description?.en||'').replace(/<[^>]+>/g,'').substring(0,150);
  const categories=(d.categories||[]).filter(Boolean).slice(0,3).join(', ');
  const website=(d.links?.homepage||[]).filter(Boolean)[0]||'';
  const athPct=ath&&price?((price-ath)/ath*100):null;
  const athDateStr=athDate?new Date(athDate).toLocaleDateString('en-US',{month:'short',year:'numeric'}):'—';

  const row=(lbl,val,cls='')=>`<div class="cip-row"><span class="cip-lbl">${escHtml(lbl)}</span><span class="cip-val${cls?' '+cls:''}">${escHtml(val)}</span></div>`;
  const chCls=v=>v==null?'':(v>=0?' pos':' neg');
  const chStr=v=>v==null?'—':`${v>=0?'+':''}${v.toFixed(2)}%`;

  let body='';
  if(rank)         body+=row('Market Cap Rank','#'+rank,'accent');
  body+=row('Current Price',price?'$'+fP(price):'—','accent');
  if(change24!=null) body+=row('24h Change',chStr(change24),chCls(change24));
  if(change7!=null)  body+=row('7d Change', chStr(change7), chCls(change7));
  if(change30!=null) body+=row('30d Change',chStr(change30),chCls(change30));
  if(mcap)           body+=row('Market Cap','$'+fL(mcap));
  if(vol)            body+=row('24h Volume','$'+fL(vol));
  if(ath)            body+=row('All-Time High','$'+fP(ath));
  if(athPct!=null)   body+=row('From ATH',chStr(athPct),chCls(athPct));
  if(athDate)        body+=row('ATH Date',athDateStr);
  if(atl)            body+=row('All-Time Low','$'+fP(atl));
  if(supply)         body+=row('Circulating',fL(supply)+' '+(d.symbol||'').toUpperCase());
  if(maxSupply)      body+=row('Max Supply',fL(maxSupply));
  if(genesis)        body+=row('Launch Date',new Date(genesis).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}));
  if(categories)     body+=row('Categories',categories);

  document.getElementById('cipBody').innerHTML=body;

  // Footer: short description or website
  const footer=document.getElementById('cipFooter');
  if(footer){
    const safeWeb = safeUrl(website);
    if(desc) footer.innerHTML=`<span style="line-height:1.5;display:block;">${escHtml(desc)}${desc.length>=150?'…':''}</span>`;
    else if(safeWeb) footer.innerHTML=`<a href="${escHtml(safeWeb)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);text-decoration:none;">${escHtml(safeWeb.replace(/https?:\/\//i,'').split('/')[0])}</a>`;
    else footer.textContent='Hover away to close';
  }
}

function hideCoinInfo(){
  _cipHideTimeout=setTimeout(()=>{
    const popup=document.getElementById('coinInfoPopup');
    if(popup)popup.classList.remove('show');
    _cipCurrentId=null;
    clearTimeout(_cipTimeout);
  },400);
}
// Attach popup hover listeners - called from initApp after DOM is ready
function initCoinInfoPopup(){
  const popup=document.getElementById('coinInfoPopup');
  if(!popup)return;
  popup.addEventListener('mouseenter',()=>clearTimeout(_cipHideTimeout));
  popup.addEventListener('mouseleave',hideCoinInfo);
}

/* ── HATTY LINKS DROPDOWN ─────────────────────────────── */
function syncHattyAria(open){
  const b=document.querySelector('.hatty-drop-btn');
  if(b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
}
function closeHattyDrop(returnFocus){
  const w=document.getElementById('hattyDropWrap');
  if(!w) return;
  const wasOpen=w.classList.contains('open');
  w.classList.remove('open');
  syncHattyAria(false);
  if(returnFocus && wasOpen) document.querySelector('.hatty-drop-btn')?.focus();
}
function toggleHattyDrop(e){
  e.stopPropagation();
  const w=document.getElementById('hattyDropWrap');
  w.classList.toggle('open');
  syncHattyAria(w.classList.contains('open'));
}
document.addEventListener('click',e=>{
  const w=document.getElementById('hattyDropWrap');
  if(w&&!w.contains(e.target))closeHattyDrop(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeHattyDrop(true);
});


/* ══════════════════ CNT HELPERS ══════════════════ */
async function quickAddCNT(id, name, sym, img){
  const existing = ST.wl.find(c => c.id === id);
  if(existing){ await selectCoin(id, name, sym, img || existing.image || '', existing.price || 0); return; }
  showToast('🔵 Adding '+sym, 'Fetching '+name+' price…', 'info', 2000);
  await addToWL(id, name, sym, img);
  const newlyAdded = ST.wl.find(c=>c.id===id);
  await selectCoin(id, name, sym, img || newlyAdded?.image || '', newlyAdded?.price || 0);
}
function toggleCNTPanel(){
  const list = document.getElementById('cntList');
  const btn  = document.getElementById('cntToggle');
  if(!list || !btn) return;
  const collapsed = list.style.display === 'none';
  list.style.display = collapsed ? '' : 'none';
  btn.textContent = collapsed ? '▼' : '▶';
}
function openCardanoModal(){
  openModal();
  setTimeout(()=>{
    const btn = [...document.querySelectorAll('.mc')].find(b => b.textContent.includes('Cardano'));
    if(btn){ document.querySelectorAll('.mc').forEach(b=>b.classList.remove('on')); btn.classList.add('on'); ST.mb.cat='cardano-ecosystem'; ST.mb.page=1; fetchModal(); }
  }, 80);
}

/* ══════════════════ TRENDING COLLAPSE ══════════════════ */
function toggleTrendingPanel(){
  const body = document.getElementById('trList');
  const btn  = document.getElementById('trendingToggle');
  if(!body || !btn) return;
  const collapsed = body.style.display === 'none';
  body.style.display = collapsed ? '' : 'none';
  btn.textContent = collapsed ? '▼' : '▶';
}



/* Exposing functions to window for inline HTML handlers */
if(typeof animate === 'function') window.animate = animate;
if(typeof getUrl === 'function') window.getUrl = getUrl;
if(typeof apiFetchDirect === 'function') window.apiFetchDirect = apiFetchDirect;
if(typeof apiFetch === 'function') window.apiFetch = apiFetch;
if(typeof sleep === 'function') window.sleep = sleep;
if(typeof setDot === 'function') window.setDot = setDot;
if(typeof pxToCandleIdx === 'function') window.pxToCandleIdx = pxToCandleIdx;
if(typeof pxToPrice === 'function') window.pxToPrice = pxToPrice;
if(typeof priceToY === 'function') window.priceToY = priceToY;
if(typeof candleToX === 'function') window.candleToX = candleToX;
if(typeof setDrawTool === 'function') window.setDrawTool = setDrawTool;
if(typeof setDrawColor === 'function') window.setDrawColor = setDrawColor;
if(typeof undoDraw === 'function') window.undoDraw = undoDraw;
if(typeof clearDrawings === 'function') window.clearDrawings = clearDrawings;
if(typeof updateDrawCount === 'function') window.updateDrawCount = updateDrawCount;
if(typeof loadPrices === 'function') window.loadPrices = loadPrices;
if(typeof fetchCCPrice === 'function') window.fetchCCPrice = fetchCCPrice;
if(typeof fetchCCChart === 'function') window.fetchCCChart = fetchCCChart;
if(typeof loadChart === 'function') window.loadChart = loadChart;
if(typeof setupSearch === 'function') window.setupSearch = setupSearch;
if(typeof doSearch === 'function') window.doSearch = doSearch;
if(typeof clearSearch === 'function') window.clearSearch = clearSearch;
if(typeof sbAddWL === 'function') window.sbAddWL = sbAddWL;
if(typeof selectCoin === 'function') window.selectCoin = selectCoin;
if(typeof addToWL === 'function') window.addToWL = addToWL;
if(typeof removeFromWL === 'function') window.removeFromWL = removeFromWL;
if(typeof renderWL === 'function') window.renderWL = renderWL;
if(typeof selectCoinByIdx === 'function') window.selectCoinByIdx = selectCoinByIdx;
if(typeof refreshWL === 'function') window.refreshWL = refreshWL;
if(typeof updateHdr === 'function') window.updateHdr = updateHdr;
if(typeof loadTrending === 'function') window.loadTrending = loadTrending;
if(typeof loadTicker === 'function') window.loadTicker = loadTicker;
if(typeof openModal === 'function') window.openModal = openModal;
if(typeof closeModal === 'function') window.closeModal = closeModal;
if(typeof mBgClick === 'function') window.mBgClick = mBgClick;
if(typeof setMCat === 'function') window.setMCat = setMCat;
if(typeof setMSort === 'function') window.setMSort = setMSort;
if(typeof setupModalSearch === 'function') window.setupModalSearch = setupModalSearch;
if(typeof fetchModal === 'function') window.fetchModal = fetchModal;
if(typeof cgFetch === 'function') window.cgFetch = cgFetch;
if(typeof StorageCache !== 'undefined') window.StorageCache = StorageCache;
if(typeof FallbackMarketEngine !== 'undefined') window.FallbackMarketEngine = FallbackMarketEngine;
if(typeof renderModal === 'function') window.renderModal = renderModal;
if(typeof mAdd === 'function') window.mAdd = mAdd;
if(typeof renderMPg === 'function') window.renderMPg = renderMPg;
if(typeof mPage === 'function') window.mPage = mPage;
if(typeof renderChart === 'function') window.renderChart = renderChart;
if(typeof calcRSI === 'function') window.calcRSI = calcRSI;
if(typeof calcEMA === 'function') window.calcEMA = calcEMA;
if(typeof calcMACD === 'function') window.calcMACD = calcMACD;
if(typeof loadFearGreed === 'function') window.loadFearGreed = loadFearGreed;
if(typeof drawFGGauge === 'function') window.drawFGGauge = drawFGGauge;
if(typeof loadMiniCharts === 'function') window.loadMiniCharts = loadMiniCharts;
if(typeof drawMiniChart === 'function') window.drawMiniChart = drawMiniChart;
if(typeof setTFFromMini === 'function') window.setTFFromMini = setTFFromMini;
if(typeof detectPatterns === 'function') window.detectPatterns = detectPatterns;
if(typeof renderPatterns === 'function') window.renderPatterns = renderPatterns;
if(typeof renderFibDrawing === 'function') window.renderFibDrawing = renderFibDrawing;
if(typeof showNoteInput === 'function') window.showNoteInput = showNoteInput;
if(typeof saveState === 'function') window.saveState = saveState;
if(typeof loadState === 'function') window.loadState = loadState;
if(typeof clearSavedState === 'function') window.clearSavedState = clearSavedState;
if(typeof toggleAlertPanel === 'function') window.toggleAlertPanel = toggleAlertPanel;
if(typeof updateAlertCoinName === 'function') window.updateAlertCoinName = updateAlertCoinName;
if(typeof addAlert === 'function') window.addAlert = addAlert;
if(typeof deleteAlert === 'function') window.deleteAlert = deleteAlert;
if(typeof renderAlerts === 'function') window.renderAlerts = renderAlerts;
if(typeof checkAlerts === 'function') window.checkAlerts = checkAlerts;
if(typeof playAlertDing === 'function') window.playAlertDing = playAlertDing;
if(typeof triggerAlert === 'function') window.triggerAlert = triggerAlert;
if(typeof showToast === 'function') window.showToast = showToast;
if(typeof closeToast === 'function') window.closeToast = closeToast;
if(typeof openSettings === 'function') window.openSettings = openSettings;
if(typeof closeSettings === 'function') window.closeSettings = closeSettings;
if(typeof smBgClick === 'function') window.smBgClick = smBgClick;
if(typeof smToggleTheme === 'function') window.smToggleTheme = smToggleTheme;
if(typeof smTogglePatterns === 'function') window.smTogglePatterns = smTogglePatterns;
if(typeof smExportData === 'function') window.smExportData = smExportData;
if(typeof smClearDrawings === 'function') window.smClearDrawings = smClearDrawings;
if(typeof smClearAlerts === 'function') window.smClearAlerts = smClearAlerts;
if(typeof smClearEverything === 'function') window.smClearEverything = smClearEverything;
if(typeof showSettingsToast === 'function') window.showSettingsToast = showSettingsToast;
if(typeof setTF === 'function') window.setTF = setTF;
if(typeof setCT === 'function') window.setCT = setCT;
if(typeof toggleInd === 'function') window.toggleInd = toggleInd;
if(typeof doRefresh === 'function') window.doRefresh = doRefresh;
if(typeof showIT === 'function') window.showIT = showIT;
if(typeof hideIT === 'function') window.hideIT = hideIT;
if(typeof initTimeMachine === 'function') window.initTimeMachine = initTimeMachine;
if(typeof runTimeMachine === 'function') window.runTimeMachine = runTimeMachine;
if(typeof showTMSuccess === 'function') window.showTMSuccess = showTMSuccess;
if(typeof showTMError === 'function') window.showTMError = showTMError;
if(typeof scrollChartToDate === 'function') window.scrollChartToDate = scrollChartToDate;
if(typeof drawTMMarker === 'function') window.drawTMMarker = drawTMMarker;
if(typeof fP === 'function') window.fP = fP;
if(typeof fL === 'function') window.fL = fL;
if(typeof esc === 'function') window.esc = esc;
if(typeof rc === 'function') window.rc = rc;
if(typeof scrollLearn === 'function') window.scrollLearn = scrollLearn;
if(typeof lsCk === 'function') window.lsCk = lsCk;
if(typeof activateIndicator === 'function') window.activateIndicator = activateIndicator;
if(typeof showTab === 'function') window.showTab = showTab;
if(typeof ck === 'function') window.ck = ck;
if(typeof toggleTheme === 'function') window.toggleTheme = toggleTheme;
if(typeof enterApp === 'function') window.enterApp = enterApp;
if(typeof initApp === 'function') window.initApp = initApp;
if(typeof startIntervals === 'function') window.startIntervals = startIntervals;
if(typeof stopIntervals === 'function') window.stopIntervals = stopIntervals;
if(typeof cipHover === 'function') window.cipHover = cipHover;
if(typeof showCoinInfo === 'function') window.showCoinInfo = showCoinInfo;
if(typeof renderCoinInfoPopup === 'function') window.renderCoinInfoPopup = renderCoinInfoPopup;
if(typeof hideCoinInfo === 'function') window.hideCoinInfo = hideCoinInfo;
if(typeof initCoinInfoPopup === 'function') window.initCoinInfoPopup = initCoinInfoPopup;
if(typeof toggleHattyDrop === 'function') window.toggleHattyDrop = toggleHattyDrop;
if(typeof quickAddCNT === 'function') window.quickAddCNT = quickAddCNT;
if(typeof toggleCNTPanel === 'function') window.toggleCNTPanel = toggleCNTPanel;
if(typeof openCardanoModal === 'function') window.openCardanoModal = openCardanoModal;
if(typeof toggleTrendingPanel === 'function') window.toggleTrendingPanel = toggleTrendingPanel;

// Window global exports
window.enterApp = enterApp;
window.toggleCNTPanel = toggleCNTPanel;
window.openCardanoModal = openCardanoModal;
window.quickAddCNT = quickAddCNT;
window.toggleTrendingPanel = toggleTrendingPanel;
window.loadPrices = loadPrices;
window.loadChart = loadChart;
window.selectCoin = selectCoin;
window.selectCoinByIdx = selectCoinByIdx;
window.addToWL = addToWL;
window.removeFromWL = removeFromWL;
/* ══════════════════ PWA & CHROME APP INSTALL ══════════════════ */
let _deferredInstallPrompt = null;

function updateInstallAppBtn() {
  const btn = document.getElementById('installAppBtn');
  if (!btn) return;
  const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (isStandalone) {
    btn.classList.add('installed');
  } else {
    btn.classList.remove('installed');
  }
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  _deferredInstallPrompt = e;
  updateInstallAppBtn();
});

window.addEventListener('appinstalled', () => {
  _deferredInstallPrompt = null;
  const btn = document.getElementById('installAppBtn');
  if (btn) btn.classList.add('installed');
  if (typeof showToast === 'function') {
    showToast('App Installed!', 'Token-Tokens is now installed as an app on your device.', 'success');
  }
});

async function installPWA() {
  if (_deferredInstallPrompt) {
    try {
      _deferredInstallPrompt.prompt();
      const choice = await _deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        _deferredInstallPrompt = null;
      }
      return;
    } catch (err) {
      console.warn('PWA prompt error:', err);
    }
  }
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  if (isIOS) {
    showToast('Install on iOS / iPadOS', 'Tap the Share button (⎋) in your browser and select "Add to Home Screen" to install Token-Tokens.', 'info');
  } else {
    showToast('Install Chrome App', 'Click the Install icon (⊕) on the right side of your Chrome address bar (or Menu ⋮ → "Cast, save, and share" → "Install page as app…").', 'info');
  }
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
  window.addEventListener('load', () => {
    updateInstallAppBtn();
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service worker registration note:', err);
    });
  });
}

window.installPWA = installPWA;
window.refreshWL = refreshWL;
window.setTF = setTF;
window.setCT = setCT;
window.toggleInd = toggleInd;
window.openSettings = openSettings;
window.closeSettings = closeSettings;
window.openModal = openModal;
window.closeModal = closeModal;
window.setMCat = setMCat;
window.setMSort = setMSort;
window.runTimeMachine = runTimeMachine;
window.toggleAlertPanel = toggleAlertPanel;
window.addAlert = addAlert;
window.deleteAlert = deleteAlert;
window.setDrawTool = setDrawTool;
window.setDrawColor = setDrawColor;
window.undoDraw = undoDraw;
window.clearDrawings = clearDrawings;
window.smToggleTheme = smToggleTheme;
window.smTogglePatterns = smTogglePatterns;
window.smExportData = smExportData;
window.smClearDrawings = smClearDrawings;
window.smClearAlerts = smClearAlerts;
window.smClearEverything = smClearEverything;
window.togglePatternScanner = togglePatternScanner;
window.togglePaperTrading = togglePaperTrading;
window.setPTAmount = setPTAmount;
window.openSimPosition = openSimPosition;
window.closeSimPosition = closeSimPosition;

window.resetSimWallet = resetSimWallet;
window.openPnLModal = openPnLModal;
window.openPnLModalById = openPnLModalById;
window.selectPnLCard = selectPnLCard;
window.closePnLModal = closePnLModal;
window.downloadPnLCard = downloadPnLCard;
window.copyPnLCard = copyPnLCard;
window.LivePriceEngine = LivePriceEngine;
window.SIM = SIM;
window.updateSimUI = updateSimUI;
window.calcMicroTickPrice = calcMicroTickPrice;
window.DRW = DRW;
window.ST = ST;
window.CIRCULATING_SUPPLIES = CIRCULATING_SUPPLIES;
window.getCoinSupply = getCoinSupply;
window.getCoinMcap = getCoinMcap;
window.zoomChartAtPoint = zoomChartAtPoint;
window.detectPatterns = detectPatterns;
window.filterWatchlistSector = filterWatchlistSector;
window.getDailyStreak = getDailyStreak;
window.showMobileMarketView = showMobileMarketView;
window.showMobileChartView = showMobileChartView;
window.resetChartZoom = resetChartZoom;
window.openTradeHistoryModal = openTradeHistoryModal;
window.closeTradeHistoryModal = closeTradeHistoryModal;
window.ck = ck;
window.lsCk = lsCk;

// Global keyboard shortcuts (/ or Cmd+K Jump, 1-7 Timeframe, C/L Chart Type, P Patterns, 0 Fit Chart, T Theme, Esc Close)
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (typeof window.openCommandPalette === 'function') window.openCommandPalette();
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = (document.activeElement && document.activeElement.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) {
    if (e.key === 'Escape') {
      /* Dismissing results keeps focus in the box; only blur when there was
         nothing open to dismiss. */
      if (document.getElementById('sbDrop')?.classList.contains('show')) clearSearch();
      else document.activeElement.blur();
    }
    return;
  }
  if (e.key === '/') {
    e.preventDefault();
    if (typeof window.openCommandPalette === 'function') window.openCommandPalette();
    return;
  }
  const k = e.key.toLowerCase();
  if (k === 'escape') {
    /* Dialogs are owned by MODAL_CLOSE/setupModalA11y below. This handler
       closes only the popovers and drawing tools that are not dialogs. */
    if (document.getElementById('sbDrop')?.classList.contains('show')) clearSearch();
    if (typeof window.closeShareMenu === 'function') window.closeShareMenu();
    if (typeof window.closeComparePopover === 'function') window.closeComparePopover();
    if (typeof window.closePfTokenDropdown === 'function') window.closePfTokenDropdown();
    if (typeof cancelNoteInput === 'function') cancelNoteInput();
    if (typeof DRW === 'object' && DRW.tool && typeof setDrawTool === 'function') {
      setDrawTool(null);
    }
    return;
  }
  const tfKeys = { '1': ['1','1d'], '2': ['7','7d'], '3': ['30','30d'], '4': ['90','90d'], '5': ['365','1y'], '6': ['1825','5y'], '7': ['max','MAX'] };
  if (tfKeys[k]) {
    const [tfVal, tfLbl] = tfKeys[k];
    const btn = Array.from(document.querySelectorAll('.tf')).find(b => b.textContent.trim() === tfLbl);
    if (btn && typeof setTF === 'function') setTF(btn, tfVal);
    return;
  }
  if (k === 'c') { const b = document.getElementById('candleBtn'); if (b) setCT('candle', b); return; }
  if (k === 'l') { const b = document.getElementById('lineBtn'); if (b) setCT('line', b); return; }
  if (k === 'p') { togglePatternScanner?.(); return; }
  if (k === 'w') { if (typeof window.toggleLeftSidebar === 'function') window.toggleLeftSidebar(); return; }
  if (k === 'z') { if (typeof window.toggleFocusMode === 'function') window.toggleFocusMode(); return; }
  if (k === '0') { resetChartZoom?.(); return; }
  if (k === 't') { toggleTheme?.(); return; }
});


/* ══════════════════ MODAL ACCESSIBILITY ══════════════════
   The overlays already exist and are toggled with .hide. This adds the keyboard
   contract in one place instead of in nine openers: focus moves into the dialog,
   Tab stays inside, Escape closes, and focus returns to the trigger on close. */
const MODAL_CLOSE = {
  modalBg:'closeModal', settingsModal:'closeSettings', ptHistoryModal:'closeTradeHistoryModal',
  pnlModal:'closePnLModal', timeTravelModal:'closeTimeTravelGame', patternGuideModal:'closePatternGuideModal',
  cmdPaletteModal:'closeCommandPalette', mcapModal:'closeMcapWhatIfModal', snapshotModal:'closeChartSnapshotModal'
};
/* One registry drives observation, the focus trap, Escape and closing. */
const MODAL_ROOTS = Object.keys(MODAL_CLOSE);
const MODAL_FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
let _activeModal = null, _modalReturnFocus = null, _lastPointerTarget = null;
document.addEventListener('pointerdown', function(e){
  const t = e.target && e.target.closest ? e.target.closest('button,a,input,select,textarea,[role="button"],[onclick]') : null;
  if(t && t.tabIndex >= 0) _lastPointerTarget = t;
}, true);

function modalIsOpen(el){
  return !!el && !el.classList.contains('hide') && el.getClientRects().length > 0;
}
function openModalEl(){
  for(const id of MODAL_ROOTS){ const el = document.getElementById(id); if(modalIsOpen(el)) return el; }
  return null;
}
function modalBox(root){ return root.querySelector('[role="dialog"]') || root; }
function modalFocusables(root){
  return Array.from(modalBox(root).querySelectorAll(MODAL_FOCUSABLE)).filter(el =>
    el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"]')
  );
}
function focusIntoModal(root){
  const preferred = modalBox(root).querySelector('[data-modal-autofocus]');
  if(preferred && preferred.getClientRects().length){ preferred.focus({preventScroll:true}); return; }
  const items = modalFocusables(root);
  if(items.length){ items[0].focus({preventScroll:true}); return; }
  const box = modalBox(root);
  if(!box.hasAttribute('tabindex')) box.setAttribute('tabindex','-1');
  box.focus({preventScroll:true});
}
function syncModalState(){
  const open = openModalEl();
  if(open === _activeModal) return;
  const prev = _activeModal;
  _activeModal = open;
  const appRoot = document.getElementById('app');
  if(open){
    if(!prev){
      const active = document.activeElement;
      _modalReturnFocus = (active && active !== document.body) ? active : _lastPointerTarget;
      _lastPointerTarget = null;
    }
    /* aria-modal only guides AT; inert also removes the background from the
       tab order and from the accessibility tree while the dialog is up. */
    if(appRoot) appRoot.inert = true;
    requestAnimationFrame(function(){ if(_activeModal === open) focusIntoModal(open); });
  } else if(prev){
    if(appRoot) appRoot.inert = false;
    const back = _modalReturnFocus;
    _modalReturnFocus = null;
    if(back && back.isConnected && back.getClientRects().length) back.focus({preventScroll:true});
  }
}
function setupModalA11y(){
  MODAL_ROOTS.forEach(function(id){
    const el = document.getElementById(id);
    if(el) new MutationObserver(syncModalState).observe(el, {attributes:true, attributeFilter:['class']});
  });
  document.addEventListener('keydown', function(e){
    if(!modalIsOpen(_activeModal)) return;
    if(e.key === 'Escape'){
      if(e.defaultPrevented) return;
      const fn = MODAL_CLOSE[_activeModal.id];
      if(fn && typeof window[fn] === 'function'){ e.preventDefault(); window[fn](); }
      else _activeModal.classList.add('hide');
      return;
    }
    if(e.key !== 'Tab') return;
    const items = modalFocusables(_activeModal);
    if(!items.length) return;
    const first = items[0], last = items[items.length - 1], box = modalBox(_activeModal);
    if(e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))){
      e.preventDefault(); last.focus({preventScroll:true});
    } else if(!e.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))){
      e.preventDefault(); first.focus({preventScroll:true});
    }
  });
  syncModalState();
}
setupModalA11y();

/* Delegated so Enter/Space still activates a coin row if a live price render
   replaces the focused element between keydown and the browser's click. */
document.addEventListener('keydown', function(e){
  if(e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
  const row = e.target && e.target.closest ? e.target.closest('.cc-open,.sd-open,.tr-r[role="button"]') : null;
  if(!row) return;
  e.preventDefault();
  row.click();
});
