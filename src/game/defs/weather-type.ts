import weatherJson from '../../content/weather.json'

/** The kinds of weather: the keys of weather.json. */
export type Weather = keyof typeof weatherJson
