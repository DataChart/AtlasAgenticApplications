# Atlas Agentic Applications website

A static site with no build step. Open `index.html`, or run `python3 -m http.server` in this folder.

| Page | File |
| --- | --- |
| Landing | `index.html` |
| Products | `products.html` |
| Demos | `demos.html` |
| Product overviews | `products/mindmap.html`, `products/unsubscribe-enforcement.html` |

Colors, type and layout are in `assets/site.css`. The demos are in `assets/demos.js`.
The header and footer are repeated in each page, so change them in all five.

## Finishing a template area

Anything still to be written is a `class="slot"` element with a dashed border. Replace the whole element.
To list what is left: `grep -rn 'class="slot' --include='*.html' .`

## Hosting

In GitHub, go to Settings > Pages, choose "Deploy from a branch", then the branch and `/ (root)`.
All links are relative, so the site works under `github.io/AtlasAgenticApplications/` and on its own domain later.
