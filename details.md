# Rewuu Feedback Forms

**Category:** AI customer feedback software

Rewuu Feedback Forms is a Netlify Extension that places a finished feedback link on your site. A visitor clicks the link, the Rewuu form opens, and the response is collected in Rewuu — no client-side scripts are added to your pages.

## What it does

- Validates that your feedback form URL is a secure `https://rewuu.com/f/...` link.
- Writes a small, style-contained HTML fragment into your build output.
- Keeps the link text and open-in-new-tab behaviour configurable.

## How it works

During `onPreBuild`, the extension reads your configured form URL, checks the host and path, and writes a plain HTML link fragment to the publish directory (default `rewuu-feedback.html`). The fragment contains a single anchor element with inline styles — no JavaScript, no remote assets, no cookies.

## Setup

1. Install the extension on your Netlify site.
2. Paste your Rewuu form link, for example `https://rewuu.com/f/your-form`.
3. Optionally change the link label or the output file name.
4. Deploy. The extension reports the written file in the deploy summary.

## Links

- Website: [https://rewuu.com](https://rewuu.com)
- Privacy: [https://rewuu.com/privacy](https://rewuu.com/privacy)
- Terms: [https://rewuu.com/terms](https://rewuu.com/terms)
- Docs: [https://rewuu.com/docs](https://rewuu.com/docs)

## Support

Questions or issues: [https://rewuu.com/docs](https://rewuu.com/docs)
