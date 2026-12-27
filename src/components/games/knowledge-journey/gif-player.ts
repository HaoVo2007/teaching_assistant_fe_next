type Animation = {
  decoder?: ImageDecoder
  frame?: VideoFrame
  index: number
  count: number
  busy: boolean
  nextFrameAt: number
}

// Canvas draws the first GIF image by default. Use the browser's decoder when
// available, holding only the current frame of each GIF displayed in the scene.
export class GifPlayer {
  private animations = new Map<string, Animation>()
  private disposed = false

  private async prepare(source: string, animation: Animation) {
    try {
      const response = await fetch(source, { signal: AbortSignal.timeout(4000) })
      if (!response.ok) return
      const data = await response.arrayBuffer()
      if (this.disposed) return
      animation.decoder = new ImageDecoder({ data, type: "image/gif", preferAnimation: true })
      await animation.decoder.tracks.ready
      animation.count = animation.decoder.tracks.selectedTrack?.frameCount ?? 0
      if (animation.count <= 1) {
        animation.decoder.close()
        animation.decoder = undefined
      }
    } catch {
      animation.decoder?.close()
      animation.decoder = undefined
    }
  }

  frame(source: string, now: number) {
    if (this.disposed || typeof ImageDecoder === "undefined") return
    let animation = this.animations.get(source)
    if (!animation) {
      animation = { index: 0, count: 0, busy: false, nextFrameAt: 0 }
      this.animations.set(source, animation)
      void this.prepare(source, animation)
    }
    const { decoder } = animation
    if (decoder && animation.count > 1 && !animation.busy && now >= animation.nextFrameAt) {
      this.decode(animation, decoder)
    }
    return animation.frame
  }

  private decode(animation: Animation, decoder: ImageDecoder) {
    animation.busy = true
    void decoder.decode({ frameIndex: animation.index }).then(({ image }) => {
      if (this.disposed) {
        image.close()
        return
      }
      animation.frame?.close()
      animation.frame = image
      animation.index = (animation.index + 1) % animation.count
      animation.nextFrameAt = performance.now() + Math.max(20, (image.duration ?? 40_000) / 1000)
    }).catch(() => {
      if (!this.disposed) decoder.close()
      animation.decoder = undefined
    }).finally(() => { animation.busy = false })
  }

  dispose() {
    this.disposed = true
    for (const animation of this.animations.values()) {
      animation.frame?.close()
      animation.decoder?.close()
      animation.decoder = undefined
    }
    this.animations.clear()
  }
}
