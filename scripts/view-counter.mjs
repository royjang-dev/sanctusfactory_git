// Runs on GitHub before the site is built. Makes sure the release "view-counter" has a file for every News and Activity
// post, then prints how often each was downloaded: {"news-145":12,...}. See README, "View counts".
import { readFileSync } from 'node:fs';

const TAG = 'view-counter';
const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token } = process.env;
const api = `https://api.github.com/repos/${repo}/releases`;

const call = async (url, options = {}) => {
    const answer = await fetch(url, { ...options, headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', ...options.headers } });
    if (answer.status === 404 && !options.method) return null;
    if (!answer.ok) throw new Error(`${options.method ?? 'GET'} ${url}: ${answer.status} ${await answer.text()}`);
    return answer.json();
};

const release = await call(`${api}/tags/${TAG}`) ?? await call(api, { method: 'POST', body: JSON.stringify({
    tag_name: TAG, target_commitish: 'main', name: 'View counter', prerelease: true,
    body: 'Counts the views of the posts on the website: each file stands for one post, and its downloads are the views. Please do not delete.',
}) });

const counts = {};
for (let page = 1; ; page += 1) {
    const assets = await call(`${api}/${release.id}/assets?per_page=100&page=${page}`);
    for (const { name, download_count } of assets) counts[name.replace(/\.txt$/, '')] = download_count;
    if (assets.length < 100) break;
}

for (const board of ['news', 'activity']) {
    for (const { id } of JSON.parse(readFileSync(`src/data/${board}.json`, 'utf8'))) {
        const name = `${board}-${id}`;
        if (name in counts) continue;
        await call(`https://uploads.github.com/repos/${repo}/releases/${release.id}/assets?name=${name}.txt`,
            { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: `${name}\n` });
        counts[name] = 0;
        await new Promise((done) => setTimeout(done, 1000)); // GitHub limits how fast files may be added
    }
}
console.log(JSON.stringify(counts));
