# Learning System Explorer

A substantive static 2D/3D graph viewer with selection, filtering, search, draggable layouts, camera controls, label spacing and language examples. This edition preserves the viewer implementation and uses educational fixtures for both maps.

Open `dist/index.html` directly in a browser for the fictional learning graph and catalog. The page includes no live collector or status controls. Its optional status parsing module is retained for offline contract tests. The standalone offline collector replay reads fictional records and is described in the [methods](METHODS.md).

Run socket-free UI/model tests using Node24 or later:

```text
node --test --test-isolation=none tests/*.test.cjs
python3 -I -B examples/sql/test_sql.py
```

The Node tests use an in-memory DOM adapter, not a full browser. Passing them does not prove rendering, physical pointer/touch behavior or production hosting. TypeScript, Java, Go, Spring and React examples have separate prerequisites. Their source is provided without installing dependencies or claiming all toolchains have run. SQL tests use an in-memory SQLite database.

`node scripts/preview.mjs` is an optional fixed-asset, temporary loopback preview for an environment that permits it. It is not invoked by the tests; stop after an access denial and do not bypass sandbox controls. This edition contains the viewer, its tests, and two portable status classifiers with a fictional replay. Live collection and deployment source remain separate.

See the [learning guide](documents/LEARNING-GUIDE.md) for component roles and evidence limits.

## License

The original material uses [Apache-2.0](LICENSE). See [license scope and upstream references](LICENSING.md) and [NOTICE](NOTICE).
