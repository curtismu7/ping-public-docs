// server/lib/htmlPages.js

/** Render a simple HTML error page. */
export function renderErrorPage(title, message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 36rem; margin: 3rem auto; padding: 0 1rem; color: #333; }
    h1 { font-size: 1.25rem; }
    p { line-height: 1.5; color: #555; }
    a { color: #b8232f; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p>${escapeHtml(message)}</p>
  <p><a href="/logout">Sign out</a> · <a href="/login">Try again</a></p>
</body>
</html>`;
}

/** Escape text for safe HTML insertion. */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
