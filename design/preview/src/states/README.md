# Rendered states

One file per state: `{screen_id}/{state_id}.astro`, with the IDs of `design/inventory.json`.

- A state counts as rendered when its file exists. CI then builds `/s/{screen_id}/{state_id}/` and the same page under `/ru/` and `/lv/`.
- The file receives the `locale` prop (`en`, `ru` or `lv`).
- Theme, email rendering, terminal columns, terminal color and paper size arrive as `data-theme`, `data-rendering`, `data-columns`, `data-color` and `data-paper` on `<html>`. The preview sets them from the query string, for example `?theme=dark`.
- Synthetic data only. A request that leaves the local build fails the check.
- A file for a pair that the inventory does not list as applicable fails the check.
