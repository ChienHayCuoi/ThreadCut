import { useState, useEffect } from 'react'
import {
  ThreadComment,
  ThreadPostDetail,
  AppSettings,
  VideoJobProgress,
  UpdateInfoState,
  ThreadsAuthStatus,
  IntroImageFit
} from '../../shared/types'
import { toMediaUrl } from './utils/media'
import { AppHeader } from './components/AppHeader'
import { UpdateBanner } from './components/UpdateBanner'
import { PostEditor } from './components/PostEditor'
import { PostVideoTrimmer } from './components/PostVideoTrimmer'
import { CommentList } from './components/CommentList'
import { RenderControls } from './components/RenderControls'
import { PreviewPane } from './components/PreviewPane'
import { SettingsModal } from './components/SettingsModal'

function App(): React.JSX.Element {
  const [settings, setSettings] = useState<AppSettings>({
    defaultTtsVoice: 'vi-VN-HoaiMyNeural',
    ttsRate: 'default',
    outputDir: '',
    backgroundTemplateDir: ''
  })
  const [showSettings, setShowSettings] = useState(false)
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('')

  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState<VideoJobProgress>({
    step: 'crawling',
    percent: 0,
    message: ''
  })
  const [postData, setPostData] = useState<ThreadPostDetail | null>(null)
  const [selectedPostImageIndices, setSelectedPostImageIndices] = useState<number[]>([0])
  const [peakComments, setPeakComments] = useState<ThreadComment[]>([])
  const [originalComments, setOriginalComments] = useState<ThreadComment[]>([])
  const [draggedCommentId, setDraggedCommentId] = useState<string | null>(null)
  const [dragOverCommentId, setDragOverCommentId] = useState<string | null>(null)
  const [dropIndicatorPosition, setDropIndicatorPosition] = useState<'before' | 'after' | null>(
    null
  )
  const [commentSearchKeyword, setCommentSearchKeyword] = useState<string>('')
  const [commentFilterTab, setCommentFilterTab] = useState<'all' | 'selected' | 'media'>('all')
  const [previewCardMode, setPreviewCardMode] = useState<'intro' | 'post' | 'comment'>('post')
  const [previewCommentId, setPreviewCommentId] = useState<string | null>(null)

  const [selectedVoice, setSelectedVoice] = useState('vi-VN-HoaiMyNeural')
  const [selectedRate, setSelectedRate] = useState('+20%')
  const [postVideoStartSec, setPostVideoStartSec] = useState<number>(0)
  const [postVideoEndSec, setPostVideoEndSec] = useState<number>(4)
  const [postVideoNativeDuration, setPostVideoNativeDuration] = useState<number | null>(null)
  const [lastOutputVideo, setLastOutputVideo] = useState<string | null>(null)

  // Video nền do người dùng tải lên
  const [backgroundVideoPath, setBackgroundVideoPath] = useState<string>('')
  // Ảnh mở đầu (1.5s) và nền mờ cho toàn video (từ ảnh bài viết hoặc frame chụp từ video)
  const [introImagePath, setIntroImagePath] = useState<string | null>(null)
  const [introImageFit, setIntroImageFit] = useState<IntroImageFit>('cover')
  const [introImageScale, setIntroImageScale] = useState<number>(1)
  const [isCapturingFrame, setIsCapturingFrame] = useState<boolean>(false)
  const [previewTab, setPreviewTab] = useState<'layout' | 'rendered'>('layout')

  // Quản lý In-App Auto Update
  const [updateState, setUpdateState] = useState<UpdateInfoState | null>(null)
  const [showUpdateBanner, setShowUpdateBanner] = useState<boolean>(true)
  const [checkingUpdate, setCheckingUpdate] = useState<boolean>(false)
  const [updateCheckMsg, setUpdateCheckMsg] = useState<string>('')

  // Quản lý trạng thái đăng nhập Threads
  const [threadsAuth, setThreadsAuth] = useState<ThreadsAuthStatus>({ isLoggedIn: false })

  // Load settings, attach progress listener & lắng nghe auto-update
  useEffect(() => {
    window.api.getSettings().then((s) => {
      setSettings(s)
      if (s.defaultTtsVoice) setSelectedVoice(s.defaultTtsVoice)
    })

    // Kiểm tra đăng nhập Threads
    window.api
      .getThreadsAuthStatus()
      .then(setThreadsAuth)
      .catch((err) => console.warn('Lỗi kiểm tra auth Threads:', err))

    // Lắng nghe trạng thái cập nhật thời gian thực
    const unsubUpdater = window.api.onUpdaterStatus((status) => {
      setUpdateState(status)
      if (
        status.status === 'available' ||
        status.status === 'downloading' ||
        status.status === 'downloaded'
      ) {
        setShowUpdateBanner(true)
      }
    })

    // Tự động kiểm tra cập nhật khi mở app
    window.api
      .checkForUpdates()
      .then((res) => {
        setUpdateState(res)
        if (res.status === 'available') {
          setShowUpdateBanner(true)
        }
      })
      .catch((err) => console.warn('Lỗi kiểm tra cập nhật:', err))

    const unsubscribe = window.api.onProgress((p) => {
      setProgress(p)
      if (p.outputFilePath) {
        setLastOutputVideo(p.outputFilePath)
      }
    })

    return () => {
      unsubscribe()
      unsubUpdater()
    }
  }, [])

  const handleManualCheckUpdate = async (): Promise<void> => {
    setCheckingUpdate(true)
    setUpdateCheckMsg('')
    try {
      const res = await window.api.checkForUpdates()
      setUpdateState(res)
      if (res.status === 'available') {
        setUpdateCheckMsg(`🎉 Đã có bản cập nhật mới: v${res.latestVersion}!`)
        setShowUpdateBanner(true)
      } else if (res.status === 'not-available') {
        setUpdateCheckMsg(`✅ Bạn đang sử dụng phiên bản mới nhất (v${res.currentVersion}).`)
      } else if (res.status === 'error') {
        setUpdateCheckMsg(`⚠️ ${res.error || 'Lỗi kiểm tra cập nhật'}`)
      }
    } catch {
      setUpdateCheckMsg('❌ Không thể kết nối tới máy chủ để kiểm tra cập nhật.')
    } finally {
      setCheckingUpdate(false)
    }
  }

  const handleDownloadUpdate = async (): Promise<void> => {
    try {
      await window.api.downloadUpdate()
    } catch (err) {
      console.error(err)
    }
  }

  const handleInstallUpdate = (): void => {
    window.api.installUpdate()
  }

  const handleThreadsLogin = async (): Promise<void> => {
    try {
      const res = await window.api.loginThreads()
      const status = await window.api.getThreadsAuthStatus()
      setThreadsAuth(status)
      if (res.isLoggedIn || status.isLoggedIn) {
        if (url.trim() && progress.step === 'error') {
          handleStartProcess()
        }
      }
    } catch (err) {
      console.error('Lỗi khi đăng nhập Threads:', err)
    }
  }

  const handleThreadsLogout = async (): Promise<void> => {
    try {
      await window.api.logoutThreads()
      setThreadsAuth({ isLoggedIn: false })
    } catch (err) {
      console.error('Lỗi khi đăng xuất Threads:', err)
    }
  }

  const handleSaveSettings = async (): Promise<void> => {
    const updated = await window.api.saveSettings(settings)
    setSettings(updated)
    setSettingsSavedMsg('Đã lưu cấu hình thành công!')
    setTimeout(() => setSettingsSavedMsg(''), 2500)
  }

  const handleStartProcess = async (): Promise<void> => {
    if (!url.trim()) return
    setLoading(true)
    setLastOutputVideo(null)
    setIntroImagePath(null)
    setIntroImageFit('cover')
    setIntroImageScale(1)
    setPreviewCardMode((prev) => (prev === 'intro' ? 'post' : prev))
    setPostVideoNativeDuration(null)
    setPostVideoStartSec(0)
    setPostVideoEndSec(4)
    setProgress({
      step: 'crawling',
      percent: 10,
      message: 'Đang bóc tách bài viết & bình luận từ Threads...'
    })

    try {
      // 1. Cào dữ liệu bài viết & bình luận
      const post = await window.api.crawlPost(url)
      setPostData(post)
      setSelectedPostImageIndices([0])

      // 2. Bỏ qua chấm điểm AI: Hiển thị toàn bộ bình luận cào được (tối đa 20 bình luận)
      const rawComments = post.comments || []
      const commentsToShow = rawComments.slice(0, 20).map((c, idx) => ({
        ...c,
        id: c.id || `comment-${idx + 1}-${Date.now()}`,
        isPeak: true,
        selected: true
      }))

      setPeakComments(commentsToShow)
      setOriginalComments(commentsToShow)
      if (commentsToShow.length > 0) {
        setPreviewCommentId(commentsToShow[0].id)
      }
      setProgress({
        step: 'completed',
        percent: 100,
        message: `Đã cào được ${commentsToShow.length} bình luận! Sẵn sàng sản xuất video.`
      })
    } catch (err: unknown) {
      console.error(err)
      const rawMsg = err instanceof Error ? err.message : String(err)
      const cleanMsg = rawMsg.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
      setProgress({
        step: 'error',
        percent: 100,
        message: cleanMsg || 'Lỗi trong quá trình xử lý cào dữ liệu từ Threads.'
      })
    } finally {
      setLoading(false)
    }
  }

  const selectedCommentsCount = peakComments.filter((c) => c.selected !== false).length
  const postVideoDurationSec = Math.max(0, Number((postVideoEndSec - postVideoStartSec).toFixed(1)))
  const maxPostVideoSec =
    postVideoNativeDuration !== null
      ? Number(postVideoNativeDuration.toFixed(1))
      : Math.max(120, postVideoEndSec)

  const handlePostVideoStartChange = (rawVal: number): void => {
    const safeVal = Number.isFinite(rawVal)
      ? Math.min(maxPostVideoSec, Math.max(0, Number(rawVal.toFixed(1))))
      : 0
    setPostVideoStartSec(safeVal)
    if (safeVal > postVideoEndSec) {
      setPostVideoEndSec(Math.min(maxPostVideoSec, Number((safeVal + 0.5).toFixed(1))))
    }
  }

  const handlePostVideoEndChange = (rawVal: number): void => {
    const safeVal = Number.isFinite(rawVal)
      ? Math.min(maxPostVideoSec, Math.max(0, Number(rawVal.toFixed(1))))
      : 0
    setPostVideoEndSec(safeVal)
    if (safeVal < postVideoStartSec) {
      setPostVideoStartSec(Math.max(0, Number((safeVal - 0.5).toFixed(1))))
    }
  }

  const handleLoadedPostVideoDuration = (dur: number | null): void => {
    if (dur !== null && Number.isFinite(dur) && dur > 0) {
      const roundedDur = Number(dur.toFixed(1))
      setPostVideoNativeDuration(dur)
      setPostVideoStartSec((prev) => Math.min(prev, roundedDur))
      setPostVideoEndSec((prev) => Math.min(prev, roundedDur))
    } else {
      setPostVideoNativeDuration(null)
    }
  }

  const handleRunFullPipeline = async (): Promise<void> => {
    const activeComments = peakComments.filter((c) => c.selected !== false)
    if (!postData || activeComments.length === 0) return
    setLoading(true)
    setLastOutputVideo(null)

    try {
      const outputPath = await window.api.runFullPipeline({
        post: {
          ...postData,
          selectedImageIndex: activePostImageIndices[0] ?? 0,
          selectedImageIndices: activePostImageIndices
        },
        selectedComments: activeComments,
        voice: selectedVoice,
        rate: selectedRate,
        postVideoStartSec: hasPostVideo ? postVideoStartSec : undefined,
        postVideoDurationSec: hasPostVideo ? postVideoDurationSec : undefined,
        introImagePath: introImagePath || undefined,
        introImageFit: introImagePath ? introImageFit : undefined,
        introImageScale: introImagePath ? introImageScale : undefined,
        template: {
          id: 'template-vertical',
          name: '9:16 Shorts/TikTok Template',
          backgroundVideoPath: backgroundVideoPath || undefined,
          aspectRatio: '9:16',
          resolution: { width: 1080, height: 1920 }
        }
      })
      setLastOutputVideo(outputPath)
      setPreviewTab('rendered')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectOutputDir = async (): Promise<void> => {
    const dir = await window.api.selectDirectory()
    if (dir) {
      setSettings((prev) => ({ ...prev, outputDir: dir }))
    }
  }

  const handleSelectCustomFfmpeg = async (): Promise<void> => {
    const f = await window.api.selectFfmpeg()
    if (f) {
      setSettings((prev) => ({ ...prev, customFfmpegPath: f }))
    }
  }

  const handleSelectBgVideo = async (): Promise<void> => {
    const v = await window.api.selectVideo()
    if (v) {
      setBackgroundVideoPath(v)
      setPreviewTab('layout')
    }
  }

  const handleClearBgVideo = (): void => {
    setBackgroundVideoPath('')
  }

  const handleCaptureIntroFrame = async (timeSec: number): Promise<void> => {
    if (!postData?.localVideoPath) return
    setIsCapturingFrame(true)
    try {
      const framePath = await window.api.extractVideoFrame({
        videoPath: postData.localVideoPath,
        timeSec
      })
      setIntroImagePath(framePath)
      setPreviewTab('layout')
      setPreviewCardMode('intro')
    } catch (err) {
      console.error('Lỗi chụp frame từ video:', err)
      setProgress({
        step: 'error',
        percent: 100,
        message: 'Không thể chụp frame từ video bài viết.'
      })
    } finally {
      setIsCapturingFrame(false)
    }
  }

  const handleOpenOutputFolder = (): void => {
    if (lastOutputVideo) {
      window.api.openPath(lastOutputVideo)
    } else if (settings.outputDir) {
      window.api.openPath(settings.outputDir)
    }
  }

  const handleToggleComment = (id: string): void => {
    setPeakComments((prev) => prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c)))
  }

  const handleUpdateCommentText = (id: string, text: string): void => {
    setPeakComments((prev) => prev.map((c) => (c.id === id ? { ...c, text } : c)))
  }

  // Sắp xếp lại thứ tự danh sách bình luận (Drag and drop)
  const reorderComments = (
    draggedId: string,
    targetId: string,
    position: 'before' | 'after'
  ): void => {
    if (draggedId === targetId) return
    const fromIndex = peakComments.findIndex((c) => c.id === draggedId)
    if (fromIndex === -1) return

    const updated = [...peakComments]
    const [moved] = updated.splice(fromIndex, 1)

    const targetIndex = updated.findIndex((c) => c.id === targetId)
    if (targetIndex === -1) return

    const insertIndex = position === 'before' ? targetIndex : targetIndex + 1
    updated.splice(insertIndex, 0, moved)
    setPeakComments(updated)
  }

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string): void => {
    setDraggedCommentId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, targetId: string): void => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (targetId === draggedCommentId) return

    const rect = e.currentTarget.getBoundingClientRect()
    const offset = e.clientY - rect.top
    const position: 'before' | 'after' = offset < rect.height / 2 ? 'before' : 'after'

    if (dragOverCommentId !== targetId || dropIndicatorPosition !== position) {
      setDragOverCommentId(targetId)
      setDropIndicatorPosition(position)
    }
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>): void => {
    const related = e.relatedTarget as Node | null
    if (!related || !e.currentTarget.contains(related)) {
      if (dragOverCommentId === e.currentTarget.dataset.commentId) {
        setDragOverCommentId(null)
        setDropIndicatorPosition(null)
      }
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetId: string): void => {
    e.preventDefault()
    if (draggedCommentId && draggedCommentId !== targetId && dropIndicatorPosition) {
      reorderComments(draggedCommentId, targetId, dropIndicatorPosition)
    }
    setDraggedCommentId(null)
    setDragOverCommentId(null)
    setDropIndicatorPosition(null)
  }

  const handleDragEnd = (): void => {
    setDraggedCommentId(null)
    setDragOverCommentId(null)
    setDropIndicatorPosition(null)
  }

  const handleSelectCommentMeme = async (id: string): Promise<void> => {
    const videoPath = await window.api.selectVideo()
    if (!videoPath) return
    setPeakComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, memeVideoPath: videoPath } : c))
    )
  }

  const handleClearCommentMeme = (id: string): void => {
    setPeakComments((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, memeVideoPath: undefined, memeDurationSec: undefined } : c
      )
    )
  }

  const handleUpdateCommentMemeDuration = (id: string, rawValue: string): void => {
    const trimmed = rawValue.trim()
    if (!trimmed) {
      setPeakComments((prev) =>
        prev.map((c) => (c.id === id ? { ...c, memeDurationSec: undefined } : c))
      )
      return
    }
    const val = parseFloat(trimmed)
    const durationSec = Number.isFinite(val) && val > 0 ? Math.min(60, val) : undefined
    setPeakComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, memeDurationSec: durationSec } : c))
    )
  }

  const handleMoveComment = (id: string, direction: 'up' | 'down'): void => {
    const filteredIndex = filteredComments.findIndex((c) => c.id === id)
    if (filteredIndex === -1) return
    const neighborIndex = direction === 'up' ? filteredIndex - 1 : filteredIndex + 1
    if (neighborIndex < 0 || neighborIndex >= filteredComments.length) return
    const neighborId = filteredComments[neighborIndex].id
    reorderComments(id, neighborId, direction === 'up' ? 'before' : 'after')
  }

  const handleSortByLikes = (): void => {
    const sorted = [...peakComments].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
    setPeakComments(sorted)
  }

  const handleSelectAllComments = (select: boolean): void => {
    setPeakComments((prev) => prev.map((c) => ({ ...c, selected: select })))
  }

  const handleResetOriginalOrder = (): void => {
    if (originalComments.length === 0) return
    const currentMap = new Map(peakComments.map((c) => [c.id, c]))
    const restored = originalComments.map((orig) => currentMap.get(orig.id) || orig)
    setPeakComments(restored)
  }

  // Danh sách bình luận sau khi lọc theo keyword và filter tab
  const filteredComments = peakComments.filter((c) => {
    if (commentFilterTab === 'selected' && c.selected === false) return false
    if (
      commentFilterTab === 'media' &&
      !c.localImagePath &&
      !c.imageUrl &&
      (!c.mediaUrls || c.mediaUrls.length === 0)
    ) {
      return false
    }
    if (commentSearchKeyword.trim()) {
      const q = commentSearchKeyword.trim().toLowerCase()
      const matchText = c.text?.toLowerCase().includes(q)
      const matchAuthor = c.author?.username?.toLowerCase().includes(q)
      if (!matchText && !matchAuthor) return false
    }
    return true
  })

  const commentsWithMediaCount = peakComments.filter((c) =>
    Boolean(c.localImagePath || c.imageUrl || (c.mediaUrls && c.mediaUrls.length > 0))
  ).length

  // Bình luận được chọn để xem trước trong Mockup 9:16
  const currentPreviewComment =
    peakComments.find((c) => c.id === previewCommentId) ||
    peakComments.find((c) => c.selected !== false) ||
    peakComments[0]

  const previewCommentOrder = currentPreviewComment
    ? peakComments.findIndex((c) => c.id === currentPreviewComment.id) + 1
    : 1

  const previewCommentImage = currentPreviewComment
    ? toMediaUrl(currentPreviewComment.localImagePath) ||
      currentPreviewComment.imageUrl ||
      (currentPreviewComment.mediaUrls && currentPreviewComment.mediaUrls[0]) ||
      ''
    : ''

  // Thu thập toàn bộ hình ảnh đính kèm của bài viết gốc (chỉ áp dụng khi bài viết không có video)
  const hasPostVideo = Boolean(postData?.localVideoPath || postData?.videoUrl)
  const postImages: string[] = []
  const postLocalImagePaths: string[] = []
  if (!hasPostVideo) {
    if (postData?.localImagePaths && postData.localImagePaths.length > 0) {
      postImages.push(...postData.localImagePaths.map((p) => toMediaUrl(p)))
      postLocalImagePaths.push(...postData.localImagePaths)
    } else if (postData?.localImagePath) {
      postImages.push(toMediaUrl(postData.localImagePath))
      postLocalImagePaths.push(postData.localImagePath)
    } else if (postData?.imageUrls && postData.imageUrls.length > 0) {
      postImages.push(...postData.imageUrls)
    } else if (postData?.imageUrl) {
      postImages.push(postData.imageUrl)
    }
  }
  const hasPostImages = postImages.length > 0
  const validSelectedIndices = selectedPostImageIndices.filter(
    (idx) => idx >= 0 && idx < postImages.length
  )
  const activePostImageIndices =
    validSelectedIndices.length > 0 ? validSelectedIndices : hasPostImages ? [0] : []
  const selectedPostImages = activePostImageIndices.map((idx) => postImages[idx])

  const togglePostImageIndex = (imgIdx: number): void => {
    if (postImages.length <= 1) return
    setSelectedPostImageIndices((prev) => {
      const current = prev.filter((idx) => idx >= 0 && idx < postImages.length)
      const normalized = current.length > 0 ? current : [0]
      if (normalized.includes(imgIdx)) {
        if (normalized.length <= 1) return normalized
        return normalized.filter((idx) => idx !== imgIdx)
      }
      return [...normalized, imgIdx]
    })
  }

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 24px',
        boxSizing: 'border-box',
        background: '#0a0f1d',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      {/* Top Header */}
      <AppHeader
        threadsAuth={threadsAuth}
        onThreadsLogin={handleThreadsLogin}
        onOpenSettings={() => setShowSettings(true)}
      />

      {/* In-App Auto Update Notification Banner */}
      <UpdateBanner
        updateState={updateState}
        visible={showUpdateBanner}
        onDownloadUpdate={handleDownloadUpdate}
        onInstallUpdate={handleInstallUpdate}
        onDismiss={() => setShowUpdateBanner(false)}
      />

      {/* Main Grid: 2 Columns */}
      <div style={{ display: 'flex', flex: 1, gap: '20px', marginTop: '16px', minHeight: 0 }}>
        {/* Left Column: Workflow */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            overflowY: 'auto',
            paddingRight: '4px'
          }}
        >
          {/* Step 1: Input URL */}
          <div
            style={{
              background: '#111827',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid #1f2937'
            }}
          >
            <div style={{ marginBottom: '8px' }}>
              <label style={{ fontWeight: 700, fontSize: '14px', color: '#60a5fa' }}>
                1. Dán Link bài viết Threads:
              </label>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                placeholder="https://www.threads.net/@username/post/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: '1px solid #374151',
                  background: '#030712',
                  color: '#fff',
                  fontSize: '14px'
                }}
              />
              <button
                onClick={handleStartProcess}
                disabled={loading || !url}
                style={{
                  background: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 22px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '14px',
                  opacity: loading || !url ? 0.6 : 1
                }}
              >
                {loading && progress.step === 'crawling' ? 'Đang cào...' : '🔍 Phân tích'}
              </button>
            </div>
          </div>

          {/* Progress Banner */}
          {progress.message && (
            <div
              style={{
                background:
                  progress.step === 'error'
                    ? '#7f1d1d'
                    : progress.step === 'completed'
                      ? '#064e3b'
                      : '#1e3a8a',
                padding: '12px 16px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  fontWeight: 600
                }}
              >
                <span>{progress.message}</span>
                <span>{progress.percent}%</span>
              </div>
              <div
                style={{
                  height: '6px',
                  background: 'rgba(0,0,0,0.3)',
                  borderRadius: '3px',
                  marginTop: '8px',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${progress.percent}%`,
                    background: '#38bdf8',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>

              {progress.step === 'error' &&
                (progress.message.includes('đăng nhập') ||
                  progress.message.includes('giới hạn') ||
                  progress.message.includes('yêu cầu')) && (
                  <div
                    style={{ marginTop: '12px', display: 'flex', gap: '8px', alignItems: 'center' }}
                  >
                    <button
                      type="button"
                      onClick={handleThreadsLogin}
                      style={{
                        background: '#2563eb',
                        color: '#fff',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                      }}
                    >
                      🔑 Đăng nhập Threads ngay
                    </button>
                    <span style={{ fontSize: '11px', color: '#fca5a5' }}>
                      (Đăng nhập xong hệ thống sẽ tự động thử lại)
                    </span>
                  </div>
                )}
            </div>
          )}

          {/* Post info preview */}
          {postData && (
            <PostEditor
              postData={postData}
              postImages={postImages}
              postLocalImagePaths={postLocalImagePaths}
              hasPostImages={hasPostImages}
              activePostImageIndices={activePostImageIndices}
              introImagePath={introImagePath}
              onChangeText={(text) => setPostData({ ...postData, text })}
              onTogglePostImageIndex={togglePostImageIndex}
              onSetSelectedPostImageIndices={setSelectedPostImageIndices}
              onSetIntroImage={(localPath) => {
                setIntroImagePath(localPath)
                if (localPath) {
                  setPreviewTab('layout')
                  setPreviewCardMode('intro')
                } else {
                  setPreviewCardMode((prev) => (prev === 'intro' ? 'post' : prev))
                }
              }}
            />
          )}

          {/* Khung xem trước Video đính kèm của bài viết */}
          {postData && hasPostVideo && (
            <PostVideoTrimmer
              localVideoPath={postData.localVideoPath}
              videoUrl={postData.videoUrl}
              startSec={postVideoStartSec}
              endSec={postVideoEndSec}
              nativeDuration={postVideoNativeDuration}
              introImagePath={introImagePath}
              isCapturingFrame={isCapturingFrame}
              onChangeStartSec={handlePostVideoStartChange}
              onChangeEndSec={handlePostVideoEndChange}
              onSelectRange={(start, end) => {
                setPostVideoStartSec(start)
                setPostVideoEndSec(end)
              }}
              onLoadedNativeDuration={handleLoadedPostVideoDuration}
              onCaptureIntroFrame={handleCaptureIntroFrame}
              onClearIntroImage={() => {
                setIntroImagePath(null)
                setPreviewCardMode((prev) => (prev === 'intro' ? 'post' : prev))
              }}
            />
          )}

          {/* Danh sách bình luận với tính năng Kéo thả sắp xếp và Lọc */}
          <CommentList
            peakComments={peakComments}
            filteredComments={filteredComments}
            originalCommentsCount={originalComments.length}
            selectedCommentsCount={selectedCommentsCount}
            commentsWithMediaCount={commentsWithMediaCount}
            commentSearchKeyword={commentSearchKeyword}
            commentFilterTab={commentFilterTab}
            draggedCommentId={draggedCommentId}
            dragOverCommentId={dragOverCommentId}
            dropIndicatorPosition={dropIndicatorPosition}
            previewCardMode={previewCardMode}
            previewCommentId={previewCommentId}
            onChangeSearchKeyword={setCommentSearchKeyword}
            onChangeFilterTab={setCommentFilterTab}
            onSortByLikes={handleSortByLikes}
            onResetOriginalOrder={handleResetOriginalOrder}
            onSelectAllComments={handleSelectAllComments}
            onToggleComment={handleToggleComment}
            onUpdateCommentText={handleUpdateCommentText}
            onMoveComment={handleMoveComment}
            onPreviewComment={(id) => {
              setPreviewTab('layout')
              setPreviewCardMode('comment')
              setPreviewCommentId(id)
            }}
            onSelectCommentMeme={handleSelectCommentMeme}
            onClearCommentMeme={handleClearCommentMeme}
            onUpdateCommentMemeDuration={handleUpdateCommentMemeDuration}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
          />

          {/* Video Options & Action Button */}
          <RenderControls
            selectedVoice={selectedVoice}
            selectedRate={selectedRate}
            backgroundVideoPath={backgroundVideoPath}
            loading={loading}
            hasPostData={Boolean(postData)}
            selectedCommentsCount={selectedCommentsCount}
            lastOutputVideo={lastOutputVideo}
            onChangeVoice={setSelectedVoice}
            onChangeRate={setSelectedRate}
            onSelectBgVideo={handleSelectBgVideo}
            onClearBgVideo={handleClearBgVideo}
            onRunFullPipeline={handleRunFullPipeline}
            onOpenOutputFolder={handleOpenOutputFolder}
          />
        </div>

        {/* Right Column: 9:16 Vertical Preview */}
        <PreviewPane
          previewTab={previewTab}
          previewCardMode={previewCardMode}
          previewCommentId={previewCommentId}
          previewCommentOrder={previewCommentOrder}
          currentPreviewComment={currentPreviewComment || null}
          previewCommentImage={previewCommentImage || null}
          peakComments={peakComments}
          postData={postData}
          backgroundVideoPath={backgroundVideoPath}
          introImagePath={introImagePath}
          introImageFit={introImageFit}
          introImageScale={introImageScale}
          lastOutputVideo={lastOutputVideo}
          hasPostVideo={hasPostVideo}
          hasPostImages={hasPostImages}
          selectedPostImages={selectedPostImages}
          watermark={settings.watermark}
          onChangePreviewTab={setPreviewTab}
          onChangePreviewCardMode={setPreviewCardMode}
          onSelectPreviewCommentId={setPreviewCommentId}
          onChangeIntroImageFit={setIntroImageFit}
          onChangeIntroImageScale={setIntroImageScale}
        />
      </div>

      {/* Settings Modal */}
      <SettingsModal
        open={showSettings}
        settings={settings}
        settingsSavedMsg={settingsSavedMsg}
        threadsAuth={threadsAuth}
        updateState={updateState}
        checkingUpdate={checkingUpdate}
        updateCheckMsg={updateCheckMsg}
        onClose={() => setShowSettings(false)}
        onChangeSettings={setSettings}
        onSelectOutputDir={handleSelectOutputDir}
        onSelectCustomFfmpeg={handleSelectCustomFfmpeg}
        onThreadsLogin={handleThreadsLogin}
        onThreadsLogout={handleThreadsLogout}
        onManualCheckUpdate={handleManualCheckUpdate}
        onDownloadUpdate={handleDownloadUpdate}
        onInstallUpdate={handleInstallUpdate}
        onSave={handleSaveSettings}
      />
    </div>
  )
}

export default App
