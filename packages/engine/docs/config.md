# Config file (`nilvn.config.toml`)

A game can put all of its declarations in one TOML file so the script stays pure
story. `engine.loadConfig(url)` fetches and applies it; assets, plugins and the
entry script then resolve relative to the config file's directory. Every section
is optional, and each one has an equivalent `createEngine` option (see
[api.md](api.md#engineoptions)).

```toml
[game]
title = "Secret Base"       # sets document.title
entry = "story.nvn"         # script that start() loads when nothing else was loaded
textSpeed = 40              # typewriter speed, characters per second

[plugins]
use = ["screenfx", "textfx", "charfx", "choicefx", "voicefx", "plugins/glitch.js"]

[fonts]                     # font files the work ships, by family name (since 0.20.0)
"Zcool KuaiLe" = "fonts/zcool.woff2"

[path]                      # path prefix aliases, usable in every resource path
"@bg" = "assets/bg"
"@char" = "assets/char"
"@bgm" = "assets/bgm"
"@se" = "assets/se"

[actors.yuki]
name = "Yuki"               # or nameKey = "actor.yuki" for a localizable name
color = "#ff7eb6"           # name-tag background
textColor = "#1a1030"       # name-tag text (default: the theme's name-color)
sprites = "@char/yuki-{face}.svg"
face = "happy"              # default face
voice = 360                 # typing-blip pitch in Hz (voicefx)

[actors.me]
name = "Me"                 # no sprites: a narrator-like actor with a name tag only
voice = 290

[defaults]                  # per-command default parameters (the script's own win)
bg = { fade = 1.2 }
char = { fade = 0.5 }
fadeout = { duration = 1.0 }
fadein = { duration = 1.0 }

[macros]                    # command macros
bg_street = "bg @bg/street.svg"
mood = "bgm @bgm/daily.wav volume=0.45"
quake = """
se @se/impact.wav volume=0.7
shake strength=14 duration=0.5
"""

[theme]                     # theme tokens (--nilvn-<token>), see api.md#theming
accent = "#ff7eb6"
"name-bg" = "#0b1c2e"
"name-color" = "#ffe2a8"
"text-size" = "3.8cqh"

[window]                    # dialogue-box shorthand over the same tokens
skin = "@ui/box.png"        # image under the text; clears the default gradient + border
slice = 40                  # nine-slice the skin (edge inset in image px) instead of stretching it
position = "bottom"         # or "top"
offset = "3.5cqh"
opacity = 0.9

[title]                     # the built-in title page (see below)
background = "@bg/title.png"
logo = "@ui/logo.png"
subtitle = "a one-night story"
bgm = "@bgm/title.ogg"
buttons = ["new", "continue"]

[ending.default]            # the page [end] / running off the end shows
heading = "The End"
credits = """
Story — you
Art — a friend
"""
after = "title"             # back to the title when the roll ends

[ending.true_end]           # [ending true_end] shows this one instead
heading = "True End"
background = "#0b1c2e"

[saves]
autosave = "label"          # Continue on the title page resumes from the last scene
pages = 10                  # slot pages × slots per page
slotsPerPage = 10

[menu]                      # the in-game system menu (☰ / Esc)
entry = "top-right"
items = ["save", "load", "quicksave", "quickload", "backlog", "plugins", "auto", "skip", "settings", "replays", "title", "restart"]

[settings]                  # the settings panel + player defaults
autoDelay = 1.5
skipMode = "read"
textSpeedRange = [10, 100]  # the text-speed slider, chars per second; its top notch is "instant"
show = ["textSpeed", "autoDelay", "skipMode", "volumes", "language", "fullscreen", "dialogOpacity", "uiScale", "keys"]

[keys]                      # keyboard bindings (KeyboardEvent.key names; false unbinds)
auto = "a"
skip = "Tab"
quicksave = "F5"
quickload = "F9"
backlog = "l"

[keys."com.example.weather"]  # a plugin's key bindings (contributes.keybindings), by id
toggle = "w"

[strings.zh]                # chrome string overrides, per language
"ui.title.new" = "开始"
```

## Sections

A section or key the engine does not know is reported (`engine.diagnostics`,
phase `load`, `config: <path>: unknown key`), as is a value of the wrong type
or off its list — `CONFIG_SCHEMA` in `@nilvn/engine` is the schema
(`checkConfig(cfg)` runs it).


### `[game]`

| Key | Type | Effect |
|---|---|---|
| `title` | string | Sets `document.title`. |
| `entry` | string | Script `start()` auto-loads when no script or package was loaded explicitly. Relative to the config file. |
| `textSpeed` | number | Typewriter speed in characters per second (default 40). |
| `lang` *(since 0.19.0)* | string | The work's starting language, content and chrome (`"zh"` for a work written in Chinese). Used when the host passes no `lang` to `createEngine`; it is also the fallback and the only language unless the host set `defaultLang` / `languages`. A language the player picked in the settings still wins. A script package carries its language in `nilvn.json`, so this key is ignored there. |

`defaultLang` sets the fallback content language (as `createEngine({ defaultLang })`).
`scripts = ["intro.nvn", "day1.nvn"]` plays several files in order as chunks —
labels global, list-order fall-through, saves addressing the file (see
[script-syntax.md](script-syntax.md#several-files)); it takes precedence over `entry`.

### `[plugins]`

| Key | Type | Effect |
|---|---|---|
| `use` | string[] | Plugins to activate at `start()`. Same entries as the script's `[use …]`: ids the host registered (or the short names of `app.nilvn.*` ones), `…/plugin.json` packages, bare `.js` modules. A third-party plugin by id works only once the host registered it; otherwise name its `plugin.json`. (In a script package, `nilvn.json` `plugins` replaces `use`.) |

A sub-table per plugin holds its settings — the keys its manifest declares under
`contributes.config`:

```toml
[plugins]
use = ["textfx", "voicefx", "./plugins/weather/plugin.json"]

[plugins.voicefx]                  # a first-party plugin by short name
level = 0.6
wobble = 0.1

[plugins."com.example.weather"]    # a third-party plugin by its full id
intensity = 0.8

[plugins."com.example.achievements"]
list = ["prologue", "true_end"]     # a list setting is an array
```

Values are coerced to the declared type (numbers clamped to `min` / `max`, an
enum outside its options falls back to the default, a `list` setting *(since 0.19.0)*
takes an array of strings or numbers); a key the plugin does not declare is one
diagnostic. Fields the plugin marks `scope = "player"` also appear
in the game's settings panel, where the player's value overrides the author's and
persists per work. The runtime equivalent is `createEngine({ pluginConfig })` /
`engine.setPluginConfig(id, patch)`.

### `[path]`

A table of prefix → path. `"@bg" = "assets/bg"` lets a script write
`@bg/street.svg`. Equivalent to `[alias @bg assets/bg]` in the script. A
[script package](script-package.md) keeps the table *(since 0.19.0)*: the
aliases expand onto the package's asset refs.

### `[actors.<id>]`

| Key | Type | Effect |
|---|---|---|
| `name` | string | Display name (defaults to the id). |
| `nameKey` | string | Catalog key for a localizable display name; wins over `name` when catalogs are loaded. |
| `color` | string | Name-tag **background** colour. Absent = the theme's `name-bg`. |
| `textColor` | string | Name-tag **text** colour. Absent = the theme's `name-color`. |
| `sprites` | string | Sprite URL template; `{face}` is replaced by the current face. |
| `canvas` | `[w, h]` | Layered sprite: the shared canvas the layers align on, in image pixels. |
| `layers` | table | Layered sprite: `[actors.<id>.layers]`, see below. Wins over `sprites`. |
| `face` | string | Default face (`defaultFace` in the runtime type). |
| `voice` | number | The `voicefx` plugin's actor field: base pitch (Hz) of the synthesized typing blip. Any key a plugin declares under `contributes.actorFields` may sit here; the engine files it under the actor's `ext[pluginId]`. |

#### `[actors.<id>.layers]`

A character drawn from several images composed on one canvas — a body, a face,
an optional extra — each swappable on its own:

```toml
[actors.yuki]
canvas = [600, 1100]                 # the shared canvas (px); layers align on it
[actors.yuki.layers]
body  = { src = "@char/yuki/body-{body}.png",   default = "uniform" }
face  = { src = "@char/yuki/face-{face}.png",   default = "happy", offset = [150, 280] }
extra = { src = "@char/yuki/extra-{extra}.png", optional = true }
```

Layers compose bottom to top in declaration order. `src` is a template where
`{<layer name>}` is replaced by the layer's value; `default` is the value used
until a command sets one; `offset` places a cropped layer image on the canvas
(a full-size image needs none); an `optional` layer is left out while it has no
value. The `face` layer is what `[char id face]` and `speaker(face):` drive; the
others change through `[char id body=casual extra=blush]`, and `extra=none`
clears an optional one. The bare value after the id is **always the face**
(`[char vera calm body=gown]`, never `[char vera gown]` — that would look for
`face-gown`). A layer or sprite image that fails to load is reported as a
diagnostic (`… image failed to load — <url>`). A save stores the layer values
and rebuilds the images on load. `[preload] auto` warms every layer image a
command implies.

### `[defaults]`

One inline table per command: `bg = { fade = 1.2 }`. Values are stringified and
merged under the parameters the script writes, so `[bg x.svg]` fades for 1.2 s
while `[bg x.svg fade=0]` cuts. Positional parameters have named equivalents for
this purpose (`[wait]` and the fades take `duration`).

### `[macros]`

Name → expansion. A one-line macro expands to one command and accepts extra
parameters that override its own; a multi-line (triple-quoted) macro is a
sequence of commands. Macro names can be any string, including non-ASCII.
Macros may reference other macros up to depth 8.

### `[fonts]`

*(since 0.20.0)* Family name → font file (`ttf` / `otf` / `woff` / `woff2`),
resolved like every other resource path:

```toml
[fonts]
"Zcool KuaiLe" = "fonts/zcool.woff2"

[theme]
font = '"Zcool KuaiLe", "PingFang SC", "Microsoft YaHei", sans-serif'
```

Each family is registered with the document as a `FontFace` (`font-display:
swap`): text draws in the next family of the stack until the file has loaded,
then switches. The title page and `start()` wait up to 1.5 s for the files. A file
that fails to load is a `load` diagnostic and the fallback stays. The table only
makes the family available — the `font` tokens (`[theme] font`, `[window] font`)
choose where it is used, so always follow the family with a fallback stack.
`reconfigure()` registers added files and releases dropped ones. A family that is
not listed here (a font installed on the player's computer) works too, but only
where it is installed.

### `[theme]`

Token → value, token names without the `--nilvn-` prefix (quote the dashed ones:
`"name-bg" = "#0b1c2e"`). The full token table, defaults and layering rules are in
[api.md → Theming](api.md#theming). Values are painted as given, so anything CSS
accepts works (`"dialog-bg" = "linear-gradient(…)"`). An unknown token is a
`load` diagnostic and is still painted (`--nilvn-<token>`), so a typo shows up in
the diagnostics rather than failing silently.

### `[window]`

Dialogue-box shorthand that maps onto theme tokens — the everyday knobs without
memorising token names.

| Key | Type | Token(s) |
|---|---|---|
| `skin` | path | `dialog-skin` (whole-image stretch under the text, or nine-slice with `slice`); also sets `dialog-bg = transparent` and `dialog-border = none` unless `background` / `border` are given. |
| `slice` | number, or up to four as in CSS `border-image-slice` | Nine-slice the skin: the inset of the slice lines in image pixels. Corners stay crisp, edges repeat by stretching, the centre fills the box. Sets `dialog-skin-slice` (a `border-image` value) and clears `dialog-skin`. |
| `sliceWidth` | CSS length(s) | How wide the sliced edges draw on the stage (default: the slice inset in `px`; `4cqh` scales with the stage). |
| `background` | CSS background | `dialog-bg` |
| `border` | CSS border, or `none` | `dialog-border` |
| `radius` | length | `dialog-radius` |
| `opacity` | 0..1 | `dialog-opacity` — the default chrome's opacity; a skin image keeps its own alpha. |
| `position` | `bottom` (default) \| `top` | `dialog-top` / `dialog-bottom` |
| `offset` | length | Distance from that edge. |
| `inset` | length / % | `dialog-inset` (left and right). |
| `height` | length | `dialog-height` (minimum). |
| `padding` | CSS padding | `dialog-padding` |
| `font` | font-family | `font` (the whole stage). |
| `textSize`, `textColor`, `lineHeight`, `textShadow` | | `text-size`, `text-color`, `text-line-height`, `text-shadow` |
| `nameBackground`, `nameColor`, `nameSize`, `nameRadius` | | `name-bg`, `name-color`, `name-size`, `name-radius` *(`nameRadius` since 0.20.0)* |
| `nameSkin` (+ `nameSlice`, `nameSliceWidth`) *(since 0.20.0)* | path | `name-skin` / `name-skin-slice`: an image behind the name tag, stretched or nine-sliced exactly like `skin` / `slice` / `sliceWidth`; it also clears the tag's pill (`name-bg = transparent`, `name-radius = 0`, `name-shadow = none`) unless `nameBackground` / `nameRadius` are given. |
| `nameTint` *(since 0.20.0)* | colour | `name-tint`: the colour the tag's skin and `nameBackground` are drawn in. A speaker's own `color` takes its place there, so a drawn tag takes each character's colour; the text colour stays `nameColor` while it reads on that colour (contrast 3:1), else white or near-black. Without it an actor's colour only replaces `name-bg`. |
| `indicatorColor` | colour | `indicator-color` |

Lengths use the stage's container units (`cqh` / `cqw` = 1 % of the stage
height / width) so a layout scales with the stage; plain `%`, `px`, `em` work too.
The script's `[window skin=…]` command still reskins the box mid-story on top of
this base. Unknown keys are reported and ignored.

`overflow` is behaviour rather than a token: `grow` (default) lets the box
stretch with a long line; `page` fixes the box at `height` and breaks the line
into pages where the text would run past the bottom (a tap turns the page; auto
and skip turn it by themselves); `shrink` fixes the box and scales the text down
(to half at most) until the line fits. `{p}` in a line pages in every mode.

### `[title]`

The built-in title page — what a player sees before the story, drawn over the
stage by `engine.showTitle()` (a script's `[title]` goes back to it; the
exporter's boot will start here). Every key optional; with none, the page shows
the `[game] title` and a New-game button.

| Key | Type | Effect |
|---|---|---|
| `enabled` | boolean | `false` = the engine draws no page; the `title` session state still exists for a host that draws its own. |
| `heading` | string | Heading text (`@key` resolves through the catalogs). Default: `[game] title`. |
| `subtitle` | string | Under the heading. |
| `logo` | path | An image above the heading. |
| `logoWidth` | CSS length | The logo's width (`"40cqw"`; a number = px). Without it the image keeps its size, capped at 70% of the stage's width and 34% of its height. |
| `background` | path or CSS | An image path, or a colour / gradient (`"#0b1c2e"`, `"linear-gradient(…)"`). |
| `color` *(since 0.19.0)* | CSS colour | The heading and subtitle colour — for a light background. The buttons keep the `button-*` tokens. |
| `shadow` *(since 0.19.0)* | CSS `text-shadow` | The heading's shadow; `"none"` for none. The default dark shadow blurs a dark `color` — pair a dark `color` with `"none"` or a light shadow. Default: the theme's `screen-heading-shadow`. |
| `dim` *(since 0.20.0)* | number 0–1 | A veil over the background so the text reads on a busy picture (`0.4` = the picture at 60%): dark (the theme's `screen-veil`), or light when the page's text colour is dark. Default `0`. |
| `bgm`, `bgmVolume` | path, 0..1 | Music while the page is up (stopped when the story starts). |
| `buttons` | string[] | Ids in order: `new`, `continue` (shown only when an autosave exists); `load` / `settings` once those screens exist; `ui:<id>` opens a panel; a plugin's button by `<plugin>:<item>` (the plugin's full id or its id's last segment, `album:open`), and `plugins` for the plugins' buttons the list does not name — without it they follow the list *(since 0.19.0)*. Default `["new", "continue"]`. Unknown ids are reported. |
| `layout` | `center` \| `left` \| `right` \| `bottom` | Where the block sits. |
| `version` | boolean | Show the tool version (`buildInfo`) in a corner. Default on when known. |

### `[ending.<id>]`

One table per ending: `[ending.default]` is what `[end]` and running off the
end show; `[ending true_end]` in the script shows `[ending.true_end]`. An ending
with no table still gets a page (the chrome's "The End" and the two buttons).

| Key | Type | Effect |
|---|---|---|
| `enabled` | boolean | `false` = no page for this ending (the session still enters `ending`). |
| `heading`, `subtitle` | string | Text (`@key` ok). Default heading: the chrome string `ui.ending.title`. |
| `background` | path or CSS | As for `[title]`. |
| `color` *(since 0.19.0)* | CSS colour | The heading, subtitle and credits colour — for a light CG. |
| `shadow` *(since 0.19.0)* | CSS `text-shadow` | The heading's shadow; `"none"` for none. The default dark shadow blurs a dark `color` — pair a dark `color` with `"none"` or a light shadow. Default: the theme's `screen-heading-shadow`. |
| `dim` *(since 0.20.0)* | number 0–1 | A veil over the background so the text reads on a busy picture (`0.4` = the picture at 60%): dark (the theme's `screen-veil`), or light when the page's text colour is dark. Default `0`. |
| `bgm`, `bgmVolume` | | Music for the page. |
| `credits` | string | Rolling credits: a multi-line string (or an array of lines), one entry per line, `@key` per line ok. |
| `creditsDuration` | seconds | How long the roll takes (default from the line count). |
| `after` | `none` \| `title` \| `restart` | What happens when the roll ends. Default `none` (the buttons wait). |
| `buttons` | boolean | `false` hides Back-to-title / Play-again. |

The page draws with the panel tokens, so a light `background` needs a text
colour to go with it: `color` sets the text. The buttons keep the `button-*`
tokens; to recolour them for one ending, set them from the script on the line
before it (`[theme button-color=#20160c]`) — that goes with the rest of the
script layer when the session resets, so `after = "title"` does not carry the
ending's colours onto the title page.

### `[saves]`

| Key | Type | Effect |
|---|---|---|
| `autosave` | `"label"` \| `"line"` \| `false` | When the autosave behind the title page's Continue is written: at every `[label]` (default — the start of each scene), once every line is shown, or never. |
| `pages`, `slotsPerPage` | number | The slot screen's layout (default 10 × 10). |
| `thumbnail` | `"bg"` \| `"none"` | Show the scene background in an occupied slot (default) or text only. |

Saves persist in `localStorage`, namespaced by the work (`saveKey`); a host can
substitute a `SaveStore` (see [api.md](api.md#saves-and-persistence)). Saves the
pre-0.15 menu plugin wrote are migrated into the store the first time the work
opens.

### `[menu]`

The in-game system menu: a ☰ entry (and the Esc key) opening a panel of
actions — a grid of icon tiles — the pages behind them (save / load, settings,
backlog, replays) drawn as a card over the dimmed story. It exists without any
plugin.

| Key | Type | Effect |
|---|---|---|
| `enabled` | boolean | `false` = no menu; a host draws its own over `engine.saveSlot()` / `quickSave()` / `setAuto()` … |
| `entry` | `top-right` (default) \| `top-left` \| `bottom-right` \| `bottom-left` \| `hidden` | Where the ☰ sits; `hidden` keeps Esc and the wheel gesture only. |
| `items` | string[] | Ids in order: `save`, `load`, `quicksave`, `quickload`, `backlog`, `auto`, `skip`, `settings`, `replays` (shown when the work declares segments — a gallery of their pictures), `title`, `restart`; `ui:<id>` toggles a panel. A plugin's entry by `<plugin>:<item>` (the plugin's full id or its id's last segment, `journal:open`) sits where it is listed, and `plugins` marks where the plugins' entries the list does not name go — without it they follow the list *(since 0.19.0)*. Default: all, with `plugins` after `backlog`. Unknown ids are reported, as is a plugin entry no active plugin contributes. |
| `wheelBacklog` | boolean | Wheel-up over the stage opens the backlog (default true). |
| `skin` (+ `slice`, `sliceWidth`) *(since 0.20.0)* | path | An image on the ☰ entry button — `menu-button-skin` / `menu-button-skin-slice`, stretched or nine-sliced as `[window] skin`; it clears the button's round frame (`menu-button-border = none`, `menu-button-radius = 0`) and its fill unless `background` is given. |
| `background`, `color` *(since 0.20.0)* | CSS | `menu-button-bg` / `menu-button-color` (default: a round chip drawn like a HUD). |
| `panelSkin` (+ `panelSlice`, `panelSliceWidth`) *(since 0.20.0)* | path | An image behind the system pages — save / load, settings, backlog, replays — over `panel-bg`: `panel-skin` / `panel-skin-slice`. |

Back-to-title and Restart ask through the engine's own confirm box (never the
browser's). The menu is hidden on the title and ending pages. The menu is built
from whatever `[menu]` / `[settings]` / `[strings]` say at the time — a
`loadConfig()` after `createEngine()` (the documented order) rebuilds it, so
items, labels and the entry position always match the config.

### `[settings]`

The settings panel and the players' defaults. Every value a player changes is
persisted per work and restored on the next visit.

| Key | Type | Effect |
|---|---|---|
| `autoDelay` | seconds | Auto mode's pause after each line (plus a little per character; never before a voice clip ends). Default 1.5. |
| `skipMode` | `read` (default) \| `all` | What skip passes: lines seen before (skip ends at the first unread one) or everything. Holding **Ctrl** skips while held. Both modes stop at a choice. |
| `show` | string[] | Rows in order: `textSpeed`, `autoDelay`, `skipMode`, `volumes` (music / ambience / SFX / voice), `language` (when the work ships more than one), `fullscreen`, `dialogOpacity`, `uiScale`, `keys` (the key list the player can rebind, after the plugin settings). Default: all. |
| `textSpeedRange` | `[min, max]` cps | The text-speed slider: linear in characters per second from `min` to `max` (default `[10, 100]`); the notch past `max` is **instant** (`textSpeed = 0`). |

### `[keys]`

The keyboard. Every value is a `KeyboardEvent.key` name — `a`, `F5`, `Escape`,
`Space`, `Enter`, `Tab`, `Control` — optionally with `Ctrl+` / `Shift+` / `Alt+` /
`Meta+` in front (`Ctrl+S`), an array to bind several keys, or `false` to unbind.
Names compare case-insensitively.

| Action | Default | Does |
|---|---|---|
| `advance` | `["Space", "Enter"]` | Advance the story (ends auto / skip). |
| `menu` | `"Escape"` | Open / close the system menu (closes the topmost panel first). |
| `skipHold` | `"Control"` | Skip while held. |
| `skip` | `"Tab"` | Toggle skip mode. |
| `auto` | `"a"` | Toggle auto mode. |
| `quicksave` / `quickload` | `"F5"` / `"F9"` | The quick slot (a toast confirms). |
| `backlog`, `save`, `load`, `settings` | unbound | Open that panel. |
| `fullscreen` | unbound | Toggle fullscreen. |

`advance`, `menu` and `skipHold` always work. The others are the system menu's
own actions: they apply while the menu exists and the story is playing (a host
that draws its own chrome — `[menu] enabled = false`, `screens.menu = false` —
binds its own keys over the engine API). A bound key is consumed (`F5` does not
reload the page, `Tab` does not move focus), and every binding is ignored while
a text field has focus.

Plugins add their own bindings (`contributes.keybindings`) to the same table.
Give one a different default with a table named after the plugin's id (a
first-party `app.nilvn.*` plugin also answers to its short name) —
`[keys."com.example.weather"] toggle = "w"`, the same naming as `[plugins.<id>]`. A plugin binding whose key is already
taken (by an action above or an earlier plugin) stays unbound and is reported.

The player can rebind everything except `menu` in the settings screen (the
`keys` row): click a binding, press the new key (Esc cancels, Backspace
clears). A key the player assigns is taken away from whichever binding held it,
and "Reset keys" returns to the config's bindings. The player's keys persist per
work with the other settings.

### `[ui.<id>]`

A panel the engine draws from data-bound widgets — no code. A `hud` is pinned
to an anchor; a `window` is a titled box in the middle.

```toml
[ui.affection]
kind = "hud"                          # hud | window
anchor = "top-right"                  # top-left | top | top-right | left | center | right | bottom-left | bottom | bottom-right
show = "playing"                      # playing (default) | always | manual
widgets = [
  { type = "bar",   var = "affection", max = 10, label = "@ui.affection" },
  { type = "text",  text = "@ui.day" },                       # the catalog text may carry {$day}
  { type = "text",  var = "mood" },                           # a variable's value
  { type = "image", src = "@ui/heart.png", if = "affection >= 5" },
]

[ui.status]
kind = "window"
title = "@ui.status"                  # also the label of a `ui:status` menu item / title button
show = "manual"                       # only after [ui show status]
width = "40cqw"
widgets = [
  { type = "list",   var = "items", empty = "@ui.noItems" },
  { type = "button", label = "@ui.close", onclick = "ui hide status" },
]
```

| Widget | Keys | Shows |
|---|---|---|
| `text` | `text` (`@key` / literal with `{$var}`), or `var` | A line of text. |
| `bar` | `var`, `max` (100), `min` (0), `label` | A progress bar; `max` / `min` may be numbers or expressions. |
| `image` | `src`, `width` | An image (`src` resolves like an asset path). |
| `list` | `var`, `empty` | One line per item of a list variable, or of a comma-separated string (so a string item cannot itself hold a comma — collect into a list variable for that, or store `@key`s, which never contain one and whose translated line may); each string item is a config string (`@key` resolves through the catalogs, `{$var}` fills); `empty` (a config string) when there are none. |
| `button` | `label`, `onclick`, `disabled`, `key`, `skin` / `slice` / `sliceWidth`, `background`, `color` | A button; `onclick` is script commands, one per line (a TOML multi-line string for several). On a window opened from the title page (a `ui:<id>` button in `[title] buttons`) no story is running, so only `ui`, `set` and `menu` commands run there — a `jump` is reported, not dropped. `disabled` (an expression) greys it out and takes no click while true. `key` (a key name as in `[keys]`, `"v"`) clicks it while its panel is shown, it is enabled and no menu page, input box or choices prompt is up; a key an engine binding already holds is reported and the binding wins. `skin` … `color` restyle this button alone (a skin clears its fill and border unless `background` is given). *(0.20.0)* |
| `slider` *(since 0.20.0)* | `var`, `min` (0), `max` (100), `step` (1), `label`, `disabled` | A slider bound to a numeric variable: dragging it (or the arrow keys) writes the variable as `[set]` does, and it follows the variable when something else changes it. Bound to `sys.bgmVolume` with `min = 0`, `max = 1`, `step = 0.05` it is a music volume control in step with the settings page. `min` / `max` may be expressions; `disabled` as on a button. Drawn with `bar-color`. |

Every widget takes `if` (an expression; false hides it). Panels re-render on
every variable change, language switch and session change. A `playing` panel
draws the moment play starts — before the script's first line — so a variable
it reads may not exist yet: it shows as empty (no diagnostic) until a `[set]`
gives it a value. Declare it in `[persist]` only when it really must survive
runs. `[ui show id]` /
`[ui hide id]` / `[ui toggle id]` override the `show` policy; the decisions ride
in a save. `[menu] items` and `[title] buttons` accept `ui:<id>` entries that
toggle a panel. Look: `hud-*`, `window-*` and `bar-*` theme tokens (a slider's
thumb: `slider-thumb`).

Anchors sit `space-m` in from the stage edge. A HUD on the corner the ☰ entry
takes (`[menu] entry`, top-right by default) stands beside it instead of under
it, and the bottom anchors stay `dialog-clearance` above the dialogue box. All
panels draw under the menu, its pages, the toast and the confirm / input boxes.
*(since 0.20.0)*

Panel keys beyond `kind` / `anchor` / `show` / `title` / `width` / `height` /
`widgets` *(since 0.20.0)*:

| Key | Type | Effect |
|---|---|---|
| `dir` | `column` (default) \| `row` | How the widgets flow — a HUD across the top in one row. |
| `skin` (+ `slice`, `sliceWidth`), `background`, `border`, `radius` | | This panel's own look over the `hud-*` / `window-*` tokens; a skin (stretched or nine-sliced as `[window] skin`) clears the background and border unless they are given. |
| `close` | boolean | A window: an × in its corner that hides it (as `[ui hide id]`). |
| `dim` | boolean | A window: a backdrop (`backdrop`) behind it while it is shown. The window then holds the story like a dialog: the backdrop takes every click and the advance key waits until it is closed. |
| `open` | `none` (default) \| `fade` \| `slide` \| `pop` | How the panel appears and goes. Not played for a player whose system asks for reduced motion. |

A window can place its widgets freely: a widget with `x` / `y` (and optionally
`w` / `h`) — numbers are percent of the window's body, a string is a CSS
length — is positioned there; the widgets without them keep flowing in order.
Such a window needs a size: `width` / `height`, default `40cqw` × `36cqh`.
`anchor` places a window as it places a HUD.

```toml
[ui.sound]
kind = "window"
title = "@ui.sound"
show = "manual"
close = true
dim = true
open = "pop"
width = "44cqw"
height = "30cqh"
widgets = [
  { type = "text",   text = "@ui.music", x = 0, y = 0 },
  { type = "slider", var = "sys.bgmVolume", min = 0, max = 1, step = 0.05, x = 30, y = 0, w = 70 },
  { type = "button", label = "@ui.saves", onclick = "menu open saves", x = 0, y = 70 },
]

[ui.hud]
dir = "row"
widgets = [{ type = "button", label = "@ui.soundBtn", key = "v", onclick = "ui toggle sound" }]
```

Each panel is also the stage object `ui:<id>` *(since 0.20.0)*: it is in
`stage.objectIds()`, and a recorded animation (an event frame, a loop) can move,
scale, turn and fade it like the dialogue box (`window:dialog`). Its pose
composes over the anchor's centring, survives the panel's redraws, and rides in
a save.

### `[preload]`

What `prepare()` warms before the title page (images decoded, everything else
fetched into the cache), with the built-in loading page up meanwhile. Failures
are diagnostics, never a stop.

```toml
[preload]
auto = true                      # what the loaded script references (in chunked play: the opening chunk and its successors)
assets = ["@ui/box.svg", "@bgm/daily.wav"]   # explicit refs (plugin commands' assets go here)
concurrency = 3                  # parallel fetches (default 4)
screen = true                    # the loading page (default true; a host can also pass screens.loading = false)
heading = "@ui.loading"          # its heading (default: the chrome's "Loading…", ui.loading.title)
background = "#000"              # a colour, gradient or image path
```

The page draws a bar over `progress-bg` / `progress-color`; plugins hear
`onPreload(done, total, ref)`. `[preload …]` in a script warms mid-story.

### `[choices]`

The choices prompt. Layout and behaviour keys are read directly; the look keys
map onto `choice-*` theme tokens (`choicesTheme(cfg, resolve)`, exported, applies the same mapping).

```toml
[choices]
position = "bottom"        # center | top | bottom (clear of the dialogue box) | left | right
layout = "grid"            # column | grid
columns = 2                # per row, for grid
width = "30cqw"            # choice-width (each button's minimum width)
gap = "2cqh"               # choices-gap
skin = "@ui/btn.png"       # choice-skin; with slice = 12 a nine-slice (choice-skin-slice)
slice = 12
chosenStyle = "dim"        # none | dim | mark — options taken in an earlier run (sys.chosen)
chosenMark = "✓"           # mark's badge (choice-chosen-mark)
timer = 8                  # seconds before the prompt picks timerDefault by itself
timerDefault = 1           # counted from 1 among the shown options (default: the first enabled one)
```

`[choices timer=15 default=2]` in the script overrides `timer` / `timerDefault`
for the **next prompt only** (`timer=0` = no countdown for that prompt); the
config values are the default for every other prompt.

| Key | Token |
|---|---|
| `skin` (+ `slice`, `sliceWidth`) | `choice-skin` / `choice-skin-slice`; a skin also clears `choice-bg` and `choice-border` unless they are given. |
| `background` / `border` / `radius` / `color` / `size` / `hover` | `choice-bg` / `choice-border` / `choice-radius` / `choice-color` / `choice-size` / `choice-hover` |
| `width` / `gap` | `choice-width` / `choices-gap` |
| `chosenBackground` / `chosenColor` | `choice-chosen-bg` / `choice-chosen-color` (`chosenStyle = "dim"`) |
| `chosenMark` | `choice-chosen-mark`: the badge `chosenStyle = "mark"` adds after such an option, which otherwise keeps its usual look — plain text, quoted for you. *(since 0.19.0)* |
| `disabledBackground` / `disabledColor` | `choice-disabled-bg` / `choice-disabled-color` |
| `timerBackground` / `timerColor` | `choice-timer-bg` / `choice-timer-color` |

### `[persist]`

Persistent variables and their first-run defaults — the same declaration as the
`[persist]` command (see [script-syntax.md](script-syntax.md#persistent-variables)).
The store's value wins whenever there is one; the default seeds a first visit.

```toml
[persist]
player = ""
runs = 0
seen_intro = false
```

### `[input]`

The box the `[input]` command shows. The look keys map onto `input-*` theme
tokens (the box defaults to the panel look); `position` and the labels are read
directly.

```toml
[input]
skin = "@ui/box.png"       # image behind the box; with slice = 24, a nine-slice
slice = 24
sliceWidth = "3.2cqh"
position = "center"        # center | top | bottom
ok = "@ui.input.ok"        # button labels (@key or literal); default: the chrome's OK / Cancel
cancel = "@ui.input.cancel"
fieldSize = "3.4cqh"       # the text field: fieldBackground / fieldColor / fieldBorder / fieldRadius / fieldSize
promptColor = "#2b2118"    # the prompt text, e.g. on a light paper skin
buttonColor = "#2b2118"    # the Cancel button (buttonBackground too); OK keeps the button-on look
```

| Key | Token |
|---|---|
| `skin` (+ `slice`, `sliceWidth`) | `input-box-skin` / `input-box-skin-slice`; a skin also clears `input-box-bg` and `input-box-border` unless they are given. |
| `background` / `border` / `radius` | `input-box-bg` / `input-box-border` / `input-box-radius` |
| `fieldBackground` / `fieldColor` / `fieldBorder` / `fieldRadius` / `fieldSize` | `input-bg` / `input-color` / `input-border` / `input-radius` / `input-size` |
| `promptColor` / `buttonBackground` / `buttonColor` *(since 0.19.0)* | `input-prompt-color` / `input-button-bg` / `input-button-color` (default: the panel text and the ordinary button look) |

The two buttons sit in one row, **Cancel first, then OK**; OK stays disabled
while `pattern` does not match what is typed.

### `[strings.<lang>]`

Chrome string overrides by language — every piece of text the engine's own
screens show, keyed by id. The engine ships `en` (base), `zh` and `ja`; an
override for the current language wins, then `en`, then the engine's catalog.
`{$var}` fills work in an override; `{ver}` / `{n}` are the engine's own slots.

```toml
[strings.en]
"ui.menu.toTitle" = "Leave the case"
"ui.msg.toTitleConfirm" = "Drop the case? Whatever you found stays found."
```

| Id | Engine's English |
|---|---|
| `ui.title.new` | New game |
| `ui.title.continue` | Continue |
| `ui.title.load` | Load |
| `ui.title.settings` | Settings |
| `ui.title.quit` | Quit |
| `ui.ending.title` | The End |
| `ui.ending.toTitle` | Back to title |
| `ui.ending.restart` | Play again |
| `ui.menu.title` | Menu (Esc) |
| `ui.menu.save` | Save |
| `ui.menu.load` | Load |
| `ui.menu.quicksave` | Quick save |
| `ui.menu.quickload` | Quick load |
| `ui.menu.backlog` | Backlog |
| `ui.menu.auto` | Auto |
| `ui.menu.skip` | Skip |
| `ui.menu.settings` | Settings |
| `ui.menu.replays` | Replays |
| `ui.menu.replayExit` | Back to story |
| `ui.menu.toTitle` | Title |
| `ui.menu.restart` | Restart |
| `ui.menu.close` | Close |
| `ui.menu.version` | NilVN Studio v{ver} |
| `ui.settings.textSpeed` | Text speed |
| `ui.settings.speed.cps` | {n} cps |
| `ui.settings.speed.instant` | Instant |
| `ui.settings.autoDelay` | Auto wait |
| `ui.settings.skipMode` | Skip |
| `ui.settings.skip.read` | Read text |
| `ui.settings.skip.all` | Everything |
| `ui.settings.vol.music` | Music |
| `ui.settings.vol.ambience` | Ambience |
| `ui.settings.vol.sfx` | SFX |
| `ui.settings.vol.voice` | Voice |
| `ui.settings.language` | Language |
| `ui.settings.fullscreen` | Fullscreen |
| `ui.settings.dialogOpacity` | Dialogue box |
| `ui.settings.uiScale` | Text size |
| `ui.settings.on` | On |
| `ui.settings.off` | Off |
| `ui.settings.keys` | Keys |
| `ui.settings.group.text` / `.sound` / `.display` | The settings page's section headings: Text, Sound, Display *(since 0.20.0)* |
| `ui.keys.press` | Press a key… (Esc cancels, Backspace clears) |
| `ui.keys.reset` | Reset keys |
| `ui.keys.<action>` | The action names in the key list: Advance, Menu, Skip while held, Skip, Auto, Quick save, Quick load, Backlog, Save, Load, Settings, Fullscreen |
| `ui.saves.autoSlot` | Auto |
| `ui.saves.quickSlot` | Quick |
| `ui.saves.empty` | Empty |
| `ui.saves.delete` | Delete |
| `ui.saves.msg.saved` | Saved |
| `ui.saves.msg.overwrite` | Overwrite this save? |
| `ui.saves.msg.delete` | Delete this save? |
| `ui.saves.msg.failed` | Save failed (storage full) |
| `ui.saves.msg.mismatch` | Save doesn't match this version |
| `ui.saves.msg.noQuick` | No quick save yet |
| `ui.backlog.empty` | No dialogue yet |
| `ui.backlog.playVoice` | Play voice |
| `ui.replays.locked` | Locked — reach this part of the story first |
| `ui.replays.lockedShort` | Locked |
| `ui.msg.restartConfirm` | Restart? Unsaved progress will be lost. |
| `ui.msg.toTitleConfirm` | Back to the title? Unsaved progress will be lost. |
| `ui.dialog.ok` | OK |
| `ui.dialog.cancel` | Cancel |
| `ui.loading.title` | Loading… |

(`CHROME_STRING_IDS`, exported by `@nilvn/engine`, is the same list at runtime.)

## Languages

The config file declares no catalogs: content catalogs are runtime data. A work
written in one language other than English only needs `[game] lang` (above). For
several, pass the catalogs to `createEngine({ catalogs, lang, defaultLang, languages })`, or play a
[script package](script-package.md), which carries them: `nilvn pack` reads a
`catalogs.json` beside the config (`{ "<lang>": { "<key>": "<text>" } }`) into
the package.

## Reading the config at runtime

`engine.config` holds the parsed file after `loadConfig`, for settings screens
that want the same values.
