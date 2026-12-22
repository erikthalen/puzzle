import { html, raw } from 'hono/html'

export const controls = html`<form id="debug" aria-label="Puzzle options">
  <div class="fields">
    <label>
      Columns
      <input name="columns" type="number" min="1" max="100" required disabled />
    </label>
    <label>
      Rows
      <input name="rows" type="number" min="1" max="100" required disabled />
    </label>
  </div>
  <output name="pieceCount">Loading…</output>
  <button name="newPuzzle" disabled>New puzzle</button>
  <div class="fields">
    <button name="exportGame" type="button" disabled>Export</button>
    <button name="importGame" type="button" disabled>Import</button>
  </div>
  <input name="gameFile" type="file" accept=".json,application/json" hidden />
</form>`

export const controlsStyle = raw(`
  #debug {
    position: fixed;
    top: 1rem;
    left: 1rem;
    display: grid;
    gap: 0.75rem;
    width: 11rem;
    padding: 1rem;
    border-radius: 0.75rem;
    background: white;
    box-shadow: 0 0 0 1px rgb(0 0 0 / 0.1), 0 4px 16px rgb(0 0 0 / 0.15);
    font: 0.875rem system-ui, sans-serif;
  }
  /* The panel is only the target when the url ends with #debug. */
  #debug:not(:target) {
    display: none;
  }
  #debug .fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  #debug label {
    display: grid;
    gap: 0.25rem;
  }
  #debug input,
  #debug button {
    box-sizing: border-box;
    width: 100%;
    padding: 0.5rem;
    border: 1px solid #bbb;
    border-radius: 0.375rem;
    background: white;
    color: black;
    font: inherit;
  }
  #debug button {
    cursor: pointer;
  }
  #debug button:hover {
    background: #f2f2f2;
  }
  #debug button[name='newPuzzle'] {
    border-color: #222;
    background: #222;
    color: white;
  }
  #debug :disabled {
    opacity: 0.5;
    cursor: default;
  }
  #debug [hidden] {
    display: none;
  }
`)
