let appAvailable = false

export function setAppAvailability(available) {
  appAvailable = Boolean(available)
}

export function getAppAvailability() {
  return appAvailable
}
