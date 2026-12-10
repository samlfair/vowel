<script>
  import { app, setMode } from "./app.svelte.js"
  import { ICONS } from "./icons.js"

  // The menubar's last item (main.js): a switch between reading and
  // editing, between a reader's icon and a pencil's. A checkbox with the switch role, which is how a toggle is
  // made accessibly today, and the `switch` attribute, which makes it a
  // native switch where the browser has one.
  const editing = $derived(app.mode === "edit")
</script>

<label class="vowel-mode" title={editing ? "Editing: turn off to read" : "Reading: turn on to edit"}>
  <span class="icon" class:on={!editing} aria-hidden="true">{@html ICONS.read}</span>
  <input type="checkbox" role="switch" switch aria-label="Edit" checked={editing} onchange={(event) => setMode(event.currentTarget.checked ? "edit" : "read")} />
  <span class="icon" class:on={editing} aria-hidden="true">{@html ICONS.editMode}</span>
</label>

<style>
  .vowel-mode {
    display: inline-flex;
    align-items: center;
    gap: 0.5em;
    padding-inline: 0.5em;
    cursor: pointer;
    user-select: none;
  }

  /* The mode it is in is the icon in full color. */
  .icon {
    display: inline-flex;
    opacity: 0.45;
    transition: opacity 0.15s;

    &.on {
      opacity: 1;
    }
  }

  /* A track and a thumb, drawn the same in every browser. */
  input {
    appearance: none;
    position: relative;
    flex: none;
    inline-size: 2.25em;
    block-size: 1.25em;
    margin: 0;
    border-radius: 1em;
    background: color-mix(in oklab, currentColor 22%, transparent);
    cursor: pointer;
    transition: background-color 0.15s;

    &::before {
      content: "";
      position: absolute;
      inset-block: 0.125em;
      inset-inline-start: 0.125em;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--color-background-menu, Canvas);
      box-shadow: 0 1px 2px rgb(0 0 0 / 0.25);
      transition: translate 0.15s;
    }

    /* On, a soft tint of the link color (per Sam, Dec 10). */
    &:checked {
      background: color-mix(in oklab, var(--color-link-body, AccentColor) 45%, transparent);
    }

    &:checked::before {
      translate: 1em 0;
    }

    &:focus-visible {
      outline: 2px solid var(--color-link-body, Highlight);
      outline-offset: 2px;
    }
  }

  :global([dir=rtl]) input:checked::before {
    translate: -1em 0;
  }
</style>
