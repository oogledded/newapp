import Hls from 'hls.js';

const STREAM_URL =
  'http://103.215.194.93:8282/hls/fortunetv/live/vmix_480.m3u8';

const video = document.getElementById('video');
const bufferingOverlay = document.getElementById('buffering');
const errorOverlay = document.getElementById('error');
const fullscreenBtn = document.getElementById('fullscreenBtn');

let hls;
let reconnectTimer;

const showBuffering = (show) => {
  bufferingOverlay.classList.toggle('hidden', !show);
};

const showError = (message) => {
  errorOverlay.textContent = message;
  errorOverlay.classList.remove('hidden');
};

const hideError = () => {
  errorOverlay.classList.add('hidden');
  errorOverlay.textContent = '';
};

const clearReconnectTimer = () => {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
};

const destroyPlayer = () => {
  clearReconnectTimer();

  if (hls) {
    hls.destroy();
    hls = null;
  }

  video.removeAttribute('src');
  video.load();
};

const scheduleReconnect = (reason = 'Stream interrupted. Reconnecting…') => {
  showError(reason);
  showBuffering(true);

  clearReconnectTimer();
  reconnectTimer = setTimeout(() => {
    startPlayer();
  }, 2000);
};

const playWithAutoplayFallback = async () => {
  try {
    await video.play();
    hideError();
  } catch {
    showError('Autoplay was blocked. Press play to start stream.');
  }
};

const initWithHlsJs = () => {
  hls = new Hls({
    lowLatencyMode: true,
    backBufferLength: 30
  });

  hls.loadSource(STREAM_URL);
  hls.attachMedia(video);

  hls.on(Hls.Events.MANIFEST_PARSED, () => {
    playWithAutoplayFallback();
  });

  hls.on(Hls.Events.BUFFER_STALLED, () => {
    showBuffering(true);
  });

  hls.on(Hls.Events.FRAG_BUFFERED, () => {
    showBuffering(false);
  });

  hls.on(Hls.Events.ERROR, (_event, data) => {
    if (data.fatal) {
      destroyPlayer();
      scheduleReconnect('Playback error. Reconnecting…');
    }
  });
};

const initWithNativeHls = () => {
  video.src = STREAM_URL;

  video.addEventListener(
    'loadedmetadata',
    () => {
      playWithAutoplayFallback();
    },
    { once: true }
  );

  video.addEventListener('error', () => {
    destroyPlayer();
    scheduleReconnect('Network/media error. Reconnecting…');
  });
};

function startPlayer() {
  destroyPlayer();
  hideError();

  if (Hls.isSupported()) {
    initWithHlsJs();
    return;
  }

  if (video.canPlayType('application/vnd.apple.mpegurl')) {
    initWithNativeHls();
    return;
  }

  showError('HLS is not supported in this browser.');
}

video.addEventListener('waiting', () => showBuffering(true));
video.addEventListener('playing', () => showBuffering(false));
video.addEventListener('canplay', () => showBuffering(false));

fullscreenBtn.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await video.requestFullscreen();
    }
  } catch {
    showError('Fullscreen is not available in this browser context.');
  }
});

startPlayer();
