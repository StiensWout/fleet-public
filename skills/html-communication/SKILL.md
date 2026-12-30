---
name: html-communication
description: Write a plan, comparison, report or research summary as one readable HTML page. Use when the text is too long for the chat. Short answers stay in the chat.
---

# HTML communication

A long answer in a chat gets skimmed. A page gets read, also on a phone and by someone else. In the chat, leave a short summary and the page.

## Write it

One HTML file that needs nothing else:

- It reads like a good memo. The conclusion is at the top, and there is no hero banner or marketing tone.
- Semantic HTML, inline CSS and inline SVG. It works at phone width.
- A script only where interaction really helps, and the page still makes sense without it.
- No secrets, private addresses or paths from the server.

## Match T3 Code

`html_render` gives a page the current theme as CSS variables. Read them under your own names, with a fallback for when the page is opened elsewhere:

```css
:root {
  --doc-bg: var(--background, #000);
  --doc-fg: var(--foreground, #fff);
  --doc-font: var(--font-sans, system-ui, sans-serif);
}
body { background: var(--doc-bg); color: var(--doc-fg); font-family: var(--doc-font); }
```

Do not set `--background` and the other T3 Code names yourself. Your value would replace the theme's.

## Show it

1. Check it with `html_preview`, light and dark, wide and narrow.
2. Show it in the thread with `html_render`.
3. Publish it on a website only when the user asked for that, or has given standing permission. Read it once more for private details, because a public page can be copied before you remove it.
