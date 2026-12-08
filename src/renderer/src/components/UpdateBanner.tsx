import { UpdateInfoState } from '../../../shared/types'

interface UpdateBannerProps {
  updateState: UpdateInfoState | null
  visible: boolean
  onDownloadUpdate: () => void
  onInstallUpdate: () => void
  onDismiss: () => void
}

export function UpdateBanner({
  updateState,
  visible,
  onDownloadUpdate,
  onInstallUpdate,
  onDismiss
}: UpdateBannerProps): React.JSX.Element | null {
  if (
    !updateState ||
    !visible ||
    (updateState.status !== 'available' &&
      updateState.status !== 'downloading' &&
      updateState.status !== 'downloaded')
  ) {
    return null
  }

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #1e3a8a, #2563eb)',
        border: '1px solid #60a5fa',
        borderRadius: '10px',
        padding: '12px 18px',
        marginTop: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        boxShadow: '0 4px 14px rgba(37,99,235,0.25)',
        flexShrink: 0
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>
            {updateState.status === 'downloaded'
              ? '🎉'
              : updateState.status === 'downloading'
                ? '⏳'
                : '🚀'}
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '13px', color: '#fff' }}>
              {updateState.status === 'downloaded'
                ? `Bản cập nhật v${updateState.latestVersion} đã tải xong!`
                : updateState.status === 'downloading'
                  ? `Đang tải bản cập nhật v${updateState.latestVersion}... (${updateState.progress?.percent || 0}%)`
                  : `Đã có phiên bản mới: v${updateState.latestVersion}!`}
            </div>
            <div style={{ fontSize: '11px', color: '#bfdbfe' }}>
              {updateState.status === 'downloaded'
                ? 'Bấm nút bên phải để khởi động lại và tự động nâng cấp ứng dụng ngay.'
                : updateState.status === 'downloading'
                  ? 'Đang tải file cập nhật ngầm, bạn vẫn có thể sử dụng ứng dụng bình thường.'
                  : `Phiên bản hiện tại: v${updateState.currentVersion}. Cập nhật trực tiếp không cần mở web.`}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {updateState.status === 'available' && (
            <button
              type="button"
              onClick={onDownloadUpdate}
              style={{
                background: '#ffffff',
                color: '#1d4ed8',
                border: 'none',
                padding: '7px 16px',
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
              }}
            >
              Cập nhật ngay 🚀
            </button>
          )}

          {updateState.status === 'downloaded' && (
            <button
              type="button"
              onClick={onInstallUpdate}
              style={{
                background: '#22c55e',
                color: '#ffffff',
                border: 'none',
                padding: '7px 16px',
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
              }}
            >
              Khởi động lại để cập nhật 🔄
            </button>
          )}

          <button
            type="button"
            onClick={onDismiss}
            title="Ẩn thông báo"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#bfdbfe',
              cursor: 'pointer',
              fontSize: '14px',
              padding: '4px 6px',
              lineHeight: 1
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {updateState.status === 'downloading' && (
        <div
          style={{
            width: '100%',
            height: '6px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: '3px',
            overflow: 'hidden',
            marginTop: '4px'
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${updateState.progress?.percent || 0}%`,
              background: '#38bdf8',
              transition: 'width 0.2s ease'
            }}
          />
        </div>
      )}
    </div>
  )
}
