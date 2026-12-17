import sectionsJson from '../../content/sections.json'
import { type PerfKey } from './perf-key'
import { type SectionType } from './section-type'

type SectionDef = { /** Sprite that stands for this kind of section everywhere. */ icon: string; name: string; short: string; stat: PerfKey; color: string; /** The card a rival plays when they read the section correctly. */ rivalCard: string }

export const SECTION = sectionsJson as Record<SectionType, SectionDef>
