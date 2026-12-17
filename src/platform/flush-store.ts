import { pendingWrites } from './pending-writes'

/** Wait until every write so far has reached the backend: before the window closes. */
export const flushStore = () => pendingWrites.chain
