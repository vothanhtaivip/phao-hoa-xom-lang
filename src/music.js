// Real Music Player using Official YouTube IFrame API + Local MP3/Audio Support

export const MUSIC_TRACKS = [
  {
    id: 'happy-new-year',
    title: 'Happy New Year — ABBA',
    subtitle: 'Official Music Video',
    youtubeId: '3Uo0JAUWijM',
    fallbackYoutubeId: 'jq-Pgs4eW0o',
  },
  {
    id: 'van-su-nhu-y',
    title: 'Vạn Sự Như Ý — Trúc Nhân',
    subtitle: 'Official MV',
    youtubeId: 'hjYOanJelUs',
  },
  {
    id: 'tet-dong-day',
    title: 'Tết Đong Đầy — Kay Trần x Nguyễn Khoa',
    subtitle: 'Official MV',
    youtubeId: 'gOtfJ151ue4',
  },
  {
    id: 'ngay-tet-que-em-gala',
    title: 'Ngày Tết Quê Em — Gala Nhạc Việt',
    subtitle: 'Nhạc Xuân Rộn Ràng',
    youtubeId: 'LHgW5aLP82w',
  },
  {
    id: 'ngay-tet-que-em-pmc',
    title: 'Ngày Tết Quê Em — Phương Mỹ Chi',
    subtitle: 'Nhạc Xuân Quê Hương',
    youtubeId: 'a254T5_edmA',
  },
  {
    id: 'off',
    title: 'Tắt Nhạc Nền',
    subtitle: 'Chỉ nghe tiếng pháo & đêm xóm làng',
    isOff: true,
  },
];

export function extractYouTubeId(input) {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m) return m[1];
  }
  return null;
}

export class MusicPlayer {
  constructor() {
    this.tracks = [...MUSIC_TRACKS];
    this.currentIdx = 0;
    this.volume = 0.48;
    this.isMuted = false;
    this.isPlaying = false;

    this._ytPlayer = null;
    this._ytReady = false;
    this._pendingVideoId = null;

    this._audioEl = new Audio();
    this._audioEl.loop = true;
    this._audioEl.volume = this.volume;

    this.onChange = null;
    this.onError = null;

    this._initYouTubeAPI();
  }

  _initYouTubeAPI() {
    // Create subtle off-corner container (must be >=200x120 so YouTube allows playback)
    let host = document.getElementById('yt-music-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'yt-music-host';
      host.style.cssText =
        'position:fixed;bottom:0;right:0;width:220px;height:124px;opacity:0.001;pointer-events:none;z-index:-1;overflow:hidden;';
      const inner = document.createElement('div');
      inner.id = 'yt-music-iframe';
      host.appendChild(inner);
      document.body.appendChild(host);
    }

    const createPlayer = () => {
      if (this._ytPlayer || !window.YT || !window.YT.Player) return;
      this._ytPlayer = new window.YT.Player('yt-music-iframe', {
        width: '220',
        height: '124',
        videoId: this.tracks[0].youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            this._ytReady = true;
            this._ytPlayer.setVolume(Math.round(this.volume * 100));
            if (this.isMuted) this._ytPlayer.mute();
            if (this._pendingVideoId) {
              const id = this._pendingVideoId;
              this._pendingVideoId = null;
              this._playYouTubeId(id);
            }
          },
          onStateChange: (e) => {
            // Auto-loop when video ends (YT.PlayerState.ENDED === 0)
            if (e.data === 0 && this.isPlaying) {
              this._ytPlayer.seekTo(0);
              this._ytPlayer.playVideo();
            }
          },
          onError: () => {
            const cur = this.getCurrentTrack();
            if (cur && cur.fallbackYoutubeId && cur.youtubeId !== cur.fallbackYoutubeId) {
              cur.youtubeId = cur.fallbackYoutubeId;
              this._playYouTubeId(cur.youtubeId);
            } else if (this.onError) {
              this.onError(`Video "${cur?.title}" bị YouTube hạn chế nhúng — hãy thử bài khác hoặc tải MP3!`);
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prev) prev();
        createPlayer();
      };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
    }
  }

  _playYouTubeId(videoId) {
    if (!this._ytReady || !this._ytPlayer) {
      this._pendingVideoId = videoId;
      return;
    }
    try {
      this._ytPlayer.loadVideoById({ videoId, startSeconds: 0 });
      this._ytPlayer.setVolume(Math.round(this.volume * 100));
      if (this.isMuted) {
        this._ytPlayer.mute();
      } else {
        this._ytPlayer.unMute();
      }
      this._ytPlayer.playVideo();
    } catch {
      // Ignore transient YT player states
    }
  }

  getCurrentTrack() {
    return this.tracks[this.currentIdx];
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    this._audioEl.volume = this.isMuted ? 0 : this.volume;
    if (this._ytReady && this._ytPlayer) {
      try {
        this._ytPlayer.setVolume(Math.round(this.volume * 100));
      } catch {}
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this._audioEl.volume = this.isMuted ? 0 : this.volume;
    if (this._ytReady && this._ytPlayer) {
      try {
        if (this.isMuted) this._ytPlayer.mute();
        else this._ytPlayer.unMute();
      } catch {}
    }
    if (this.onChange) this.onChange(this.getCurrentTrack());
    return this.isMuted;
  }

  selectTrack(index) {
    this.stop();
    this.currentIdx = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    const track = this.getCurrentTrack();
    if (!track.isOff) {
      this.play();
    }
    if (this.onChange) this.onChange(track);
    return track;
  }

  nextTrack() {
    return this.selectTrack(this.currentIdx + 1);
  }

  prevTrack() {
    return this.selectTrack(this.currentIdx - 1);
  }

  addLocalFile(file) {
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    const customTrack = {
      id: 'local-' + Date.now(),
      title: cleanName,
      subtitle: 'Nhạc MP3 từ máy',
      localUrl: url,
    };
    const insertIdx = this.tracks.length - 1;
    this.tracks.splice(insertIdx, 0, customTrack);
    return this.selectTrack(insertIdx);
  }

  addYouTubeUrl(urlOrId, customTitle = '') {
    const id = extractYouTubeId(urlOrId);
    if (!id) return null;
    const customTrack = {
      id: 'yt-' + Date.now(),
      title: customTitle || `YouTube (${id})`,
      subtitle: 'Nhạc YouTube tùy chọn',
      youtubeId: id,
    };
    const insertIdx = this.tracks.length - 1;
    this.tracks.splice(insertIdx, 0, customTrack);
    return this.selectTrack(insertIdx);
  }

  play() {
    const track = this.getCurrentTrack();
    if (!track || track.isOff) return;
    this.isPlaying = true;

    if (track.localUrl) {
      if (this._ytReady && this._ytPlayer) {
        try { this._ytPlayer.pauseVideo(); } catch {}
      }
      this._audioEl.src = track.localUrl;
      this._audioEl.volume = this.isMuted ? 0 : this.volume;
      this._audioEl.play().catch(() => {});
    } else if (track.youtubeId) {
      this._audioEl.pause();
      this._playYouTubeId(track.youtubeId);
    }
  }

  stop() {
    this.isPlaying = false;
    this._pendingVideoId = null;
    this._audioEl.pause();
    if (this._ytReady && this._ytPlayer) {
      try { this._ytPlayer.pauseVideo(); } catch {}
    }
  }
}
