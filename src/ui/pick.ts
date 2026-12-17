import { type Grain } from '@grainular/grains'

/** Like `derived`, but only notifies when the selected value actually changes. */
export const pick = <V, R>(source: Grain<V>, run: (value: V) => R, same: (a: R, b: R) => boolean = Object.is): Grain<R> =>
  Object.assign(() => run(source()), {
    subscribe(subscriber: (value: R) => void) {
      let last = run(source())
      return source.subscribe((value) => {
        const next = run(value)
        if (!same(last, next)) { last = next; subscriber(next) }
      })
    },
  })
