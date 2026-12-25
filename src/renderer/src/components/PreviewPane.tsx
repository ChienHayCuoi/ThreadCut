import {
  ThreadComment,
  ThreadPostDetail,
  WatermarkConfig,
  IntroImageFit
} from '../../../shared/types'
import { toMediaUrl } from '../utils/media'

interface PreviewPaneProps {
  previewTab: 'layout' | 'rendered'
  previewCardMode: 'intro' | 'post' | 'comment'
  previewCommentId: string | null
  previewCommentOrder: number
  currentPreviewComment: ThreadComment | null
  previewCommentImage: string | null
  peakComments: ThreadComment[]
  postData: ThreadPostDetail | null
  backgroundVideoPath: string
  introImagePath?: string | null
  introImageFit?: IntroImageFit
  introImageScale?: number
  lastOutputVideo: string | null
  hasPostVideo: boolean
  hasPostImages: boolean
  selectedPostImages: string[]
  watermark?: WatermarkConfig
  onChangePreviewTab: (tab: 'layout' | 'rendered') => void
  onChangePreviewCardMode: (mode: 'intro' | 'post' | 'comment') => void
  onSelectPreviewCommentId: (id: string) => void
  onChangeIntroImageFit?: (fit: IntroImageFit) => void
  onChangeIntroImageScale?: (scale: number) => void
}

