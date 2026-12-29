// Counts a view of the open post by downloading its file from the "view-counter" release (see README, "View counts").
// Once per visit; not on your own PC and not for search engines.
const file = document.querySelector('[data-count-view]')?.dataset.countView;
const counts = !['localhost', '127.0.0.1'].includes(location.hostname) && !/bot|crawl|spider/i.test(navigator.userAgent);

if (file && counts && !sessionStorage.getItem(file)) {
    sessionStorage.setItem(file, '1');
    fetch(file, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', keepalive: true }).catch(() => {});
}
