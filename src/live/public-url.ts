declare const __LAN_HOST__: string
declare const __PUBLIC_URL__: string

/**
 * The address phones use to reach this demo. A tunnel or server address (PUBLIC_URL) wins; when the stage is
 * opened on localhost, the laptop's LAN address is used so phones on the same Wi-Fi can open it; otherwise
 * the address the stage itself was opened on.
 */
export function publicOrigin(): string {
  if (__PUBLIC_URL__) return __PUBLIC_URL__.replace(/\/$/, "")
  const { protocol, hostname, port } = window.location
  if (["localhost", "127.0.0.1", "[::1]"].includes(hostname) && __LAN_HOST__ !== "localhost") {
    return `${protocol}//${__LAN_HOST__}${port ? `:${port}` : ""}`
  }
  return window.location.origin
}
