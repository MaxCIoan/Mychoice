# My Choice

[Open the interactive portfolio](https://maxcioan.github.io/Mychoice/)

Choose Memory or Achievements, pick a topic, and compare the finished trail with a friend. Each path includes three optional guesses. Use the buttons, press 1, 2 or 3 to choose, or use the left arrow to go back. Sound starts off.

The story draws on [Maximilian’s portfolio](https://maxcioan.github.io/). The illustrations are imagined. The chart groups the [35 HIDS commits in this snapshot](https://github.com/MaxCIoan/HIDS-Project/commits/178ad91733ea434d935f4f3abbe2bd22d231f9dd/) by UTC author date from April 13 through 20, 2026. A commit count cannot tell us how many hours a task took.

## Static site

Open `index.html` directly or serve the root on GitHub Pages. No build is required. Edit the scenes in `story.js` and the theme in `style.css`.

The static version compares two trails using a short URL fragment. Anyone with the completed link can read the choices. The fragment stays in the browser. The app has no visitor tracking or central response collection on Pages.

## Optional group results

Run `node server.mjs` with Node.js 24 and open http://127.0.0.1:4173/. This serves the same website with an opt-in poll. To host group results, run it behind HTTPS with persistent storage. Set `HOST`, `PORT` and `TRAIL_DB` as needed. The default database is `trails.sqlite`. GitHub Pages cannot run the server.

Each voluntary submission increments a counter for one trail. The server stores no names or IP addresses in the database. A local browser flag discourages repeats. Counts represent submissions, and a public deployment should apply rate limits at the proxy. The page shows group counts from five submissions onward. The identity comparison needs five answered guesses and excludes skips.

For an Excel-compatible export, run `sqlite3 -header -csv trails.sqlite "SELECT code, visits FROM routes" > trails.csv` with the SQLite CLI. The five letters record the path (m Memory, p Achievements), first guess, topic, second guess and identity (r real, f fictional, s skipped). The middle three positions use a, b and c in display order, with s for a skipped guess. Earlier three-letter links omit the topic and second guess.
