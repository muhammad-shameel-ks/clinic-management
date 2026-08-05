# ADR-002: Tech stack - Tauri 2, React 19, Tailwind 4, SQLite

Status: Accepted

## Context

The clinic runs desktop machines and the app is a desktop application.
The user requested Tauri. The demo sells on "modern vs paper",
so the UI must look professional with minimal styling effort.

## Decision

- Tauri 2.11 (Rust backend, tauri-plugin-sql 2.4 for SQLite).
- React 19 + TypeScript frontend, Vite 8.
- Tailwind 4 + shadcn/ui-style components for a polished look fast.
- SQLite database via tauri-plugin-sql, seeded at first launch
  with ~20 Kerala-flavored patients and realistic visit history.

Versions verified against registries on the build date:
tauri crate 2.11.5, @tauri-apps/cli 2.11.4, React 19.2.8,
Tailwind 4.3.3, Vite 8.2.0.

## Consequences

- Single desktop binary, data lives in the OS app-data directory.
- The demo survives restarts (real persistence, unlike in-memory fakes).
- Rust is used only for the shell and the DB plugin;
  all app logic stays in TypeScript.
