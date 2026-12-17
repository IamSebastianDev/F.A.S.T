/**
 * A car body seen from above, facing right, as rows of cells: C body, L highlight, D shade, K tyres, W helmet or
 * roof, G visor or glass, . empty.
 */
export type CarBodyDef = { id: string; name: string; grid: string[] }
