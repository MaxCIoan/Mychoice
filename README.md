# Afterglow

Run `npm start` in the project folder and open [the local preview](http://127.0.0.1:4173/). Refresh after saving changes. Edit the nine slides and their cards in `memories.js`. Each card has its own title, caption and either an illustration or media. The `timings` settings in `experience.js` control the card sequence.

Each slide opens the center, left and right cards in order. Each card flips in its own space and closes before the next opens. Click any card to view it early. The slideshow then continues with the remaining cards. The pause button holds the countdown. Playing the video or enlarging media also holds it.

The opening lights play on every loop, including when the browser requests reduced motion. After the last slide, the comet ending stays on screen for 12 seconds before the intro restarts. Replay and the Afterglow logo restart the intro immediately. Share pauses the countdown while its dialog is open. Local previews link to the project’s GitHub Pages address. Changes made locally appear there only after publishing.

The local server disables caching so a reload picks up saved changes. The video loads after the intro and uses the smaller MP4 or WebM in `assets/`. The original `fluguessr.mp4` remains available through the playback error link. If a required script or stylesheet fails to download, use **Try again** to reload the page.

For browser checks, run `npm ci` and `npm run test:install` once to install the browser builds that match Playwright. Run `npm test` for Chromium, Firefox and WebKit, or `npm test -- chrome msedge` for locally installed Chrome and Edge. The tests use a temporary preview port and speed up the automatic sequence to check all 27 cards. They also simulate touch input, failed downloads and browsers missing optional media and animation features.

## Earlier project notes · My Choice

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

## Editing the earlier story

In `story.js`, each entry in `graph` defines a scene. A `flow` continues to the next scene. An `edges` list offers choices, optionally requiring a discovery. A `meaning` marks a conclusion. Edit the six prompts, visual responses, title tags, destinations and project cards in `activities.js`.

The current route lives in browser history. Sharing encodes the route, activity selections and discovery markers in a URL fragment so a friend can compare trails at their own ending. Anyone with that link can read the trail.