export function PreviewPane({
  previewTab,
  previewCardMode,
  previewCommentId,
  previewCommentOrder,
  currentPreviewComment,
  previewCommentImage,
  peakComments,
  postData,
  backgroundVideoPath,
  introImagePath,
  introImageFit = 'cover',
  introImageScale = 1,
  lastOutputVideo,
  hasPostVideo,
  hasPostImages,
  selectedPostImages,
  watermark,
  onChangePreviewTab,
  onChangePreviewCardMode,
  onSelectPreviewCommentId,
  onChangeIntroImageFit,
  onChangeIntroImageScale
}: PreviewPaneProps): React.JSX.Element {
  return (
    <div style={{ width: '310px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          marginBottom: '10px'
        }}
      >
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#94a3b8' }}>Preview 9:16</span>
        <div
          style={{
            display: 'flex',
            gap: '4px',
            background: '#030712',
            padding: '2px',
            borderRadius: '8px',
            border: '1px solid #1f2937'
          }}
        >
          <button
            type="button"
            onClick={() => onChangePreviewTab('layout')}
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              border: 'none',
              background: previewTab === 'layout' ? '#2563eb' : 'transparent',
              color: previewTab === 'layout' ? '#fff' : '#94a3b8',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            📱 Bố cục nền
          </button>
          <button
            type="button"
            onClick={() => onChangePreviewTab('rendered')}
            disabled={!lastOutputVideo}
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              border: 'none',
              background: previewTab === 'rendered' ? '#16a34a' : 'transparent',
              color: previewTab === 'rendered' ? '#fff' : lastOutputVideo ? '#94a3b8' : '#475569',
              fontSize: '11px',
              fontWeight: 700,
              cursor: lastOutputVideo ? 'pointer' : 'not-allowed'
            }}
          >
            🎬 Video xuất {lastOutputVideo ? '✓' : ''}
          </button>
        </div>
      </div>

      {/* Mockup Card Mode Switcher (Bài viết vs Bình luận) */}
      {previewTab === 'layout' && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '270px',
            marginBottom: '8px',
            padding: '3px 6px',
            background: '#111827',
            borderRadius: '8px',
            border: '1px solid #1f2937'
          }}
        >
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {introImagePath && (
              <button
                type="button"
                onClick={() => onChangePreviewCardMode('intro')}
                style={{
                  background: previewCardMode === 'intro' ? '#d97706' : 'transparent',
                  color: previewCardMode === 'intro' ? '#fff' : '#fde68a',
                  border: 'none',
                  padding: '3px 7px',
                  borderRadius: '5px',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                ✨ Mở đầu
              </button>
            )}
            <button
              type="button"
              onClick={() => onChangePreviewCardMode('post')}
              style={{
                background: previewCardMode === 'post' ? '#2563eb' : 'transparent',
                color: previewCardMode === 'post' ? '#fff' : '#94a3b8',
                border: 'none',
                padding: '3px 7px',
                borderRadius: '5px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              📝 Bài viết
            </button>
            <button
              type="button"
              disabled={peakComments.length === 0}
              onClick={() => {
                onChangePreviewCardMode('comment')
                if (!previewCommentId && peakComments.length > 0) {
                  onSelectPreviewCommentId(peakComments[0].id)
                }
              }}
              style={{
                background: previewCardMode === 'comment' ? '#f59e0b' : 'transparent',
                color:
                  previewCardMode === 'comment'
                    ? '#000'
                    : peakComments.length > 0
                      ? '#94a3b8'
                      : '#475569',
                border: 'none',
                padding: '3px 7px',
                borderRadius: '5px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: peakComments.length > 0 ? 'pointer' : 'not-allowed'
              }}
            >
              💬 ({peakComments.length > 0 ? `#${previewCommentOrder}` : 0})
            </button>
          </div>

          {previewCardMode === 'comment' && peakComments.length > 0 && (
            <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
              <button
                type="button"
                disabled={previewCommentOrder <= 1}
                onClick={() => {
                  const curIdx = peakComments.findIndex((c) => c.id === previewCommentId)
                  if (curIdx > 0) onSelectPreviewCommentId(peakComments[curIdx - 1].id)
                }}
                title="Bình luận trước đó"
                style={{
                  background: '#1e293b',
                  color: previewCommentOrder <= 1 ? '#475569' : '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '2px 5px',
                  fontSize: '10px',
                  cursor: previewCommentOrder <= 1 ? 'not-allowed' : 'pointer'
                }}
              >
                ◀
              </button>
              <button
                type="button"
                disabled={previewCommentOrder >= peakComments.length}
                onClick={() => {
                  const curIdx = peakComments.findIndex((c) => c.id === previewCommentId)
                  if (curIdx < peakComments.length - 1) {
                    onSelectPreviewCommentId(peakComments[curIdx + 1].id)
                  }
                }}
                title="Bình luận kế tiếp"
                style={{
                  background: '#1e293b',
                  color: previewCommentOrder >= peakComments.length ? '#475569' : '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '2px 5px',
                  fontSize: '10px',
                  cursor: previewCommentOrder >= peakComments.length ? 'not-allowed' : 'pointer'
                }}
              >
                ▶
              </button>
            </div>
          )}
        </div>
      )}

      <div
        style={{
          width: '270px',
          height: '480px',
          background: '#000',
          borderRadius: '24px',
          border: '3px solid #334155',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: previewTab === 'rendered' ? 0 : '16px',
          boxSizing: 'border-box',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 20px 40px rgba(0,0,0,0.8)'
        }}
      >
        {previewTab === 'rendered' && lastOutputVideo ? (
          <video
            key={lastOutputVideo}
            src={toMediaUrl(lastOutputVideo)}
            controls
            autoPlay
            playsInline
            preload="auto"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              borderRadius: '20px',
              background: '#000'
            }}
          />
        ) : (
          <>
            {/* 1. Live Background Video hoặc Nền chờ */}
            {watermark?.enabled && watermark.text.trim() && (
              <div
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '12px',
                  right: '12px',
                  zIndex: 3,
                  pointerEvents: 'none',
                  textAlign:
                    watermark.position === 'top-right'
                      ? 'right'
                      : watermark.position === 'top-center'
                        ? 'center'
                        : 'left',
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#ffffff',
                  opacity: Math.min(1, Math.max(0.1, watermark.opacity)),
                  textShadow: '0 1px 3px rgba(0,0,0,0.9)',
                  letterSpacing: '0.2px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {watermark.text.trim()}
              </div>
            )}

            {introImagePath ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 0,
                  overflow: 'hidden',
                  background: '#000'
                }}
              >
                <img
                  src={toMediaUrl(introImagePath)}
                  alt="Nền mờ xem trước"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'blur(12px) brightness(0.68) saturate(1.15)',
                    transform: 'scale(1.12)'
                  }}
                />
              </div>
            ) : backgroundVideoPath ? (
              <video
                key={backgroundVideoPath}
                src={toMediaUrl(backgroundVideoPath)}
                autoPlay
                loop
                muted
                playsInline
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  zIndex: 0
                }}
              />
            ) : (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: '#080808',
                  backgroundImage: [
                    'radial-gradient(circle at 50% 50%, transparent 45%, rgba(0, 0, 0, 0.72) 100%)',
                    'linear-gradient(to right, rgba(255, 255, 255, 0.2) 1px, transparent 1px)',
                    'linear-gradient(to bottom, rgba(255, 255, 255, 0.2) 1px, transparent 1px)'
                  ].join(', '),
                  backgroundSize: '100% 100%, 25px 25px, 25px 25px',
                  zIndex: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  padding: '16px',
                  textAlign: 'center'
                }}
              >
                <div
                  style={{
                    fontSize: '10px',
                    color: 'rgba(255, 255, 255, 0.55)',
                    background: 'rgba(0, 0, 0, 0.55)',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    border: '1px solid rgba(255, 255, 255, 0.12)'
                  }}
                >
                  Nền mặc định: Sọc caro (tải video để thay thế)
                </div>
              </div>
            )}

            {introImagePath && previewCardMode === 'intro' && (
              <>
                <img
                  src={toMediaUrl(introImagePath)}
                  alt="Ảnh mở đầu rõ nét"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: introImageFit,
                    transform: `scale(${introImageScale})`,
                    transformOrigin: 'center',
                    zIndex: 1,
                    pointerEvents: 'none'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: '14px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 2,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'rgba(0,0,0,0.68)',
                    border: '1px solid rgba(245, 158, 11, 0.5)',
                    color: '#fde68a',
                    fontSize: '10px',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none'
                  }}
                >
                  ✨ Intro 0s → 1.5s ({introImageFit === 'cover' ? 'Cắt đầy' : 'Giữ trọn'} •{' '}
                  {Math.round(introImageScale * 100)}%)
                </div>
              </>
            )}

            {/* Top: Card Overlay Simulation */}
            {previewCardMode === 'intro' ? null : previewCardMode === 'comment' &&
              currentPreviewComment ? (
              <div
                style={{
                  position: 'relative',
                  zIndex: 1,
                  background: '#101010',
                  border: '1px solid #282828',
                  borderRadius: '14px',
                  padding: '12px',
                  marginTop: previewCommentImage ? '16px' : '36px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.7)',
                  transition: 'all 0.3s'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: '#f59e0b',
                        color: '#000',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        fontWeight: 'bold'
                      }}
                    >
                      {currentPreviewComment.author.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#fff' }}>
                        @{currentPreviewComment.author.username}
                      </div>
                      <div style={{ fontSize: '9px', color: '#777' }}>1 giờ trước</div>
                    </div>
                  </div>
                  <span
                    style={{
                      background: '#1e3a8a',
                      color: '#93c5fd',
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '1px 6px',
                      borderRadius: '6px'
                    }}
                  >
                    Bình luận #{previewCommentOrder}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: '11px',
                    color: '#f3f5f7',
                    lineHeight: 1.4,
                    maxHeight: previewCommentImage ? '45px' : '75px',
                    overflow: 'hidden'
                  }}
                >
                  {currentPreviewComment.text}
                </div>

                {previewCommentImage && (
                  <div
                    style={{
                      marginTop: '8px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: '1px solid #282828',
                      background: '#050505',
                      maxHeight: '220px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <img
                      src={previewCommentImage}
                      alt="Comment media preview"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '220px',
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain',
                        display: 'block'
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  position: 'relative',
                  zIndex: 1,
                  background: '#101010',
                  border: '1px solid #282828',
                  borderRadius: '14px',
                  padding: '12px',
                  marginTop: hasPostVideo ? '10px' : hasPostImages ? '16px' : '36px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.7)',
                  transition: 'all 0.3s'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '8px'
                  }}
                >
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: '#6366f1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 'bold'
                    }}
                  >
                    {postData ? postData.author.username.charAt(0).toUpperCase() : 'T'}
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#fff' }}>
                      {postData ? postData.author.username : 'threads_user'}
                    </div>
                    <div style={{ fontSize: '9px', color: '#777' }}>2 giờ trước</div>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#f3f5f7',
                    lineHeight: 1.4,
                    maxHeight: hasPostVideo ? '60px' : hasPostImages ? '40px' : '65px',
                    overflow: 'hidden'
                  }}
                >
                  {postData
                    ? postData.text.slice(0, 90) + '...'
                    : 'Nội dung bài viết Threads và 10 bình luận peak sẽ tự động hiển thị tại đây...'}
                </div>

                {/* Hình ảnh bài viết trong Mockup (chỉ hiển thị khi bài viết KHÔNG có video) */}
                {!hasPostVideo && hasPostImages && (
                  <div
                    style={{
                      marginTop: '8px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: selectedPostImages.length === 1 ? '1px solid #282828' : 'none',
                      background: selectedPostImages.length === 1 ? '#050505' : 'transparent',
                      maxHeight: '220px',
                      display: selectedPostImages.length === 1 ? 'flex' : 'grid',
                      gridTemplateColumns:
                        selectedPostImages.length > 1 ? 'repeat(2, 1fr)' : undefined,
                      gap: selectedPostImages.length > 1 ? '4px' : undefined,
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {selectedPostImages.length === 1 ? (
                      <img
                        src={selectedPostImages[0]}
                        alt="Post media preview"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '220px',
                          width: 'auto',
                          height: 'auto',
                          objectFit: 'contain',
                          display: 'block'
                        }}
                      />
                    ) : (
                      selectedPostImages.map((imgSrc, idx) => (
                        <div
                          key={idx}
                          style={{
                            gridColumn:
                              selectedPostImages.length === 3 && idx === 0 ? 'span 2' : undefined,
                            height:
                              selectedPostImages.length <= 2
                                ? '130px'
                                : selectedPostImages.length === 3 && idx === 0
                                  ? '108px'
                                  : selectedPostImages.length <= 4
                                    ? '96px'
                                    : '68px',
                            borderRadius: '6px',
                            overflow: 'hidden',
                            background: '#050505',
                            border: '1px solid #282828'
                          }}
                        >
                          <img
                            src={imgSrc}
                            alt={`Post media preview ${idx + 1}`}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              display: 'block'
                            }}
                          />
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Video bài viết gốc hiển thị trong mockup (hiển thị khi xem bài viết gốc) */}
            {previewCardMode === 'post' && hasPostVideo && (
              <div
                style={{
                  position: 'relative',
                  zIndex: 1,
                  marginTop: '12px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1.5px solid #374151',
                  background: '#000',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.7)'
                }}
              >
                <video
                  key={postData?.localVideoPath || postData?.videoUrl}
                  src={toMediaUrl(postData?.localVideoPath) || postData?.videoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  style={{
                    width: '100%',
                    maxHeight: '220px',
                    objectFit: 'contain',
                    display: 'block'
                  }}
                />
              </div>
            )}

            {/* Bottom: Karaoke jumping text simulation */}
            {previewCardMode !== 'intro' && (
              <div
                style={{
                  position: 'relative',
                  zIndex: 1,
                  textAlign: 'center',
                  marginBottom: '20px'
                }}
              >
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 900,
                    color: '#ffffff',
                    textShadow: '0 2px 8px #000, 0 0 10px #000',
                    lineHeight: 1.3,
                    padding: '0 8px'
                  }}
                >
                  <span style={{ color: '#facc15' }}>
                    {previewCardMode === 'comment' && currentPreviewComment
                      ? currentPreviewComment.text.slice(0, 32) +
                        (currentPreviewComment.text.length > 32 ? '...' : '')
                      : 'Chữ nhảy phụ đề karaoke'}
                  </span>
                </div>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>
                  ⚡ Đồng bộ theo giọng Edge-TTS
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Điều chỉnh tỉ lệ & khung ảnh mở đầu */}
      {previewTab === 'layout' && introImagePath && (
        <div
          style={{
            width: '270px',
            marginTop: '10px',
            padding: '10px 12px',
            borderRadius: '10px',
            background: '#111827',
            border: '1px solid #1f2937',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => onChangeIntroImageFit?.('cover')}
              style={{
                flex: 1,
                padding: '5px 8px',
                borderRadius: '6px',
                border: introImageFit === 'cover' ? '1px solid #f59e0b' : '1px solid #334155',
                background: introImageFit === 'cover' ? 'rgba(217,119,6,0.25)' : '#0f172a',
                color: introImageFit === 'cover' ? '#fde68a' : '#cbd5e1',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Cắt đầy 9:16
            </button>
            <button
              type="button"
              onClick={() => onChangeIntroImageFit?.('contain')}
              style={{
                flex: 1,
                padding: '5px 8px',
                borderRadius: '6px',
                border: introImageFit === 'contain' ? '1px solid #f59e0b' : '1px solid #334155',
                background: introImageFit === 'contain' ? 'rgba(217,119,6,0.25)' : '#0f172a',
                color: introImageFit === 'contain' ? '#fde68a' : '#cbd5e1',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Giữ trọn ảnh
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '11px',
                color: '#cbd5e1'
              }}
            >
              <span>Tỉ lệ phóng ảnh</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <strong style={{ color: '#fde68a' }}>{Math.round(introImageScale * 100)}%</strong>
                {Math.abs(introImageScale - 1) > 0.01 && (
                  <button
                    type="button"
                    onClick={() => onChangeIntroImageScale?.(1)}
                    style={{
                      padding: '1px 6px',
                      borderRadius: '4px',
                      border: '1px solid #334155',
                      background: '#1e293b',
                      color: '#cbd5e1',
                      fontSize: '10px',
                      cursor: 'pointer'
                    }}
                  >
                    Đặt lại
                  </button>
                )}
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={2}
              step={0.05}
              value={introImageScale}
              onChange={(e) => onChangeIntroImageScale?.(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
