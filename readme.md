# Token-Tokens

Welcome to **Token-Tokens**, a high-performance, real-time cryptocurrency dashboard designed for traders and enthusiasts who need precision and speed.

## 🚀 About the Project

**Token-Tokens** is more than just a price tracker. It's a comprehensive suite of tools built to give you a competitive edge in the crypto market. Whether you're monitoring the latest trends, performing technical analysis on interactive charts, or catching up on the latest news, Token-Tokens brings it all together in one polished, futuristic interface.

### Key Features:
- **Real-Time Price Tracking**: Live updates for your favorite tokens via high-performance APIs.
- **Interactive Charts**: Professional-grade charting with multiple timeframes, indicators (MA, EMA, BB, RSI, MACD), and drawing tools (Lines, Rays, Rectangles, Fibonacci).
- **News Aggregator**: Stay informed with a curated feed of the latest cryptocurrency news filtered by token.
- **Fear & Greed Index**: Gauge market sentiment at a glance with our custom-built gauge widget.
- **Time Machine**: Look up historical prices for any date to see how your favorite tokens have performed over time.
- **Watchlist Persistence**: Your custom watchlist and chart drawings are saved locally, so your workspace is always ready when you return.

## Chart and paper-trading basics

Choose **Beginner view** in the chart toolbar to keep the coin, timeframe and chart in focus. Open **How to read this chart** when you need the guide. **Full dashboard** restores the advanced panels without reloading the page.

Paper orders are simulations. Review the coin, amount, quote age and estimated units, then confirm explicitly. If the reviewed quote expires or the price moves beyond the review tolerance, update the quote and confirm again.

**Explain this candle** summarizes a chart bar using its displayed history and source. **Saved views** stores the coin, timeframe, style, indicators, and Beginner choice in your browser, separately from watchlists. **Portfolio → Paper** contains the Practice Journal for notes on open and closed simulated trades.

On phones, the chart keeps the core controls visible and **More** expands the complete toolbar. In Full dashboard on portrait phones, **Indicators** directly opens all six switches without having to scroll below the chart. Beginner view remains uncluttered. The **Practice trade planner** shows the maximum virtual amount at risk, estimated target gain, estimated stop loss and reward-to-risk if both targets are set; stop levels are not guaranteed.

Holdings and watchlists distinguish exact token IDs, even if two tokens share a symbol. Holdings without a verified recent quote show unavailable, and incomplete totals are labelled. Export/import includes saved chart views alongside the other local data. Older backups retain sections they do not contain.

Price alerts check fresh, exact-asset quotes while Token-Tokens is open. They are not server-side notifications. Time Machine uses UTC dates and states the history and valuation coverage; the numbers are educational scenarios, not forecasts.


## 🛠 Build & Deploy

The site's source is plain static files at the repo root; `npm run build` writes them into `dist/` with a release hash that covers the page, scripts, styles, service worker, and static assets. `dist/` is generated — never edit it by hand.

```bash
npm run build   # writes dist/ with content-hashed JS/CSS versions
npm run serve   # serves the built site at http://127.0.0.1:4174
```

The installable app caches its interface and assets for offline reopening. Market quotes still require an upstream feed; the offline shell is not a market data source.

Deploys go out from this GitHub repo to Netlify, so a push is the release. `netlify.toml` runs `npm run build` and publishes `dist/`, so the domain serves the hashed build and never the repo root; `dist/` is never committed.

## 👤 About the Creator

**Token-Tokens** was created by **HattyHats**, a developer passionate about building beautiful, functional tools for the crypto community. With a focus on performance, design, and user experience, HattyHats aims to provide the best possible interface for navigating the complex world of digital assets.

*Best if used in a desktop browser for the full charting experience.*
