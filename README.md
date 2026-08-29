# LingoLens — Frontend Home Experience

This version is a frontend-only HTML/CSS/JavaScript shell for the LingoLens hackathon project.

## Included
- Home page as the default route
- Compact logo + hamburger menu at the top-left
- Slide-out navigation with exactly 6 options:
  - Home
  - Image to Text
  - Image to Audio
  - Text to Image
  - Settings
  - Log out
- Default profile on the top-right with name and ID
- Three large workflow cards on Home
- Client-side routing using URL hashes (`#home`, `#image-to-text`, etc.)
- Placeholder pages for the three workflows and Settings
- Smooth transitions, responsive layout, glass/dark visual language, hover/focus states, and mobile behavior

## Run locally
Because this is a static site, use any static HTTP server. For example:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.

## Next step
The Image to Text, Image to Audio, and Text to Image pages are intentionally structured as destinations only. Your backend/API and the existing OCR/translation logic can be integrated into those pages later.
