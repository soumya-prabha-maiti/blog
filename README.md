# AI Visualizations

Interactive explanations of ML concepts. One folder per post, no build step.

```
assets/blog.css        shared styling
assets/posts.js        post index (single source of truth)
assets/post-page.js  builds a post's header and contents outline
assets/home.js         home page list + tag filter
tools/check-posts.py   structural validation
index.html             home page
<slug>/index.html      a registered post
```

## Add a new post

**1. Create the folder.** The folder name *is* the slug: `my-new-post/index.html`

**2. Register it in `assets/posts.js`** — this is the only place the post's title,
blurb, date and tags live:

```js
{
  slug: 'my-new-post',        // must match the folder name
  title: 'My New Post',       // -> document.title, <h1>, home page card
  blurb: 'One sentence.',     // -> post subtitle, card description
  date: '2026-08-03',         // home page ordering only, never displayed
  tags: ['transformers']      // tag chips + home page filter
}
```

**3. Start from this boilerplate.** **Never write an `<h1>`** — the page's only `<h1>`
is the one `post-page.js` injects from `posts.js`, so start your sections at `<h2>`.
The header script removes the first hardcoded `<h1>` as defensive cleanup, but do not
rely on that behavior. The `<title>` stays generic because `posts.js` overwrites it.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI Visualizations</title>
<link rel="stylesheet" href="../assets/blog.css">
<script defer src="../assets/posts.js"></script>
<script defer src="../assets/post-page.js"></script>
</head>
<body>
<article id="post">
  <!-- no <h1> here: the title, subtitle and tags come from posts.js -->
  <p>Opening paragraph.</p>
  <h2>A section</h2>
  <p>More prose.</p>

  <!-- widgets go here, inside the article -->

  <h2>Another section</h2>
  <p>More prose.</p>
</article>
</body>
</html>
```

The two comments above are scaffolding notes. Delete them once your post has real content.
Add the widget's inline `<script>` immediately before `</body>`; the current structural
checker expects a substantial inline widget script.

For math, add KaTeX above `blog.css` and point it at `#post`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"
        onload="renderMathInElement(document.getElementById('post'));"></script>
```

Then write `\(inline\)` and `\[display\]` directly in the prose.

## Home-page filtering

Selecting multiple tags uses OR logic: a post is shown when it has any selected tag.
Text search remains an AND filter over its terms and is combined with the tag filter, so a
post must match the search query and at least one selected tag. Selected tags are stored in
the URL hash, which makes the filtered view shareable.

## Styling

Prose needs no classes — `#post h2/h3/p` are styled for you (`h1` is header-only, see above).
Keep everything inside `<article id="post">`; its centred width comes from the shared
`--content-width` value in `blog.css`. Change that one value to resize the article, home-page
list, and navbar title together. Post-specific widget styles still belong in the post's
`<style>` block; `blog.css` only provides the shared layout and hooks.

**Injected automatically — do not write these:** `.post-navbar`, `.post-header`, `.subtitle`,
`.post-metadata`, `.post-outline`, `.post-body`, `.post-content`, and the `<h1>`. The
full-width black navbar stays at the top of the viewport. Its hamburger toggles the contents
and its home icon links to the all-posts page. After the page `<h1>` scrolls out of view, the
navbar shows an ellipsized title spanning `--content-width`; it remains hidden when the left
controls overlap that centred width. On wide screens, the header and article remain in that
centred column while its unused left margin holds the contents rail. The rail is built from the page's `<h2>` through `<h6>` headings, highlights the current
section, and assigns stable ids to headings that do not already have one. On narrower
screens, the hamburger opens the contents as an overlay below the navbar.

**Widget hooks** (use these ids/classes to get the existing styling):

| Markup | Purpose |
|---|---|
| `<div id="controls">` | Slider/button panel; put `<label>`, `<input type="range">`, `<span>`, `<button>` inside |
| `<div id="canvas-wrap">` | Horizontally scrollable canvas area |
| `<div id="spacer">` | Sets scroll width inside `#canvas-wrap` |
| `<canvas id="c">` | Conventional id for the visualization canvas |
| `<div id="text-section">` | Token/sentence panel |
| `.text-box` | Bordered box inside `#text-section` |
| `.word` / `.word.active` | Token spans; `.active` highlights the current one |

### Canvas layouts

A normal canvas should scroll with the article and fit the content column:

```css
#c {
  position: static;
  width: 100%;
  height: auto;
}
```

For a canvas wider than the article, use the shared horizontal-scroll structure instead:

```html
<div id="canvas-wrap">
  <div id="spacer"></div>
  <canvas id="c"></canvas>
</div>
```

Set `#spacer`'s width from the widget script. The shared canvas rule keeps the canvas pinned
at `left: 0` while `#canvas-wrap` scrolls sideways. Do not add `top: 0`; that would make the
canvas stick to the viewport while the article scrolls behind it.

Canvas bitmap dimensions and CSS dimensions are different. Set `canvas.width` and
`canvas.height` in JavaScript for the drawing coordinate system, then use CSS such as
`width: 100%; height: auto` when the bitmap should scale to the article column.

Colours: bg `#0d1117`, panels `#161b22`, borders `#30363d`, text `#e6edf3`,
muted `#8b949e`, accent `#238636`, links `#58a6ff`.

## Variant pages

A secondary experiment such as `<slug>/tokens.html` is not a registered post. Do not load
`post-page.js` on it because the URL no longer maps to a `posts.js` slug. Give the page its
own header and link back to the registered `<slug>/index.html`. Only register it separately
when it should appear as its own home-page post, in which case give it its own folder and
`index.html`.

## Validate

Run the structural checker after adding or changing a registered post:

```bash
python3 tools/check-posts.py
```

It checks registration, shared assets, the generic title, the article wrapper, the absence
of a hardcoded `<h1>`, and the presence of the widget script. The current checker expects a
substantial inline widget `<script>`; update the checker before moving a widget into an
external JavaScript file.

## Preview

Open `index.html` or any `<slug>/index.html` straight from disk. Everything is
relative paths and plain `<script>` tags, so nothing needs a server.

To check it the way GitHub Pages will serve it:

```bash
python3 -m http.server 8000    # then open http://localhost:8000
```
