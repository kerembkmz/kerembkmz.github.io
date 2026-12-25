# Personal website

Plain HTML, CSS and a little JavaScript. No build step, no installs. Works on GitHub Pages as is.

## Put it online (GitHub Pages)
1. On GitHub, create a new public repository. Named `yourusername.github.io`, the site address is just `https://yourusername.github.io`.
2. Upload everything in this folder to the repository (Add file > Upload files), then commit.
3. Repository Settings > Pages > Build and deployment: Source = "Deploy from a branch", Branch = `main`, folder `/ (root)`. Save.
4. After a minute the site is live at the address shown on that Settings page.

## What to edit
- Your name: search for `Your Name` in the four `.html` files.
- Email: `index.html`, the `mailto:you@example.com` line near the bottom.
- Profile links (Scholar, GitHub, LinkedIn, Strava): the `href="#"` links in `index.html`. Goodreads and Chess.com are in the "Off hours" line.
- CV: put your PDF in this folder, named `cv.pdf`. The CV tab already points to it.
- News: `data/news.js`. Add a line at the top for each new item. Home shows the newest 3, the News page shows all of them, 5 per page.
- Papers: `research.html`. Copy one `<article class="pub">` block per paper. Keep only the buttons (Paper, Cite, Code, Poster, Slides) that exist, each with its `href`.
- Races: `athlete.html`, the three `<div class="race">` blocks.
- Training numbers: `data/training.js` holds SAMPLE data for now. A weekly Strava script will replace it with real totals later. Set `sample: false` once the data is real.
- Photos: `images/`. Keep the file names, or change them in the HTML.
