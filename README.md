# LingoLens V3.4 — Visual System Refresh

This release keeps the V3.2 interaction and API behavior intact while rebuilding the visual system around semantic color roles and a more structured stylesheet.

## Color system

- **Neutral / slate:** page background, surfaces, borders, secondary text and reading areas.
- **Blue:** primary interaction color and Image-to-Text / OCR workflow.
- **Violet:** Image-to-Audio and audio player state.
- **Amber:** Text-to-Voice and editable / creative controls.
- **Green:** ready, connected and successful states.
- **Coral:** errors, warnings and destructive actions.

The stylesheet intentionally separates color roles from components so the same semantic colors are reused consistently across navigation, cards, upload states, buttons, status pills and players.

## Functional behavior preserved

- Home remains the default route.
- Image to Text supports multiple image files, OCR API submission, extracted text, copy and zoom controls.
- Image to Audio supports multiple image files, backend generation and audio playback controls.
- Text to Voice supports editable text, voice/language/style controls and backend audio generation.
- Profile and Settings keep their local-storage behavior.
- Day/Night theme remains available from the top bar and Settings.

## API endpoints

Edit `js/app.js` under `CONFIG` for your backend URLs:

```js
OCR_ENDPOINT: 'http://localhost:8000/api/image-to-text'
AUDIO_ENDPOINT: 'http://localhost:8000/api/image-to-audio'
TTV_ENDPOINT: 'http://localhost:8000/api/text-to-voice'
```

## Run locally

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.


## V3.4 visual system
The UI uses a layered color + depth system: neutral surfaces for reading, blue for primary/OCR, violet for audio, amber for voice, green for positive state, and coral for warnings/errors. Backgrounds use atmospheric gradients and a subtle grid/noise layer; accents are intentionally concentrated around actions, workflow identity, focus, and status. Layout rhythm, grouping, contrast, and interaction states are organized as a structured CSS system.

## V3.6 — Frontend Login

The workspace now has a frontend-only login gate. The login UX behaves like an application auth flow (validation, loading state, success/error feedback, local/session persistence, logout), but credentials are intentionally stored in JavaScript for the hackathon demo and are **not secure production authentication**.

### Demo credentials
- Name: `Nitesh Kumar`
- Workspace ID: `LL-2048`
- Password: `Lingo@2048`

Use **Remember on this browser** to persist the demo session in localStorage. Without it, the session uses sessionStorage.


## V3.6 visual calibration
Light and dark themes now share the same accent families but use theme-specific luminance, chroma, surface contrast, and glow intensity so colors remain crisp in daylight and vivid at night.
