# SplitFair

Split group bills fairly, down to the last cent.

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
