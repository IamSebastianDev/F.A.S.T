import rules from '../../content/rules.json'

/** Part rarities and categories: the keys of their colours in rules.json. */
export type Rarity = keyof typeof rules.rarityColor
