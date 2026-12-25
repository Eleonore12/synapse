<div align="center">
  <img src="icon.svg" width="72" alt="Synapse logo" />

  <h1>Synapse</h1>
  <h3>Turn hours of listening into a universe of connected knowledge.</h3>

  <p>Explore the science of human performance, health and longevity.<br />
  Follow the connections. Understand the mechanisms. Keep what matters.</p>

  <p><strong>6 podcasts</strong> &nbsp; · &nbsp; <strong>533 episode and resource entries</strong> &nbsp; · &nbsp; <strong>260 interconnected concepts</strong></p>

  <p><a href="https://eleonore12.github.io/synapse/"><strong>Explore the live constellation →</strong></a></p>

  <a href="https://eleonore12.github.io/synapse/"><img src="assets/synapse-demo.gif" alt="Synapse demo following mitochondria to VO₂ max and Zone 2 cardio, then saving the practice" width="800" /></a>

  <p><a href="assets/synapse-demo.mp4">Watch the 15-second walkthrough (MP4)</a></p>
</div>

## The idea behind Synapse

You finish a three-hour podcast. You learn something fascinating about mitochondrial health, sleep, or a new training method. A few weeks later, you remember the headline but not the mechanism, the practical implications, or how it relates to something you heard in another episode.

The problem isn't access to information. It's **making that information stick, and seeing how it fits together.**

Podcast knowledge lives in linear episodes. Human understanding is associative. Synapse makes that knowledge navigable as an interactive constellation, so a single idea can lead to the next question, the next mechanism, or a practical habit worth revisiting.

## Why explore the constellation?

| | What you gain |
| --- | --- |
| **Discover connections** | Follow relationships across disciplines instead of consuming isolated summaries. See how sleep, metabolism, exercise, cognition and environmental exposures intersect. |
| **Go beyond the basics** | Dive into technical concepts such as PGC-1α, mitophagy, AMPK, aerobic energy systems and photobiomodulation, alongside familiar practices and supplements. |
| **Compare perspectives** | See how different podcast guests and hosts approach the same subject. Revisit related episodes and, where available, timestamped discussion points. |
| **Explore with intention** | Choose a goal such as focus, sleep quality, strength or longevity, and see relevant ideas light up across the map. |
| **Build a personal knowledge collection** | Bookmark concepts and save practices directly from their cards. Return to the ideas you want to understand or remember. |

### Follow a thread, not a playlist

