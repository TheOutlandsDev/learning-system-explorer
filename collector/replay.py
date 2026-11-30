"""Replay eight fictional Docker and systemd observations without host access."""

import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from normalization import classify_container, classify_unit


FIXTURES = HERE.parent / "tests" / "fixtures" / "collector"
OBSERVATIONS = FIXTURES / "fictional-project" / "observations"


def load_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def replay():
    nodes = {}
    counts = {}
    for source, classifier in (("docker", classify_container), ("systemd", classify_unit)):
        rows = load_json(OBSERVATIONS / f"{source}.json")
        counts[source] = len(rows)
        for node_id, row in rows.items():
            if node_id in nodes:
                raise ValueError(f"Duplicate fixture node: {node_id}")
            status = classifier(row)
            nodes[node_id] = {field: status[field] for field in ("source", "state", "label", "tone")}
    return {"counts": counts, "nodes": nodes}


def main():
    expected = load_json(FIXTURES / "expected.json")
    actual = replay()
    if actual != expected:
        print(json.dumps({"actual": actual, "expected": expected}, indent=2, sort_keys=True), file=sys.stderr)
        raise SystemExit("Collector replay did not match expected.json")
    print(json.dumps({"result": "PASS", "synthetic_fixture": True, "observed": actual}, indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
