// Counts a view of the open post by downloading its file from the "view-counter" release (see README, "View counts").
// Once in six hours per visitor; not on your own PC and not for search engines.
// The numbers in the page are from the last time the site was built. Newer ones are read from GitHub's public API, which
// allows 60 requests an hour per internet address: without an answer the numbers in the page stay. GitHub takes some
// minutes to count a download, so the visitor's own view is added here until the numbers include it.
const HOURS = 6;
const CACHE_MINUTES = 5;
const CACHE = 'view-counter';
const post = document.querySelector('[data-count-view]');
const counts = !['localhost', '127.0.0.1'].includes(location.hostname) && !/bot|crawl|spider/i.test(navigator.userAgent);

/** The visitor's own recent view of a post: when it was, and the number shown before it. */
const own = (file) => {
    try {
        const view = JSON.parse(localStorage.getItem(file));
        return view && Date.now() - view.at < HOURS * 3600000 ? view : null;
    } catch { return null; }
};

/** Downloads by file name, from GitHub or from the last time this browser asked. */
let downloads = {};
const latest = async (repo) => {
    try {
        const cached = JSON.parse(localStorage.getItem(CACHE));
        if (cached && Date.now() - cached.at < CACHE_MINUTES * 60000) return cached.downloads;
    } catch { /* ask GitHub */ }
    const answer = await fetch(`https://api.github.com/repos/${repo}/releases/tags/view-counter`, { credentials: 'omit' });
    if (!answer.ok) throw new Error(`View counts: ${answer.status}`);
    const counted = Object.fromEntries((await answer.json()).assets.map((a) => [a.name, a.download_count]));
    try { localStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), downloads: counted })); } catch { /* private mode */ }
    return counted;
};

/** Views without the visitor's own recent one: the newer of the number in the page and the one from GitHub. */
const known = (label) =>
    Math.max(Number(label.dataset.count), Number(label.dataset.old) + (downloads[label.dataset.views.split('/').pop()] ?? 0));

const show = () => document.querySelectorAll('[data-views]').forEach((label) => {
    const published = known(label);
    const view = own(label.dataset.views);
    const count = view ? Math.max(published, view.before + 1) : published;
    label.querySelector('[data-views-number]').textContent = count.toLocaleString('en-US');
    label.querySelector('[data-views-word]').textContent = count === 1 ? 'view' : 'views';
});

const file = post?.dataset.countView;
const label = post?.querySelector('[data-views]');
const remember = () => {
    try { localStorage.setItem(file, JSON.stringify({ at: Date.now(), before: label ? known(label) : 0 })); } catch { /* private mode: count, but show the known number */ }
};
const fresh = file && counts && !own(file);
if (fresh) {
    remember();
    fetch(file, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', keepalive: true }).catch(() => {});
}
// Also when the browser goes back to a list it kept in memory.
window.addEventListener('pageshow', show);

const first = document.querySelector('[data-views]');
if (first) {
    latest(first.dataset.views.split('/').slice(3, 5).join('/')).then((counted) => {
        downloads = counted;
        if (fresh) remember(); // the visitor's view comes on top of the newest number
        show();
    }).catch(() => {});
}
