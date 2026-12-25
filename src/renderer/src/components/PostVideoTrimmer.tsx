import { useRef, useState } from 'react'
import { toMediaUrl } from '../utils/media'

interface PostVideoTrimmerProps {
  localVideoPath?: string
  videoUrl?: string
  startSec: number
  endSec: number
  nativeDuration: number | null
  introImagePath?: string | null
  isCapturingFrame?: boolean
  onChangeStartSec: (val: number) => void
  onChangeEndSec: (val: number) => void
  onSelectRange: (start: number, end: number) => void
  onLoadedNativeDuration: (dur: number | null) => void
  onCaptureIntroFrame?: (timeSec: number) => void
  onClearIntroImage?: () => void
}

export function PostVideoTrimmer({
  localVideoPath,
  videoUrl,
  startSec,
  endSec,
  nativeDuration,
  introImagePath,
  isCapturingFrame = false,
  onChangeStartSec,
  onChangeEndSec,
  onSelectRange,
  onLoadedNativeDuration,
  onCaptureIntroFrame,
  onClearIntroImage
}: PostVideoTrimmerProps): React.JSX.Element {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isPreviewingRange, setIsPreviewingRange] = useState(false)

  const durationSec = Math.max(0, Number((endSec - startSec).toFixed(1)))
  const maxSec = nativeDuration !== null ? Number(nativeDuration.toFixed(1)) : Math.max(120, endSec)

  const handleStartInput = (rawVal: number): void => {
    onChangeStartSec(rawVal)
    if (videoRef.current && !isPreviewingRange && Number.isFinite(rawVal)) {
      videoRef.current.currentTime = Math.min(maxSec, Math.max(0, rawVal))
    }
  }

  const handleTogglePreviewRange = (): void => {
    const videoEl = videoRef.current
    if (!videoEl) return
    if (isPreviewingRange) {
      videoEl.pause()
      setIsPreviewingRange(false)
      return
    }
    videoEl.currentTime = startSec
    videoEl.muted = false
    setIsPreviewingRange(true)
    videoEl.play().catch((err) => {
      console.warn('Không thể phát xem thử video:', err)
      setIsPreviewingRange(false)
    })
  }

  return (
    <div
      style={{
        background: '#111827',
        padding: '16px',
        borderRadius: '12px',
        border: '1px solid #1f2937'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px'
        }}
      >
        <span
          style={{
            fontWeight: 700,
            fontSize: '14px',
            color: '#38bdf8',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          🎬 Video đính kèm của bài viết
        </span>
        <span style={{ fontSize: '12px', color: '#94a3b8' }}>
          Hiển thị dưới thẻ bài viết trong video 9:16
        </span>
      </div>

      <div
        style={{
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1px solid #374151',
          background: '#030712',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <video
          ref={videoRef}
          key={localVideoPath || videoUrl}
          src={toMediaUrl(localVideoPath) || videoUrl}
          controls
          muted
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration
            onLoadedNativeDuration(Number.isFinite(dur) && dur > 0 ? dur : null)
          }}
          onTimeUpdate={(e) => {
            if (isPreviewingRange && e.currentTarget.currentTime >= endSec) {
              e.currentTarget.pause()
              setIsPreviewingRange(false)
            }
          }}
          onPause={() => setIsPreviewingRange(false)}
          onEnded={() => setIsPreviewingRange(false)}
          style={{
            width: '100%',
            maxHeight: '260px',
            display: 'block',
            objectFit: 'contain'
          }}
        />
      </div>

      <div
        style={{
          marginTop: '12px',
          padding: '12px',
          borderRadius: '8px',
          background: '#0f172a',
          border: '1px solid #1e293b',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: 600 }}>
              ⏱ Khoảng thời gian hiển thị video
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>
              Từ {startSec.toFixed(1)}s → {endSec.toFixed(1)}s (Thời lượng:{' '}
              <strong style={{ color: '#7dd3fc' }}>{durationSec.toFixed(1)}s</strong>)
              {nativeDuration !== null ? ` • Video gốc: ${nativeDuration.toFixed(1)}s` : ''}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            {onCaptureIntroFrame && localVideoPath && (
              <button
                type="button"
                disabled={isCapturingFrame}
                onClick={() => {
                  const t = videoRef.current ? videoRef.current.currentTime : startSec
                  onCaptureIntroFrame(t)
                }}
                title="Chụp khoảnh khắc hiện tại của video làm ảnh mở đầu (1.5s) và nền mờ cho toàn video"
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: '1px solid #d97706',
                  background: '#78350f',
                  color: '#fde68a',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: isCapturingFrame ? 'wait' : 'pointer',
                  opacity: isCapturingFrame ? 0.6 : 1
                }}
              >
                {isCapturingFrame ? '⏳ Đang chụp...' : '📸 Chụp làm ảnh mở đầu'}
              </button>
            )}
            <button
              type="button"
              onClick={handleTogglePreviewRange}
              disabled={durationSec <= 0}
              style={{
                padding: '5px 10px',
                borderRadius: '6px',
                border: isPreviewingRange ? '1px solid #f43f5e' : '1px solid #0284c7',
                background: isPreviewingRange ? '#4c0519' : '#0c4a6e',
                color: isPreviewingRange ? '#fda4af' : '#7dd3fc',
                fontSize: '12px',
                fontWeight: 600,
                cursor: durationSec <= 0 ? 'not-allowed' : 'pointer',
                opacity: durationSec <= 0 ? 0.5 : 1
              }}
            >
              {isPreviewingRange ? '⏹ Dừng xem thử' : '▶ Xem thử đoạn này'}
            </button>
          </div>
        </div>

        {introImagePath && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '8px 10px',
              borderRadius: '8px',
              background: 'rgba(120, 53, 15, 0.25)',
              border: '1px solid rgba(245, 158, 11, 0.45)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img
                src={toMediaUrl(introImagePath)}
                alt="Ảnh mở đầu đã chụp"
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '6px',
                  objectFit: 'cover',
                  border: '1px solid rgba(245, 158, 11, 0.6)'
                }}
              />
              <span style={{ fontSize: '12px', color: '#fde68a', fontWeight: 600 }}>
                ✨ Đã chọn ảnh mở đầu (1.5s) & nền mờ cho toàn video
              </span>
            </div>
            {onClearIntroImage && (
              <button
                type="button"
                onClick={onClearIntroImage}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: '1px solid rgba(248, 113, 113, 0.5)',
                  background: 'rgba(127, 29, 29, 0.5)',
                  color: '#fecaca',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Bỏ chọn
              </button>
            )}
          </div>
        )}

        {/* Thanh trượt chọn khoảng thời gian (Dual Range Slider) */}
        {maxSec > 0 && (
          <div style={{ position: 'relative', height: '24px', width: '100%' }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                height: '6px',
                borderRadius: '999px',
                background: '#1e293b'
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '50%',
                transform: 'translateY(-50%)',
                height: '6px',
                borderRadius: '999px',
                background: '#0ea5e9',
                left: `${Math.min(100, (startSec / maxSec) * 100)}%`,
                width: `${Math.max(0, Math.min(100, ((endSec - startSec) / maxSec) * 100))}%`
              }}
            />
            <input
              type="range"
              aria-label="Thời điểm bắt đầu video (giây)"
              className="dual-range-input"
              min={0}
              max={maxSec}
              step={0.1}
              value={startSec}
              onChange={(e) => handleStartInput(parseFloat(e.target.value))}
              style={{
                zIndex: startSec > maxSec - 1 ? 4 : 2
              }}
            />
            <input
              type="range"
              aria-label="Thời điểm kết thúc video (giây)"
              className="dual-range-input"
              min={0}
              max={maxSec}
              step={0.1}
              value={endSec}
              onChange={(e) => onChangeEndSec(parseFloat(e.target.value))}
              style={{ zIndex: 3 }}
            />
          </div>
        )}

        {/* Nhập số giây bắt đầu / kết thúc & nút chọn nhanh */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label
              htmlFor="post-video-start-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                color: '#cbd5e1'
              }}
            >
              <span>Từ (s):</span>
              <input
                id="post-video-start-input"
                type="number"
                min={0}
                max={maxSec}
                step={0.5}
                value={startSec}
                onChange={(e) => handleStartInput(parseFloat(e.target.value))}
                style={{
                  width: '68px',
                  padding: '5px 6px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#020617',
                  color: '#f8fafc',
                  fontSize: '13px',
                  fontWeight: 600,
                  textAlign: 'center'
                }}
              />
            </label>

            <span style={{ color: '#64748b', fontSize: '12px' }}>→</span>

            <label
              htmlFor="post-video-end-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                color: '#cbd5e1'
              }}
            >
              <span>Đến (s):</span>
              <input
                id="post-video-end-input"
                type="number"
                min={0}
                max={maxSec}
                step={0.5}
                value={endSec}
                onChange={(e) => onChangeEndSec(parseFloat(e.target.value))}
                style={{
                  width: '68px',
                  padding: '5px 6px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: '#020617',
                  color: '#f8fafc',
                  fontSize: '13px',
                  fontWeight: 600,
                  textAlign: 'center'
                }}
              />
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              title="Đặt thời điểm bắt đầu bằng vị trí đang phát trên video"
              onClick={() => {
                if (videoRef.current) {
                  handleStartInput(videoRef.current.currentTime)
                }
              }}
              style={{
                padding: '4px 8px',
                borderRadius: '6px',
                border: '1px solid #334155',
                background: '#1e293b',
                color: '#cbd5e1',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              📍 Lấy điểm đầu
            </button>
            <button
              type="button"
              title="Đặt thời điểm kết thúc bằng vị trí đang phát trên video"
              onClick={() => {
                if (videoRef.current) {
                  onChangeEndSec(videoRef.current.currentTime)
                }
              }}
              style={{
                padding: '4px 8px',
                borderRadius: '6px',
                border: '1px solid #334155',
                background: '#1e293b',
                color: '#cbd5e1',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              📍 Lấy điểm cuối
            </button>
            {[4, 10].map((sec) => {
              const targetEnd =
                nativeDuration !== null ? Math.min(Number(nativeDuration.toFixed(1)), sec) : sec
              const isActive = startSec === 0 && endSec === targetEnd
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onSelectRange(0, targetEnd)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: isActive ? '1px solid #38bdf8' : '1px solid #334155',
                    background: isActive ? '#0c4a6e' : '#1e293b',
                    color: isActive ? '#7dd3fc' : '#cbd5e1',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  0s–{targetEnd}s
                </button>
              )
            })}
            {nativeDuration !== null && (
              <button
                type="button"
                onClick={() => onSelectRange(0, Number(nativeDuration.toFixed(1)))}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border:
                    startSec === 0 && endSec === Number(nativeDuration.toFixed(1))
                      ? '1px solid #38bdf8'
                      : '1px solid #334155',
                  background:
                    startSec === 0 && endSec === Number(nativeDuration.toFixed(1))
                      ? '#0c4a6e'
                      : '#1e293b',
                  color:
                    startSec === 0 && endSec === Number(nativeDuration.toFixed(1))
                      ? '#7dd3fc'
                      : '#cbd5e1',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Hết video ({nativeDuration.toFixed(1)}s)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
