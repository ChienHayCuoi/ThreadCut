import { ThreadComment } from '../../../shared/types'
import { formatLikes, toMediaUrl } from '../utils/media'

interface CommentListProps {
  peakComments: ThreadComment[]
  filteredComments: ThreadComment[]
  originalCommentsCount: number
  selectedCommentsCount: number
  commentsWithMediaCount: number
  commentSearchKeyword: string
  commentFilterTab: 'all' | 'selected' | 'media'
  draggedCommentId: string | null
  dragOverCommentId: string | null
  dropIndicatorPosition: 'before' | 'after' | null
  previewCardMode: 'intro' | 'post' | 'comment'
  previewCommentId: string | null
  onChangeSearchKeyword: (keyword: string) => void
  onChangeFilterTab: (tab: 'all' | 'selected' | 'media') => void
  onSortByLikes: () => void
  onResetOriginalOrder: () => void
  onSelectAllComments: (select: boolean) => void
  onToggleComment: (id: string) => void
  onUpdateCommentText: (id: string, text: string) => void
  onMoveComment: (id: string, direction: 'up' | 'down') => void
  onPreviewComment: (id: string) => void
  onSelectCommentMeme: (id: string) => void
  onClearCommentMeme: (id: string) => void
  onUpdateCommentMemeDuration: (id: string, rawValue: string) => void
  onDragStart: (e: React.DragEvent<HTMLDivElement>, id: string) => void
  onDragOver: (e: React.DragEvent<HTMLDivElement>, targetId: string) => void
  onDragLeave: (e: React.DragEvent<HTMLDivElement>) => void
  onDrop: (e: React.DragEvent<HTMLDivElement>, targetId: string) => void
  onDragEnd: () => void
}

