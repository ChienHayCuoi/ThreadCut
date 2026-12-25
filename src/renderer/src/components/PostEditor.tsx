import { ThreadPostDetail } from '../../../shared/types'
import { formatLikes } from '../utils/media'

interface PostEditorProps {
  postData: ThreadPostDetail
  postImages: string[]
  postLocalImagePaths?: string[]
  hasPostImages: boolean
  activePostImageIndices: number[]
  introImagePath?: string | null
  onChangeText: (text: string) => void
  onTogglePostImageIndex: (imgIdx: number) => void
  onSetSelectedPostImageIndices: (indices: number[]) => void
  onSetIntroImage?: (localPath: string | null) => void
}

export function PostEditor({
  postData,
  postImages,
  postLocalImagePaths = [],
  hasPostImages,
  activePostImageIndices,
  introImagePath,
  onChangeText,
  onTogglePostImageIndex,
  onSetSelectedPostImageIndices,
  onSetIntroImage
}: PostEditorProps): React.JSX.Element {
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
          marginBottom: '8px'
        }}
      >
        <span style={{ fontWeight: 700, fontSize: '14px', color: '#93c5fd' }}>
          📝 Bài viết gốc (@{postData.author.username})
        </span>
        <span style={{ fontSize: '12px', color: '#94a3b8' }}>
          ❤️ {formatLikes(postData.likesCount)} lượt thích
        </span>
      </div>
      <textarea
        value={postData.text}
        onChange={(e) => onChangeText(e.target.value)}
        rows={3}
        style={{
          width: '100%',
          background: '#030712',
          border: '1px solid #374151',
          borderRadius: '8px',
          padding: '10px',
          color: '#e2e8f0',
          fontSize: '13px',
          lineHeight: 1.5,
          boxSizing: 'border-box',
          resize: 'vertical'
        }}
      />

      {/* Khung xem trước Hình ảnh của bài viết (nếu bài viết có hình ảnh) */}
      {hasPostImages && (
        <div
          style={{
            marginTop: '10px',
            borderRadius: '8px',
            overflow: 'hidden',
            border: '1px solid #374151',
            background: '#030712'
          }}
        >
          <div
            style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              padding: '8px',
              background: '#050a15'
            }}
          >
            {postImages.map((imgSrc, imgIdx) => {
              const selectionOrder = activePostImageIndices.indexOf(imgIdx)
              const isSelected = selectionOrder !== -1
              return (
                <div
                  key={imgIdx}
                  onClick={() => onTogglePostImageIndex(imgIdx)}
                  title={
                    postImages.length > 1
                      ? isSelected
                        ? `Bỏ chọn ảnh #${imgIdx + 1}`
                        : `Chọn thêm ảnh #${imgIdx + 1} để hiển thị lên video`
                      : undefined
                  }
                  style={{
                    position: 'relative',
                    flexShrink: 0,
                    borderRadius: '6px',
                    cursor: postImages.length > 1 ? 'pointer' : 'default',
                    border:
                      isSelected && postImages.length > 1
                        ? '2px solid #a855f7'
                        : '1px solid #1e293b',
                    boxShadow:
                      isSelected && postImages.length > 1
                        ? '0 0 0 2px rgba(168, 85, 247, 0.25)'
                        : 'none',
                    opacity: postImages.length > 1 && !isSelected ? 0.65 : 1,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <img
                    src={imgSrc}
                    alt={`Post image ${imgIdx + 1}`}
                    style={{
                      maxHeight: '200px',
                      maxWidth: '100%',
                      width: 'auto',
                      height: 'auto',
                      borderRadius: '4px',
                      objectFit: 'contain',
                      display: 'block'
                    }}
                  />
                  {postImages.length > 1 && isSelected && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '6px',
                        left: '6px',
                        padding: '2px 7px',
                        borderRadius: '999px',
                        background: 'rgba(147, 51, 234, 0.92)',
                        color: '#fff',
                        fontSize: '10px',
                        fontWeight: 600
                      }}
                    >
                      ✓ #{selectionOrder + 1}
                    </span>
                  )}
                  {onSetIntroImage && postLocalImagePaths[imgIdx] && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        const targetPath = postLocalImagePaths[imgIdx]
                        onSetIntroImage(introImagePath === targetPath ? null : targetPath)
                      }}
                      title={
                        introImagePath === postLocalImagePaths[imgIdx]
                          ? 'Bỏ chọn ảnh mở đầu / nền mờ'
                          : 'Dùng ảnh này làm ảnh mở đầu (1.5s) và nền mờ cho toàn video'
                      }
                      style={{
                        position: 'absolute',
                        bottom: '6px',
                        right: '6px',
                        padding: '3px 8px',
                        borderRadius: '999px',
                        border:
                          introImagePath === postLocalImagePaths[imgIdx]
                            ? '1px solid #f59e0b'
                            : '1px solid rgba(255,255,255,0.25)',
                        background:
                          introImagePath === postLocalImagePaths[imgIdx]
                            ? 'rgba(217, 119, 6, 0.95)'
                            : 'rgba(15, 23, 42, 0.85)',
                        color: '#fff',
                        fontSize: '10px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {introImagePath === postLocalImagePaths[imgIdx]
                        ? '✨ Nền mờ'
                        : '🖼️ Ảnh mở đầu'}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <div
            style={{
              padding: '6px 10px',
              background: '#0f172a',
              fontSize: '11px',
              color: '#c084fc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px'
            }}
          >
            <span>
              {postImages.length > 1
                ? `🖼️ Bài viết có ${postImages.length} hình ảnh — đã chọn ${activePostImageIndices.length} ảnh để hiển thị lên video (bấm vào ảnh để chọn/bỏ chọn)`
                : '🖼️ Bài viết có 1 hình ảnh đính kèm (sẽ hiển thị trên thẻ bài viết trong video 9:16)'}
            </span>
            {postImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onSetSelectedPostImageIndices(
                    activePostImageIndices.length === postImages.length
                      ? [0]
                      : postImages.map((_, idx) => idx)
                  )
                }
                style={{
                  padding: '2px 8px',
                  borderRadius: '6px',
                  border: '1px solid rgba(192, 132, 252, 0.45)',
                  background: 'rgba(147, 51, 234, 0.2)',
                  color: '#e9d5ff',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                {activePostImageIndices.length === postImages.length
                  ? 'Chỉ chọn 1 ảnh'
                  : 'Chọn tất cả'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
