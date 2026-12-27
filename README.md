# MuseFlow App

[![CI](https://github.com/ychab/museflow-app/actions/workflows/ci.yml/badge.svg)](https://github.com/ychab/museflow-app/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/ychab/museflow-app/graph/badge.svg)](https://codecov.io/gh/ychab/museflow-app)
[![Docs](https://img.shields.io/badge/docs-ychab.github.io%2Fmuseflow--app-blue)](https://ychab.github.io/museflow-app/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

The web client, and later the mobile apps, of [MuseFlow](https://github.com/ychab/museflow): import your streaming
history, build an AI taste profile, get discovery playlists of music you don't know yet, and rate what you hear.

It is also an experiment: the app is built from scratch by autonomous AI agents, in a loop, under written standards,
automated gates and reviewer agents, while its owner, a backend developer, takes the product and architecture
decisions.

**Status:** foundations. Registration, login and logout work; the first journey, from Spotify to a playlist, comes next.

```
make install   # Node.js and the dependencies; needs pnpm, and uv for the docs
make run       # http://127.0.0.1:3000
make demo      # the app on an offline backend, with an account that is ready (needs Docker)
make lint      # types, lint rules, layers, format, docs
make test      # unit tests, then browser tests on the real backend (needs Docker)
```

- [Documentation](https://ychab.github.io/museflow-app/): the product, the technique, the concepts, the method.
- [`STATUS.md`](STATUS.md): where the work stands.
- [`docs/adr/`](docs/adr/README.md): every structural decision and its reasons.
- [`backlog/`](backlog/README.md): the epics and tickets the agents work from.
- [`decisions/`](decisions/README.md): the questions waiting for the owner.
- [`AGENTS.md`](AGENTS.md): the rules every agent follows.

## License

MIT, see [LICENSE](LICENSE).
