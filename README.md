# U-AIM lab website

Static website of the U-AIM lab at KAIST. No PHP, no database and no login: the content is in JSON files, [Astro](https://astro.build) turns it into plain HTML, and GitHub Pages hosts it. Every push to `main` publishes the site automatically (about two minutes).

## Changing the content

Edit the files in `src/data/`, on GitHub (open the file, press the pencil, commit) or on your PC. New entries go at the top of the list.

| What | File |
| --- | --- |
| Home page: title, notice, banner photos, cards, research centers | `home.json` |
| Popup on the home page: video, picture or text, shown between two dates | `popups.json` |
| News, paper news, activity | `news.json`, `paper-news.json`, `activity.json` |
| Professor | `professor.json` |
| Members, research associate professor, visiting students, alumni | `members.json`, `research-associate-professor.json`, `visiting-students.json`, `alumni.json` |
| Publications (numbers are added automatically) | `publications/*.json` |
| Topic filters and the colors of the topic labels | `publication-tags.json` |
| Research areas, projects, software, demo videos, links | `research.json`, `projects.json`, `software.json`, `demo-videos.json`, `related-links.json` |
| Lectures | `lectures.json` |
| Address, phone, own domain, intranet link | `site.json` |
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

A card under "What we're working on" in `home.json` can have a `"video"` (an .mp4 in `public/media/`). It plays silently in a loop; `"image"` is shown until it loads.

A publication whose `venue` says "Oral" or "Spotlight" gets that label next to the conference name automatically.

Example: announcements in `popups.json`. They open in a window over the home page, from the first date to the last, with the buttons "오늘 더 이상 보지 않기" (hidden until tomorrow) and "닫기" (hidden until the next visit). With more than one, the next opens when the first is closed. `[]` means no announcement.

```json
[
    { "title": "Lab video", "from": "2027-01-05", "until": "2027-02-28", "youtube": "VIDEO_ID" },
    {
        "title": "신입생 모집",
        "from": "2027-01-05",
        "until": "2027-02-28",
        "image": "/media/popups/recruiting-2027.webp",
        "html": "<p>Text of the announcement.</p>",
        "link": "/news/401/",
        "linkText": "자세히 보기"
    }
]
```

Only `title`, `from` and `until` are required; the rest can be combined. For a video that is not on YouTube, use `"video": "/media/popups/lab.mp4"` instead of `youtube` and keep the file small (under about 20 MB). Videos start without sound, because browsers block videos that start with sound.

A missing comma or quote stops the build. The site then stays as it was, and the **Actions** tab on GitHub shows the file with the mistake.

**Everything in this repository is public.** Do not add passwords, private contact details or internal documents.

## Pictures

```
npm run add-image -- "C:\Photos\award.jpg" news/award-2027
```

This shrinks the picture, saves it in `public/media/` and prints the address to use in the JSON file. Without it, any picture copied to `public/media/` works too, but keep it under 500 KB.

## View counts

A static site cannot count, so GitHub does it: GitHub counts how often each file of a release is downloaded. The release [`view-counter`](../../releases/tag/view-counter) has one tiny file for every News and Activity post, and opening a post downloads its file. **Do not delete that release or its files**: the counts would be lost.

- The number on the site is that count plus the views from the old website (`src/data/old-view-counts.json`).
- The pages read the newest counts from GitHub's public API (`src/scripts/views.js`), at most every five minutes per visitor. GitHub allows 60 such requests an hour per internet address; without an answer the page shows the counts from the last time the site was built.
- `.github/workflows/deploy.yml` puts the counts into the pages at every push and by timer (GitHub may start the timer late or skip it), and adds the file for a new post by itself (`scripts/view-counter.mjs`).
- Visitors see their own view at once: their browser adds it until GitHub has counted it (`src/scripts/views.js`).
- One visitor counts once in six hours for each post. Opening the site on your own PC does not count, and shows no counts.
- GitHub switches the timed run off after 60 days without a commit, and sends an email first. The **Actions** tab has a button to switch it on again. No views are lost in the meantime.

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
