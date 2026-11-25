"use strict";

const audioPositions = new Map();
function renderAudioChapter({ publisher, id, work, extra, params }) {
  const tracks = work.voices.map(([id, name, mood, script]) => ({ id, name, mood, script }));
  const scene = AudioMedia.scenes[id];
  if (scene) tracks.unshift(scene);

  const track = tracks.find(item => item.id === params.get("dauys")) ?? tracks[0];
  if (Object.hasOwn(lessonAudioTitles, extra)) {
    return { content: audioStudyContent(track, work, extra) };
  }

  const source = "audio-" + id;
  const imageAlt = id === "qozha" ? "Қожа мен Жанар дойбы ойнап отырып әңгімелесіп отыр." : "";
  const initialDuration = AudioMedia.tracks[track.id]?.duration ?? 0;
  const initialPosition = Math.min(audioPositions.get(track.id) ?? 0, initialDuration);
  const firstCue = track.cues?.[0];

  return {
    content: `
      <div class="audio-stage" data-audio-stage>
        <figure class="audio-art">
          <div class="audio-image">
            <img src="./media/${safe(source)}.webp" alt="${safe(imageAlt)}" fetchpriority="high">
          </div>
          <figcaption class="audio-caption" data-audio-caption ${firstCue ? "" : "hidden"}>
            <strong class="audio-speaker" data-audio-speaker>${safe(firstCue?.[1] ?? "")}</strong>
            <span data-audio-line>${safe(firstCue?.[2] ?? "")}</span>
          </figcaption>
        </figure>
        <div class="audio-player">
          <div class="audio-info">
            <h2 data-audio-title>${safe(track.name)}</h2>
            <p class="audio-mood" data-audio-mood>${safe(track.mood)}</p>
            <p class="audio-kind" data-audio-kind>${audioTrackKind(track)}</p>
          </div>
          <audio preload="metadata" data-audio-source></audio>
          <div class="audio-progress">
            <div class="audio-waveform" data-audio-wave aria-hidden="true">${audioPeaks(track.id)}</div>
            <input class="audio-seek" data-audio-seek type="range" min="0" max="${initialDuration}"
              step="any" value="${initialPosition}" aria-label="Тыңдау орны" disabled
              aria-valuetext="${audioTime(initialPosition)} / ${audioTime(initialDuration)}">
            <div class="audio-times" aria-hidden="true">
              <span data-audio-elapsed>${audioTime(initialPosition)}</span>
              <span data-audio-duration>${audioTime(initialDuration)}</span>
            </div>
          </div>
          <div class="audio-transport" role="group" aria-label="Аудионы басқару">
            <button class="audio-skip" type="button" data-audio-skip="-10" aria-label="10 секунд артқа" disabled>
              ${icon("rewind")}<span aria-hidden="true">−10</span>
            </button>
            <button class="audio-play" type="button" data-audio-play aria-label="Ойнату" disabled>${icon("play")}</button>
            <button class="audio-skip" type="button" data-audio-skip="+10" aria-label="10 секунд алға" disabled>
              ${icon("forward")}<span aria-hidden="true">+10</span>
            </button>
          </div>
          <p class="audio-status sr-only" data-audio-status role="status"></p>
          ${tracks.length > 1 ? `
            <div class="audio-picker">
              <label for="audio-track">Жазба</label>
              <select id="audio-track" data-audio-track>
                ${tracks.map(option => `<option value="${safe(option.id)}" ${option === track ? "selected" : ""}>${safe(option.name)}</option>`).join("")}
              </select>
            </div>` : ""}
        </div>
      </div>`,
    mount(root) {
      return mountAudioPlayer(root, { publisher, id, tracks, track });
    }
  };
}

function audioTrackPath(publisher, id, trackId) {
  return workPath(publisher, id, "audio") + "?dauys=" + encodeURIComponent(trackId);
}

function audioTrackKind(track) {
  return track.cues ? "Шығармашылық диалог" : "Шығармашылық монолог";
}

