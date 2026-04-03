# NeoAtlas

A 3D trip pre-experience web app. Fly through real-world terrain along road routes and discover points of interest — "feel before you go."

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Get a free Cesium Ion token at https://ion.cesium.com/tokens
#    (needs "assets:read" and "geocode" scopes)

# 3. Create .env file with your token
echo "VITE_CESIUM_ION_TOKEN=your_token_here" > .env

# 4. Run
npx vite
```

Open http://localhost:5173 in your browser.

## Usage

- **Search** — Find any place on Earth and fly to it
- **Route Builder** — Set start/end points, calculate a road route, then fly it
- **Curated Routes** — Pre-built iconic routes (Route 66, Pacific Coast Highway, Amalfi Coast, Swiss Alps, Great Ocean Road)
- **During flight:** Space = pause, Arrow keys = speed, Click+drag = look around, Scroll = altitude, Esc = exit
