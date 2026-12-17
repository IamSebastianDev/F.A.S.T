import statsJson from '../../content/stats.json'

// Types and loaders for the game's content. The content itself is plain JSON in src/content;
// nothing in those files is code, and the engine reads every rule from them.
/** The car's stats: the keys of stats.json, in its order. */
export type StatKey = keyof typeof statsJson
