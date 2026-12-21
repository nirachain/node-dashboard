export function isDemoModeEnabled() {
  const setting = process.env.NEXT_PUBLIC_DEMO_MODE
  if (setting !== undefined) return setting.toLowerCase() === "true"
  return process.env.NODE_ENV !== "production"
}
