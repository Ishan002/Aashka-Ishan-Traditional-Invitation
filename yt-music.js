// Plays "Kudmayi" (official Saregama upload) through a hidden YouTube player.
// Falls back to the bundled music.mp3 if YouTube can't load.
(function () {
  const VIDEO_ID = "3qpxJEp4Ec4";
  const START_AT = 21; // seconds
  const audio = document.getElementById("music");
  if (!audio) return;

  const nativePlay = audio.play.bind(audio);
  const nativePause = audio.pause.bind(audio);
  let player = null, ready = false, failed = false, wantPlay = false, usingYT = true;

  const holder = document.createElement("div");
  holder.id = "ytMusic";
  holder.style.cssText = "position:fixed;left:-9999px;bottom:0;width:200px;height:120px;opacity:0;pointer-events:none;";
  document.body.appendChild(holder);

  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  tag.onerror = () => { failed = true; };
  document.head.appendChild(tag);

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player("ytMusic", {
      videoId: VIDEO_ID,
      playerVars: { autoplay: 0, controls: 0, start: START_AT, playsinline: 1, rel: 0 },
      events: {
        onReady: () => { ready = true; player.setVolume(100); if (wantPlay && usingYT) player.playVideo(); },
        onError: () => { failed = true; if (wantPlay) fallback(); },
        onStateChange: (e) => {
          // only one song at a time: YouTube playing => local file stops
          if (e.data === 0) { player.seekTo(START_AT, true); player.playVideo(); return; } // loop back to the chosen line
          if (e.data === 1) { if (usingYT && wantPlay) nativePause(); else player.pauseVideo(); }
        }
      }
    });
  };

  function fallback() {
    usingYT = false;
    try { if (player && player.stopVideo) player.stopVideo(); } catch (e) {}
    try { audio.currentTime = 10; } catch (e) {}
    return nativePlay();
  }

  audio.play = function () {
    wantPlay = true;
    if (!usingYT || failed) return fallback();
    if (ready) { player.unMute(); player.playVideo(); }
    // if YouTube hasn't loaded after 4s, use the local file
    setTimeout(() => {
      if (usingYT && (!ready || (player.getPlayerState && player.getPlayerState() !== 1))) {
        if ((!ready || failed) && !(player && player.getPlayerState && player.getPlayerState() === 1)) fallback();
      }
    }, 4000);
    return Promise.resolve();
  };

  audio.pause = function () {
    wantPlay = false;
    if (usingYT && ready) player.pauseVideo();
    nativePause();
  };

  Object.defineProperty(audio, "paused", {
    get() {
      if (usingYT && ready && player.getPlayerState) return player.getPlayerState() !== 1;
      return HTMLMediaElement.prototype.__lookupGetter__("paused").call(audio);
    }
  });

  // script.js sets currentTime = 10 for the old track; ignore it while YouTube is in use
  const ctDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "currentTime");
  Object.defineProperty(audio, "currentTime", {
    get() { return ctDesc.get.call(audio); },
    set(v) { if (!usingYT) ctDesc.set.call(audio, v); }
  });
})();
