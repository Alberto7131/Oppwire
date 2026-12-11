# Fixtures

These files are **synthetic**: hand-written to mirror the DOM structure each extractor's selectors target.
They prove the extraction logic, not that the selectors still match the live site.

To validate against the real site, capture a real page with `scripts/capture-fixture.js`, drop it in the
matching folder, and add an assertion in `extractors.test.js`. Review captures for private content first.
