# Rewuu Feedback Forms — Netlify Extension

A minimal Netlify Extension that adds a script-free feedback link to a Netlify site and opens a [Rewuu](https://rewuu.com) form.

**Category:** AI customer feedback software

## Repository layout

```
extension.yaml      Extension metadata and configuration fields
netlify.toml        Netlify build configuration
details.md          Integration overview shown on the listing
src/index.ts        Netlify SDK entrypoint (onPreBuild handler)
src/snippet.ts      Pure helpers: URL validation, HTML escaping, snippet generation
test/               node --test suite
scripts/            Public wording check
assets/logo.svg     Rewuu logo
```

## How it works

`src/index.ts` registers an `onPreBuild` handler with the Netlify SDK. It reads the configured `formUrl`, validates that it is an `https` link on `rewuu.com` under `/f/<form-id>`, and writes a single `<a>` element with inline styles to the publish directory (default `rewuu-feedback.html`). No JavaScript, remote assets, or cookies are injected.

## Configuration

| Field | Type | Default | Notes |
| --- | --- | --- | --- |
| `formUrl` | string | — | Required. Must look like `https://rewuu.com/f/your-form`. |
| `label` | string | `Share feedback` | Link text. |
| `newTab` | boolean | `true` | Opens the form in a new tab with `rel="noopener"`. |
| `outputPath` | string | `rewuu-feedback.html` | File written into the publish directory. |

## Development

```sh
npm install
npm test
npm run scan:wording
```

## Links

- Website: <https://rewuu.com>
- Privacy: <https://rewuu.com/privacy>
- Terms: <https://rewuu.com/terms>
- Docs: <https://rewuu.com/docs>

## License

MIT — see [LICENSE](./LICENSE).
