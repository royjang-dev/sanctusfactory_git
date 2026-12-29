import old from '../data/old-view-counts.json';

// Downloads per file of the "view-counter" release, from scripts/view-counter.mjs. Only there when GitHub builds the site.
const downloads = process.env.VIEW_COUNTS ? JSON.parse(process.env.VIEW_COUNTS) : null;

/** Views of a post: those on the old website plus those counted by GitHub. Null when there is no count to show. */
export const views = (board, post) =>
    board.views && downloads ? (old[board.views][post.id] ?? 0) + (downloads[`${board.views}-${post.id}`] ?? 0) : null;

/** The file whose downloads are the views of a post. */
export const counterFile = (board, post) =>
    board.views && process.env.GITHUB_REPOSITORY
        ? `https://github.com/${process.env.GITHUB_REPOSITORY}/releases/download/view-counter/${board.views}-${post.id}.txt`
        : undefined;
