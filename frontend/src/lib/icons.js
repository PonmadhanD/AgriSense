import {
  Atom,
  Beaker,
  CloudSun,
  Droplets,
  FlaskConical,
  Leaf,
  Thermometer,
} from 'lucide-react'

/** Sensor key → icon. Kept out of the data layer so mock payloads stay serialisable. */
export const SENSOR_ICONS = {
  ph: FlaskConical,
  moisture: Droplets,
  humidity: CloudSun,
  temperature: Thermometer,
  nitrogen: Leaf,
  phosphorus: Atom,
  potassium: Beaker,
}

export const getSensorIcon = (key) => SENSOR_ICONS[key] ?? Leaf
