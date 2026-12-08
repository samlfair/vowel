// Vowel's brand pair, the seeds every default-theme site falls back to
// when `theme.colors` isn't configured (see colorScheme.js).
//
// Its own module because both halves need it and they cannot share a
// file: colorScheme.js imports colorhorse, which has no business in the
// browser bundle, while the settings panel needs the same two values to
// show what the color pickers are actually defaulting to. Same
// arrangement as typography.js and editor/directives.js - keep it free of
// node builtins.
export const fallbackColors = ["#5119ff", "#00edc6"]

/**
 * The `theme` keys that tune the scheme, each one colorhorse option, all
 * numbers from 0 to 1. The defaults are vowel's, set before these were
 * settings; `contrast` 0 is colorhorse's, evenly spread shades.
 */
export const schemeSettings = [
  { key: "darkest-shade", option: "minLightness", default: 0.3 },
  { key: "lightest-shade", option: "maxLightness", default: 0.99 },
  { key: "min-saturation", option: "minChroma", default: 0.2 },
  { key: "contrast", option: "contrast", default: 0 }
]
