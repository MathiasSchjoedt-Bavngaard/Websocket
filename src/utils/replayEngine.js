// Timing-aware offline replay controller.
// Defaults strictly to INBOUND (Server -> Client) ONLY so zero traffic is sent to real servers by accident.

/**
 * Create a cancellable replay controller for a validated session's frames.
 */
export function createReplayController({
  frames = [],
  speed = 1,
  includeOutbound = false,
  onEmitFrame,
  onProgress,
  onComplete,
} = {}) {
  const playable = frames.filter((f) =>
    includeOutbound ? f.direction === "receive" || f.direction === "send" : f.direction === "receive"
  );

  let index = 0;
  let timer = null;
  let running = false;

  const clearPendingTimer = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const emitOne = () => {
    if (index >= playable.length) {
      running = false;
      clearPendingTimer();
      onComplete?.();
      return false;
    }
    const frame = playable[index];
    index += 1;
    onEmitFrame?.(frame, index, playable.length);
    onProgress?.(index, playable.length);
    if (index >= playable.length) {
      running = false;
      clearPendingTimer();
      onComplete?.();
      return false;
    }
    return true;
  };

  const scheduleNext = () => {
    if (!running || index >= playable.length) return;
    const prevOffset = index > 0 ? playable[index - 1].offsetMs : 0;
    const nextOffset = playable[index].offsetMs;
    const rawDelta = Math.max(0, nextOffset - prevOffset);
    const delayMs = speed === 0 ? 0 : Math.min(30_000, Math.round(rawDelta / Math.max(0.1, speed)));

    timer = setTimeout(() => {
      timer = null;
      if (!running) return;
      if (emitOne()) {
        scheduleNext();
      }
    }, delayMs);
  };

  return {
    get totalFrames() {
      return playable.length;
    },
    get currentIndex() {
      return index;
    },
    play() {
      if (running || playable.length === 0) return;
      running = true;
      if (index === 0) {
        if (emitOne()) scheduleNext();
      } else {
        scheduleNext();
      }
    },
    pause() {
      running = false;
      clearPendingTimer();
    },
    step() {
      running = false;
      clearPendingTimer();
      emitOne();
    },
    stop() {
      running = false;
      clearPendingTimer();
      index = 0;
      onProgress?.(0, playable.length);
    },
  };
}
