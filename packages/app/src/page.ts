import { html } from 'hono/html'
import { controls, controlsStyle } from './controls.ts'
import { liveReloadScript } from './live-reload.ts'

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
        <style>
          body {
            margin: 0;
          }
          canvas {
            position: fixed;
            inset: 0;
            box-sizing: border-box;
            width: 100%;
            height: 100%;
          }
          #message {
            position: fixed;
            bottom: 1rem;
            left: 1rem;
            margin: 0;
            color: #b00020;
            font: 0.875rem system-ui, sans-serif;
          }
          ${controlsStyle}
        </style>
        <script type="module" src="client.js"></script>
        ${isLiveReloadEnabled ? liveReloadScript : ''}
      </head>
      <body>
        <canvas id="canvas"></canvas>
        ${controls}
        <p id="message" role="alert"></p>
      </body>
    </html>`
