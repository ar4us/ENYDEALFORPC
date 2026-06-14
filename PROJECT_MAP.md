# Project Map: PC Gaming Parts Price Comparison (Morocco)

This document serves as the source of truth for the project's technical stack, system flow, architecture, and current status.

## [TECH_STACK]

- **Runtime**: Node.js (v20+ LTS)
- **Deployment Platform**: Vercel (100% Free Tier, Serverless Architecture)
- **Backend Framework**: Express.js (v5.2.1) - Structured inside `api/index.js` for Vercel Serverless compatibility
- **Scraping Engine**: Axios (v1.18.0) + Cheerio (v1.2.0) - High-performance HTML parsing
- **Client/Frontend**: Vanilla HTML5, Vanilla CSS3 (Custom HSL Dark Theme, Modern Typography, Glassmorphism, Micro-animations), and Vanilla JS (served statically by Vercel)
- **Localization**: Native client-side dictionary supporting English (LTR) and Arabic (RTL)
- **Autocomplete**: Client-side query suggestion engine using a curated hardware vocabulary
- **Caching Layer**: Custom In-Memory Cache with TTL (utilizing a shared global Map object)
- **Development Tooling**: `nodemon` (v3.1.9) for backend live reloading, Standard JS formatting

## [SYSTEM_FLOW]

```mermaid
sequenceDiagram
    participant User as Client Browser (Vanilla JS)
    participant Vercel as Vercel Edge Server
    participant Express as api/index.js (Express Serverless)
    participant Cache as Global Memory Cache
    participant Scrapers as Scraping Engine (Axios + Cheerio)
    participant Stores as Moroccan Stores (UltraPC, NextLevel, SetupGame, Osaka, Techspace, MaxGaming, PCGamerCasa, MasterGaming)

    User->>User: Auto-suggest components as user types (client-side)
    User->>Vercel: GET /api/search?q=RTX+4060
    Vercel->>Express: Invoke Serverless Function
    Express->>Cache: Check cache for "RTX 4060"
    alt Cache Hit
        Cache-->>Express: Return cached results (JSON)
        Express-->>User: Send search results (JSON)
    else Cache Miss
        Express->>Scrapers: Initiate parallel search scraper
        par Scrape 8 Stores
            Scrapers->>Stores: Concurrent HTTP requests with timeout (5s)
            Stores-->>Scrapers: HTML search results
            Scrapers->>Scrapers: Parse titles, prices, stock, images, & links
        end
        Scrapers-->>Express: Aggregate, normalize, tag builds/components, & sort
        Express->>Cache: Save aggregated results (1-hour TTL)
        Express-->>User: Send search results (JSON)
    end
    User->>User: Categorize into Components vs. PC Builds, highlight best deal, support EN/AR toggles
```

## [ARCHITECTURE]

```
argus/
├── vercel.json             # Vercel Routing Configuration (redirects api to /api/index.js)
├── package.json            # Node project configuration (dependencies and start scripts)
├── logger.js               # Asynchronous logging utility (Protocol 4)
├── api/
│   └── index.js            # Express application entry point (Serverless Handler)
├── public/                 # Static Frontend Assets (Served by Vercel)
│   ├── index.html          # Single Page Application UI (AR/EN support)
│   ├── app.js              # Client-side searching, autocomplete, translation, and sorting
│   └── style.css           # Premium responsive CSS theme (RTL/LTR compatible, Dark Mode)
├── scrapers/               # Modular E-commerce Scrapers (Domain-Driven)
│   ├── index.js            # Scraper Coordinator (Promise.all, caching, aggregation)
│   ├── utils.js            # Shared parsing and formatting utilities
│   ├── ultrapc.js          # Adapter for ultrapc.ma
│   ├── nextlevel.js        # Adapter for nextlevelpc.ma
│   ├── setupgame.js        # Adapter for setupgame.ma
│   ├── osaka.js            # Adapter for osakagaming.ma / osaka.ma
│   ├── techspace.js        # Adapter for techspace.ma
│   ├── maxgaming.js        # Adapter for maxgaming.ma
│   ├── pcgamercasa.js      # Adapter for pcgamercasa.ma
│   ├── mastergaming.js      # Adapter for mastergaming.ma
│   └── mock.js             # Mock adapter (fallback for bot-protected or slow stores)
```

## [ORPHANS & PENDING]

- None. All features are fully implemented, verified, and integrated.
