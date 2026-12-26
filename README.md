# MuseFlow App

The web client, and later the mobile apps, of [MuseFlow](https://github.com/ychab/museflow): import your streaming
history, build an AI taste profile, get discovery playlists of music you don't know yet, and rate what you hear.

It is also an experiment: the app is built from scratch by autonomous AI agents, in a loop, under written standards,
automated gates and reviewer agents, while its owner, a backend developer, takes the product and architecture
decisions.

**Status:** foundations. The app is an empty shell that shows one sentence, in the browser's language.

```
make install   # Node.js and the dependencies; needs pnpm, and uv for the docs
make run       # http://127.0.0.1:3000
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
