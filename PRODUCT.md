# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

DIY furniture builders and planners who need accurate drilling and cut plans before building a bookcase.

## Product Purpose

Bookcase Drill Plan helps people configure flat-pack style bookcases and get build-ready outputs: dimensions, panel drilling maps, cut lists, hardware lists, and printable panel sheets. Success means reducing measurement and drilling mistakes before cutting real boards.

## Positioning

A privacy-first static web planner focused on 32 mm-system cabinetry logic, producing panel-level hole tables and print-ready sheets, with English and German wording aligned with German DIY-store terminology.

## Operating Context

Users enter case dimensions and construction choices (board thickness, shelf/fixed-panel setup, joint type, optional doors/plinth/back-panel mode), then use generated diagrams and tables in workshop planning and execution. Outputs are used alongside hardware datasheets and test cuts on offcuts before drilling final panels.

## Capabilities and Constraints

- Calculates panel geometry, hole positions, cut rows, and hardware from deterministic TypeScript geometry rules.
- Supports optional doors, plinth, and back panel (nailed or grooved) with corresponding drilling and fit adjustments.
- Provides front/3D views plus per-panel drilling drawings and printable single-sheet/full-plan output.
- No backend or tracking; static deployment; settings persist via localStorage.
- EN/DE localization is required and maintained as typed translation keys.
- Numerical behavior is test-backed and must stay consistent with hardware assumptions.

## Brand Commitments

- Practical, workshop-oriented guidance with explicit caution that hardware dimensions vary by manufacturer.
- Terminology that is clear for both English users and German DIY-store contexts.

## Evidence on Hand

- Product description, constraints, and operating assumptions in `README.md`.
- Geometry and rule implementation in `src/geometry/*.ts` with targeted tests in `src/geometry/*.test.ts`.
- i18n message catalogs and typed language structure in `src/i18n/en.ts` and `src/i18n/de.ts`.
- Existing UI implementation and print-oriented outputs in `src/components/*`.

## Product Principles

1. Accuracy before aesthetics: generated measurements and drill locations must be trustworthy and test-backed.
2. Build-ready output: every major option must flow through to actionable drawings/tables, not just visual previews.
3. Privacy by default: no server dependency or tracking for core usage.
4. Workshop clarity: terminology, warnings, and print artifacts should reduce ambiguity at the bench.
5. Real-world fit: assumptions must stay explicit and compatible with manufacturer-specific hardware checks.

## Accessibility & Inclusion

No explicit formal standard is currently mandated; maintain generally readable, keyboard-usable web UI behavior.
