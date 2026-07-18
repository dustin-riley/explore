
// The single navigation chokepoint. Every redirect flows through here so the
// Phase 5 transition can later play before navigation happens — insert it here
// and nothing else changes. `navigate` is injectable for tests.
export function enterSite(url, navigate = (u) => { window.location.href = u }) {
  navigate(url)
}
