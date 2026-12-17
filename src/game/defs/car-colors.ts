import carsJson from '../../content/cars.json'

/** The paints a player can pick for their car, chosen to stand apart from the rivals' colours. */
export const CAR_COLORS = carsJson.colors as { id: string; name: string; color: string }[]
