import { type Device } from './device'
import { inputDevice } from './input-device'
import { syncPadClass } from './sync-pad-class'

export const useDevice = (device: Device) => {
  if (inputDevice() === device) return
  inputDevice.set(device)
  syncPadClass()
}
