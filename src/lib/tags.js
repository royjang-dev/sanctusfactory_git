import tagData from '../data/publication-tags.json';

const OTHER = '#64748b'; // topics that belong to none of the filters

/** Colour of a topic label: the colour of its filter in publication-tags.json. */
export const topicColor = (tag) =>
    tagData.filters.find((f) => f.tags.some((t) => t.toLowerCase() === tag.toLowerCase()))?.color ?? OTHER;

/** "Oral" and/or "Spotlight", read from the venue text ("ICML 2026 (...), Oral (168/23918=0.7%)"). */
export const awards = (pub) => ['Spotlight', 'Oral'].filter((a) => new RegExp(`\\b${a}\\b`, 'i').test(pub.venue ?? ''));
