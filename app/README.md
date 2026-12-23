# Hangry Goblin app

Expo (React Native) app for iOS and Android. The web prototype it follows is `../index.html`.

```bash
npm install
npx expo start      # then scan the QR code with Expo Go
npm test            # food data and sprites
npm run typecheck
npm run lint
npm run preview     # rebuilds ../preview, the web preview on GitHub Pages
```

- `src/data.ts`: ingredients, the five twist decks, eating styles, hints
- `src/plan.ts`: what each reel may land on, the weekly basket, the shopping list
- `src/Week.tsx`: basket, dinners and shopping list on screen
- `src/photos.ts`: photos for "I cooked it!"
- `src/Machine.tsx`, `src/Reel.tsx`: the slot machine
- `src/themes.ts`: colors, art, music and store product of each theme
- `src/VideoStage.tsx`: the clean screen for filming
- `src/codes.ts`: plate codes. Only add new food or twists at the end of their reel or deck in `src/data.ts`, or published codes change meaning
- `src/purchase.ts`: theme purchases. Both stores need these non-consumable products: `theme_midnight`, `theme_strawberry`, `theme_cottage`, `theme_sea`, `theme_pack_1`
- `assets/sprites`: one 256 x 256 PNG per item. To use the final art, replace the files and keep the names
- `scripts/art.js`: the duck, wallpapers, trims and lever knobs, one letter per pixel
- `src/name.ts`: the app name on screen
- `scripts/build-assets.js`: draws the art and renders the music

In development and on the web, themes are a demo and take no payment. Real purchases, sharing, the camera and vibration need a phone.
Before the first store upload, confirm the app name and `com.kd2403.hangrygoblin` in `app.json`: the id cannot change afterwards.
