export const formatLikes = (count?: number): string => {
  if (count === undefined || count === null) return '0'
  if (count >= 1000000) return (count / 1000000).toFixed(1).replace('.0', '') + 'M'
  if (count >= 1000) return (count / 1000).toFixed(1).replace('.0', '') + 'K'
  return count.toLocaleString()
}

export const toMediaUrl = (pathOrUrl?: string | null): string => {
  if (!pathOrUrl) return ''
  if (
    pathOrUrl.startsWith('http://') ||
    pathOrUrl.startsWith('https://') ||
    pathOrUrl.startsWith('blob:') ||
    pathOrUrl.startsWith('data:')
  ) {
    return pathOrUrl
  }
  if (pathOrUrl.startsWith('atom://media/?path=')) {
    return pathOrUrl
  }
  let cleanPath = pathOrUrl
  if (cleanPath.startsWith('atom://')) {
    cleanPath = decodeURIComponent(cleanPath.replace(/^atom:\/\/(media\/)?(\?path=)?/, ''))
  }
  cleanPath = cleanPath.replace(/^file:\/\//, '')
  return `atom://media/?path=${encodeURIComponent(cleanPath)}`
}
