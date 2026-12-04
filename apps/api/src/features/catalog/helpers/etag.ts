const ETAG_QUOTE = '"'
const WEAK_ETAG_PREFIX = "W/"
const ANY_ETAG = "*"
const ETAG_LIST_SEPARATOR = ","

export function toStrongEtag(version: string): string {
  return `${ETAG_QUOTE}${version}${ETAG_QUOTE}`
}

function withoutWeakPrefix(etag: string): string {
  return etag.startsWith(WEAK_ETAG_PREFIX) ? etag.slice(WEAK_ETAG_PREFIX.length) : etag
}

// If-None-Match uses the weak comparison (RFC 9110 §13.1.2) and may list several tags.
export function matchesIfNoneMatch(ifNoneMatch: string, etag: string): boolean {
  return ifNoneMatch
    .split(ETAG_LIST_SEPARATOR)
    .map((candidate) => candidate.trim())
    .some((candidate) => candidate === ANY_ETAG || withoutWeakPrefix(candidate) === etag)
}
