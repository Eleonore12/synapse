# Synapse

**An interactive knowledge constellation for health, performance and longevity.**

Explore how ideas from five science and health podcasts connect across exercise, sleep, nutrition, cognition, supplements, metabolism, the environment and biohacking.

## Explore

The map brings together 255 concept nodes and 490 episode/resource entries in a bilingual French/English interface. Explore connections, search technical terms, highlight concepts for a personal goal, open detailed concept cards, and save favorite concepts or practices locally in your browser.

## Podcast sources

- [Huberman Lab](https://www.hubermanlab.com/)
- [FoundMyFitness — Rhonda Patrick](https://www.foundmyfitness.com/)
- [The Dr. Hyman Show](https://drhyman.com/)
- [Two Percent — Michael Easter](https://www.twopct.com/)
- [The Peter Attia Drive](https://peterattiamd.com/podcast/)

Synapse is an independent, AI-assisted editorial synthesis. It is not affiliated with or endorsed by the podcasts or their hosts. The entries are curated, not an exhaustive or independently verified popularity ranking. Concept links are editorial relationships, not necessarily causal or quantitatively validated relationships. Consult source episodes and underlying research for context. Scientific evidence, uncertainty, and clinical applicability differ between topics. This project is educational and is not medical advice.

## Run locally

No dependencies, API keys, database or build step are needed. From the repository root:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000.

## Structure

- `index.html`, `design.css`, `main.js`: interface and interactions
- `network.js`: constellation layout and relationships
- `ideas.js`, `episodes.js`, `english.js`, `catalog.js`: knowledge catalog and translations
- `*.webp`, `icon.svg`, `sky.js`: visual assets

## Deployment

The static site is compatible with GitHub Pages. In **Settings → Pages**, choose **Deploy from a branch**, then **main / (root)**. All assets use relative paths. Favorites, practices and preferences stay in your browser's local storage; they do not automatically migrate from another domain.

---

**FR** — Synapse est une carte interactive des connaissances issues de cinq podcasts. Explorez les mécanismes, les pratiques et leurs liens, en français ou en anglais. Le projet est indépendant et à vocation éducative.
