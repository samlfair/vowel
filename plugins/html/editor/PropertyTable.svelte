<script>
  import PropertyRow from "./PropertyRow.svelte"
  import NewProperty from "./NewProperty.svelte"
  import { isEmpty, EMPTY, kindOf } from "./values.js"

  // A frontmatter's keys as rows of the form's grid: `data` is the file's
  // frontmatter, and `edits` collects what changed ({set, unset}), which
  // a save merges into the YAML key by key (plugins/editor/source.js), so
  // comments and key order survive. `properties` are the keys Vowel reads
  // (properties.js).
  //
  // With `all`, every one of them has a row, set or not, and a key is
  // written only when it is given a value: emptied, it is taken out of
  // the file, unless the file has it empty already (`domain:`).
  //
  // With `inherits` (a folder's settings.md), a key that isn't set is
  // the parent folder's, not Vowel's fallback, so any value given is
  // written: a folder under a docs site could not be set to `blog`, the
  // theme's fallback, since that value counted as unset.
  let { data, edits = $bindable(), properties = [], include = () => true, all = false, inherits = false, readonly = false } = $props()

  const specFor = (key) => properties.find(item => item.key === key) ?? null
  const value = (key) => key in edits.set ? edits.set[key] : edits.unset.includes(key) ? undefined : data[key]
  const has = (key) => (key in data && !edits.unset.includes(key)) || key in edits.set

  // Keys added in this session stay, even empty, until removed.
  let added = $state([])

  // Objects, and lists of objects or of lists, come after everything
  // else, each group in the order it had (per Sam, Dec 11). A list of
  // values stays in its place.
  const STRUCTURED = new Set(["object", "objects", "theme"])
  const structured = (key) => STRUCTURED.has(specFor(key)?.kind ?? kindOf(value(key) ?? specFor(key)?.fallback, key))

  const listed = $derived([
    ...(all ? properties.map(item => item.key) : []),
    ...Object.keys(data).filter(key => !edits.unset.includes(key)),
    ...Object.keys(edits.set),
    ...added
  ].filter((key, index, list) => list.indexOf(key) === index && include(key)))
  const keys = $derived([...listed.filter(key => !structured(key)), ...listed.filter(structured)])

  function without(key) {
    const { [key]: _, ...rest } = edits.set
    return rest
  }

  function set(key, next) {
    const spec = specFor(key)
    const nothing = next === undefined || isEmpty(next) || (!inherits && spec && "fallback" in spec && next === spec.fallback)
    if (all && spec && nothing && !added.includes(key)) {
      // Unset, or as the file has it: nothing to write.
      if (!(key in data) || data[key] === null) {
        edits = { set: without(key), unset: edits.unset.filter(item => item !== key) }
        return
      }
      edits = { set: without(key), unset: [...new Set([...edits.unset, key])] }
      return
    }
    edits = { set: { ...edits.set, [key]: next }, unset: edits.unset.filter(item => item !== key) }
  }

  function remove(key) {
    added = added.filter(item => item !== key)
    edits = { set: without(key), unset: key in data ? [...new Set([...edits.unset, key])] : edits.unset }
  }

  function add(key) {
    const spec = specFor(key)
    added = [...added, key]
    set(key, spec?.default ?? EMPTY[spec?.kind ?? "text"]?.() ?? "")
  }
</script>

<div class="vowel-rows">
  {#each keys as key (key)}
    <PropertyRow name={key} value={value(key)} spec={specFor(key)} {inherits} {readonly} onchange={(next) => set(key, next)} onremove={has(key) || added.includes(key) ? () => remove(key) : null} />
  {/each}
  {#if !readonly}
    <NewProperty suggestions={properties.filter(item => include(item.key))} taken={keys} onadd={add} />
  {/if}
</div>