function audioTime(seconds) {
  const whole = Math.floor(Math.max(0, seconds));
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

function audioPeaks(id) {
  return (AudioMedia.tracks[id]?.peaks ?? []).map(peak =>
    `<span class="audio-wave-bar" style="--peak:${peak}%"></span>`
  ).join("");
}

function audioStudyContent(track, work, page) {
  let body;
  if (page === "matin") {
    body = track.cues
      ? `<ol class="audio-script">${track.cues.map(([start, speaker, line]) => `
          <li>
            <span class="audio-script-time">${audioTime(start)}</span>
            <div><strong>${safe(speaker)}</strong><p>${safe(line)}</p></div>
          </li>`).join("")}</ol>`
      : `<p class="audio-script-prose">${safe(track.script)}</p>`;
  } else if (page === "suraq") {
    const questions = track.cues ? [
      "Қожа ертең үйге келгенде не істемек?",
      "Жанар Қожаға дойбыны мысалға келтіріп, не ұсынады?"
    ] : [
      "Кейіпкер не жайлы ой бөлісті?",
      "Оның көңіл күйі дауысынан қалай байқалды?"
    ];
    body = `<p>Жазбаны тыңдап, сұрақтарға жауап бер.</p>
      <ol class="audio-question-list">${questions.map(question => `<li>${safe(question)}</li>`).join("")}</ol>`;
  } else {
    body = `<p class="audio-task-prompt">${safe(work.ask)}</p>
      <p>Жауабыңды 2–3 сөйлеммен жаз. Жазбадан немесе шығармадан бір мысал келтір.</p>`;
  }

  return `<section class="audio-study" aria-labelledby="audio-study-title">
    <header class="audio-study-header">
      <h2 id="audio-study-title">${safe(track.name)}</h2>
      <p class="muted">${audioTrackKind(track)} · ${safe(track.mood)}</p>
    </header>
    ${body}
  </section>`;
}

function mountAudioPlayer(root, { publisher, id, tracks, track }) {
  const stage = root.querySelector("[data-audio-stage]");
  const element = name => stage.querySelector("[data-audio-" + name + "]");
  const audio = element("source");
  const seek = element("seek");
  const wave = element("wave");
  const play = element("play");
  const status = element("status");
  const caption = element("caption");
  const speaker = element("speaker");
  const line = element("line");
  const elapsed = element("elapsed");
  const total = element("duration");
  const skip = Array.from(stage.querySelectorAll("[data-audio-skip]"));
  const listeners = new AbortController();
  const on = (target, name, handler) => target.addEventListener(name, handler, { signal: listeners.signal });

  let currentTrack, duration, position, bars, playedBars, shownCue;
  let isSpeaking = false;
  let playRequest = 0;
  let failed = false;
  let sourceReady = false;
  let sourceRequest;
  let objectUrl;

  function showStatus(message) {
    status.textContent = message;
    status.classList.toggle("sr-only", !message);
  }

  function updatePlayback() {
    const running = !audio.paused && !audio.ended;
    const label = running ? "Тоқтата тұру" : "Ойнату";
    if (play.getAttribute("aria-label") === label) return;
    play.setAttribute("aria-label", label);
    play.innerHTML = icon(running ? "pause" : "play");
  }

  function updatePosition() {
    const fraction = duration ? position / duration : 0;
    const progress = fraction * 100;
    const barCount = Math.floor(fraction * bars.length);
    if (barCount !== playedBars) {
      bars.forEach((bar, index) => bar.classList.toggle("is-played", index < barCount));
      playedBars = barCount;
    }

    seek.max = duration;
    seek.value = position;
    seek.style.setProperty("--audio-played", progress + "%");
    const elapsedText = audioTime(position);
    const durationText = audioTime(duration);
    elapsed.textContent = elapsedText;
    total.textContent = durationText;
    seek.setAttribute("aria-valuetext", elapsedText + " / " + durationText);

    const canSeek = sourceReady && duration > 0 && !failed;
    play.disabled = !sourceReady && !failed;
    seek.disabled = !canSeek;
    skip.forEach(button => { button.disabled = !canSeek; });

    if (currentTrack.cues) {
      const index = currentTrack.cues.findLastIndex(([start]) => start <= position);
      const visibleCue = Math.max(0, index);
      if (shownCue !== visibleCue) {
        const [, name, text] = currentTrack.cues[visibleCue];
        speaker.textContent = name;
        line.textContent = text;
        shownCue = visibleCue;
      }
      caption.classList.toggle("is-speaking", isSpeaking && index >= 0);
    }
  }

  function seekTo(seconds) {
    position = Math.max(0, Math.min(seconds, duration));
    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) audio.currentTime = position;
    updatePosition();
  }

  function readPosition() {
    if (!sourceReady || audio.readyState < HTMLMediaElement.HAVE_METADATA) return;
    position = Math.max(0, Math.min(audio.currentTime, duration));
    updatePosition();
  }

  function storePosition() {
    if (!currentTrack) return;
    const seconds = audio.readyState >= HTMLMediaElement.HAVE_METADATA ? audio.currentTime : position;
    audioPositions.set(currentTrack.id, Math.max(0, Math.min(seconds, duration)));
  }

  function releaseSource() {
    sourceRequest?.abort();
    sourceRequest = undefined;
    sourceReady = false;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
    }
  }

  function attachSource(url) {
    sourceReady = true;
    audio.src = url;
    audio.load();
    showStatus("");
    updatePlayback();
    updatePosition();
  }

  async function loadTrack(nextTrack) {
    playRequest++;
    storePosition();
    releaseSource();
    currentTrack = nextTrack;
    duration = AudioMedia.tracks[nextTrack.id]?.duration ?? 0;
    position = Math.min(audioPositions.get(nextTrack.id) ?? 0, duration);
    failed = false;
    isSpeaking = false;
    playedBars = -1;
    shownCue = -1;

    element("title").textContent = nextTrack.name;
    element("mood").textContent = nextTrack.mood;
    element("kind").textContent = audioTrackKind(nextTrack);
    caption.hidden = !nextTrack.cues;
    caption.classList.remove("is-speaking");
    wave.innerHTML = audioPeaks(nextTrack.id);
    bars = Array.from(wave.children);

    const source = "./media/voice-" + encodeURIComponent(nextTrack.id) + ".mp3";
    if (location.protocol !== "http:" && location.protocol !== "https:") {
      attachSource(source);
      return true;
    }

    // The contained recording can seek even on static hosts that ignore byte ranges.
    const request = new AbortController();
    sourceRequest = request;
    showStatus("Аудио жүктеліп жатыр…");
    updatePlayback();
    updatePosition();
    try {
      const response = await fetch(source, { signal: request.signal });
      if (!response.ok) throw new Error("Audio download failed");
      const recording = await response.blob();
      if (request.signal.aborted) return false;
      if (!recording.size) throw new Error("Audio file is empty");
      const mp3 = recording.type === "audio/mpeg" ? recording : new Blob([recording], { type: "audio/mpeg" });
      objectUrl = URL.createObjectURL(mp3);
      attachSource(objectUrl);
      return true;
    } catch {
      if (!request.signal.aborted) showMediaError();
      return false;
    } finally {
      if (sourceRequest === request) sourceRequest = undefined;
    }
  }

  function showMediaError() {
    failed = true;
    isSpeaking = false;
    showStatus("Аудио ашылмады. Қайта ойнатып көр немесе мәтінін оқы.");
    updatePlayback();
    updatePosition();
  }

  async function togglePlayback() {
    if (!audio.paused && !failed) {
      playRequest++;
      audio.pause();
      updatePlayback();
      return;
    }

    if (failed) {
      const retryTrack = currentTrack;
      if (!await loadTrack(retryTrack) || currentTrack !== retryTrack) return;
    }
    if (!sourceReady) return;
    if (audio.ended || (duration > 0 && position >= duration)) seekTo(0);
    const request = ++playRequest;
    showStatus(audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA ? "Аудио жүктеліп жатыр…" : "");
    try {
      const playback = audio.play();
      updatePlayback();
      await playback;
    } catch (error) {
      if (request !== playRequest) return;
      if (audio.error) {
        showMediaError();
      } else {
        showStatus(error.name === "AbortError" ? "" : "Аудио ойнатылмады. Қайта басып көр.");
        updatePlayback();
      }
    }
  }

  on(play, "click", togglePlayback);
  for (const button of skip) {
    on(button, "click", () => seekTo(position + Number(button.dataset.audioSkip)));
  }
  on(seek, "input", () => seekTo(Number(seek.value)));
  on(seek, "keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const increment = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (increment === undefined) return;
    event.preventDefault();
    seekTo(position + increment);
  });

  const picker = element("track");
  if (picker) {
    on(picker, "change", () => {
      const selected = tracks.find(item => item.id === picker.value);
      if (!selected || selected === currentTrack) return;
      loadTrack(selected);
      history.replaceState(history.state, "", audioTrackPath(publisher, id, selected.id));
    });
  }

  on(audio, "loadedmetadata", () => {
    if (!sourceReady) return;
    if (Number.isFinite(audio.duration) && audio.duration > 0) duration = audio.duration;
    seekTo(position);
  });
  on(audio, "timeupdate", readPosition);
  on(audio, "seeked", readPosition);
  on(audio, "waiting", () => {
    if (audio.paused) return;
    isSpeaking = false;
    showStatus("Аудио жүктеліп жатыр…");
    updatePosition();
  });
  on(audio, "playing", () => {
    isSpeaking = true;
    showStatus("");
    updatePlayback();
    readPosition();
  });
  on(audio, "pause", pausePlayback);
  on(audio, "ended", pausePlayback);
  on(audio, "error", () => {
    if (sourceReady && audio.error) showMediaError();
  });

  function pausePlayback() {
    if (!audio.paused && !audio.ended) return;
    isSpeaking = false;
    if (sourceReady && !failed) showStatus("");
    updatePlayback();
    readPosition();
  }

  loadTrack(track);
  return () => {
    storePosition();
    playRequest++;
    listeners.abort();
    releaseSource();
  };
}
