let uidCounter = 0

export const newUid = () => `p${Date.now().toString(36)}${(uidCounter++).toString(36)}`
