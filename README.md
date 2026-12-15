# My Choice · Inside my mind, 2026

[Explore the story](https://maxcioan.github.io/Mychoice/)

Choose a starting world, then follow a question. Scroll between connected scenes or use the arrow beneath the text. Select **Your trail** to revisit a scene. Choosing another direction replaces the later part of the current route.

Scroll from the opening to choose any of six visual activities. Each response reveals an interpretation and an achievement from the original portfolio. Skipping reveals the project without recording a perspective. The next story scene and suggested activity depend on the response.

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

In `story.js`, each entry in `graph` defines a scene. A `flow` links consecutive scenes for scrolling. An `edges` list offers choices, optionally requiring a discovery. A `meaning` marks a conclusion. Edit the six prompts, visual responses, title tags, destinations and project cards in `activities.js`.

The current route lives in browser history. Sharing encodes the route, activity selections and discovery markers in a URL fragment so a friend can compare trails at their own ending. Anyone with that link can read the trail.
