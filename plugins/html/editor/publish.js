import { app, save } from "./app.svelte.js"
import { ask, toast } from "./store.svelte.js"
import { command } from "./socket.js"

/**
 * The menubar's Publish: what a publish would do and how it would sign
 * in (`publish-status`), in a dialog that asks before anything is sent
 * and shows the publish as it goes (Dialogs.svelte). Unsaved edits are
 * saved first, since a publish builds the project's files.
 */
export async function publishSite() {
  const status = await command("publish-status").catch(error => {
    toast(error.message, "error")
    return null
  })
  if (!status) return
  const unsaved = app.status === "dirty"
  await ask({ kind: "publish", status, unsaved, save: unsaved ? () => save() : null })
}
