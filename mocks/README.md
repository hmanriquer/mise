# Mise mocks (v1 locked by Hamed 2026-11-20, v2 added 2026-12-04)

Source of truth for the UI issues. Light mode, PC 1366×768 and Android tablet 1280×800, es-MX copy.

- `shots/`: 60 screenshots, each state as `-pc` and `-tablet`.
  - v1 (20, locked 2026-11-20): login, login-password, inicio, inicio-offline, tablero, vender, vender-grid, vender-didi, cobro, cobro-didi.
  - v2 (40, 2026-12-04, built after Hamed waived the Critiquito mocks for #12's printer screen, #13, #14, #15, #18, #19 and #20): pedidos, pedidos-detalle, pedidos-anular, pedidos-anulado, pedidos-offline, exportar, exportar-rango, exportar-tablero, gastos, gastos-nuevo, gastos-conflicto, catalogo, catalogo-editar, catalogo-conflicto, catalogo-sugerir, catalogo-sugerir-insuficiente, ajustes, ajustes-impresora, ajustes-dispositivos, ajustes-seguridad.
- `OVERVIEW.png`: the 20 v1 shots. `OVERVIEW-v2.png`: the 40 v2 shots.
- `NOTES.md`: design notes, "Decisiones de Hamed 2026-11-20", and "Mocks v2 (2026-12-04)" with "Decisiones de Hamed 2026-12-04".
- `contrast.md`: contrast audit of v1 (input border 1.26:1, accepted by Hamed). The v2 contrast notes are in `NOTES.md`.
- `capture.py` captures the v1 shots, `capture.mjs` the v2 shots. `make_overviews.py` builds `OVERVIEW.png`; `make_overviews.py v2` builds `OVERVIEW-v2.png`.
- `app/`: the real shadcn mock app (Vite, preset `b6Cf5S2iOm`, Base UI, Hugeicons). Run with `cd mocks/app && npm ci && npm run dev`. Reference only, not production code. v2 copy lives in `app/src/copy/`, v2 data in `app/src/lib/data-v2.ts`.
