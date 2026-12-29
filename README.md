# U-AIM lab website

Static website of the U-AIM lab at KAIST. No PHP, no database and no login: the content is in JSON files, [Astro](https://astro.build) turns it into plain HTML, and GitHub Pages hosts it. Every push to `main` publishes the site automatically (about two minutes).

## Changing the content

Edit the files in `src/data/`, on GitHub (open the file, press the pencil, commit) or on your PC. New entries go at the top of the list.

| What | File |
| --- | --- |
| Home page: title, notice, banner photos, cards, research centers | `home.json` |
| Announcements on the home page (shown between two dates) | `popups.json` |
| News, paper news, activity | `news.json`, `paper-news.json`, `activity.json` |
| Professor | `professor.json` |
| Members, research associate professor, visiting students, alumni | `members.json`, `research-associate-professor.json`, `visiting-students.json`, `alumni.json` |
| Publications (numbers are added automatically) | `publications/*.json` |
| Topic filters | `publication-tags.json` |
| Research areas, projects, software, demo videos, links | `research.json`, `projects.json`, `software.json`, `demo-videos.json`, `related-links.json` |
| Lectures | `lectures.json` |
| Address, phone, own domain, intranet link, view counter | `site.json` |
| Main menu | `src/lib/nav.js` |

Example: a news post. `id` is the number in the address, so use one that is not taken. Only `id`, `date` and `title` are required. `"featured": true` puts the post on the home page, which shows the two newest featured news posts and the six newest featured paper posts.

```json
{
    "id": 401,
    "date": "2027-01-15",
    "title": "Best paper award",
    "featured": true,
    "images": ["/media/news/award-2027.webp"],
    "youtube": "VIDEO_ID",
    "html": "<p>Text of the post.</p>"
}
```

Example: an announcement in `popups.json`.

```json
{ "title": "New students wanted", "from": "2027-01-05", "until": "2027-02-28", "html": "<p>Text of the announcement.</p>" }
```

A missing comma or quote stops the build. The site then stays as it was, and the **Actions** tab on GitHub shows the file with the mistake.

**Everything in this repository is public.** Do not add passwords, private contact details or internal documents.

## Pictures

```
npm run add-image -- "C:\Photos\award.jpg" news/award-2027
```

This shrinks the picture, saves it in `public/media/` and prints the address to use in the JSON file. Without it, any picture copied to `public/media/` works too, but keep it under 500 KB.

## View counts

The counts on the News and Activity posts are the only thing not stored in this repository: a static site cannot count, so they are in a small [Supabase](https://supabase.com) table (`supabase/post-views.sql`). `"viewCounter"` in `site.json` has its address and publishable key, which is meant to be public: with it a visitor can read the counts and add a view, nothing else. New posts start at 0 by themselves. One visitor counts once per visit for each post; opening the site on your own PC does not count. If Supabase does not answer, or `"url"` is empty, the site simply shows no counts.

A free Supabase project pauses after about a week with almost no visits. Supabase emails the account owner first; "Resume project" in its dashboard brings the counts back.

## Logo animation

There are two versions, both ending in the header logo:

- `src/scripts/logo-intro.js`: over the whole page, once per visit, on the first page that opens. It starts first and the page loads behind it. The faint titles in the background are the newest conference papers, journal papers and projects from the JSON files; they update by themselves (`src/lib/logo-intro.js` sets how many).
- `src/scripts/logo-click.js`: small, in the header, when the logo is clicked. `SPEED` in that file sets how fast it plays.

Timing (`T`) is at the top of each file. Colours and shapes are in `src/scripts/logo-shapes.js`; they match `public/img/logo.png`, so update them if the logo image changes. Visitors who turned off animations in their system settings see the normal logo.

## Running it on your PC

Needs [Node.js](https://nodejs.org) 22.12 or newer.

```
npm install          first time only
npm run dev          http://localhost:4321, updates while you edit
npm run build        builds the site into dist/
npm run check        looks for broken links in dist/
```

## Publishing

On GitHub, **Settings → Pages → Source** must be **GitHub Actions** (one time). The address is then `https://<owner>.github.io/<repository>/`.

To use the lab's own domain: enter it in **Settings → Pages → Custom domain**, set `"domain"` in `src/data/site.json` to the same name, and point the domain's DNS at GitHub Pages ([guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)).

Addresses of the old site (`family.php`, `bbs/board.php?bo_table=media&wr_id=143`, ...) still lead to the matching new pages: see `legacy-redirects.json` and `src/pages/bbs/`.
