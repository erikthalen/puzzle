import { html } from 'hono/html'
import { icon } from './icon.ts'
import { pictures } from './pictures.ts'

const toolbar = html`<fieldset
  id="toolbar"
  role="group"
  aria-label="Puzzle"
  disabled
  style="background-color: var(--ui-neutral-0); border-radius: var(--ui-rounded-3);"
>
  <button
    type="button"
    class="ghost square"
    command="show-modal"
    commandfor="new-puzzle-dialog"
    aria-label="New"
    data-tooltip="bottom"
  >
    ${icon('file')}
  </button>
  <button
    name="centerCamera"
    type="button"
    class="ghost square"
    aria-label="Center"
    data-tooltip="bottom"
  >
    ${icon('focus-centered')}
  </button>
</fieldset>`

const pictureOptions = pictures.map(
  ({ id, title, previewUrl }) =>
    html`<option value="${id}">
      <span class="picture-option flex-center-y gap-3">
        <img class="picture-preview" src="${previewUrl}" alt="" />
        <span>${title}</span>
      </span>
    </option>`,
)

const newPuzzleDialog = html`<dialog
  id="new-puzzle-dialog"
  closedby="any"
  aria-labelledby="new-puzzle-title"
>
  <article class="card">
    <form id="new-puzzle-form" method="dialog">
      <section class="empty">
        ${icon('puzzle')}
        <h3 id="new-puzzle-title">New puzzle</h3>
        <p>
          Choose a picture and how many pieces to cut it into. This replaces
          your current puzzle.
        </p>
        <div class="two-columns gap-2">
          <label class="field all-columns">
            <span>Picture</span>
            <select name="picture">
              <button>
                <selectedcontent></selectedcontent>
                ${icon('chevron-down')}
              </button>
              ${pictureOptions}
            </select>
          </label>
          <label class="field">
            <span>Columns</span>
            <input name="columns" type="number" min="1" max="100" required />
          </label>
          <label class="field">
            <span>Rows</span>
            <input name="rows" type="number" min="1" max="100" required />
          </label>
        </div>
        <output name="pieceCount"></output>
        <footer class="two-columns gap-2">
          <button
            type="button"
            class="outlined"
            command="close"
            commandfor="new-puzzle-dialog"
          >
            Cancel
          </button>
          <button value="confirm">Start</button>
        </footer>
      </section>
    </form>
  </article>
</dialog>`

const completedDialog = html`<dialog
  id="completed-dialog"
  closedby="closerequest"
  aria-labelledby="completed-title"
>
  <article class="card secondary">
    <section class="empty">
      ${icon('confetti')}
      <h3 id="completed-title">You finished the puzzle!</h3>
      <p>
        All <output name="completedPieceCount"></output> pieces are in place.
      </p>
      <footer>
        <form method="dialog" class="flex gap-2">
          <button class="outlined">Close</button>
          <button value="confirm" autofocus>New puzzle</button>
        </form>
      </footer>
    </section>
  </article>
</dialog>`

export const controls = html`<div id="controls">
  ${toolbar} ${newPuzzleDialog} ${completedDialog}
</div>`

export const errorToast = html`<div
  id="error-toast"
  popover="manual"
  class="toast"
  data-placement="bottom left"
>
  <article role="alert" class="destructive">
    <strong id="error-message"></strong>
    <button
      type="button"
      class="ghost square round"
      aria-label="Dismiss"
      popovertarget="error-toast"
      popovertargetaction="hide"
    >
      ${icon('x')}
    </button>
  </article>
</div>`
