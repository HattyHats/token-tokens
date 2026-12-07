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

## 🛠 Build & Deploy

The site's source is plain static files at the repo root; `npm run build` writes them into `dist/` with content-hashed versions. `dist/` is generated — never edit it by hand.

```bash
npm run build   # writes dist/ with content-hashed JS/CSS versions
npm run serve   # serves the built site at http://127.0.0.1:4174
```

Deploys go out from this GitHub repo to Netlify, so a push is the release. `netlify.toml` runs `npm run build` and publishes `dist/`, so the domain serves the hashed build and never the repo root; `dist/` is never committed.

## 👤 About the Creator

**Token-Tokens** was created by **HattyHats**, a developer passionate about building beautiful, functional tools for the crypto community. With a focus on performance, design, and user experience, HattyHats aims to provide the best possible interface for navigating the complex world of digital assets.

*Best if used in a desktop browser for the full charting experience.*
