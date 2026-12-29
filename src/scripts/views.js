// Counts a view of the open post by downloading its file from the "view-counter" release (see README, "View counts").
// Once in six hours per visitor; not on your own PC and not for search engines.
// The published numbers are updated about every 20 minutes, so the visitor's own view is added here until they include it.
const HOURS = 6;
const post = document.querySelector('[data-count-view]');
const counts = !['localhost', '127.0.0.1'].includes(location.hostname) && !/bot|crawl|spider/i.test(navigator.userAgent);

/** The visitor's own recent view of a post: when it was, and the number shown before it. */
const own = (file) => {
    try {
        const view = JSON.parse(localStorage.getItem(file));
        return view && Date.now() - view.at < HOURS * 3600000 ? view : null;
    } catch { return null; }
};

const show = () => document.querySelectorAll('[data-views]').forEach((label) => {
    const published = Number(label.dataset.count);
    const view = own(label.dataset.views);
    const count = view ? Math.max(published, view.before + 1) : published;
    label.querySelector('[data-views-number]').textContent = count.toLocaleString('en-US');
    label.querySelector('[data-views-word]').textContent = count === 1 ? 'view' : 'views';
});

const file = post?.dataset.countView;
if (file && counts && !own(file)) {
    const before = Number(post.querySelector('[data-views]')?.dataset.count ?? 0);
    try { localStorage.setItem(file, JSON.stringify({ at: Date.now(), before })); } catch { /* private mode: count, but show the published number */ }
    fetch(file, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', keepalive: true }).catch(() => {});
}
// Also when the browser goes back to a list it kept in memory.
window.addEventListener('pageshow', show);
