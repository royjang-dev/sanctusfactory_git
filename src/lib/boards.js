import activity from '../data/activity.json';
import news from '../data/news.json';
import paperNews from '../data/paper-news.json';

/** Lists of posts that each get their own page. `views` is the name of the board in the view counter (lib/views.js); without it there are no counts. */
export const boards = {
    news: { posts: news, base: '/news/', title: 'News', nav: 'news', views: 'news' },
    papers: { posts: paperNews, base: '/publications/papers/', title: 'Papers', nav: 'publications.papers' },
    activity: { posts: activity, base: '/family/activity/', title: 'Activity', nav: 'family.activity', views: 'activity' },
};

/** First picture of a post, else the thumbnail of its video. */
export const cover = (post) =>
    post.images?.[0] ?? post.html?.match(/<img[^>]+src="([^"]+)"/)?.[1] ?? (post.youtube ? `https://img.youtube.com/vi/${post.youtube}/hqdefault.jpg` : null);

const PAGE_SIZE = 16;

/** The pages of a list of posts: /news/, /news/page/2/, ... (for getStaticPaths of a [...page] route). */
export const listPaths = (board) => {
    const last = Math.max(1, Math.ceil(board.posts.length / PAGE_SIZE));
    return Array.from({ length: last }, (_, i) => ({
        params: { page: i ? `page/${i + 1}` : undefined },
        props: { posts: board.posts.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE), current: i + 1, last },
    }));
};

/** One page per post (for getStaticPaths of an [id] route). */
export const postPaths = (board) =>
    board.posts.map((post, i) => ({ params: { id: String(post.id) }, props: { post, newer: board.posts[i - 1], older: board.posts[i + 1] } }));
