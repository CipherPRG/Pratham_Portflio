# Pratham Rampurmath, portfolio

React, TypeScript and Vite. No animation or 3D libraries: the moving parts are written in this repository.

- `src/hero/` trains a small neural network in a Web Worker until it can draw a word. `net.ts` is the network and its
  backpropagation, `target.ts` turns the word into a distance field, `field.ts` renders the network's output in WebGL2.
- `src/demos/` has one working demo per project.
- `src/App.tsx` holds all the text.

```bash
npm install
npm run dev      # local site
npm run build    # type-check and build to dist/
```

The network demo uses GAStech, a fictional company from the VAST Challenge dataset. The OnboardIQ demo replays
measurements from the `laptop_full` recording in the OnboardIQ repository.
