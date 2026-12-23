# Supper Slots app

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
- `src/purchase.ts`: the one-time unlock. Both stores need a non-consumable product with the id `full_machine`
- `assets/sprites`: one 256 x 256 PNG per item. To use the final art, replace the files and keep the names
- `scripts/build-assets.js`: made the placeholder sprites, icons and sounds from the prototype

In development and on the web the unlock is a demo and takes no payment. The real purchase, sharing, the camera and vibration need a phone.
Before the first store upload, confirm the app name and `com.kd2403.supperslots` in `app.json`: the id cannot change afterwards.
