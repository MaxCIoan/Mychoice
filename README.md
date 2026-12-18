# 2026 - recap

Run `npm start` in the project folder and open [the local preview](http://127.0.0.1:4173/). Refresh after saving changes. Edit the three slides and their cards in `memories.js`. The `timings` settings in `experience.js` control the card sequence.

The footer counts slides. Choose Origin, Echo or Orbit to go straight to that slide. Each slide opens three cards from left to right. The selected card enlarges as the background dims, then returns to its slot before the next opens. Click any card to view it early. The slideshow then continues with the remaining cards. The forward arrow and Right Arrow key follow the same steps as autoplay. The back arrow returns to the previous slide. The pause button holds the countdown. Playing a video or enlarging media also holds it.

**Origin** introduces FlyGuessr with the center card’s caption, then reveals the request figures. Edit the figures in the `achievement` section of `index.html`. Opening a card replaces the overview with details about the flight map, Flag Hunter or the in-flight recording. Closing the card brings the request figures back.

**Echo** starts with a 16-second Unity story, then plays Video Projects 15 and 16. The first panel shows the [Unity](https://unity.com/) cube, the project's starting materials, the C++ learning goal and the playable build. **View still** on the middle card opens a frame from Project 15 at 17.46 seconds. Closing the image resumes the video if it was playing.

**Orbit** covers the hybrid BeCode bootcamp (February–August 2026), six examples of lab work and the 2026 BeCode Cybersecurity certification. The lab card stays open for 24 seconds so readers can read all six descriptions in the teal panel. Each card has an animated illustration until a photo is available.

To add Orbit photos, put `certproject1.png`, `certproject2.png` and `certproject3.png` in `assets/` and refresh the preview. The server picks the first three filenames starting with `certproject` in numeric filename order. It also accepts JPEG, WebP and AVIF. Running `npm start` refreshes `assets/orbit-images.js` and watches for changes. Include that generated file with the pictures when publishing a static copy.

All slides have a teal panel beside the cards, or below them on narrow screens. Edit each card's `panel` in `memories.js` for the open view. Echo and Orbit have their slide overviews in the same file. On small screens the open card's caption takes the place of the extra note.

The intro tries to play ambient sound immediately. When the browser requires a gesture, **Enable sound** appears and the first click, tap or keypress can start the chimes. Turning sound off keeps it off through replay.

After Orbit, one dark recap card shows the main figures in gold for 10 seconds. Edit the values in `highlights` at the top of `memories.js`. The footer keeps the three project slides numbered separately. From the recap, the back arrow returns to Orbit and the forward arrow opens the thank-you screen.

The opening lights play on every loop, including when the browser requests reduced motion. The comet ending stays on screen for 12 seconds before the intro restarts. Replay and the Afterglow logo restart the intro immediately. Share pauses the countdown while its dialog is open. Local previews link to the project’s GitHub Pages address. Changes made locally appear there only after publishing.

The local server disables caching so a reload picks up saved changes. If a required script or stylesheet fails to download, use **Try again** to reload the page.

Videos start muted inside their cards. **Browser controls** switches to the browser’s built-in player controls without restarting the video. The FlyGuessr demo has quiet audio. Project 18 is silent. Both Echo videos have audio. If a browser blocks autoplay, use the built-in play button.

For the VS Code integrated browser, open [the local preview](http://127.0.0.1:4173/) while the server is running. The player checks for support for both audio and video before choosing a file. Browsers without AAC support, including the tested VS Code installation, can play the H.264 and MP3 versions of FlyGuessr and the Echo videos. Keep the MP4, WebM and still image files in `assets/` alongside the original recordings when publishing.

For browser checks, run `npm ci` and `npm run test:install` once to install the browser builds that match Playwright. Run `npm test` for Chromium, Firefox and WebKit, or `npm test -- chrome msedge` for locally installed Chrome and Edge. The tests use a temporary preview port and speed up the automatic sequence to check all nine cards. They also simulate touch input, failed downloads and browsers missing optional media and animation features.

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
