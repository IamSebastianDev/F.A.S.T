import { derived, type Grain } from '@grainular/grains'
import { $render, type Fragment } from '@grainular/nord'

/** Re-render a small region whenever `source` changes. */
export const region = <V>(source: Grain<V>, render: (value: V) => Fragment): Fragment => $render(derived(source, render))
