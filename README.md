# Built with Blood

A community directory of apps, frameworks and tools written in the [Blood](https://blood-lang.org/) programming language.

**Live site:** https://areai51.github.io/built-with-blood/

52 entries across 8 categories. Every app card lists:

- its category and whether it is a rewrite or built from scratch
- the mainstream apps, frameworks or engines it replaces
- the builder's announcement post on X (plus the launch-thread post for the 12 featured picks)
- the GitHub repository (and a demo link where one exists)

## Sources

- The 12 featured entries come from [@mikejt4's December 25 launch thread](https://x.com/mikejt4/status/2136538907219271993).
- The remaining entries come from the public [Built with Blood community snapshot](https://buildwithblood.com/) (Dec 26, 2026), plus direct submissions from builders (such as [b-gres](https://x.com/Areai51/status/2136619104958103934)).
- Metrics are self-reported by builders and have not been independently verified. Repository links returned HTTP 200 when checked on Dec 26, 2026.

This is an unofficial directory and is not affiliated with the [Blood project](https://github.com/anomalyco/blood) or its maintainers.

## Local preview

No build step; it is plain HTML, CSS and JavaScript.

```sh
python3 -m http.server 8000
# open http://localhost:8000/
```

## Contributing

Open a pull request against `main` to add a listing:

1. Add one entry to the `apps` array in `data/apps.js` with its name, category, alternatives it replaces, X post, GitHub repo, builder, type and source.
2. Use a category `id` from the `categories` array at the top of the same file.
3. Open the PR at [areai51/built-with-blood/pulls](https://github.com/areai51/built-with-blood/pulls).

Keep descriptions factual and mark builder-reported numbers as such.

## Files

- `index.html` — page structure
- `styles.css` — site styles
- `app.js` — category filter, search, URL sync (`?cat=` and `?q=`)
- `data/apps.js` — directory dataset (`window.BLOOD_DATA`)
- `assets/favicon.svg` — favicon
- `assets/og.jpg` — 1200×630 social preview image

## License

MIT — see [LICENSE](LICENSE).
