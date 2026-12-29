# Brand files

The rules for using these are in [`../../DESIGN.md`](../../DESIGN.md), section 2. They are shown at `/system/brand/` in the preview.

| File | What | Colours |
|---|---|---|
| [`mark.svg`](mark.svg) | The mark on paper | Day ink and copper, sRGB |
| [`mark-reversed.svg`](mark-reversed.svg) | The mark on night blue, as in the dark theme | Ivory and brass, sRGB |
| [`mark-mono.svg`](mark-mono.svg) | The mark in one ink | `currentColor` |
| [`favicon.svg`](favicon.svg) | The mark with a heavier line for 16 px | Follows the system colour scheme |
| [`lockup.svg`](lockup.svg) | Mark and wordmark | Day inks. Carries a Latin subset of Onest (SIL OFL 1.1, Copyright 2021 The Onest Project Authors) so the name is set in the right face wherever the file is opened |

All of it was drawn for PactLatch in this repository. Nothing is taken from another brand, an icon set or a stock library.

The social image is not a file here: it is the page `/system/social/`, which CI renders at 1200 by 630 in both themes on every run. The two frames in the review bundle are the image.

Not made yet: an outlined lockup without an embedded font, PNG and ICO exports of the favicon, and a PNG of the social image committed as a file. They need a rendering step, which runs only in CI.
