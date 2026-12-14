/**
 * Chuẩn hóa văn bản tiếng Việt trước khi gửi vào Edge-TTS:
 * mở rộng từ viết tắt, ký hiệu số + đơn vị phổ biến (vd: 50k -> 50 nghìn)
 * trong 1 lần duyệt (single-pass regex) để giọng đọc AI phát âm rõ ràng
 * mà không làm thay đổi text hiển thị trên Card.
 */

const BOUNDARY_START = '(?<![\\p{L}\\p{N}_@/.-])'
const BOUNDARY_END = '(?![\\p{L}\\p{N}_-])'

const DEFAULT_ABBREVIATIONS: Record<string, string> = {
  // Phủ định, liên từ, phó từ
  ko: 'không',
  k: 'không',
  khg: 'không',
  hok: 'không',
  đc: 'được',
  dc: 'được',
  cx: 'cũng',
  vs: 'với',
  ntn: 'như thế nào',
  nts: 'như thế sao',
  bth: 'bình thường',
  bthg: 'bình thường',
  rùi: 'rồi',
  nch: 'nói chung',
  đhs: 'đéo hiểu sao',
  tgian: 'thời gian',
  s: 'sao',
  vcl: 'vi xi eo',
  nm: 'nhưng mà',
  dm: 'đù má',
  đm: 'đèo mẹ',
  nma: 'nhưng mà',

  // Đại từ, xưng hô, gia đình
  mng: 'mọi người',
  mn: 'mọi người',
  mk: 'mình',
  mik: 'mình',
  ng: 'người',
  ngta: 'người ta',
  ny: 'người yêu',
  nyc: 'người yêu cũ',
  nym: 'người yêu mới',
  ck: 'chồng',
  vk: 'vợ',
  ae: 'anh em',
  ace: 'anh chị em',
  ce: 'chị em',
  gđ: 'gia đình',
  b: 'bạn',
  t: 'tao',
  ST: 'Sơn Tùng',
  GPT: 'gi pi ti',

  // Học tập, công việc, địa danh, hành chính
  hs: 'học sinh',
  sv: 'sinh viên',
  gv: 'giáo viên',
  nv: 'nhân viên',
  cty: 'công ty',
  đh: 'đại học',
  ktx: 'ký túc xá',
  đt: 'điện thoại',
  sdt: 'số điện thoại',
  sđt: 'số điện thoại',
  qc: 'quảng cáo',
  bds: 'bất động sản',
  bđs: 'bất động sản',
  cccd: 'căn cước công dân',
  cmnd: 'chứng minh nhân dân',
  bhxh: 'bảo hiểm xã hội',
  bhyt: 'bảo hiểm y tế',
  tphcm: 'thành phố Hồ Chí Minh',
  'tp.hcm': 'thành phố Hồ Chí Minh',
  vn: 'Việt Nam',
  tq: 'Trung Quốc',

  // Mạng xã hội
  cmt: 'bình luận',
  rep: 'trả lời',
  ib: 'nhắn tin',
  ad: 'admin',
  tks: 'cảm ơn',
  thx: 'cảm ơn',
  pls: 'làm ơn',
  plz: 'làm ơn',
  kb: 'kết bạn',
  kk: 'ka ka',
  gr: 'gờ rúp',
  xhtd: 'xâm hại tình dục',
  v: 'vậy'
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

interface CompiledMatcher {
  pattern: RegExp
  lookup: Map<string, string>
}

function compileMatcher(dict: Record<string, string>): CompiledMatcher {
  const lookup = new Map<string, string>()
  const keys: string[] = []

  for (const [rawKey, rawVal] of Object.entries(dict)) {
    const key = rawKey.trim().toLowerCase()
    const val = rawVal.trim()
    if (!key || !val) continue
    if (!lookup.has(key)) {
      keys.push(key)
    }
    lookup.set(key, val)
  }

  // Sắp xếp khóa dài trước để cụm dài (vd "tp.hcm") khớp trước cụm ngắn
  keys.sort((a, b) => b.length - a.length)

  const abbrAlternation = keys.map(escapeRegExp).join('|')
  // Ưu tiên khớp URL / @mention trước để giữ nguyên, sau đó mới tới đơn vị số (50k, 2tr) và từ viết tắt
  const pattern = new RegExp(
    `(https?:\\/\\/\\S+|www\\.\\S+|@[\\p{L}\\p{N}_.]+)|(\\d+(?:[.,]\\d+)?)\\s*(k|tr)${BOUNDARY_END}|${BOUNDARY_START}(${abbrAlternation})${BOUNDARY_END}`,
    'giu'
  )

  return { pattern, lookup }
}

const DEFAULT_MATCHER = compileMatcher(DEFAULT_ABBREVIATIONS)

// Emoji / icon cảm xúc (Extended_Pictographic, variation selectors, ZWJ, keycap, cờ quốc gia)
const EMOJI_PATTERN =
  /(?:\p{Extended_Pictographic}|[\uFE0E\uFE0F\u{1F1E6}-\u{1F1FF}]|\u200D|\u20E3)+/gu
// Ký tự đặc biệt (ký hiệu toán học/tiền tệ/biểu tượng \p{S}, ký tự format/đặc biệt như * # _ ~ ` | \ / @ [ ] { })
const SPECIAL_CHAR_PATTERN = /[\p{S}*#_~`|\\/@[\]{}]+/gu

/** Loại bỏ icon cảm xúc và ký tự đặc biệt để AI (Edge-TTS) không đọc thành chữ/ký hiệu thừa. */
export function stripEmojisAndSpecialChars(text: string): string {
  return text
    .replace(EMOJI_PATTERN, ' ')
    .replace(SPECIAL_CHAR_PATTERN, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim()
}

export function normalizeTextForTts(
  text: string,
  customAbbreviations?: Record<string, string>
): string {
  if (!text) return text

  const cleaned = stripEmojisAndSpecialChars(text)
  if (!cleaned) return ''

  const matcher =
    customAbbreviations && Object.keys(customAbbreviations).length > 0
      ? compileMatcher({ ...DEFAULT_ABBREVIATIONS, ...customAbbreviations })
      : DEFAULT_MATCHER

  return cleaned.replace(
    matcher.pattern,
    (fullMatch, skippedToken?: string, num?: string, unit?: string, abbr?: string) => {
      if (skippedToken) return skippedToken
      if (num && unit) {
        return `${num} ${unit.toLowerCase() === 'k' ? 'nghìn' : 'triệu'}`
      }
      if (abbr) {
        return matcher.lookup.get(abbr.toLowerCase()) ?? fullMatch
      }
      return fullMatch
    }
  )
}
