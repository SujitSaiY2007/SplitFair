# SplitFair

Split group bills fairly, down to the last cent.

**Live Promise Map:** https://sujitsaiy2007.github.io/SplitFair/

SplitFair is built requirement by requirement, and every pull request is checked by
[TraceLoop](https://github.com/SujitSaiY2007/TraceLoop), which proves from real test
runs that each promise in [requirements.md](requirements.md) is kept.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run mutation   # Stryker mutation testing of src/lib
```

## How it is built

1. The promises come first, in [requirements.md](requirements.md), written in EARS form.
2. Each pull request adds one small feature, and each test names the promise it proves (`REQ-2.1 ...`).
3. TraceLoop runs on the pull request, maps every test and surviving mutant to a promise, and fails the check when a promise the PR touches is untested, failing, weakly tested or changed in meaning.

## What TraceLoop caught

All 21 tests passed on the first push of the features PR, yet TraceLoop's first report found only 8 of 16 promises kept: 8 were Weak because mutants survived in the split, settle-up, saving and summary code (mutation score 81%). The tests were strengthened and code that hid equivalent mutants was simplified. Now 16 of 16 promises are kept with 31 tests and a mutation score of 100%.
