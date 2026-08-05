# Tauri + React + Typescript

This template should help get you started developing with Tauri, React and Typescript in Vite.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

## CI/CD Pipeline

A GitHub Actions workflow is configured in [.github/workflows/build-and-release.yml](file:///home/mallubeast/Workspace/scratchpad/clinic-managment/.github/workflows/build-and-release.yml).
It builds Windows and Linux desktop applications automatically.
- **On Pushes/PRs**: Compiles the application and saves binaries as artifacts.
- **On Version Tags (e.g. `v1.0.0`)**: Builds the binaries and publishes a draft GitHub Release.

