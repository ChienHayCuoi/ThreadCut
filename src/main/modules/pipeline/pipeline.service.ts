import { join } from 'path'
import { mkdirSync, existsSync } from 'fs'
import { TtsService } from '../tts/tts.service'
import { CardRendererService } from '../card/card.service'
import { VideoRendererService } from '../video/video.service'
import { SettingsService } from '../settings/settings.service'
import { FullPipelineParams, VideoJobProgress } from '../../../shared/types'

export class PipelineOrchestratorService {
  constructor(
    private readonly settingsService: SettingsService,
    private readonly cardRenderer: CardRendererService,
    private readonly ttsService: TtsService
  ) {}

  async runFullPipeline(
    params: FullPipelineParams,
    onProgress: (progress: VideoJobProgress) => void
  ): Promise<string> {
    const currentSettings = this.settingsService.getSettings()
    const workDir = join(currentSettings.outputDir, `project_${Date.now()}`)
    if (!existsSync(workDir)) {
      mkdirSync(workDir, { recursive: true })
    }

    try {
      const post = params.post
      const selectedComments = (params.selectedComments || []).filter((c) => c.selected !== false)
      if (selectedComments.length === 0) {
        throw new Error('Vui lòng chọn ít nhất 1 bình luận để sản xuất video.')
      }

      const voice = params.voice || currentSettings.defaultTtsVoice
      const rate = params.rate || currentSettings.ttsRate || '+20%'

      // BƯỚC 1: Render ảnh Card giao diện Threads
      onProgress({
        step: 'rendering_cards',
        percent: 10,
        message: `Đang render ảnh giao diện thẻ Threads cho bài viết và ${selectedComments.length} bình luận...`
      })

      const hasPostVideo = Boolean(post.localVideoPath && existsSync(post.localVideoPath))
      const fallbackIdx =
        typeof post.selectedImageIndex === 'number' && post.selectedImageIndex >= 0
          ? post.selectedImageIndex
          : 0
      const selectedIndices =
        Array.isArray(post.selectedImageIndices) && post.selectedImageIndices.length > 0
          ? Array.from(
              new Set(
                post.selectedImageIndices.filter((idx) => typeof idx === 'number' && idx >= 0)
              )
            )
          : [fallbackIdx]

      const postLocalImages = !hasPostVideo
        ? selectedIndices
            .map(
              (idx) => post.localImagePaths?.[idx] || (idx === 0 ? post.localImagePath : undefined)
            )
            .filter((p): p is string => Boolean(p))
        : []
      const postImageUrls = !hasPostVideo
        ? selectedIndices
            .map((idx) => post.imageUrls?.[idx] || (idx === 0 ? post.imageUrl : undefined))
            .filter((u): u is string => Boolean(u))
        : []

      const postLocalImage =
        postLocalImages[0] ||
        (!hasPostVideo ? post.localImagePath || post.localImagePaths?.[0] : undefined)
      const postImageUrl =
        postImageUrls[0] || (!hasPostVideo ? post.imageUrl || post.imageUrls?.[0] : undefined)

      const postCardPath = join(workDir, 'card_post.png')
      await this.cardRenderer.renderThreadsCard(
        {
          author: post.author.username,
          avatarUrl: post.author.avatarUrl,
          text: post.text,
          likesCount: post.likesCount,
          isPost: true,
          imageUrl: postImageUrl,
          imageUrls: postImageUrls,
          localImagePath: postLocalImage,
          localImagePaths: postLocalImages,
          hasVideo: hasPostVideo
        },
        postCardPath
      )

      const commentCardPaths: string[] = []
      for (let i = 0; i < selectedComments.length; i++) {
        const c = selectedComments[i]
        const cPath = join(workDir, `card_comment_${i + 1}.png`)
        await this.cardRenderer.renderThreadsCard(
          {
            author: c.author.username,
            avatarUrl: c.author.avatarUrl,
            text: c.text,
            likesCount: c.likesCount,
            isPost: false,
            imageUrl: c.imageUrl || (c.mediaUrls && c.mediaUrls[0]),
            localImagePath: c.localImagePath
          },
          cPath
        )
        commentCardPaths.push(cPath)
      }

      // BƯỚC 2: Sinh giọng đọc TTS & lấy word timestamps
      onProgress({
        step: 'generating_tts',
        percent: 25,
        message: `Đang sinh giọng đọc AI (${voice}) và bóc tách nhịp chữ...`
      })

      const segments = await this.ttsService.generateBatchSpeech(
        { id: post.id, author: post.author.username, text: post.text },
        selectedComments.map((c) => ({ id: c.id, author: c.author.username, text: c.text })),
        voice,
        workDir,
        (current, total, label) => {
          onProgress({
            step: 'generating_tts',
            percent: 25 + Math.round((current / total) * 20),
            message: `${label} (${current}/${total})`
          })
        },
        rate
      )

      // Gắn ảnh Card vào từng segment tương ứng
      segments[0].cardImagePath = postCardPath
      if (hasPostVideo) {
        segments[0].mediaVideoPath = post.localVideoPath
        console.log(
          `[Pipeline] Đã gắn video bài viết (${post.localVideoPath}) vào segment bài viết gốc`
        )
      }
      if (postLocalImage && existsSync(postLocalImage)) {
        segments[0].mediaImagePath = postLocalImage
      }
      for (let i = 0; i < commentCardPaths.length; i++) {
        if (segments[i + 1]) {
          segments[i + 1].cardImagePath = commentCardPaths[i]
          if (
            selectedComments[i].localImagePath &&
            existsSync(selectedComments[i].localImagePath!)
          ) {
            segments[i + 1].mediaImagePath = selectedComments[i].localImagePath
          }
          if (selectedComments[i].memeVideoPath && existsSync(selectedComments[i].memeVideoPath!)) {
            segments[i + 1].memeVideoPath = selectedComments[i].memeVideoPath
            segments[i + 1].memeDurationSec = selectedComments[i].memeDurationSec
          }
        }
      }

      // BƯỚC 3: Dựng Video 9:16 bằng FFmpeg
      onProgress({
        step: 'rendering_video',
        percent: 50,
        message: 'Đang ghép Video 9:16 (Template + Audio + Card + Phụ đề karaoke nhảy chữ)...'
      })

      const videoRenderer = new VideoRendererService(currentSettings.customFfmpegPath)
      const outputVideoPath = join(currentSettings.outputDir, `ThreadCut_${Date.now()}_9x16.mp4`)

      await videoRenderer.renderFullVideo(
        segments,
        params.template,
        outputVideoPath,
        (prog) => onProgress(prog),
        params.postVideoDurationSec,
        params.postVideoStartSec,
        currentSettings.watermark,
        params.introImagePath,
        params.introImageFit,
        params.introImageScale
      )

      onProgress({
        step: 'completed',
        percent: 100,
        message: 'Sản xuất video thành công!',
        outputFilePath: outputVideoPath
      })

      return outputVideoPath
    } catch (err: unknown) {
      console.error('[Pipeline] Lỗi trong quá trình render video:', err)
      const errorMessage = err instanceof Error ? err.message : String(err)
      onProgress({
        step: 'error',
        percent: 100,
        message: `Đã xảy ra lỗi: ${errorMessage}`
      })
      throw err
    }
  }
}
