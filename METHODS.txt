# Learning System Explorer methods

The viewer renders an educational graph and a fictional component catalog from a fixed local data file. The 2D map and 3D overview use the same node and connection data. The two views keep their own coordinates and camera state.

## Replay the fixed maps

Open [dist/index.html](dist/index.html) directly in a desktop browser. Select each map and set **Draw connections** to **All visible connections**. The expected results are frozen in [viewer-expected.json](tests/fixtures/viewer-expected.json).

| Operation | Expected result |
| --- | --- |
| Open the Learning pipeline | 8 nodes and 8 connections |
| Open the Fictional component catalog | 16 nodes and 15 connections |
| Search the Learning pipeline for `Go summary worker` | One result with ID `go-worker`, titled Go summary worker |
| Clear the search and select **Databases** | One result with ID `sql-store`, titled SQL practice database |
| Switch 2D → 3D → 2D with the filter active | The same result and selected details. Camera controls appear in the 3D view. |
| Clear filters | All 8 Learning pipeline nodes return |

The example dates and labels describe fictional evidence. The viewer runs on its local files and provides no service controls.

With Node 24 or later, run the event and model suites. Python runs the in-memory SQL exercise independently.

```sh
node --test --test-isolation=none tests/*.test.cjs
python3 -I -B examples/sql/test_sql.py
```

## Replay a fictional collector inventory

The [offline normalizers](collector/normalization.py) retain the live collector's status classification functions for Docker containers and systemd units. The [fictional project tree](tests/fixtures/collector/fictional-project/observations/) supplies four observations for each source. Records and [expected results](tests/fixtures/collector/expected.json) are separate files.

```sh
python3 -I -B collector/replay.py
```

The command reads the fixed tree and prints an inventory with status, label, source and tone. It exits with failure when a count or status differs from the frozen expectation. For example, a running container with no healthcheck stays **Running**, and an exited oneshot service remains **Active (exited)**. The command uses the Python standard library. It requires no Docker daemon, systemd access, credentials or network.

## Evidence and limits

The [recorded fixture results](documents/fixture-results.json) include the observed Chrome graph checks and the offline eight-record inventory. The model and event suites cover projection, selection and filter behavior independently of the browser run.

The browser check covers one desktop viewport and the checked-in fictional maps. Physical-device gestures, hosted access, collection from a real machine, live feed integration and deployment remain outside this review. The offline classifiers stand on their own. The live collector's provider adapters, host-specific routing and rollout files remain in private operations.
