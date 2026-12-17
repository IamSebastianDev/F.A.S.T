/**
 * A modifier a part or card can come with from the shop. What each id does is the scoring's business;
 * the content gives its name, text, colour, how likely it is against the others, and how much it adds to the price.
 */
export type ModifierDef = { id: string; name: string; text: string; color: string; weight: number; cost: number }