[Mitochondria](https://eleonore12.github.io/synapse/#mito) → [VO₂ max](https://eleonore12.github.io/synapse/#vo2) → [Zone 2 cardio](https://eleonore12.github.io/synapse/#zone) → [Longevity](https://eleonore12.github.io/synapse/#life)

Start with cellular energy. Follow the relationship to aerobic capacity, then explore how endurance training relates to it. Each step opens a new constellation of nearby concepts, with context, related podcast perspectives and links back to the source material.

Or take a different path: **PFAS → Endocrine disruptors → Environmental exposure**, or **Sauna → Heat shock proteins → Cellular stress responses**.

The map is designed to invite curiosity, not prescribe a checklist.

## A growing universe of health knowledge

- **Performance & movement:** VO₂ max, strength, aerobic and anaerobic metabolism, recovery.
- **Sleep & cognition:** circadian rhythms, focus, memory, dopamine and stress.
- **Nutrition & supplements:** protein, carbohydrates, calories, fiber, creatine, omega-3s and more.
- **Longevity & biohacking:** mitochondria, heat and cold exposure, red and near-infrared light, hyperbaric oxygen, cellular pathways and emerging interventions.
- **Environmental health:** PFAS, microplastics, endocrine disruptors, air quality and exposure reduction.

## Six podcasts, one map

Synapse brings together selected material from:

| Podcast | Editorial lens |
| --- | --- |
| [Huberman Lab](https://www.hubermanlab.com/) | Neuroscience, behavior and physiological mechanisms |
| [FoundMyFitness — Rhonda Patrick](https://www.foundmyfitness.com/) | Micronutrients, exercise physiology and aging research |
| [The Peter Attia Drive](https://peterattiamd.com/podcast/) | Healthspan, metabolic health and exercise |
| [The Dr. Hyman Show](https://drhyman.com/) | Nutrition, metabolic and environmental health |
| [Two Percent — Michael Easter](https://www.twopct.com/) | Behavior, movement and the role of everyday habits |
| [Longevity Optimization with Kayla Barnes-Lentz](https://podcasts.apple.com/us/podcast/id1591130227) | Ovarian aging, pelvic health, immunity and longevity research |

**What does an ovarian age test actually predict?** Start with [ovarian aging](https://eleonore12.github.io/synapse/#ovarian), follow the links to fertility and menopause, then compare how different shows interpret biomarkers. A second path leads from immune function to mast cells and the menstrual cycle.

## How to explore

1. **Start anywhere.** Click a star or search for a concept.
2. **Follow the connections.** Every concept opens a focused sub-map and a detailed card.
3. **Go deeper.** Compare podcast perspectives and open related episodes.
4. **Make it yours.** Highlight goal-related topics, save favorites and collect practices.

Available in English and French. No account is required; your preferences and collection are stored locally in your browser.

## Methodology & transparency

The catalog contains 327 Huberman Lab entries, 12 FoundMyFitness entries, 47 from The Peter Attia Drive, 53 from The Dr. Hyman Show, 51 from Two Percent and 43 from Longevity Optimization. Coverage varies by show. Counts refer to entries, including supplemental resources, and do not measure scientific consensus.

The Longevity Optimization collection covers all 43 public episodes listed for 2026 as of December 25, from January 1 through December 17. Both January 1 releases are included. Entries appear newest first, with direct Apple Podcasts links. Bilingual editorial notes draw on public titles and show descriptions. They do not rely on full audio review or listening figures.

Synapse is an independent, AI-assisted editorial synthesis. Its catalog combines selected episode and resource entries, including some material from 2024–2026. It is not an exhaustive or independently verified popularity ranking, and inclusion does not imply endorsement. Connections are curated conceptual relationships, not necessarily causal or quantitatively validated relationships.

Evidence quality varies, especially for emerging biohacking interventions. Use the original episodes and underlying research to evaluate claims; timestamps and summaries should be treated as navigation aids rather than authoritative transcripts. This tool is educational and is not medical advice. Synapse is not affiliated with or endorsed by the podcasts or their hosts.

## Run locally

A dependency-free static application built with HTML, CSS and JavaScript. No build step, API keys, backend or database.

```bash
git clone https://github.com/Eleonore12/synapse.git
cd synapse
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000).

| File | Purpose |
| --- | --- |
| `index.html`, `design.css`, `main.js` | Interface and interactive exploration |
| `network.js` | Constellation layout and relationships |
| `ideas.js`, `episodes.js`, `english.js`, `catalog.js`, `kayla.js` | Knowledge catalog and translations |
| `*.webp`, `icon.svg`, `sky.js` | Constellation artwork |
| `assets/` | Product walkthrough |

Run `node tests/check.cjs` with Node.js 20+ to check catalog links, bilingual cards and map connections. The live site is hosted on [GitHub Pages](https://eleonore12.github.io/synapse/). Browser-local collections stay on the domain where they were created.

## License and reuse

The code is available under the [MIT License](LICENSE). All rights are reserved for the original editorial content, Synapse branding, artwork and demo media. See [Rights and reuse](RIGHTS.md) for how this applies to files that combine code and content.

## Credits and corrections

Created by [Eleonore12](https://github.com/Eleonore12) with AI assistance. The star field and constellation illustrations were generated procedurally for Synapse. The demo uses edited captures of the interface. Podcast names and linked material belong to their respective owners.

[Suggest a correction or a missing connection](CONTRIBUTING.md).

---

<div align="center"><strong>Stay curious. Connect the dots.</strong></div>