export function CommentList({
  peakComments,
  filteredComments,
  originalCommentsCount,
  selectedCommentsCount,
  commentsWithMediaCount,
  commentSearchKeyword,
  commentFilterTab,
  draggedCommentId,
  dragOverCommentId,
  dropIndicatorPosition,
  previewCardMode,
  previewCommentId,
  onChangeSearchKeyword,
  onChangeFilterTab,
  onSortByLikes,
  onResetOriginalOrder,
  onSelectAllComments,
  onToggleComment,
  onUpdateCommentText,
  onMoveComment,
  onPreviewComment,
  onSelectCommentMeme,
  onClearCommentMeme,
  onUpdateCommentMemeDuration,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd
}: CommentListProps): React.JSX.Element {
  return (
    <div
      style={{
        background: '#111827',
        padding: '16px',
        borderRadius: '12px',
        border: '1px solid #1f2937',
        flex: 1,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px',
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontWeight: 700,
              fontSize: '14px',
              color: '#f59e0b',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            💬 Danh sách bình luận ({selectedCommentsCount}/{peakComments.length} đã chọn)
          </span>
          {peakComments.length > 0 && (
            <span
              style={{
                background: '#1e293b',
                color: '#38bdf8',
                fontSize: '11px',
                padding: '2px 8px',
                borderRadius: '12px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              🖐️ Kéo thả để đổi thứ tự
            </span>
          )}
        </div>
        <span style={{ fontSize: '12px', color: '#94a3b8' }}>
          Hiển thị tối đa 20 bình luận cào được từ Threads
        </span>
      </div>

      {/* Filter & Action Toolbar */}
      {peakComments.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            marginBottom: '12px',
            padding: '10px',
            background: '#0a0f1d',
            borderRadius: '8px',
            border: '1px solid #1e293b'
          }}
        >
          {/* Search & Tabs */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
              <input
                type="text"
                placeholder="🔍 Lọc theo nội dung, @tác giả..."
                value={commentSearchKeyword}
                onChange={(e) => onChangeSearchKeyword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 28px 6px 10px',
                  borderRadius: '6px',
                  border: '1px solid #374151',
                  background: '#030712',
                  color: '#fff',
                  fontSize: '12px',
                  boxSizing: 'border-box'
                }}
              />
              {commentSearchKeyword && (
                <button
                  type="button"
                  onClick={() => onChangeSearchKeyword('')}
                  style={{
                    position: 'absolute',
                    right: '6px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                    fontSize: '12px',
                    padding: '2px 4px'
                  }}
                >
                  ✕
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                type="button"
                onClick={() => onChangeFilterTab('all')}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: commentFilterTab === 'all' ? '#2563eb' : '#0f172a',
                  color: commentFilterTab === 'all' ? '#fff' : '#94a3b8',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Tất cả ({peakComments.length})
              </button>
              <button
                type="button"
                onClick={() => onChangeFilterTab('selected')}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                  background: commentFilterTab === 'selected' ? '#2563eb' : '#0f172a',
                  color: commentFilterTab === 'selected' ? '#fff' : '#94a3b8',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Đã chọn ({selectedCommentsCount})
              </button>
              {commentsWithMediaCount > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeFilterTab('media')}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: '1px solid #334155',
                    background: commentFilterTab === 'media' ? '#2563eb' : '#0f172a',
                    color: commentFilterTab === 'media' ? '#fff' : '#94a3b8',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Có ảnh ({commentsWithMediaCount})
                </button>
              )}
            </div>
          </div>

          {/* Quick actions row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '6px',
              fontSize: '11px',
              borderTop: '1px solid #1e293b',
              paddingTop: '6px'
            }}
          >
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={onSortByLikes}
                title="Sắp xếp toàn bộ bình luận theo số lượt thích giảm dần"
                style={{
                  background: '#1e293b',
                  color: '#fca5a5',
                  border: '1px solid #475569',
                  padding: '3px 8px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                ❤️ Xếp theo Like
              </button>
              {originalCommentsCount > 0 && (
                <button
                  type="button"
                  onClick={onResetOriginalOrder}
                  title="Khôi phục lại thứ tự ban đầu khi cào từ Threads"
                  style={{
                    background: '#1e293b',
                    color: '#94a3b8',
                    border: '1px solid #475569',
                    padding: '3px 8px',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '11px'
                  }}
                >
                  ↺ Thứ tự gốc
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => onSelectAllComments(true)}
                style={{
                  background: 'transparent',
                  color: '#60a5fa',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px 4px',
                  fontSize: '11px',
                  textDecoration: 'underline'
                }}
              >
                ✓ Chọn tất cả
              </button>
              <span style={{ color: '#475569' }}>|</span>
              <button
                type="button"
                onClick={() => onSelectAllComments(false)}
                style={{
                  background: 'transparent',
                  color: '#94a3b8',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px 4px',
                  fontSize: '11px',
                  textDecoration: 'underline'
                }}
              >
                ✕ Bỏ chọn tất cả
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty or List */}
      {peakComments.length === 0 ? (
        <div
          style={{
            color: '#64748b',
            fontSize: '13px',
            textAlign: 'center',
            padding: '30px 0'
          }}
        >
          Chưa có dữ liệu. Hãy dán link bài viết và bấm &quot;Phân tích&quot;.
        </div>
      ) : filteredComments.length === 0 ? (
        <div
          style={{
            color: '#94a3b8',
            fontSize: '13px',
            textAlign: 'center',
            padding: '30px 0',
            background: '#030712',
            borderRadius: '8px',
            border: '1px dashed #374151'
          }}
        >
          Không có bình luận nào khớp với bộ lọc &quot;{commentSearchKeyword}&quot;.
          <br />
          <button
            type="button"
            onClick={() => {
              onChangeSearchKeyword('')
              onChangeFilterTab('all')
            }}
            style={{
              marginTop: '8px',
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            overflowY: 'auto',
            maxHeight: '440px',
            paddingRight: '4px'
          }}
        >
          {filteredComments.map((c) => {
            const globalIdx = peakComments.findIndex((item) => item.id === c.id)
            const isDragged = draggedCommentId === c.id
            const isDragOver = dragOverCommentId === c.id
            const isPreviewing = previewCardMode === 'comment' && previewCommentId === c.id

            let cardBorder = c.selected !== false ? '1px solid #1f2937' : '1px dashed #374151'
            let boxShadow = 'none'

            if (isDragOver && dropIndicatorPosition === 'before') {
              cardBorder = '1px solid #38bdf8'
              boxShadow = '0 -3px 0 0 #38bdf8, 0 4px 12px rgba(56,189,248,0.25)'
            } else if (isDragOver && dropIndicatorPosition === 'after') {
              cardBorder = '1px solid #38bdf8'
              boxShadow = '0 3px 0 0 #38bdf8, 0 4px 12px rgba(56,189,248,0.25)'
            } else if (isPreviewing) {
              cardBorder = '1px solid #f59e0b'
              boxShadow = '0 0 10px rgba(245, 158, 11, 0.2)'
            }

            return (
              <div
                key={c.id}
                data-comment-id={c.id}
                draggable
                onDragStart={(e) => onDragStart(e, c.id)}
                onDragOver={(e) => onDragOver(e, c.id)}
                onDragLeave={onDragLeave}
                onDrop={(e) => onDrop(e, c.id)}
                onDragEnd={onDragEnd}
                style={{
                  background: isDragged ? '#0e1726' : isPreviewing ? '#0f172a' : '#030712',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: cardBorder,
                  boxShadow,
                  opacity: isDragged ? 0.35 : c.selected !== false ? 1 : 0.45,
                  transform: isDragged ? 'scale(0.98)' : 'none',
                  transition: 'border 0.15s ease, box-shadow 0.15s ease, background 0.15s ease',
                  cursor: 'grab'
                }}
              >
                {/* Top Header of Card */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Drag handle */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '18px',
                        height: '22px',
                        color: '#64748b',
                        cursor: 'grab',
                        userSelect: 'none'
                      }}
                      title="Kéo thả để sắp xếp vị trí hiển thị"
                    >
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                        <circle cx="5" cy="3" r="1.5" />
                        <circle cx="11" cy="3" r="1.5" />
                        <circle cx="5" cy="8" r="1.5" />
                        <circle cx="11" cy="8" r="1.5" />
                        <circle cx="5" cy="13" r="1.5" />
                        <circle cx="11" cy="13" r="1.5" />
                      </svg>
                    </div>

                    {/* Quick Up/Down buttons */}
                    <div
                      style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={globalIdx === 0}
                        onClick={() => onMoveComment(c.id, 'up')}
                        title="Chuyển lên trên"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: globalIdx === 0 ? '#334155' : '#94a3b8',
                          cursor: globalIdx === 0 ? 'not-allowed' : 'pointer',
                          padding: 0,
                          fontSize: '8px',
                          lineHeight: 1
                        }}
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={globalIdx === peakComments.length - 1}
                        onClick={() => onMoveComment(c.id, 'down')}
                        title="Chuyển xuống dưới"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: globalIdx === peakComments.length - 1 ? '#334155' : '#94a3b8',
                          cursor: globalIdx === peakComments.length - 1 ? 'not-allowed' : 'pointer',
                          padding: 0,
                          fontSize: '8px',
                          lineHeight: 1
                        }}
                      >
                        ▼
                      </button>
                    </div>

                    {/* Order badge */}
                    <span
                      style={{
                        background: '#3b82f6',
                        color: '#fff',
                        fontSize: '11px',
                        padding: '1px 6px',
                        borderRadius: '6px',
                        fontWeight: 700
                      }}
                      title={`Thứ tự phát trong video: #${globalIdx + 1}`}
                    >
                      #{globalIdx + 1}
                    </span>

                    <span style={{ fontWeight: 700, fontSize: '13px', color: '#60a5fa' }}>
                      @{c.author.username}
                    </span>

                    {c.likesCount !== undefined && (
                      <span
                        style={{
                          fontSize: '11px',
                          background: '#3f1d24',
                          color: '#fca5a5',
                          padding: '1px 6px',
                          borderRadius: '6px',
                          fontWeight: 700
                        }}
                      >
                        ❤️ {formatLikes(c.likesCount)}
                      </span>
                    )}
                  </div>

                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onPreviewComment(c.id)}
                      title="Xem mô phỏng thẻ này trên khung Preview 9:16"
                      style={{
                        background: isPreviewing ? '#f59e0b' : '#1e293b',
                        color: isPreviewing ? '#000' : '#94a3b8',
                        border: isPreviewing ? '1px solid #f59e0b' : '1px solid #334155',
                        padding: '2px 7px',
                        borderRadius: '5px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}
                    >
                      👁️ {isPreviewing ? 'Đang xem' : 'Xem thẻ'}
                    </button>

                    <label
                      style={{
                        fontSize: '12px',
                        color: '#94a3b8',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={c.selected !== false}
                        onChange={() => onToggleComment(c.id)}
                      />
                      Sử dụng
                    </label>
                  </div>
                </div>

                {/* Text Input */}
                <div onMouseDown={(e) => e.stopPropagation()}>
                  <input
                    type="text"
                    value={c.text}
                    onChange={(e) => onUpdateCommentText(c.id, e.target.value)}
                    style={{
                      width: '100%',
                      background: '#111827',
                      border: '1px solid #374151',
                      borderRadius: '6px',
                      padding: '6px 8px',
                      color: '#f8fafc',
                      fontSize: '13px',
                      boxSizing: 'border-box',
                      cursor: 'text'
                    }}
                  />
                </div>

                {/* Hình ảnh đính kèm của bình luận nếu có */}
                {Boolean(
                  c.localImagePath || c.imageUrl || (c.mediaUrls && c.mediaUrls.length > 0)
                ) && (
                  <div
                    style={{
                      marginTop: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    <div
                      style={{
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: '1px solid #374151',
                        background: '#030712',
                        maxHeight: '120px',
                        display: 'inline-flex'
                      }}
                    >
                      <img
                        src={
                          toMediaUrl(c.localImagePath) ||
                          c.imageUrl ||
                          (c.mediaUrls && c.mediaUrls[0])
                        }
                        alt="Comment attachment"
                        draggable={false}
                        style={{
                          maxHeight: '120px',
                          maxWidth: '220px',
                          objectFit: 'contain',
                          display: 'block'
                        }}
                      />
                    </div>
                    <span style={{ fontSize: '11px', color: '#c084fc' }}>
                      📷 Có ảnh đính kèm (sẽ hiển thị trên thẻ bình luận)
                    </span>
                  </div>
                )}

                {c.reason && (
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#9ca3af',
                      marginTop: '4px',
                      fontStyle: 'italic'
                    }}
                  >
                    💡 {c.reason}
                  </div>
                )}

                {/* Video meme phát sau bình luận */}
                <div
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  {c.memeVideoPath ? (
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '8px',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        background: '#0f172a',
                        border: '1px solid #334155'
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          minWidth: 0
                        }}
                      >
                        <video
                          src={toMediaUrl(c.memeVideoPath)}
                          muted
                          playsInline
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '4px',
                            objectFit: 'cover',
                            background: '#000',
                            flexShrink: 0
                          }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '11px', color: '#facc15', fontWeight: 600 }}>
                            🎭 Meme sau bình luận
                          </div>
                          <div
                            style={{
                              fontSize: '11px',
                              color: '#cbd5e1',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '220px'
                            }}
                            title={c.memeVideoPath}
                          >
                            {c.memeVideoPath.split(/[/\\]/).pop()}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <label
                          style={{
                            fontSize: '11px',
                            color: '#94a3b8',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          Thời lượng (s):
                          <input
                            type="number"
                            min={0.5}
                            max={60}
                            step={0.5}
                            placeholder="Tự động"
                            value={c.memeDurationSec ?? ''}
                            onChange={(e) => onUpdateCommentMemeDuration(c.id, e.target.value)}
                            style={{
                              width: '68px',
                              padding: '3px 6px',
                              borderRadius: '5px',
                              border: '1px solid #334155',
                              background: '#020617',
                              color: '#f8fafc',
                              fontSize: '11px'
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => onSelectCommentMeme(c.id)}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '5px',
                            border: '1px solid #334155',
                            background: '#1e293b',
                            color: '#e2e8f0',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          Đổi
                        </button>
                        <button
                          type="button"
                          onClick={() => onClearCommentMeme(c.id)}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '5px',
                            border: '1px solid #7f1d1d',
                            background: '#450a0a',
                            color: '#fca5a5',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectCommentMeme(c.id)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: '1px dashed #475569',
                        background: 'transparent',
                        color: '#94a3b8',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      + Gán video meme sau bình luận
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
