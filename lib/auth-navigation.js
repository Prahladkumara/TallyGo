export function getPostLoginPath(search, origin) {
  const requestedPath = new URLSearchParams(search).get("next");
  if (!requestedPath?.startsWith("/")) return "/";

  const destination = new URL(requestedPath, origin);
  if (destination.origin !== origin || destination.pathname === "/login") return "/";
  return `${destination.pathname}${destination.search}${destination.hash}`;
}
