# My Choice · Inside my mind, 2026

[Explore the story](https://maxcioan.github.io/Mychoice/)

Choose a starting world or one of six visual activities. Advance with the scene choices. Use **Back** or **Your trail** to revisit a decision. Choosing another direction replaces the later part of the current route.

Each response opens a project exhibit. Activate its object to explore a concept, or open **View my choice** to revisit the interpretation. Skipping opens the same exhibit without recording an answer. At an ending, the route map connects the scenes you took and lets you open an alternative directly.

| Activity | Project card |
| --- | --- |
| Observation | Python-Port-Scanner |
| Interpretation | NIST-CIS-CIA |
| Imagination | Packet-tracer-TEAM |
| Reasoning | AD-max-Lab |
| Experimentation | HIDS-Project |
| Reflection | my-progress |

The visitor portfolio uses one title tag per selected answer. The most frequent tag becomes the trail title. Ties use Integrator. If all questions are skipped, the recap simply shows the route. Expand **Compare our perspectives** to see how each choice relates to Max’s experience.

| Perspective | Starting point | Discovery |
| --- | --- | --- |
| The Observer | Observation | Group 35 lights by date and explore the gaps. |
| The Visionary | Imagination | Trace the fork in the landscape into the interface. |
| The Builder | Experimentation | Change a line in an illustrative file comparison. |
| The Thinker | Reflection | Compare two explanations against the same record. |

Each ending describes a perspective in the story. It makes no psychological assessment. The optional links between branches depend on what the visitor has opened. The ending shows the current path, including discoveries, and offers an alternative.

## Content and data

The notes are personal interpretations of experiences described in [Maximilian’s portfolio](https://maxcioan.github.io/) and the making of My Choice. The chart uses the HIDS team’s commit history for April 13–20, 2026, grouped by UTC author date. The daily counts are 14, 12, 4, 4, 0, 0, 0 and 1. They include all contributors. The illustrations, file comparison, report wording and possible explanations for quiet days are illustrative.

## Running and editing

Open `index.html` or run `node server.mjs` for a local preview at http://127.0.0.1:4173/. GitHub Pages serves the files directly. There are no build steps, external libraries or analytics.

In `story.js`, each entry in `graph` defines a scene. A `flow` continues to the next scene. An `edges` list offers choices, optionally requiring a discovery. A `meaning` marks a conclusion. Edit the six prompts, visual responses, title tags, destinations and project cards in `activities.js`.

The current route lives in browser history. Sharing encodes the route, activity selections and discovery markers in a URL fragment so a friend can compare trails at their own ending. Anyone with that link can read the trail.
