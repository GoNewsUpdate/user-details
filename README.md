# User Intelligence Dashboard

Real-time visitor profile dashboard — no backend, no database required. Runs fully client-side.

## Features

| Section | Data Points |
|---|---|
| **Traffic Source** | Source, Medium, Campaign, Referrer URL, Landing Page, UTM params, Channel |
| **Device** | Device type, Browser + version, OS + version, Screen resolution, Viewport, Touch support |
| **Geographic Location** | IP, Country, State, City, ZIP, Lat/Lon, Timezone, Currency, ISP |
| **Network & System** | Connection type, Speed, Downlink, RTT, Language, CPU cores, Memory, Cookies, DNT |
| **User Agent** | Full UA string + parsed breakdown |

## Deploy to Vercel

### Option 1 — Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

### Option 2 — Vercel Dashboard
1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import repository → select this repo
4. Framework: **Other** (static site)
5. No build command needed
6. Click **Deploy**

## Tech Stack
- Vanilla HTML + CSS + JS — zero dependencies
- Geo APIs used (with fallback chain): ipwho.is → ip-api.com → ipinfo.io
- All data collected client-side only · Nothing stored or logged
