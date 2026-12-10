interface RenderControlsProps {
  selectedVoice: string
  selectedRate: string
  backgroundVideoPath: string
  loading: boolean
  hasPostData: boolean
  selectedCommentsCount: number
  lastOutputVideo: string | null
  onChangeVoice: (voice: string) => void
  onChangeRate: (rate: string) => void
  onSelectBgVideo: () => void
  onClearBgVideo: () => void
  onRunFullPipeline: () => void
  onOpenOutputFolder: () => void
}

export function RenderControls({
  selectedVoice,
  selectedRate,
  backgroundVideoPath,
  loading,
  hasPostData,
  selectedCommentsCount,
  lastOutputVideo,
  onChangeVoice,
  onChangeRate,
  onSelectBgVideo,
  onClearBgVideo,
  onRunFullPipeline,
  onOpenOutputFolder
}: RenderControlsProps): React.JSX.Element {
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
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '14px'
        }}
      >
        <div>
          <label
            style={{
              display: 'block',
              fontSize: '12px',
              color: '#94a3b8',
              marginBottom: '4px',
              fontWeight: 600
            }}
          >
            Giọng đọc:
          </label>
          <select
            value={selectedVoice}
            onChange={(e) => onChangeVoice(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid #374151',
              background: '#030712',
              color: '#fff',
              fontSize: '13px'
            }}
          >
            <option value="vi-VN-HoaiMyNeural">Dun</option>
            <option value="vi-VN-NamMinhNeural">Chin</option>
          </select>
        </div>

        <div>
          <label
            style={{
              display: 'block',
              fontSize: '12px',
              color: '#94a3b8',
              marginBottom: '4px',
              fontWeight: 600
            }}
          >
            Tốc độ đọc (Speed):
          </label>
          <select
            value={selectedRate}
            onChange={(e) => onChangeRate(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: '8px',
              border: '1px solid #374151',
              background: '#030712',
              color: '#38bdf8',
              fontWeight: 600,
              fontSize: '13px'
            }}
          >
            <option value="+0%">Chuẩn</option>
            <option value="+15%">Nhanh vừa</option>
            <option value="+25%">TikTok cuốn</option>
          </select>
        </div>
      </div>

      {/* VIDEO NỀN (TỰ TẢI TỪ MÁY TÍNH) */}
      <div
        style={{
          background: '#0a0f1d',
          border: '1px solid #1e293b',
          borderRadius: '8px',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          marginBottom: '14px'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <label
            style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}
          >
            🎬 Video nền (9:16 Shorts / TikTok):
          </label>
          {backgroundVideoPath && (
            <button
              type="button"
              onClick={onClearBgVideo}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ef4444',
                fontSize: '11px',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              ✕ Xóa / Bỏ chọn
            </button>
          )}
        </div>

        <div style={{ fontSize: '11px', color: '#64748b' }}>
          Tải lên video nền từ máy tính (Gameplay Minecraft, Subway Surfers, ASMR, vlog... tự động
          căn giữa chuẩn 9:16):
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            readOnly
            placeholder="Đang dùng nền mặc định (Sọc caro) — Bấm 'Chọn file video' để thay thế..."
            value={backgroundVideoPath}
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: '8px',
              border: '1px solid #374151',
              background: '#030712',
              color: backgroundVideoPath ? '#38bdf8' : '#64748b',
              fontSize: '12px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}
          />
          <button
            type="button"
            onClick={onSelectBgVideo}
            style={{
              background: '#2563eb',
              color: '#fff',
              border: 'none',
              padding: '0 14px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📁 Chọn file
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={onRunFullPipeline}
          disabled={loading || !hasPostData || selectedCommentsCount === 0}
          style={{
            flex: 1,
            background: 'linear-gradient(135deg, #16a34a, #059669)',
            color: '#fff',
            border: 'none',
            padding: '14px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 800,
            fontSize: '15px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            opacity: loading || !hasPostData || selectedCommentsCount === 0 ? 0.6 : 1
          }}
        >
          🚀 Bắt đầu sản xuất Video 9:16 ({selectedCommentsCount} bình luận)
        </button>

        {lastOutputVideo && (
          <button
            onClick={onOpenOutputFolder}
            style={{
              background: '#1e293b',
              color: '#38bdf8',
              border: '1px solid #38bdf8',
              padding: '0 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '13px'
            }}
          >
            📂 Mở thư mục video
          </button>
        )}
      </div>
    </div>
  )
}
