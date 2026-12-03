import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, rm, readdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { parse } from "@bomb.sh/args"
import { shouldClear, removeDatabaseFiles, commandNames, commandPayload, commandProblem } from "../cli.js"
import { createConfig } from "../config.js"

test("shouldClear: only --clear or --reset starts cold", () => {
  assert.equal(shouldClear(parse([])), false)
  assert.equal(shouldClear(parse(["--logging", "verbose"])), false)
  assert.equal(shouldClear(parse(["--clear"])), true)
  assert.equal(shouldClear(parse(["--reset"])), true)
  assert.equal(shouldClear(undefined), false)
})

test("a warm start reuses the database: a second launch on an unchanged site reads nothing", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-warm-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-warm-sys-"))
  try {
    await writeFile(path.join(sourceFolder, "home.md"), "# Home\n\nHello.")
    await writeFile(path.join(sourceFolder, "about.md"), "# About\n\nText.")
    const messages = []
    const config = () => createConfig(sourceFolder, {
      targetFolder: path.join(systemFolder, "output"),
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      log: (level, message) => messages.push(message)
    })

    const first = await votive(config())
    await (await first.build()).deferred
    await first.close()
    const coldReads = messages.find(m => m.startsWith("wrote "))
    messages.length = 0

    // Same database, same output: what the CLI now does by default.
    const second = await votive(config())
    await (await second.build()).deferred
    await second.close()

    assert.ok(coldReads, "the first launch wrote something")
    assert.ok(messages.some(m => m === "wrote 0 stale targets"), `the second launch wrote nothing: ${messages}`)
  } finally {
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("removeDatabaseFiles: the database and its -wal, -shm and -journal go, and it says whether any were there", async () => {
  const folder = await mkdtemp(path.join(tmpdir(), "vowel-reset-"))
  try {
    const database = path.join(folder, ".votive.db")
    for (const suffix of ["", "-wal", "-shm"]) await writeFile(database + suffix, "x")
    await writeFile(path.join(folder, "other"), "kept")
    assert.equal(await removeDatabaseFiles(database), true)
    assert.deepEqual(await readdir(folder), ["other"])
    assert.equal(await removeDatabaseFiles(database), false, "nothing left to clear is no error")
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})

test("commandNames: every command the site's plugins register, preview-image among them", () => {
  const names = commandNames(createConfig(process.cwd()))
  for (const name of ["export", "check", "preview-image", "deploy", "publish", "atproto-publish", "atproto-password", "fetch"]) {
    assert.ok(names.includes(name), name)
  }
})

test("commandPayload: the positional argument by its name, flags in camelCase, global flags left out", () => {
  assert.deepEqual(commandPayload("export", parse(["export", "../out", "--reset"])), { path: "../out" })
  assert.deepEqual(commandPayload("preview-image", parse(["preview-image", "/blog/post", "--port", "4401"])), { page: "/blog/post", port: 4401 })
  assert.deepEqual(commandPayload("deploy", parse(["deploy", "--dry-run", "--project-name", "blog", "--logging=verbose"])), { dryRun: true, projectName: "blog" })
  assert.deepEqual(commandPayload("check", parse(["check"])), {})
})

test("commandProblem: an unknown word, --command and a plugin taking init are errors", () => {
  const names = ["export", "deploy"]
  assert.equal(commandProblem(parse([]), names), undefined)
  assert.equal(commandProblem(parse(["init", "--name", "x"]), names), undefined)
  assert.equal(commandProblem(parse(["deploy"]), names), undefined)
  assert.match(commandProblem(parse(["serve"]), names), /unknown command "serve".*`vowel init`, `vowel export`, `vowel deploy`/)
  assert.match(commandProblem(parse(["--command", "deploy"]), names), /--command was removed\. Run `vowel deploy`/)
  assert.match(commandProblem(parse([]), [...names, "init"]), /registers the command "init"/)
})
