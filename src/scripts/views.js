// View counts of the news and activity posts, kept in a Supabase table (see supabase/post-views.sql).
// Lists only read the counts. Opening a post adds one view, once per visit. Without an answer the counts stay hidden.
import site from '../data/site.json';

const { url, key } = site.viewCounter;
const page = document.querySelector('[data-views-board]');

const ask = async (path, options) => {
    const answer = await fetch(`${url}/rest/v1/${path}`, { ...options, headers: { apikey: key, 'Content-Type': 'application/json' } });
    if (!answer.ok) throw new Error(`View counter: ${answer.status}`);
    return answer.json();
};

const read = async (board, ids) => {
    const rows = await ask(`post_views?select=id,views&board=eq.${board}&id=in.(${ids.join(',')})`);
    return new Map(rows.map((row) => [row.id, row.views]));
};

/** Views on your own PC (npm run dev) and by search engines are not counted. */
const counts = () => !['localhost', '127.0.0.1'].includes(location.hostname) && !/bot|crawl|spider/i.test(navigator.userAgent);

const open = async (board, id) => {
    const seen = `viewed-${board}-${id}`;
    if (!counts() || sessionStorage.getItem(seen)) return read(board, [id]);
    const views = await ask('rpc/add_post_view', { method: 'POST', body: JSON.stringify({ post_board: board, post_id: id }) });
    sessionStorage.setItem(seen, '1');
    return new Map([[id, views]]);
};

if (url && page) {
    const { viewsBoard: board, viewsPost: post } = page.dataset;
    const labels = [...page.querySelectorAll('[data-views]')];
    const answer = post ? open(board, Number(post)) : read(board, labels.map((label) => label.dataset.views));
    answer.then((views) => labels.forEach((label) => {
        label.querySelector('[data-views-number]').textContent = (views.get(Number(label.dataset.views)) ?? 0).toLocaleString('en-US');
        label.hidden = false;
    })).catch((error) => console.warn(error));
}
