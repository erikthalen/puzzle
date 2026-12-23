import { html } from 'hono/html'
import { controls, errorToast } from './controls.ts'
import { liveReloadScript } from './live-reload.ts'
import { loadingSpinner } from './loading-spinner.ts'

interface PageOptions {
  isLiveReloadEnabled: boolean
}

export const page = ({ isLiveReloadEnabled }: PageOptions) =>
  html`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Puzzle</title>
        <link rel="stylesheet" href="https://esm.sh/@erikt/ui@0.0.49" />
        <link
          rel="icon"
          type="image/svg+xml"
          href="public/favicon-black.svg"
          media="(prefers-color-scheme: light)"
        />
        <link
          rel="icon"
          type="image/svg+xml"
          href="public/favicon-white.svg"
          media="(prefers-color-scheme: dark)"
        />
        <link rel="stylesheet" href="ui.css" />
        <style>
          :root {
            /* --ui-rounded-scale: 0; */
          }

          html {
            scrollbar-gutter: auto;
            color-scheme: light;
          }
          #canvas {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
          }
          #loading {
            position: fixed;
            top: 50%;
            left: 50%;
            translate: -50% -50%;
          }
          #controls {
            position: fixed;
            top: var(--ui-spacing-4);
            left: var(--ui-spacing-4);
          }
          .two-columns {
            display: grid;
            grid-template-columns: 1fr 1fr;
            width: 16rem;
          }
          .all-columns {
            grid-column: 1 / -1;
          }
          .picture-option {
            text-align: left;
          }
          .picture-preview {
            width: 4rem;
            height: 3rem;
            object-fit: cover;
            border-radius: var(--ui-rounded-1);
          }
        </style>
        <script type="module" src="client.js"></script>
        ${isLiveReloadEnabled ? liveReloadScript : ''}
      </head>
      <body>
        <canvas id="canvas"></canvas>
        ${loadingSpinner} ${controls} ${errorToast}
      </body>
    </html>`
