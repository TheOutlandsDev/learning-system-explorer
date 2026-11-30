/* Educational fixtures only; no real inventory or runtime observations. */
(function(root){"use strict";const data={
  "schemaVersion": 1,
  "datasets": [
    {
      "id": "learning",
      "label": "Learning pipeline",
      "origin": "fixture",
      "summary": "Eight illustrative components. Arrows explain a possible design; the examples run separately and are not wired into a live application.",
      "nodes": [
        {
          "id": "react-ui",
          "label": "React + TypeScript UI",
          "type": "application",
          "state": "planned",
          "purpose": "Show an order summary. React describes reusable screen components; TypeScript checks data shapes before JavaScript runs. React sample is staged, uncompiled.",
          "technologies": [
            "React",
            "TypeScript"
          ],
          "references": [
            {
              "kind": "source",
              "path": "examples/react/OrderCard.tsx",
              "locator": "Learning example reference only"
            },
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Language roles and pipeline"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "illustrative",
            "summary": "Explicit teaching fixture. Source references are staged examples; no application, model or database connection runs in this viewer."
          },
          "x": 170,
          "y": 140
        },
        {
          "id": "spring-app",
          "label": "Spring application",
          "type": "application",
          "state": "planned",
          "purpose": "Wire a Java service into a small command-line application. Spring is a Java framework, not a language. This sample has no HTTP server.",
          "technologies": [
            "Java",
            "Spring Boot"
          ],
          "references": [
            {
              "kind": "source",
              "path": "examples/spring/pom.xml",
              "locator": "Learning example reference only"
            },
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Language roles and pipeline"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "illustrative",
            "summary": "Explicit teaching fixture. Source references are staged examples; no application, model or database connection runs in this viewer."
          },
          "x": 510,
          "y": 140
        },
        {
          "id": "java-rules",
          "label": "Java order rules",
          "type": "stage",
          "state": "planned",
          "purpose": "Validate quantity and unit price, then calculate a total in integer cents. Compare the same rule in Go and TypeScript.",
          "technologies": [
            "Java"
          ],
          "references": [
            {
              "kind": "source",
              "path": "examples/java/OrderSummary.java",
              "locator": "Learning example reference only"
            },
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Language roles and pipeline"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "illustrative",
            "summary": "Explicit teaching fixture. Source references are staged examples; no application, model or database connection runs in this viewer."
          },
          "x": 850,
          "y": 140
        },
        {
          "id": "sql-store",
          "label": "SQL practice database",
          "type": "database",
          "state": "planned",
          "purpose": "Create two synthetic order rows and ask for a total using SQL. Tests use an in-memory SQLite database, never a host database.",
          "technologies": [
            "SQL",
            "SQLite"
          ],
          "references": [
            {
              "kind": "source",
              "path": "examples/sql/orders.sql",
              "locator": "Learning example reference only"
            },
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Language roles and pipeline"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "illustrative",
            "summary": "Explicit teaching fixture. Source references are staged examples; no application, model or database connection runs in this viewer."
          },
          "x": 510,
          "y": 450
        },
        {
          "id": "go-worker",
          "label": "Go summary worker",
          "type": "application",
          "state": "planned",
          "purpose": "Calculate the same order total and print JSON using only the standard library. No files, database or network are read.",
          "technologies": [
            "Go"
          ],
          "references": [
            {
              "kind": "source",
              "path": "examples/go/main.go",
              "locator": "Learning example reference only"
            },
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Language roles and pipeline"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "illustrative",
            "summary": "Explicit teaching fixture. Source references are staged examples; no application, model or database connection runs in this viewer."
          },
          "x": 850,
          "y": 450
        },
        {
          "id": "fixture-model",
          "label": "Illustrative model",
          "type": "model",
          "state": "unknown",
          "purpose": "A model would turn a prompt into an answer in a larger AI system. No model is selected, downloaded, loaded or contacted here.",
          "technologies": [
            "Concept only"
          ],
          "references": [
            {
              "kind": "source",
              "path": "examples/typescript/pipeline.ts",
              "locator": "Learning example reference only"
            },
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Language roles and pipeline"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "illustrative",
            "summary": "Explicit teaching fixture. Source references are staged examples; no application, model or database connection runs in this viewer."
          },
          "x": 1190,
          "y": 140
        },
        {
          "id": "retrieval-stage",
          "label": "Retrieval stage",
          "type": "stage",
          "state": "planned",
          "purpose": "Conceptual step: choose relevant evidence before a model answer. The example only maps component roles; it does not implement retrieval.",
          "technologies": [
            "Concept only"
          ],
          "references": [
            {
              "kind": "source",
              "path": "examples/typescript/pipeline.ts",
              "locator": "Learning example reference only"
            },
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Language roles and pipeline"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "illustrative",
            "summary": "Explicit teaching fixture. Source references are staged examples; no application, model or database connection runs in this viewer."
          },
          "x": 1190,
          "y": 450
        },
        {
          "id": "offline-checks",
          "label": "Offline checks",
          "type": "stage",
          "state": "planned",
          "purpose": "Compare expected totals, invalid inputs and synthetic SQL results. Test results are recorded in the verification document, not live health.",
          "technologies": [
            "Node.js",
            "TypeScript",
            "Python",
            "SQL"
          ],
          "references": [
            {
              "kind": "source",
              "path": "examples/typescript/pipeline.test.ts",
              "locator": "Learning example reference only"
            },
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Language roles and pipeline"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "illustrative",
            "summary": "Explicit teaching fixture. Source references are staged examples; no application, model or database connection runs in this viewer."
          },
          "x": 170,
          "y": 450
        }
      ],
      "edges": [
        {
          "id": "ui-spring",
          "from": "react-ui",
          "to": "spring-app",
          "type": "data-flow",
          "label": "order request (concept)",
          "basis": "illustrative"
        },
        {
          "id": "spring-java",
          "from": "spring-app",
          "to": "java-rules",
          "type": "dependency",
          "label": "uses Java rules",
          "basis": "illustrative"
        },
        {
          "id": "spring-sql",
          "from": "spring-app",
          "to": "sql-store",
          "type": "data-flow",
          "label": "save / query (concept)",
          "basis": "illustrative"
        },
        {
          "id": "go-sql",
          "from": "go-worker",
          "to": "sql-store",
          "type": "data-flow",
          "label": "summary rows (concept)",
          "basis": "illustrative"
        },
        {
          "id": "retrieval-model",
          "from": "retrieval-stage",
          "to": "fixture-model",
          "type": "data-flow",
          "label": "context (concept)",
          "basis": "illustrative"
        },
        {
          "id": "sql-retrieval",
          "from": "sql-store",
          "to": "retrieval-stage",
          "type": "data-flow",
          "label": "evidence (concept)",
          "basis": "illustrative"
        },
        {
          "id": "checks-java",
          "from": "offline-checks",
          "to": "java-rules",
          "type": "evidence",
          "label": "checks same rule",
          "basis": "illustrative"
        },
        {
          "id": "checks-go",
          "from": "offline-checks",
          "to": "go-worker",
          "type": "evidence",
          "label": "checks same rule",
          "basis": "illustrative"
        }
      ]
    },
    {
      "id": "devops",
      "label": "Fictional component catalog",
      "origin": "catalog",
      "summary": "Wholly fictional metadata records demonstrate all graph roles. No owner infrastructure or health observations are included.",
      "nodes": [
        {
          "id": "example-component-1",
          "label": "Example application 1",
          "type": "application",
          "state": "planned",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 170,
          "y": 140
        },
        {
          "id": "ollama",
          "label": "Example local model",
          "type": "model",
          "state": "unknown",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 500,
          "y": 140
        },
        {
          "id": "example-component-3",
          "label": "Example database 3",
          "type": "database",
          "state": "planned",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 830,
          "y": 140
        },
        {
          "id": "example-component-4",
          "label": "Example stage 4",
          "type": "stage",
          "state": "observed",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 1160,
          "y": 140
        },
        {
          "id": "example-component-5",
          "label": "Example program 5",
          "type": "program",
          "state": "planned",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 170,
          "y": 350
        },
        {
          "id": "example-component-6",
          "label": "Example endpoint 6",
          "type": "endpoint",
          "state": "observed",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 500,
          "y": 350
        },
        {
          "id": "example-component-7",
          "label": "Example host 7",
          "type": "host",
          "state": "planned",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 830,
          "y": 350
        },
        {
          "id": "example-component-8",
          "label": "Example hardware 8",
          "type": "hardware",
          "state": "observed",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 1160,
          "y": 350
        },
        {
          "id": "example-component-9",
          "label": "Example device 9",
          "type": "device",
          "state": "planned",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 170,
          "y": 560
        },
        {
          "id": "example-component-10",
          "label": "Example network 10",
          "type": "network",
          "state": "observed",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 500,
          "y": 560
        },
        {
          "id": "example-component-11",
          "label": "Example container 11",
          "type": "container",
          "state": "planned",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 830,
          "y": 560
        },
        {
          "id": "example-component-12",
          "label": "Example service 12",
          "type": "service",
          "state": "observed",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 1160,
          "y": 560
        },
        {
          "id": "example-component-13",
          "label": "Example application 13",
          "type": "application",
          "state": "planned",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 170,
          "y": 770
        },
        {
          "id": "example-component-14",
          "label": "Example stage 14",
          "type": "stage",
          "state": "observed",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 500,
          "y": 770
        },
        {
          "id": "example-component-15",
          "label": "Example program 15",
          "type": "program",
          "state": "planned",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 830,
          "y": 770
        },
        {
          "id": "example-component-16",
          "label": "Example model 16",
          "type": "model",
          "state": "observed",
          "purpose": "Fictional teaching record. No real device, address, service, project or deployment is represented.",
          "technologies": [
            "Teaching fixture"
          ],
          "references": [
            {
              "kind": "docs",
              "path": "documents/LEARNING-GUIDE.md",
              "locator": "Synthetic diagram example"
            }
          ],
          "evidence": {
            "asOf": "2026-10-20",
            "basis": "catalog-snapshot",
            "summary": "Entirely fictional sample catalog; observed means the sample record exists, never live health."
          },
          "x": 1160,
          "y": 770
        }
      ],
      "edges": [
        {
          "id": "example-link-1",
          "from": "example-component-1",
          "to": "ollama",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-2",
          "from": "ollama",
          "to": "example-component-3",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-3",
          "from": "example-component-3",
          "to": "example-component-4",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-4",
          "from": "example-component-4",
          "to": "example-component-5",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-5",
          "from": "example-component-5",
          "to": "example-component-6",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-6",
          "from": "example-component-6",
          "to": "example-component-7",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-7",
          "from": "example-component-7",
          "to": "example-component-8",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-8",
          "from": "example-component-8",
          "to": "example-component-9",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-9",
          "from": "example-component-9",
          "to": "example-component-10",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-10",
          "from": "example-component-10",
          "to": "example-component-11",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-11",
          "from": "example-component-11",
          "to": "example-component-12",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-12",
          "from": "example-component-12",
          "to": "example-component-13",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-13",
          "from": "example-component-13",
          "to": "example-component-14",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-14",
          "from": "example-component-14",
          "to": "example-component-15",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        },
        {
          "id": "example-link-15",
          "from": "example-component-15",
          "to": "example-component-16",
          "type": "dependency",
          "label": "Illustrative relationship",
          "basis": "catalog-design"
        }
      ]
    }
  ]
};if(typeof module==='object'&&module.exports)module.exports=data;else root.ExplorerData=data;})(typeof globalThis==='object'?globalThis:this);
