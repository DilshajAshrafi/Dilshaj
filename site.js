    const themePreferenceKey = "dilshaj-portfolio-theme";
    const themeToggle = document.querySelector("#theme-toggle");
    const themeToggleLabel = themeToggle.querySelector(".theme-toggle-label");
    const themeToggleIcon = themeToggle.querySelector(".theme-toggle-icon");
    const themeStatus = document.querySelector("#theme-status");
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');

    let themeAccentColor = "#38BDF8";
    let themeAccentRgb = "56,189,248";
    let themePrimaryTextRgb = "248,250,252";
    function updateTheme(theme, announce, persist) {
      const isLight = theme === "light";
      document.documentElement.dataset.theme = isLight ? "light" : "dark";
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.setAttribute("aria-label", `Switch to ${isLight ? "night" : "day"} mode`);
      themeToggle.title = `Switch to ${isLight ? "night" : "day"} mode`;
      themeToggleLabel.textContent = `${isLight ? "NIGHT" : "DAY"} MODE`;
      themeToggleIcon.textContent = isLight ? "☾" : "☀";
      themeColorMeta.content = isLight ? "#F8FAFC" : "#0B1120";
      const themeStyles = getComputedStyle(document.documentElement);
      themeAccentColor = themeStyles.getPropertyValue("--accent").trim();
      themeAccentRgb = themeStyles.getPropertyValue("--accent-rgb").trim();
      themePrimaryTextRgb = themeStyles.getPropertyValue("--primary-text-rgb").trim();
      if (persist !== false) {
        try {
          window.localStorage.setItem(themePreferenceKey, isLight ? "light" : "dark");
        } catch (error) {
          console.warn("Theme preference could not be saved:", error);
        }
      }
      if (announce) themeStatus.textContent = `${isLight ? "Day" : "Night"} mode enabled.`;
    }

    themeToggle.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      const switchingToDark = nextTheme === "dark";
      document.documentElement.dataset.themeTransition = switchingToDark ? "sunset" : "moonset";
      themeToggle.disabled = true;
      window.setTimeout(() => {
        updateTheme(nextTheme, true);
        updateStarfieldPlayback();
        document.documentElement.dataset.themeTransition = switchingToDark ? "night" : "sunrise";
        window.setTimeout(() => {
          delete document.documentElement.dataset.themeTransition;
          themeToggle.disabled = false;
        }, 1000);
      }, 1000);
    });
    updateTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark", false, false);

    const canvas = document.querySelector("#starfield");
    const context = canvas ? canvas.getContext("2d") : null;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dataSaver = Boolean(navigator.connection && navigator.connection.saveData);
    const hardwareLite = window.matchMedia("(pointer: coarse)").matches
      || dataSaver
      || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
      || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4);
    const experienceKey = "dilshaj-portfolio-experience";
    let experience = { motion: "auto", text: "normal", contrast: "normal" };
    try {
      const saved = JSON.parse(window.localStorage.getItem(experienceKey) || "{}");
      if (["auto", "light", "high"].includes(saved.motion)) experience.motion = saved.motion;
      if (["normal", "large"].includes(saved.text)) experience.text = saved.text;
      if (["normal", "high"].includes(saved.contrast)) experience.contrast = saved.contrast;
    } catch (error) {
      console.warn("Experience settings could not be read:", error);
    }
    let performanceLite = experience.motion === "light" || (experience.motion === "auto" && hardwareLite);
    let motionLimited = prefersReducedMotion || experience.motion === "light";
    document.documentElement.classList.toggle("performance-lite", performanceLite);
    document.documentElement.classList.toggle("user-reduced-motion", experience.motion === "light");
    document.documentElement.classList.toggle("user-large-text", experience.text === "large");
    document.documentElement.classList.toggle("user-high-contrast", experience.contrast === "high");
    const fullscreenToggle = document.querySelector("#fullscreen-toggle");
    const fullscreenLabel = document.querySelector("#fullscreen-label");
    const fullscreenStatus = document.querySelector("#fullscreen-status");
    const entryScreen = document.querySelector("#entry-screen");
    const enterImmersive = document.querySelector("#enter-immersive");
    const enterWithSound = document.querySelector("#enter-with-sound");
    const enterSilent = document.querySelector("#enter-silent");
    const entryStatus = document.querySelector("#entry-status");
    const musicToggle = document.querySelector("#music-toggle");
    const musicLabel = document.querySelector("#music-label");
    const musicStatus = document.querySelector("#music-status");
    const musicVolumeDown = document.querySelector("#music-volume-down");
    const musicVolumeUp = document.querySelector("#music-volume-up");
    const musicVolumeSlider = document.querySelector("#music-volume-slider");
    const musicVolumeValue = document.querySelector("#music-volume-value");
    const entryVolume = document.querySelector("#entry-volume");
    const backgroundMusic = document.querySelector("#background-music");
    const musicPreferenceKey = "dilshaj-portfolio-music";
    const musicVolumePreferenceKey = "dilshaj-portfolio-volume";
    let savedMusicPreference = null;
    let savedMusicVolume = 100;
    try {
      savedMusicPreference = window.localStorage.getItem(musicPreferenceKey);
      const storedVolume = window.localStorage.getItem(musicVolumePreferenceKey);
      if (storedVolume !== null && Number.isFinite(Number(storedVolume))) {
        savedMusicVolume = Math.max(0, Math.min(100, Number(storedVolume)));
      }
    } catch (error) {
      console.warn("Saved audio settings could not be read:", error);
    }
    function saveMusicPreference(preference) {
      try {
        window.localStorage.setItem(musicPreferenceKey, preference);
      } catch (error) {
        console.warn("Music preference could not be saved:", error);
      }
    }
    function saveMusicVolume(volume) {
      try {
        window.localStorage.setItem(musicVolumePreferenceKey, String(volume));
      } catch (error) {
        console.warn("Music volume could not be saved:", error);
      }
    }
    function dismissEntryScreen() {
      if (!entryScreen || !entryScreen.open || entryScreen.classList.contains("is-exiting")) return;
      document.body.classList.add("site-entered");
      entryScreen.classList.add("is-exiting");
      window.setTimeout(() => {
        entryScreen.close();
        entryScreen.classList.remove("is-exiting");
      }, prefersReducedMotion ? 0 : 380);
    }
    const musicTimeKey = "dilshaj-portfolio-music-time";
    if (backgroundMusic) {
      backgroundMusic.volume = savedMusicVolume / 100;
      try {
        const savedTime = Number(window.sessionStorage.getItem(musicTimeKey));
        if (Number.isFinite(savedTime) && savedTime > 0) {
          backgroundMusic.addEventListener("loadedmetadata", () => { try { backgroundMusic.currentTime = savedTime; } catch {} }, { once: true });
        }
      } catch {}
      window.addEventListener("pagehide", () => {
        try { window.sessionStorage.setItem(musicTimeKey, String(backgroundMusic.currentTime || 0)); } catch {}
      });
    }
    function updateMusicToggle() {
      if (!musicToggle || !backgroundMusic) return;
      const isPlaying = !backgroundMusic.paused && backgroundMusic.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && !backgroundMusic.ended;
      const musicLabelText = isPlaying ? (backgroundMusic.volume === 0 ? "MUSIC: MUTED" : "MUSIC: ON") : "MUSIC: OFF";
      musicToggle.setAttribute("aria-pressed", String(isPlaying));
      musicToggle.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
      if (musicLabel) musicLabel.textContent = musicLabelText;
    }
    function updateMusicVolume(volume, persist) {
      if (!backgroundMusic) return;
      const level = Math.max(0, Math.min(100, Math.round(Number(volume) / 5) * 5));
      backgroundMusic.volume = level / 100;
      if (musicVolumeSlider) {
        musicVolumeSlider.value = String(level);
        musicVolumeSlider.setAttribute("aria-valuetext", `${level}%`);
      }
      if (musicVolumeValue) musicVolumeValue.textContent = `${level}%`;
      if (entryVolume) entryVolume.textContent = `LEVEL / ${level}%`;
      if (musicVolumeDown) musicVolumeDown.disabled = level === 0;
      if (musicVolumeUp) musicVolumeUp.disabled = level === 100;
      if (persist) saveMusicVolume(level);
      updateMusicToggle();
    }
    if (musicVolumeSlider) {
      musicVolumeSlider.addEventListener("input", () => updateMusicVolume(musicVolumeSlider.value, false));
      musicVolumeSlider.addEventListener("change", () => saveMusicVolume(Number(musicVolumeSlider.value)));
      musicVolumeDown?.addEventListener("click", () => updateMusicVolume(Number(musicVolumeSlider.value) - 10, true));
      musicVolumeUp?.addEventListener("click", () => updateMusicVolume(Number(musicVolumeSlider.value) + 10, true));
    }
    updateMusicVolume(savedMusicVolume, false);
    let startBackgroundMusic = () => {};
    const supportsBackgroundMusic = backgroundMusic && Array.from(backgroundMusic.querySelectorAll("source"))
      .some((source) => Boolean(backgroundMusic.canPlayType(source.type)));
    if (backgroundMusic && !supportsBackgroundMusic) {
      if (musicToggle) musicToggle.disabled = true;
      if (musicLabel) musicLabel.textContent = "MUSIC UNAVAILABLE";
      if (musicStatus) musicStatus.textContent = "This browser cannot play the supplied audio formats.";
      if (musicVolumeSlider) musicVolumeSlider.disabled = true;
      if (musicVolumeDown) musicVolumeDown.disabled = true;
      if (musicVolumeUp) musicVolumeUp.disabled = true;
      if (enterWithSound) enterWithSound.disabled = true;
      if (enterImmersive) enterImmersive.disabled = true;
      if (entryStatus) entryStatus.textContent = "This browser cannot play the supplied audio formats. You can still enter silently.";
    } else if (backgroundMusic) {
      backgroundMusic.addEventListener("playing", () => {
        if (musicStatus) musicStatus.textContent = "";
        updateMusicToggle();
      });
      backgroundMusic.addEventListener("waiting", () => {
        if (musicStatus) musicStatus.textContent = "Loading background music...";
      });
      backgroundMusic.addEventListener("pause", () => {
        if (musicStatus) musicStatus.textContent = "";
        updateMusicToggle();
      });
      backgroundMusic.addEventListener("error", () => {
        if (musicStatus) musicStatus.textContent = "The audio file could not be loaded or decoded.";
        updateMusicToggle();
      });
      startBackgroundMusic = function(isAutoplay) {
        if (musicStatus) musicStatus.textContent = "Loading background music...";
        backgroundMusic.play().then(() => {
          if (musicStatus) musicStatus.textContent = "";
          updateMusicToggle();
        }).catch((error) => {
          if (error.name === "AbortError" && backgroundMusic.paused) {
            updateMusicToggle();
            return;
          }
          if (error.name === "NotAllowedError") {
            if (musicStatus) musicStatus.textContent = isAutoplay
              ? "Autoplay was blocked. Click the music control to start playback."
              : "The browser blocked playback. Check the site's audio permission.";
            updateMusicToggle();
            return;
          }
          if (musicStatus) musicStatus.textContent = "Music could not start. Check that the audio file is available and supported.";
          console.error("Background music playback failed:", error);
          updateMusicToggle();
        });
      }
      if (musicToggle) musicToggle.addEventListener("click", () => {
        if (musicStatus) musicStatus.textContent = "";
        if (musicToggle.getAttribute("aria-pressed") === "true") {
          saveMusicPreference("silent");
          backgroundMusic.pause();
        } else {
          saveMusicPreference("sound");
          startBackgroundMusic(false);
        }
      });
      updateMusicToggle();
      if (savedMusicPreference === "sound" && dataSaver) {
        if (musicStatus) musicStatus.textContent = "Data saver is on. Press the music control to play.";
      } else if (savedMusicPreference === "sound") {
        startBackgroundMusic(true);
      }
    }
    let uiAudioContext = null;
    function playUiChime(kind = "tap") {
      if (performanceLite || motionLimited || prefersReducedMotion) return;
      let allowChime = false;
      try { allowChime = window.localStorage.getItem(musicPreferenceKey) === "sound"; } catch {}
      if (!allowChime) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (typeof AudioCtx !== "function") return;
      try {
        if (!uiAudioContext) uiAudioContext = new AudioCtx();
        if (uiAudioContext.state === "suspended" && typeof uiAudioContext.resume === "function") {
          uiAudioContext.resume().catch(() => {});
        }
        const now = uiAudioContext.currentTime;
        const osc = uiAudioContext.createOscillator();
        const gain = uiAudioContext.createGain();
        osc.type = "sine";
        const freq = kind === "open" ? 660 : kind === "send" ? 740 : 520;
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.08);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        osc.connect(gain);
        gain.connect(uiAudioContext.destination);
        osc.start(now);
        osc.stop(now + 0.11);
      } catch {}
    }
    document.querySelectorAll(".nav-links a, .footer-page-links a").forEach((link) => {
      link.addEventListener("click", () => playUiChime("tap"));
    });
    if (entryScreen) {
      enterWithSound.addEventListener("click", () => {
      saveMusicPreference("sound");
      startBackgroundMusic(false);
      dismissEntryScreen();
    });
    enterImmersive.addEventListener("click", () => {
      saveMusicPreference("sound");
      startBackgroundMusic(false);
      if (!document.fullscreenEnabled || typeof document.documentElement.requestFullscreen !== "function") {
        fullscreenStatus.textContent = "Fullscreen is not supported here. Music will start in a normal window.";
      } else {
        document.documentElement.requestFullscreen().then(updateFullscreenControl).catch((error) => {
          fullscreenStatus.textContent = "The browser blocked fullscreen. Use the fullscreen control after entering.";
          console.error("Fullscreen request failed:", error);
        });
      }
      dismissEntryScreen();
    });
    enterSilent.addEventListener("click", () => {
      saveMusicPreference("silent");
      backgroundMusic.pause();
      dismissEntryScreen();
    });
    entryScreen.addEventListener("cancel", (event) => {
      event.preventDefault();
      saveMusicPreference("silent");
      backgroundMusic.pause();
      dismissEntryScreen();
    });
      if (savedMusicPreference !== "sound" && savedMusicPreference !== "silent") {
        entryScreen.showModal();
      }
    }
    function updateFullscreenControl() {
      if (!fullscreenToggle) return;
      const isFullscreen = Boolean(document.fullscreenElement);
      fullscreenToggle.setAttribute("aria-pressed", String(isFullscreen));
      fullscreenToggle.setAttribute("aria-label", isFullscreen ? "Exit fullscreen mode" : "Enter fullscreen mode");
      if (fullscreenLabel) fullscreenLabel.textContent = isFullscreen ? "EXIT FULLSCREEN" : "ENTER FULLSCREEN";
    }
    if (!fullscreenToggle) {
      // no fullscreen button on this page
    } else if (!document.fullscreenEnabled || typeof document.documentElement.requestFullscreen !== "function" || typeof document.exitFullscreen !== "function") {
      fullscreenToggle.disabled = true;
      if (fullscreenLabel) fullscreenLabel.textContent = "FULLSCREEN UNAVAILABLE";
      if (fullscreenStatus) fullscreenStatus.textContent = "Fullscreen is not supported by this browser.";
    } else {
      document.addEventListener("fullscreenchange", updateFullscreenControl);
      fullscreenToggle.addEventListener("click", async () => {
        if (fullscreenStatus) fullscreenStatus.textContent = "";
        try {
          if (document.fullscreenElement) {
            await document.exitFullscreen();
          } else {
            await document.documentElement.requestFullscreen();
          }
          updateFullscreenControl();
        } catch (error) {
          if (fullscreenStatus) fullscreenStatus.textContent = "The browser blocked fullscreen. Try again or use its fullscreen controls.";
          console.error("Fullscreen request failed:", error);
        }
      });
      updateFullscreenControl();
    }
    const tourDialog = document.querySelector("#tour-dialog");
    const tourSteps = [
      { title: "Explore the projects.", description: "Open a case file to see the story, gallery, and available demos.", target: "work.html" },
      { title: "Meet the builder.", description: "Explore Dilshaj's focus areas and project milestones.", target: "about.html" },
      { title: "Try the experiments.", description: "Explore the prompt composer, contrast checker, and other tools.", target: "labs.html" },
      { title: "Start a conversation.", description: "Find contact links and the message form.", target: "contact.html" }
    ];
    const tourCount = document.querySelector("#tour-count");
    const tourTitle = document.querySelector("#tour-title");
    const tourDescription = document.querySelector("#tour-description");
    const tourPrevious = document.querySelector("#tour-previous");
    const tourNext = document.querySelector("#tour-next");
    const tourVisit = document.querySelector("#tour-visit");
    let tourIndex = 0;
    function renderTourStep() {
      const step = tourSteps[tourIndex];
      tourCount.textContent = `${String(tourIndex + 1).padStart(2, "0")} / ${String(tourSteps.length).padStart(2, "0")}`;
      tourTitle.textContent = step.title;
      tourDescription.textContent = step.description;
      tourVisit.href = step.target;
      tourPrevious.disabled = tourIndex === 0;
      tourNext.disabled = tourIndex === tourSteps.length - 1;
    }
    if (tourDialog && document.querySelector("#tour-trigger")) {
    document.querySelector("#tour-trigger").addEventListener("click", () => {
      tourIndex = 0;
      renderTourStep();
      tourDialog.showModal();
    });
    document.querySelector("#tour-close").addEventListener("click", () => tourDialog.close());
    tourPrevious.addEventListener("click", () => { if (tourIndex > 0) { tourIndex -= 1; renderTourStep(); } });
    tourNext.addEventListener("click", () => { if (tourIndex < tourSteps.length - 1) { tourIndex += 1; renderTourStep(); } });
    tourVisit.addEventListener("click", () => {
      tourDialog.close();
    });
    tourDialog.addEventListener("click", (event) => {
      if (event.target === tourDialog) tourDialog.close();
    });
    tourDialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { event.preventDefault(); tourDialog.close(); }
    });
    }
    const localTime = document.querySelector("#local-time");
    const heroWelcome = document.querySelector("#hero-welcome");
    const clockHero = document.querySelector(".hero");
    const localTimeFormat = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });
    let localClockTimer = 0;
    function updateLocalClock() {
      if (!localTime || !heroWelcome || !clockHero) return;
      const now = new Date();
      localTime.dateTime = now.toISOString();
      localTime.textContent = localTimeFormat.format(now);
      const hour = now.getHours();
      const greeting = hour < 12 && hour >= 5 ? "GOOD MORNING" : hour < 18 && hour >= 12 ? "GOOD AFTERNOON" : "GOOD EVENING";
      if (document.documentElement.lang === "en") {
        heroWelcome.textContent = `${greeting} / WELCOME ABOARD`;
      }
      clockHero.dataset.dayPhase = hour >= 5 && hour < 12 ? "morning" : hour >= 18 || hour < 5 ? "evening" : "afternoon";
      clockHero.dataset.skyCycle = String(Math.floor(now.getMonth() / 3));
    }
    function syncLocalClock() {
      window.clearTimeout(localClockTimer);
      if (!heroVisible || document.hidden) return;
      updateLocalClock();
      localClockTimer = window.setTimeout(syncLocalClock, 60010 - Date.now() % 60000);
    }
    updateLocalClock();
    let stars = [];
    let meteors = [];
    let starfieldPointer = null;
    let animationFrame = 0;
    let lastFrameTime = 0;
    let lastAnimationTick = 0;
    let sampledFrames = 0;
    let slowFrames = 0;
    let canvasBounds = { width: 0, height: 0 };
    let heroVisible = false;
    let longTaskObserver;

    function resizeCanvas(force = false) {
      if (!canvas || !context) return;
      const bounds = canvas.getBoundingClientRect();
      const maxPixels = performanceLite ? 750000 : 2000000;
      const ratio = Math.min(
        performanceLite ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
        Math.sqrt(maxPixels / Math.max(1, bounds.width * bounds.height))
      );
      if (!force && canvasBounds.width === bounds.width && canvasBounds.height === bounds.height
          && canvas.width === Math.floor(bounds.width * ratio) && canvas.height === Math.floor(bounds.height * ratio)) return;
      canvasBounds = { width: bounds.width, height: bounds.height };
      canvas.width = bounds.width * ratio;
      canvas.height = bounds.height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      stars = Array.from({ length: Math.min(220, Math.floor(bounds.width / (performanceLite ? 8 : 6))) }, () => {
        const isTriangle = Math.random() > 0.72;
        return {
          x: Math.random() * bounds.width,
          y: Math.random() * bounds.height,
          size: isTriangle ? Math.random() * 4.2 + 2.4 : Math.random() * 1.3 + .2,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * .018 + .005,
          spin: (Math.random() - 0.5) * 0.0018,
          driftY: Math.random() * 0.014 + 0.004,
          shape: isTriangle ? "triangle" : "dot",
          tint: Math.random() > (isTriangle ? .45 : .83) ? "blue" : "white"
        };
      });
      meteors = motionLimited ? [] : Array.from({ length: performanceLite ? 1 : 3 }, () => ({
        active: false,
        wait: 700 + Math.random() * 2400
      }));
      lastFrameTime = 0;
      drawStars(0, 0);
    }

    function drawMeteor(meteor, bounds, delta) {
      if (!meteor.active) {
        meteor.wait -= delta;
        if (meteor.wait > 0) return;
        meteor.x = Math.random() * bounds.width * .72;
        meteor.y = Math.random() * bounds.height * .34;
        meteor.vx = 3.2 + Math.random() * 2.4;
        meteor.vy = 1.4 + Math.random() * 1.8;
        meteor.length = 52 + Math.random() * 64;
        meteor.age = 0;
        meteor.active = true;
      }

      const step = delta / 16.67;
      meteor.x += meteor.vx * step;
      meteor.y += meteor.vy * step;
      meteor.age += delta;
      const opacity = Math.min(1, meteor.age / 140) * Math.max(0, 1 - meteor.age / 1100);
      const direction = Math.hypot(meteor.vx, meteor.vy);
      const tailX = meteor.x - meteor.vx / direction * meteor.length;
      const tailY = meteor.y - meteor.vy / direction * meteor.length;
      const trail = context.createLinearGradient(tailX, tailY, meteor.x, meteor.y);
      trail.addColorStop(0, `rgba(${themeAccentRgb}, 0)`);
      trail.addColorStop(.72, `rgba(${themeAccentRgb}, ${opacity * .38})`);
      trail.addColorStop(1, `rgba(${themeAccentRgb}, ${opacity})`);
      context.beginPath();
      context.moveTo(tailX, tailY);
      context.lineTo(meteor.x, meteor.y);
      context.strokeStyle = trail;
      context.lineWidth = 1.4;
      context.lineCap = "round";
      context.shadowColor = themeAccentColor;
      context.shadowBlur = 9;
      context.stroke();
      context.shadowBlur = 0;

      if (meteor.age >= 1100 || meteor.x > bounds.width + meteor.length || meteor.y > bounds.height + meteor.length) {
        meteor.active = false;
        meteor.wait = 2400 + Math.random() * 4200;
      }
    }

    function drawStars(time, delta) {
      if (!context) return;
      const bounds = canvasBounds;
      context.clearRect(0, 0, bounds.width, bounds.height);
      if (document.documentElement.dataset.theme === "light") return;
      for (const star of stars) {
        const opacity = .25 + (Math.sin(time * star.speed + star.phase) + 1) * .32;
        let x = star.x;
        let y = star.shape === "triangle" && !motionLimited
          ? ((star.y - time * star.driftY) % Math.max(1, bounds.height) + Math.max(1, bounds.height)) % Math.max(1, bounds.height)
          : star.y;
        if (starfieldPointer && !motionLimited) {
          const dx = x - starfieldPointer.x;
          const dy = y - starfieldPointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < 160) {
            const strength = (160 - distance) / 160;
            const repel = strength * 24;
            const swirl = strength * 15;
            x += (dx / distance) * repel - (dy / distance) * swirl;
            y += (dy / distance) * repel + (dx / distance) * swirl;
          }
        }
        const rgba = star.tint === "blue"
          ? `rgba(${themeAccentRgb}, ${opacity})`
          : `rgba(${themePrimaryTextRgb}, ${opacity})`;
        context.fillStyle = rgba;
        if (star.shape === "triangle") {
          const angle = star.phase + time * star.spin;
          const r = star.size;
          context.beginPath();
          let firstX = 0;
          let firstY = 0;
          for (let v = 0; v < 3; v += 1) {
            const a = angle + v * (Math.PI * 2 / 3);
            const px = x + Math.cos(a) * r;
            const py = y + Math.sin(a) * r;
            if (v === 0) {
              firstX = px;
              firstY = py;
              context.moveTo(px, py);
            } else {
              context.lineTo(px, py);
            }
          }
          if (typeof context.closePath === "function") context.closePath();
          else context.lineTo(firstX, firstY);
          if (typeof context.fill === "function") context.fill();
          else {
            context.strokeStyle = rgba;
            context.stroke();
          }
        } else {
          context.fillRect(x, y, star.size, star.size);
        }
      }
      for (const meteor of meteors) drawMeteor(meteor, bounds, delta);
    }

    function animateStars(time) {
      animationFrame = 0;
      if (!heroVisible || document.hidden || motionLimited || document.documentElement.dataset.theme === "light") return;
      if (!performanceLite && lastAnimationTick) {
        const interval = time - lastAnimationTick;
        if (interval > 1000) {
          sampledFrames = 0;
          slowFrames = 0;
        } else {
          sampledFrames++;
          if (interval > 40) slowFrames++;
          if (sampledFrames >= 90) {
            if (slowFrames >= 45) enablePerformanceLite();
            sampledFrames = 0;
            slowFrames = 0;
          }
        }
      }
      lastAnimationTick = time;
      if (!lastFrameTime || time - lastFrameTime >= 1000 / (performanceLite ? 20 : 30) - 2) {
        const delta = lastFrameTime ? Math.min(time - lastFrameTime, 100) : 0;
        lastFrameTime = time;
        drawStars(time, delta);
      }
      animationFrame = requestAnimationFrame(animateStars);
    }

    function updateStarfieldPlayback() {
      if (!canvas || !context) return;
      syncLocalClock();
      const isNight = document.documentElement.dataset.theme !== "light";
      if (heroVisible && !document.hidden && !motionLimited && isNight) {
        if (!animationFrame) animationFrame = requestAnimationFrame(animateStars);
      } else {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        if (!isNight) context.clearRect(0, 0, canvasBounds.width, canvasBounds.height);
        lastFrameTime = 0;
        lastAnimationTick = 0;
        sampledFrames = 0;
        slowFrames = 0;
      }
    }

    function enablePerformanceLite() {
      if (performanceLite || experience.motion === "high") return;
      performanceLite = true;
      document.documentElement.classList.add("performance-lite");
      if (longTaskObserver) longTaskObserver.disconnect();
      resizeCanvas(true);
    }

    resizeCanvas();
    window.addEventListener("resize", () => resizeCanvas());
    document.addEventListener("visibilitychange", updateStarfieldPlayback);
    if (!performanceLite && "PerformanceObserver" in window
        && Array.isArray(PerformanceObserver.supportedEntryTypes)
        && PerformanceObserver.supportedEntryTypes.includes("longtask")) {
      let longTasks = [];
      longTaskObserver = new PerformanceObserver((list) => {
        if (document.hidden) {
          longTasks = [];
          return;
        }
        for (const entry of list.getEntries()) {
          longTasks = longTasks.filter((time) => entry.startTime - time < 10000);
          longTasks.push(entry.startTime);
          if (longTasks.length >= 5) {
            enablePerformanceLite();
            break;
          }
        }
      });
      longTaskObserver.observe({ type: "longtask" });
      document.addEventListener("visibilitychange", () => { longTasks = []; });
    }
    const motionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle("motion-paused", !entry.isIntersecting);
        if (canvas && entry.target === canvas.parentElement) {
          heroVisible = entry.isIntersecting;
          updateStarfieldPlayback();
        }
      }
    });
    if (canvas && canvas.parentElement) motionObserver.observe(canvas.parentElement);
    document.querySelectorAll(".project-card, .focus-marquee, #terminal, #about, #labs, #contact")
      .forEach((element) => motionObserver.observe(element));

    const motionQualityControl = document.querySelector("#motion-quality");
    const textSizeControl = document.querySelector("#text-size");
    const contrastControl = document.querySelector("#contrast-mode");
    if (motionQualityControl && textSizeControl && contrastControl) {
    motionQualityControl.value = experience.motion;
    textSizeControl.value = experience.text;
    contrastControl.value = experience.contrast;
    function saveExperience() {
      try {
        window.localStorage.setItem(experienceKey, JSON.stringify(experience));
      } catch (error) {
        console.warn("Experience settings could not be saved:", error);
      }
    }
    motionQualityControl.addEventListener("change", () => {
      experience.motion = motionQualityControl.value;
      motionLimited = prefersReducedMotion || experience.motion === "light";
      performanceLite = experience.motion === "light" || (experience.motion === "auto" && hardwareLite);
      document.documentElement.classList.toggle("performance-lite", performanceLite);
      document.documentElement.classList.toggle("user-reduced-motion", experience.motion === "light");
      resizeCanvas(true);
      updateStarfieldPlayback();
      saveExperience();
    });
    textSizeControl.addEventListener("change", () => {
      experience.text = textSizeControl.value;
      document.documentElement.classList.toggle("user-large-text", experience.text === "large");
      saveExperience();
    });
    contrastControl.addEventListener("change", () => {
      experience.contrast = contrastControl.value;
      document.documentElement.classList.toggle("user-high-contrast", experience.contrast === "high");
      saveExperience();
    });
    }

    const scrollProgressBar = document.querySelector("#scroll-progress-bar");
    const siteHeader = document.querySelector(".site-header");
    const chapterHud = document.querySelector("#chapter-hud");
    const returnOrbit = document.querySelector("#return-orbit");
    const labsSection = document.querySelector("#labs");
    const chapterHudCount = document.querySelector("#chapter-hud-count");
    const chapterHudLabel = document.querySelector("#chapter-hud-label");
    const chapterHudProgress = [...document.querySelectorAll(".chapter-hud-progress i")];
    let scrollFrame = 0;
    let chapterAnimationTimer = 0;

    function updateScrollChrome() {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        const boundedProgress = Math.min(1, Math.max(0, progress));
        scrollProgressBar.style.transform = `scaleX(${boundedProgress})`;
        scrollProgressBar.parentElement.classList.toggle("has-progress", boundedProgress > 0.005);
        siteHeader.classList.toggle("scrolled", window.scrollY > 90);
        if (chapterHud) chapterHud.classList.toggle("is-visible", window.scrollY > 180 && chapterHud.dataset.chapter !== "contact");
        if (returnOrbit) {
          const nearFooter = scrollableHeight > 180 && (scrollableHeight - window.scrollY) < 180;
          returnOrbit.classList.toggle("is-visible", window.scrollY > 560 && !nearFooter);
          const orbitLabel = returnOrbit.querySelector("span:last-child");
          if (orbitLabel) orbitLabel.textContent = `BACK TO TOP · ${Math.round(boundedProgress * 100)}%`;
        }
        scrollFrame = 0;
      });
    }

    window.addEventListener("scroll", updateScrollChrome, { passive: true });
    updateScrollChrome();
    const labsOverlayObserver = new IntersectionObserver((entries) => {
      document.body.classList.toggle("viewing-experiments", entries[0].isIntersecting);
    });
    if (labsSection) labsOverlayObserver.observe(labsSection);

    const navTargets = [...document.querySelectorAll(".nav-links a[href^='#']")]
      .filter((link) => link.getAttribute("href") !== "#top")
      .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
      .filter((target) => target.section);
    const heroSection = document.querySelector("#top");
    const homeNavLink = document.querySelector('.nav-links a[href="#top"]');
    const chapterTargets = [
      ...(heroSection ? [{ section: heroSection, label: "HOME" }] : []),
      ...navTargets.map(({ link, section }) => ({ section, label: link.textContent.trim().toUpperCase() }))
    ];
    let activeChapter = null;
    function updateActiveChapter(section) {
      if (section === activeChapter) return;
      const chapterIndex = chapterTargets.findIndex((chapter) => chapter.section === section);
      if (chapterIndex < 0) return;
      activeChapter = section;
      chapterHud.dataset.chapter = section.id;
      chapterHudProgress.forEach((segment, index) => segment.classList.toggle("active", index <= chapterIndex));
      chapterHudCount.textContent = `${String(chapterIndex + 1).padStart(2, "0")} / ${String(chapterTargets.length).padStart(2, "0")}`;
      chapterHudLabel.textContent = chapterTargets[chapterIndex].label;
      chapterHud.classList.toggle("is-visible", window.scrollY > 180 && section.id !== "contact");
      window.clearTimeout(chapterAnimationTimer);
      chapterHud.classList.remove("is-changing");
      void chapterHud.offsetWidth;
      chapterHud.classList.add("is-changing");
      chapterAnimationTimer = window.setTimeout(() => chapterHud.classList.remove("is-changing"), 360);
    }
    const navObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        updateActiveChapter(entry.target);
        if (entry.target === heroSection) {
          homeNavLink.classList.add("active");
          homeNavLink.setAttribute("aria-current", "location");
          for (const target of navTargets) {
            target.link.classList.remove("active");
            target.link.removeAttribute("aria-current");
          }
          continue;
        }
        homeNavLink.classList.remove("active");
        homeNavLink.removeAttribute("aria-current");
        for (const target of navTargets) {
          const isActive = target.section === entry.target;
          target.link.classList.toggle("active", isActive);
          if (isActive) target.link.setAttribute("aria-current", "location");
          else target.link.removeAttribute("aria-current");
        }
      }
    }, { rootMargin: "-35% 0px -55% 0px" });
    if (chapterHud && heroSection && homeNavLink) {
      navObserver.observe(heroSection);
      navTargets.forEach(({ section }) => navObserver.observe(section));
    }

    const commandDialog = document.querySelector("#command-dialog");
    const commandTrigger = document.querySelector("#command-trigger");
    const commandSearch = document.querySelector("#command-search");
    const commandStatus = document.querySelector("#command-status");
    const commandItems = [...document.querySelectorAll(".command-item")];

    function updateCommandResults() {
      const query = commandSearch.value.trim().toLowerCase();
      let visibleCount = 0;
      for (const item of commandItems) {
        const searchableText = `${item.textContent} ${item.dataset.commandKeywords || ""}`.toLowerCase();
        item.hidden = !searchableText.includes(query);
        if (!item.hidden) visibleCount += 1;
      }
      commandStatus.textContent = visibleCount
        ? `${visibleCount} ${visibleCount === 1 ? "result" : "results"}${query ? ` for "${query}"` : " available"}.`
        : `No matches for "${query}".`;
    }

    function openCommandDeck() {
      if (!commandDialog.open) commandDialog.showModal();
      commandSearch.value = "";
      updateCommandResults();
      commandSearch.focus();
    }

    commandTrigger.addEventListener("click", openCommandDeck);
    document.addEventListener("keydown", (event) => {
      if (event.repeat || event.altKey || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      openCommandDeck();
    });
    commandSearch.addEventListener("input", updateCommandResults);
    commandDialog.querySelector(".command-close").addEventListener("click", () => commandDialog.close());
    commandDialog.addEventListener("click", (event) => {
      if (event.target === commandDialog) commandDialog.close();
    });
    commandDialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        commandDialog.close();
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Enter"].includes(event.key)) return;
      const visibleItems = commandItems.filter((item) => !item.hidden);
      if (!visibleItems.length) return;
      const currentIndex = visibleItems.indexOf(document.activeElement);
      if (event.key === "Enter" && document.activeElement === commandSearch) {
        event.preventDefault();
        visibleItems[0].click();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        visibleItems[currentIndex < 0 || currentIndex === visibleItems.length - 1 ? 0 : currentIndex + 1].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (currentIndex <= 0) commandSearch.focus();
        else visibleItems[currentIndex - 1].focus();
      }
    });
    commandItems.forEach((item) => {
      item.addEventListener("click", () => {
        const caseKey = item.dataset.commandCase;
        const target = item.dataset.commandTarget;
        commandDialog.close();
        if (caseKey) {
          const trigger = document.querySelector(`[data-case="${caseKey}"]`);
          if (trigger && document.querySelector("#case-dialog")) trigger.click();
          else window.location.href = `work.html#case-${caseKey}`;
        } else if (target && target.startsWith("#")) {
          window.location.hash = target;
        } else {
          window.location.href = target;
        }
      });
    });
    updateCommandResults();

    const supportsPointerEffects = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (supportsPointerEffects && !prefersReducedMotion) {
      let ambientPointer = null;
      let ambientPointerFrame = 0;
      document.addEventListener("pointermove", (event) => {
        if (performanceLite || motionLimited) return;
        ambientPointer = { x: event.clientX, y: event.clientY };
        if (ambientPointerFrame) return;
        ambientPointerFrame = requestAnimationFrame(() => {
          ambientPointerFrame = 0;
          if (!ambientPointer || performanceLite || motionLimited) return;
          document.body.style.setProperty("--ambient-x", `${ambientPointer.x}px`);
          document.body.style.setProperty("--ambient-y", `${ambientPointer.y}px`);
        });
      }, { passive: true });

      const hero = document.querySelector(".hero");
      const heroGrid = hero ? hero.querySelector(".hero-grid") : null;
      const heroContent = hero ? hero.querySelector(".hero-content") : null;
      const heroCelestial = hero ? hero.querySelector(".hero-celestial") : null;
      if (hero && heroGrid) {
      let heroPointer = null;
      let heroPointerFrame = 0;

      hero.addEventListener("pointermove", (event) => {
        if (performanceLite || motionLimited) return;
        const bounds = hero.getBoundingClientRect();
        starfieldPointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
        heroPointer = { x: event.clientX, y: event.clientY };
        if (heroPointerFrame) return;
        heroPointerFrame = requestAnimationFrame(() => {
          heroPointerFrame = 0;
          if (!heroPointer || performanceLite || motionLimited) return;
          const x = (heroPointer.x - bounds.left) / bounds.width;
          const y = (heroPointer.y - bounds.top) / bounds.height;
          hero.style.setProperty("--pointer-x", `${x * 100}%`);
          hero.style.setProperty("--pointer-y", `${y * 100}%`);
          heroGrid.style.setProperty("--grid-x", `${(x - .5) * 22}px`);
          heroGrid.style.setProperty("--grid-y", `${(y - .5) * 14}px`);
          if (heroContent) {
            heroContent.style.setProperty("--hero-tilt-x", `${(x - .5) * 3.5}deg`);
            heroContent.style.setProperty("--hero-tilt-y", `${(.5 - y) * 3}deg`);
          }
          if (heroCelestial) {
            heroCelestial.style.setProperty("--celestial-shift-x", `${(x - .5) * 24}px`);
            heroCelestial.style.setProperty("--celestial-shift-y", `${(y - .5) * 18}px`);
          }
        });
      });
      hero.addEventListener("pointerleave", () => {
        heroPointer = null;
        starfieldPointer = null;
        cancelAnimationFrame(heroPointerFrame);
        heroPointerFrame = 0;
        hero.style.removeProperty("--pointer-x");
        hero.style.removeProperty("--pointer-y");
        heroGrid.style.removeProperty("--grid-x");
        heroGrid.style.removeProperty("--grid-y");
        if (heroContent) {
          heroContent.style.removeProperty("--hero-tilt-x");
          heroContent.style.removeProperty("--hero-tilt-y");
        }
        if (heroCelestial) {
          heroCelestial.style.removeProperty("--celestial-shift-x");
          heroCelestial.style.removeProperty("--celestial-shift-y");
        }
      });
      }

      document.querySelectorAll(".project-card, .directory-card, .hero-card, .stat, .journey-item, .learning-note, .lab-panel, .collaboration-card, .terminal-shell, .about-layout > div:first-child, .build-log-item, .craft-card, .live-deck-card, .showcase-shell").forEach((card) => {
        card.addEventListener("pointermove", (event) => {
          if (performanceLite || motionLimited) return;
          const bounds = card.getBoundingClientRect();
          const x = event.clientX - bounds.left;
          const y = event.clientY - bounds.top;
          card.style.setProperty("--pointer-x", `${x}px`);
          card.style.setProperty("--pointer-y", `${y}px`);
          if (card.classList.contains("project-card") || card.classList.contains("directory-card")) {
            card.classList.add("is-pointer-active");
          }
          const isTerminal = card.classList.contains("terminal-shell");
          const maxTiltX = isTerminal ? 3 : 7;
          const maxTiltY = isTerminal ? 2.5 : 5.5;
          card.style.setProperty("--tilt-x", `${((x / bounds.width) - .5) * maxTiltX}deg`);
          card.style.setProperty("--tilt-y", `${(.5 - (y / bounds.height)) * maxTiltY}deg`);
        });
        card.addEventListener("pointerleave", () => {
          card.style.removeProperty("--pointer-x");
          card.style.removeProperty("--pointer-y");
          card.style.removeProperty("--tilt-x");
          card.style.removeProperty("--tilt-y");
          card.classList.remove("is-pointer-active");
        });
      });

      const finePointer = typeof window.matchMedia === "function" && window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px)").matches;
      if (finePointer && !prefersReducedMotion && !motionLimited) {
        const cursorDot = document.createElement("span");
        cursorDot.className = "mouse-reticle-dot";
        cursorDot.id = "mouse-reticle-dot";
        cursorDot.setAttribute("aria-hidden", "true");
        cursorDot.setAttribute("data-translation-preserve", "");
        const cursorRing = document.createElement("span");
        cursorRing.className = "mouse-reticle-ring";
        cursorRing.id = "mouse-reticle-ring";
        cursorRing.setAttribute("aria-hidden", "true");
        cursorRing.setAttribute("data-translation-preserve", "");
        document.body.append(cursorRing, cursorDot);

        let targetX = -100;
        let targetY = -100;
        let ringX = -100;
        let ringY = -100;
        let reticleFrame = 0;

        function hideReticle() {
          document.body.classList.remove("has-mouse-reticle");
          cursorDot.classList.remove("is-visible", "is-interactive", "is-pressed");
          cursorRing.classList.remove("is-visible", "is-interactive", "is-pressed");
        }

        function animateReticle() {
          reticleFrame = 0;
          const dx = targetX - ringX;
          const dy = targetY - ringY;
          ringX += dx * 0.22;
          ringY += dy * 0.22;
          cursorRing.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
          if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
            reticleFrame = requestAnimationFrame(animateReticle);
          }
        }

        const interactiveSelector = "a, button, summary, [role='tab'], [role='button'], .hero-card, .directory-card, .craft-card, .live-deck-card, .project-card, .pipeline-node, .skill";
        document.addEventListener("pointermove", (event) => {
          if (window.innerWidth <= 760 || (event.pointerType && event.pointerType !== "mouse")) {
            hideReticle();
            return;
          }
          targetX = event.clientX;
          targetY = event.clientY;
          if (ringX < 0) {
            ringX = targetX;
            ringY = targetY;
          }
          document.body.classList.add("has-mouse-reticle");
          cursorDot.classList.add("is-visible");
          cursorRing.classList.add("is-visible");
          cursorDot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
          const hit = event.target?.closest?.(interactiveSelector);
          cursorDot.classList.toggle("is-interactive", Boolean(hit));
          cursorRing.classList.toggle("is-interactive", Boolean(hit));
          if (!reticleFrame) reticleFrame = requestAnimationFrame(animateReticle);
        }, { passive: true });

        document.addEventListener("pointerdown", (event) => {
          if (window.innerWidth <= 760 || (event.pointerType && event.pointerType !== "mouse")) {
            hideReticle();
            return;
          }
          cursorDot.classList.add("is-pressed");
          cursorRing.classList.add("is-pressed");
        }, { passive: true });

        document.addEventListener("pointerup", (event) => {
          if (event.pointerType && event.pointerType !== "mouse") return;
          cursorDot.classList.remove("is-pressed");
          cursorRing.classList.remove("is-pressed");
        }, { passive: true });

        document.addEventListener("touchstart", hideReticle, { passive: true });
        window.addEventListener("resize", () => {
          if (window.innerWidth <= 760) hideReticle();
        }, { passive: true });

        document.addEventListener("pointerleave", hideReticle);
      }
    }

    document.querySelectorAll("[data-project-flip]").forEach((button) => {
      button.addEventListener("click", () => {
        const visual = button.closest(".project-visual");
        const isFlipped = button.getAttribute("aria-pressed") !== "true";
        const projectName = button.dataset.projectFlip;
        button.setAttribute("aria-pressed", String(isFlipped));
        button.setAttribute("aria-label", `Show ${projectName} ${isFlipped ? "artwork" : "project summary"}`);
        visual.classList.toggle("is-flipped", isFlipped);
      });
    });

    const revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      }
    }, { threshold: .01, rootMargin: "0px 0px 80px 0px" });
    document.querySelectorAll("[data-reveal]").forEach((element) => {
      const rect = element.getBoundingClientRect ? element.getBoundingClientRect() : null;
      if (rect && rect.top <= (window.innerHeight || 900) + 80) {
        element.classList.add("visible");
      } else {
        revealObserver.observe(element);
      }
    });

    const projectGrid = document.querySelector(".project-grid");
    function updateProjectFilter() {}
    const projectCards = [...document.querySelectorAll(".project-card[data-project-category]")];
    const projectFilterButtons = [...document.querySelectorAll("[data-project-filter]")];
    const projectCount = document.querySelector("#project-count");
    const projectSearch = document.querySelector("#project-search");
    projectCards.forEach((card) => {
      card.addEventListener("animationend", (event) => {
        if (event.animationName === "project-filter-arrive") card.classList.remove("filter-arrive");
      });
    });
    if (projectGrid && projectSearch) {
    updateProjectFilter = function(animate) {
      const filter = projectGrid.dataset.filter;
      const query = projectSearch.value.trim().toLowerCase();
      for (const card of projectCards) {
        const categories = card.dataset.projectCategory.split(/\s+/);
        const shouldShow = (filter === "all" || categories.includes(filter))
          && card.textContent.toLowerCase().includes(query);
        card.hidden = !shouldShow;
        if (shouldShow) {
          card.classList.add("visible");
          if (animate) {
            card.classList.remove("filter-arrive");
            void card.offsetWidth;
            card.classList.add("filter-arrive");
          }
        }
      }
      const visibleCount = projectCards.filter((card) => !card.hidden).length;
      projectCount.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
    }
    projectSearch.addEventListener("input", () => updateProjectFilter(false));
    projectFilterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        projectGrid.dataset.filter = button.dataset.projectFilter;
        for (const filterButton of projectFilterButtons) {
          filterButton.setAttribute("aria-pressed", String(filterButton === button));
        }
        updateProjectFilter(true);
      });
    });
    }
    const skillMaps = {
      web: {
        description: "Responsive web experiences, from farmer support to wellbeing tools.",
        projects: [["kisaan", "Kisaan Sathi"], ["mind-care", "Mind Care"]]
      },
      app: {
        description: "Web applications that bring useful tools together in one experience.",
        projects: [["kisaan", "Kisaan Sathi"], ["mind-care", "Mind Care"]]
      },
      ai: {
        description: "Exploring AI-powered products, autonomous assistance, and knowledge systems.",
        projects: [["kisaan", "Kisaan Sathi"], ["ai", "Autonomous AI Engine"], ["mind-care", "Mind Care"]]
      }
    };
    const skillButtons = [...document.querySelectorAll("[data-skill]")];
    const skillRadar = document.querySelector("#skill-radar");
    const skillDescription = document.querySelector("#skill-description");
    const skillResults = document.querySelector("#skill-results");
    skillButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const skill = skillMaps[button.dataset.skill];
        skillButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
        skillRadar.dataset.selected = button.dataset.skill;
        skillDescription.textContent = skill.description;
        const links = skill.projects.map(([id, title]) => {
          const link = document.createElement("a");
          link.href = `work.html#project-${id}`;
          link.textContent = `${title} ↗`;
          return link;
        });
        skillResults.replaceChildren(...links);
      });
    });
    if (document.querySelector("#about")) document.querySelector("#about").addEventListener("click", (event) => {
      if (event.target.closest('.skill-results a[href^="#project-"], .journey-item a[href^="#project-"]')) {
        if (projectSearch) projectSearch.value = "";
        if (projectFilterButtons[0]) projectFilterButtons[0].click();
      }
    });

    const promptBuilderForm = document.querySelector("#prompt-builder-form");
    const promptResult = document.querySelector("#prompt-result");
    const promptResultText = document.querySelector("#prompt-result-text");
    if (promptBuilderForm) promptBuilderForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const context = document.querySelector("#prompt-context").value;
      const goal = document.querySelector("#prompt-goal").value.trim();
      if (!goal) return;
      promptResultText.textContent = [
        `Help me plan a ${context} project.`,
        `Goal: ${goal}`,
        "",
        "Please provide:",
        "1. A practical solution outline.",
        "2. One small first implementation step.",
        "3. Accessibility and privacy considerations.",
        "4. A testable way to check whether it works.",
        "State assumptions and ask questions instead of inventing project details."
      ].join("\n");
      promptResult.hidden = false;
    });

    const contrastForeground = document.querySelector("#contrast-foreground");
    const contrastBackground = document.querySelector("#contrast-background");
    const contrastForegroundValue = document.querySelector("#contrast-foreground-value");
    const contrastBackgroundValue = document.querySelector("#contrast-background-value");
    const contrastPreview = document.querySelector("#contrast-preview");
    const contrastReadout = document.querySelector("#contrast-readout");
    const contrastRatio = document.querySelector("#contrast-ratio");
    const contrastResult = document.querySelector("#contrast-result");
    function colorLuminance(color) {
      const channels = [1, 3, 5].map((index) => {
        const channel = parseInt(color.slice(index, index + 2), 16) / 255;
        return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
      });
      return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2];
    }
    function updateContrastResult() {
      if (!contrastForeground || !contrastBackground) return;
      const first = colorLuminance(contrastForeground.value);
      const second = colorLuminance(contrastBackground.value);
      const ratio = (Math.max(first, second) + .05) / (Math.min(first, second) + .05);
      const result = ratio >= 4.5 ? "Passes WCAG AA for normal text."
        : ratio >= 3 ? "Passes WCAG AA for large text only." : "Does not pass WCAG AA for text.";
      contrastForegroundValue.textContent = contrastForeground.value.toUpperCase();
      contrastBackgroundValue.textContent = contrastBackground.value.toUpperCase();
      contrastPreview.style.color = contrastForeground.value;
      contrastPreview.style.backgroundColor = contrastBackground.value;
      contrastReadout.dataset.grade = ratio >= 4.5 ? "pass" : ratio >= 3 ? "large" : "fail";
      contrastRatio.textContent = `${ratio.toFixed(2)}:1`;
      contrastResult.textContent = result;
    }
    if (contrastForeground && contrastBackground) {
      contrastForeground.addEventListener("input", updateContrastResult);
      contrastBackground.addEventListener("input", updateContrastResult);
      updateContrastResult();
    }

    const githubActivity = document.querySelector("#github-activity");
    const githubActivityStatus = document.querySelector("#github-activity-status");
    const githubRefreshButton = document.querySelector("#github-activity-refresh");
    const githubRefreshInterval = dataSaver ? 900000 : 300000;
    let githubVisible = false;
    let githubLoading = false;
    let githubLastAttempt = 0;
    let githubRefreshTimer = 0;
    const eventDescriptions = {
      PushEvent: "Pushed code to",
      IssuesEvent: "Updated an issue in",
      PullRequestEvent: "Updated a pull request in",
      WatchEvent: "Starred",
      ForkEvent: "Forked"
    };

    function describeGithubEvent(event, repositoryName) {
      if (event.type === "CreateEvent") {
        const referenceType = event.payload && event.payload.ref_type;
        if (referenceType === "branch") return `Created a branch in ${repositoryName}`;
        if (referenceType === "tag") return `Created a tag in ${repositoryName}`;
        return `Created ${repositoryName}`;
      }
      return `${eventDescriptions[event.type] || "Activity in"} ${repositoryName}`;
    }

    async function loadGithubActivity() {
      if (githubLoading) return;
      window.clearTimeout(githubRefreshTimer);
      githubLoading = true;
      githubLastAttempt = Date.now();
      githubRefreshButton.disabled = true;
      githubActivityStatus.textContent = githubActivity.children.length
        ? "Refreshing public activity..." : "Loading public activity...";
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch("https://api.github.com/users/DilshajAshrafi/events/public?per_page=5", {
          headers: { Accept: "application/vnd.github+json" },
          signal: controller.signal
        });
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        const events = await response.json();
        const recentEvents = Array.isArray(events)
          ? events.filter((item) => item && item.id && item.type && item.repo
            && typeof item.repo.name === "string"
            && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(item.repo.name)
            && typeof item.created_at === "string").slice(0, 5)
          : [];
        if (!recentEvents.length) {
          githubActivity.replaceChildren();
          githubActivityStatus.textContent = "No recent public events are available. Visit the profile for repositories and updates.";
          return;
        }

        const items = recentEvents.map((event) => {
          const listItem = document.createElement("li");
          const link = document.createElement("a");
          const repositoryName = String(event.repo.name);
          link.href = `https://github.com/${repositoryName}`;
          link.target = "_blank";
          link.rel = "noreferrer";
          link.textContent = describeGithubEvent(event, repositoryName);

          const date = document.createElement("time");
          date.dateTime = event.created_at;
          const parsedDate = new Date(event.created_at);
          date.textContent = Number.isNaN(parsedDate.getTime())
            ? "recent"
            : parsedDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
          link.append(date);
          listItem.append(link);
          return listItem;
        });
        githubActivity.replaceChildren(...items);
        githubActivityStatus.textContent = `Latest public events · updated ${localTimeFormat.format(new Date())} (your local time)`;
      } catch {
        githubActivityStatus.textContent = githubActivity.children.length
          ? "Activity could not be refreshed. Showing the last loaded events."
          : "Live activity could not be loaded right now. GitHub may be unavailable or rate-limiting requests; the profile link still works.";
      } finally {
        window.clearTimeout(timeout);
        githubLoading = false;
        githubRefreshButton.disabled = false;
        scheduleGithubRefresh();
      }
    }

    function scheduleGithubRefresh() {
      window.clearTimeout(githubRefreshTimer);
      if (!githubVisible || document.hidden || githubLoading) return;
      const delay = githubLastAttempt
        ? Math.max(0, githubRefreshInterval - (Date.now() - githubLastAttempt)) : 0;
      githubRefreshTimer = window.setTimeout(loadGithubActivity, delay);
    }

    if (githubActivity && githubActivityStatus && githubRefreshButton) {
      githubRefreshButton.addEventListener("click", loadGithubActivity);
      document.addEventListener("visibilitychange", scheduleGithubRefresh);
      const githubObserver = new IntersectionObserver((entries) => {
        githubVisible = entries[0].isIntersecting;
        scheduleGithubRefresh();
      }, { rootMargin: "200px" });
      githubObserver.observe(githubActivityStatus);
    }

    const assistantForm = document.querySelector("#assistant-form");
    const assistantMessage = document.querySelector("#assistant-message");
    const assistantSubmit = assistantForm ? assistantForm.querySelector("button[type='submit']") : null;
    const assistantStatus = document.querySelector("#assistant-status");
    const assistantResult = document.querySelector("#assistant-result");
    const assistantReply = document.querySelector("#assistant-reply");
    if (assistantForm) assistantForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const message = assistantMessage.value.trim();
      if (!message) return;
      if (window.location.protocol === "file:") {
        assistantStatus.textContent = "Live AI requires the deployed HTTPS server. This local file cannot send your question.";
        return;
      }

      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 22_000);
      assistantSubmit.disabled = true;
      assistantForm.setAttribute("aria-busy", "true");
      assistantResult.hidden = true;
      assistantReply.textContent = "";
      assistantStatus.textContent = "Asking the portfolio guide…";
      try {
        const response = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
          signal: controller.signal
        });
        const result = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(result && typeof result.error === "string"
            ? result.error
            : "The assistant could not answer right now. Please try again later.");
        }
        if (!result || typeof result.reply !== "string" || !result.reply.trim()) {
          throw new Error("The assistant returned an empty reply. Please try again.");
        }
        assistantReply.textContent = result.reply;
        assistantResult.hidden = false;
        assistantStatus.textContent = "Reply ready.";
      } catch (error) {
        assistantStatus.textContent = error.name === "AbortError"
          ? "The request timed out. Please try again."
          : error.message || "The assistant could not be reached. Please try again.";
      } finally {
        window.clearTimeout(timeout);
        assistantSubmit.disabled = false;
        assistantForm.setAttribute("aria-busy", "false");
      }
    });

    const projectCases = {
      kisaan: {
        title: "Kisaan Sathi",
        summary: "A farmer-support platform offering crop guidance, irrigation planning, soil and pest care, and scheme information.",
        challenge: "Make agricultural information and useful technology more accessible to farmers.",
        approach: "Bring crop, irrigation, soil, pest, and scheme information together in an AI-focused web experience.",
        outcome: "A live farmer-support website is available to explore.",
        highlights: "Crop guidance, irrigation planning, soil and pest care, and scheme information.",
        stack: "HTML · CSS · JavaScript",
        focus: "AI-powered agricultural guidance through a farmer-focused web experience.",
        contribution: "Co-creator of the smart farmer platform.",
        status: "Live demo and public source repository available.",
        preview: { src: "assets/kisaan-preview.jpg", alt: "Screenshot of the Kisaan Sathi home page", caption: "Kisaan Sathi website screenshot." },
        architecture: [
          { stage: "01 INPUT", title: "Farmer query & crop context", detail: "Farmers select crop, soil condition, irrigation question, or scheme lookup inside a structured web interface." },
          { stage: "02 PROCESSING", title: "AI-guided agricultural mapping", detail: "Organizes seasonal crop, pest, soil, and scheme knowledge into actionable, clear web responses." },
          { stage: "03 OUTPUT", title: "Accessible practical guidance", detail: "Returns step-by-step crop care, irrigation, and government scheme references directly in the browser." }
        ],
        url: "https://kissansathiindia.vercel.app/",
        repo: "https://github.com/DilshajAshrafi/kissan-sathi",
        updates: "https://github.com/DilshajAshrafi/kissan-sathi/commits/"
      },
      assistant: {
        title: "Autonomous AI Assistant & Knowledge Engine",
        summary: "A featured project focused on autonomous AI assistance and connected knowledge.",
        challenge: "Explore how AI assistance and connected knowledge can support workflows.",
        approach: "Exploring autonomous assistance and knowledge systems.",
        outcome: "Featured in the portfolio; a public demo or dedicated repository was not listed.",
        highlights: "Autonomous assistance and connected knowledge systems.",
        focus: "Artificial intelligence, autonomous assistance, and knowledge systems.",
        contribution: "Listed as a featured project in the existing portfolio; a dedicated public repository was not listed.",
        status: "No public demo or dedicated repository is listed.",
        architecture: [
          { stage: "01 INPUT", title: "Task & workflow request", detail: "Captures structured goals or questions where autonomous multi-step retrieval helps." },
          { stage: "02 PROCESSING", title: "Connected knowledge engine", detail: "Links related notes, topic structures, and reasoning patterns into a unified workflow." },
          { stage: "03 OUTPUT", title: "Guided task synthesis", detail: "Produces coherent structured guidance tailored to the connected context." }
        ]
      },
      "mind-care": {
        title: "Mind Care",
        summary: "A student-made wellbeing toolkit with mood check-ins, a seven-day reflection, focus and break timer, daily care checklist, stress tools, sleep ideas, multilingual support, and optional AI chat.",
        challenge: "Bring everyday wellbeing tools together in an accessible, multilingual web experience.",
        approach: "A collaborative student project combining reflection, focus tools, and optional AI chat.",
        outcome: "The project source is available on GitHub.",
        highlights: "Seven-day mood reflection, focus/break timer, daily care checklist, stress tools, sleep ideas, multilingual support, and optional AI chat.",
        stack: "JavaScript · CSS · HTML · Java",
        focus: "Wellbeing support tools and accessible, multilingual web experiences.",
        contribution: "Collaborative student project. The project README credits Dilshaj among four developers.",
        status: "Public source repository available; a local focus-timer demo is included in this case file.",
        preview: { src: "assets/mind-care-preview.jpg", alt: "Screenshot of the Mind Care home page", caption: "Mind Care screenshot captured from the project source." },
        repo: "https://github.com/DilshajAshrafi/mind-care",
        updates: "https://github.com/DilshajAshrafi/mind-care/commits/"
      }
    };

    const caseDialog = document.querySelector("#case-dialog");
    const liveProjectLink = document.querySelector("#case-live-link");
    const repositoryLink = document.querySelector("#case-repo-link");
    const projectUpdatesLink = document.querySelector("#case-updates-link");
    const caseShareStatus = document.querySelector("#case-share-status");
    const casePreviewImage = document.querySelector("#case-preview-image");
    const casePreviewCaption = document.querySelector("#case-preview-caption");
    const caseDemo = document.querySelector("#case-demo");
    const caseDemoToggle = document.querySelector("#case-demo-toggle");
    const caseDemoPreview = document.querySelector("#case-demo-preview");
    function unloadCaseDemo() {
      caseDemoPreview.hidden = true;
      caseDemoPreview.replaceChildren();
      caseDemoToggle.setAttribute("aria-expanded", "false");
      caseDemoToggle.textContent = "LOAD LIVE DEMO";
    }
    if (caseDemoToggle) caseDemoToggle.addEventListener("click", () => {
      if (!caseDemoPreview.hidden) {
        unloadCaseDemo();
        return;
      }
      const frame = document.createElement("iframe");
      frame.title = "Kisaan Sathi live website";
      frame.sandbox = "allow-scripts allow-forms allow-popups allow-same-origin";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.src = projectCases.kisaan.url;
      caseDemoPreview.replaceChildren(frame);
      caseDemoPreview.hidden = false;
      caseDemoToggle.setAttribute("aria-expanded", "true");
      caseDemoToggle.textContent = "CLOSE LIVE DEMO";
    });
    if (caseDialog) caseDialog.addEventListener("close", unloadCaseDemo);
    let caseScreenshotFailed = false;
    if (casePreviewImage) casePreviewImage.addEventListener("error", () => {
      caseScreenshotFailed = true;
      casePreviewImage.hidden = true;
      if (caseArtwork.hidden) casePreviewCaption.textContent = "The project screenshot could not be loaded.";
    });
    const focusDemo = document.querySelector("#focus-demo");
    const focusDemoTime = document.querySelector("#focus-demo-time");
    const focusDemoToggle = document.querySelector("#focus-demo-toggle");
    const focusDemoStatus = document.querySelector("#focus-demo-status");
    let focusRemaining = 60000;
    let focusDeadline = 0;
    let focusTimer = 0;
    let focusRunning = false;
    function renderFocusTimer() {
      window.clearTimeout(focusTimer);
      if (focusRunning) focusRemaining = Math.max(0, focusDeadline - Date.now());
      const seconds = Math.ceil(focusRemaining / 1000);
      focusDemoTime.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
      if (focusRunning && focusRemaining === 0) {
        focusRunning = false;
        focusDemoToggle.textContent = "START AGAIN";
        focusDemoStatus.textContent = "Timer complete.";
      } else if (focusRunning && !document.hidden) {
        focusTimer = window.setTimeout(renderFocusTimer, 1000);
      }
    }
    function resetFocusDemo() {
      window.clearTimeout(focusTimer);
      focusRunning = false;
      focusRemaining = 60000;
      focusDemoToggle.textContent = "START TIMER";
      focusDemoStatus.textContent = "";
      renderFocusTimer();
    }
    if (focusDemo && focusDemoToggle) {
      focusDemoToggle.addEventListener("click", () => {
        if (focusRunning) {
          focusRemaining = Math.max(0, focusDeadline - Date.now());
          focusRunning = false;
          focusDemoToggle.textContent = focusRemaining === 0 ? "START AGAIN" : "RESUME TIMER";
          focusDemoStatus.textContent = focusRemaining === 0 ? "Timer complete." : "Timer paused.";
        } else {
          if (focusRemaining === 0) focusRemaining = 60000;
          focusDeadline = Date.now() + focusRemaining;
          focusRunning = true;
          focusDemoToggle.textContent = "PAUSE TIMER";
          focusDemoStatus.textContent = "Timer running.";
        }
        renderFocusTimer();
      });
      document.querySelector("#focus-demo-reset").addEventListener("click", resetFocusDemo);
      if (caseDialog) caseDialog.addEventListener("close", resetFocusDemo);
      document.addEventListener("visibilitychange", () => { if (focusRunning) renderFocusTimer(); });
    }
    let currentCaseKey = "";
    const caseArtwork = document.querySelector("#case-artwork");
    const caseGalleryControls = document.querySelector("#case-gallery-controls");
    const caseGalleryButtons = [...document.querySelectorAll("[data-gallery]")];
    const caseArtworkIds = { kisaan: "kisaan", assistant: "ai", "mind-care": "mind-care" };
    function showCaseGallery(type) {
      const preview = projectCases[currentCaseKey].preview;
      const showScreenshot = type === "screenshot" && Boolean(preview);
      casePreviewImage.hidden = !showScreenshot || caseScreenshotFailed;
      caseArtwork.hidden = showScreenshot;
      casePreviewCaption.textContent = showScreenshot
        ? (caseScreenshotFailed ? "The project screenshot could not be loaded." : preview.caption)
        : "Portfolio illustration, not a project screenshot.";
      caseGalleryButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.gallery === type)));
    }
    caseGalleryButtons.forEach((button) => button.addEventListener("click", () => showCaseGallery(button.dataset.gallery)));
    function openProjectCase(key) {
      if (!caseDialog) { window.location.href = `work.html#case-${key}`; return; }
      if (!Object.prototype.hasOwnProperty.call(projectCases, key)) return;
      const project = projectCases[key];
      currentCaseKey = key;
      if (typeof unloadCaseDemo === "function") unloadCaseDemo();
      if (typeof resetFocusDemo === "function") resetFocusDemo();
      caseDemo.hidden = key !== "kisaan";
      focusDemo.hidden = key !== "mind-care";
      if (assistantDemo) assistantDemo.hidden = key !== "assistant";
      if (key === "assistant" && typeof runKnowledgeQuery === "function") runKnowledgeQuery("autonomous reasoning knowledge");
      caseShareStatus.textContent = "";
      const artwork = document.querySelector(`#project-${caseArtworkIds[key]} .project-scene`).cloneNode(true);
      caseArtwork.replaceChildren(artwork);
      caseGalleryControls.hidden = !project.preview;
      caseScreenshotFailed = false;
      if (project.preview) {
        casePreviewImage.alt = project.preview.alt;
        casePreviewImage.src = project.preview.src;
      }
      showCaseGallery(project.preview ? "screenshot" : "artwork");
      document.querySelector("#case-title").textContent = project.title;
      document.querySelector("#case-summary").textContent = project.summary;
      document.querySelector("#case-challenge").textContent = project.challenge;
      document.querySelector("#case-approach").textContent = project.approach;
      document.querySelector("#case-outcome").textContent = project.outcome;
      document.querySelector("#case-highlights").textContent = project.highlights;
      const caseStackRow = document.querySelector("#case-stack-row");
      caseStackRow.hidden = !project.stack;
      if (project.stack) document.querySelector("#case-stack").textContent = project.stack;
      document.querySelector("#case-focus").textContent = project.focus;
      document.querySelector("#case-contribution").textContent = project.contribution;
      document.querySelector("#case-project-status").textContent = project.status || "Not specified.";
      renderCaseArchitecture(project.architecture || [
        { stage: "01 INPUT", title: "User reflection & focus intent", detail: "Visitors choose reflection prompts, timer duration, language preference, or optional wellbeing chat." },
        { stage: "02 PROCESSING", title: "Interactive wellbeing toolkit", detail: "Coordinates client-side focus timers, multilingual UI, and modular team-built web features." },
        { stage: "03 OUTPUT", title: "Supportive calm session", detail: "Delivers accessible everyday reflection and focus exercises right inside the browser." }
      ]);
      liveProjectLink.hidden = !project.url;
      repositoryLink.hidden = !project.repo;
      projectUpdatesLink.hidden = !project.updates;
      if (project.url) liveProjectLink.href = project.url;
      if (project.repo) repositoryLink.href = project.repo;
      if (project.updates) projectUpdatesLink.href = project.updates;
      if (!caseDialog.open) caseDialog.showModal();
    }
    document.querySelectorAll("[data-case]").forEach((button) => {
      button.addEventListener("click", () => openProjectCase(button.dataset.case));
    });
    if (caseDialog) {
    caseDialog.querySelector(".case-dialog-close").addEventListener("click", () => caseDialog.close());
    caseDialog.addEventListener("click", (event) => {
      if (event.target === caseDialog) caseDialog.close();
    });
    caseDialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        caseDialog.close();
      }
    });
    function openCaseFromHash() {
      if ((entryScreen && entryScreen.open) || !window.location.hash.startsWith("#case-")) return;
      openProjectCase(window.location.hash.slice(6));
    }
    window.addEventListener("hashchange", openCaseFromHash);
    if (entryScreen) entryScreen.addEventListener("close", openCaseFromHash);
    openCaseFromHash();
    document.querySelector("#case-share").addEventListener("click", async () => {
      const link = new URL(window.location.href);
      link.hash = `case-${currentCaseKey}`;
      caseShareStatus.textContent = "Copying case link...";
      try {
        if (!navigator.clipboard) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(link.href);
        caseShareStatus.textContent = "Case link copied.";
      } catch {
        caseShareStatus.textContent = `Copy this link: ${link.href}`;
      }
    });
    document.querySelector("#case-download").addEventListener("click", () => {
      const project = projectCases[currentCaseKey];
      const summary = [
        project.title, "", project.summary, "", `Challenge: ${project.challenge}`,
        `Approach: ${project.approach}`, `What exists: ${project.outcome}`, `Highlights: ${project.highlights}`,
        project.stack ? `Repository languages: ${project.stack}` : null,
        `Focus: ${project.focus}`, `Contribution: ${project.contribution}`,
        `Project status: ${project.status || "Not specified."}`,
        project.url ? `Live project: ${project.url}` : null,
        project.repo ? `Source: ${project.repo}` : null
      ].filter((line) => line !== null).join("\n");
      try {
        const url = URL.createObjectURL(new Blob([summary], { type: "text/plain;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `${currentCaseKey}-summary.txt`;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (error) {
        caseShareStatus.textContent = "The summary could not be downloaded in this browser.";
        console.error("Project summary download failed:", error);
      }
    });
    }

    const caseArchContainer = document.querySelector("#case-architecture");
    const caseArchNodes = document.querySelector("#case-arch-nodes");
    const caseArchDetail = document.querySelector("#case-arch-detail");
    function renderCaseArchitecture(stages) {
      if (!caseArchContainer || !caseArchNodes || !caseArchDetail || !Array.isArray(stages) || !stages.length) return;
      caseArchContainer.hidden = false;
      const buttons = stages.map((item, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "case-arch-node";
        btn.setAttribute("aria-pressed", String(idx === 0));
        const badge = document.createElement("span");
        badge.textContent = item.stage;
        const title = document.createElement("strong");
        title.textContent = item.title;
        btn.append(badge, title);
        btn.addEventListener("click", () => {
          buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === btn)));
          caseArchDetail.textContent = item.detail;
          playUiChime("tap");
        });
        return btn;
      });
      caseArchNodes.replaceChildren(...buttons);
      caseArchDetail.textContent = stages[0].detail;
    }

    const terminalForm = document.querySelector("#terminal-form");
    const terminalOutput = document.querySelector("#terminal-output");
    const terminalInput = document.querySelector("#terminal-command");
    const terminalHistory = [];
    let terminalHistoryIndex = -1;
    const cliPageRoutes = {
      home: "index.html",
      work: "work.html",
      cli: "cli.html",
      about: "about.html",
      labs: "labs.html",
      collaborate: "collaborate.html",
      contact: "contact.html",
      resume: "resume.html"
    };
    const terminalCommands = {
      about: "Dilshaj Ashrafi — CSE + AI student focused on web and application development and artificial intelligence. Co-creator of Kisaan Sathi.",
      skills: "Web and application development · Responsive interfaces · Full-stack applications · Artificial intelligence · AI-powered products",
      projects: "Kisaan Sathi · Autonomous AI Assistant & Knowledge Engine · Mind Care",
      kisaan: "Kisaan Sathi — smart farmer AI platform. Live: https://kissansathiindia.vercel.app/",
      resume: "Project-focused CV available at resume.html (run 'open resume' to visit or download PDF).",
      stats: "This portfolio preview is static; no live analytics endpoint is connected.",
      db: "This portfolio preview is a static web experience; it does not connect to a project database.",
      contact: "Email Dilshaj at dilshajashrafi@gmail.com, call +91 82929 92959, or use https://wa.me/918292992959",
      help: "Commands: about, skills, projects, kisaan, kisaan demo, resume, contact, arcade, game, breaker, reflex, memory, hack, theme dark|light, lang <code>, open <page>, bot <question>, clear (Tab to autocomplete)"
    };
    let openMiniGame = null;
    const autocompleteCommandPool = [
      ...Object.keys(terminalCommands),
      "kisaan demo", "arcade", "game", "breaker", "reflex", "memory", "hack", "theme dark", "theme light", "lang hi", "lang en",
      ...Object.keys(cliPageRoutes).map((p) => `open ${p}`),
      "bot ", "ask "
    ];

    function appendTerminalLine(text, className) {
      const line = document.createElement("p");
      line.className = className;
      line.textContent = text;
      terminalOutput.append(line);
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
      return line;
    }

    async function runTerminalCommand(value) {
      const raw = value.trim();
      const command = raw.toLowerCase();
      if (!command) return;
      terminalHistory.unshift(raw);
      if (terminalHistory.length > 30) terminalHistory.pop();
      terminalHistoryIndex = -1;
      appendTerminalLine(`dilshaj@portfolio:~$ ${raw}`, "terminal-command");
      terminalInput.value = "";
      playUiChime("tap");
      if (command === "clear") {
        terminalOutput.replaceChildren();
        return;
      }
      if (command === "kisaan demo") {
        appendTerminalLine("Opening Kisaan Sathi case file…", "terminal-response");
        window.location.href = "work.html#case-kisaan";
        return;
      }
      if (command === "theme dark" || command === "theme light") {
        const nextTheme = command.endsWith("light") ? "light" : "dark";
        if (typeof updateTheme === "function") updateTheme(nextTheme, true, true);
        appendTerminalLine(`Switched display theme to ${nextTheme} mode.`, "terminal-response");
        return;
      }
      if (command === "lang" || command.startsWith("lang ")) {
        const requested = raw.slice(4).trim();
        if (!requested) {
          appendTerminalLine("Usage: lang <code> (for example: lang hi or lang en).", "terminal-response");
          return;
        }
        const matchOpt = siteLanguageSelect && [...siteLanguageSelect.options].find(
          (opt) => !opt.disabled && opt.value.toLowerCase() === requested.toLowerCase()
        );
        if (!matchOpt) {
          appendTerminalLine(`Language code "${requested}" is unavailable. Try: en or hi.`, "terminal-response");
          return;
        }
        siteLanguageSelect.value = matchOpt.value;
        siteLanguageSelect.dispatchEvent(new Event("change"));
        appendTerminalLine(`Switching language to ${matchOpt.dataset.name || matchOpt.value}…`, "terminal-response");
        return;
      }
      if (["game", "arcade", "snake", "breaker", "reflex", "memory", "hack", "play"].includes(command)) {
        if (typeof openMiniGame === "function") {
          const targetMode = command === "breaker" ? "breaker" : command === "reflex" ? "reflex" : (command === "memory" || command === "hack") ? "memory" : "snake";
          openMiniGame(targetMode);
          appendTerminalLine(`Launched Cyber Arcade (${targetMode.toUpperCase()}).`, "terminal-response");
        } else {
          appendTerminalLine("Cyber Arcade dialog is unavailable in this environment.", "terminal-response");
        }
        return;
      }
      if (command === "open" || command.startsWith("open ")) {
        const pageKey = command.slice(4).trim();
        if (!pageKey || !cliPageRoutes[pageKey]) {
          appendTerminalLine(`Usage: open <${Object.keys(cliPageRoutes).join("|")}>`, "terminal-response");
          return;
        }
        appendTerminalLine(`Navigating to ${cliPageRoutes[pageKey]}…`, "terminal-response");
        window.location.href = cliPageRoutes[pageKey];
        return;
      }
      if (command.startsWith("bot ") || command.startsWith("ask ")) {
        const question = raw.slice(4).trim();
        if (!question) {
          appendTerminalLine("Ask a question after bot / ask, e.g. bot What is Kisaan Sathi?", "terminal-response");
          return;
        }
        const statusLine = appendTerminalLine("Asking Dilshaj's portfolio AI bot…", "terminal-response");
        const answer = await askDilshajBot(question);
        statusLine.textContent = `[${answer.source}] ${answer.text}`;
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
        return;
      }
      appendTerminalLine(terminalCommands[command] || `Command not found: ${command}. Type "help" to see available commands.`, "terminal-response");
    }

    if (terminalForm && terminalOutput && terminalInput) {
    terminalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      runTerminalCommand(terminalInput.value);
    });
    terminalInput.addEventListener("keydown", (event) => {
      if (event.key === "Tab") {
        const partial = terminalInput.value.trim().toLowerCase();
        if (!partial) return;
        const match = autocompleteCommandPool.find((candidate) => candidate.startsWith(partial));
        if (match) {
          event.preventDefault();
          terminalInput.value = match;
        }
        return;
      }
      if (event.key === "ArrowUp" && terminalHistory.length) {
        event.preventDefault();
        terminalHistoryIndex = Math.min(terminalHistoryIndex + 1, terminalHistory.length - 1);
        terminalInput.value = terminalHistory[terminalHistoryIndex];
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        terminalHistoryIndex = Math.max(terminalHistoryIndex - 1, -1);
        terminalInput.value = terminalHistoryIndex === -1 ? "" : terminalHistory[terminalHistoryIndex];
      }
    });
    document.querySelectorAll("[data-command]").forEach((button) => {
      button.addEventListener("click", () => runTerminalCommand(button.dataset.command));
    });
    }

    function getLocalBotResponse(question) {
      const q = question.toLowerCase();
      if (/\b(kisaan|sathi|farm|crop|agri|soil|irrigation|pest)\b/.test(q)) {
        return "Kisaan Sathi is a smart farmer platform co-created by Dilshaj Ashrafi with AI-focused crop guidance, irrigation planning, soil and pest care, and scheme info. Explore work.html#case-kisaan or https://kissansathiindia.vercel.app/.";
      }
      if (/\b(mind\s*care|wellbeing|focus|mood)\b/.test(q)) {
        return "Mind Care is a student-made collaborative wellbeing web app featuring mood reflection, a focus timer tool, multilingual support, and optional AI chat (credits Dilshaj among four developers). You can try the focus timer inside its case file on work.html.";
      }
      if (/\b(autonomous|knowledge|engine)\b/.test(q)) {
        return "Autonomous AI Assistant & Knowledge Engine is a featured portfolio project exploring autonomous assistance and connected knowledge workflows (detailed on work.html#case-assistant).";
      }
      if (/\b(skill|stack|tech|ai|study|cse|about|dilshaj|who)\b/.test(q)) {
        return "Dilshaj Ashrafi is a CSE + AI student focused on web and application development and practical AI products. Check about.html for the interactive skill radar and build log, and github.com/DilshajAshrafi for public repositories.";
      }
      if (/\b(resume|cv|pdf|hire|intern|collaborat)\b/.test(q)) {
        return "You can inspect or print Dilshaj's project-focused CV on resume.html (or download resume.pdf directly), and explore internship/collaboration info on collaborate.html.";
      }
      if (/\b(contact|email|phone|whatsapp|reach|instagram|github)\b/.test(q)) {
        return "You can email dilshajashrafi@gmail.com, call or WhatsApp +91 82929 92959, or visit contact.html for the direct contact form.";
      }
      if (/\b(lang|translat|hindi|english|language)\b/.test(q)) {
        return "The portfolio supports English and Hindi offline using a preloaded Hindi language pack and JSON catalog. Use the language picker in the navigation sidebar.";
      }
      if (/\b(project|work|portfolio|built|make)\b/.test(q)) {
        return "Featured portfolio projects are Kisaan Sathi (farmer AI platform), Autonomous AI Assistant & Knowledge Engine, and Mind Care (collaborative wellbeing web app). Visit work.html to filter and inspect each case file.";
      }
      return "I'm Dilshaj's portfolio AI bot. Ask me about Dilshaj's focus (CSE + AI, web/app dev), featured projects (Kisaan Sathi, Autonomous AI Engine, Mind Care), resume, Hindi & English support, or contact details.";
    }

    async function askDilshajBot(message) {
      const clean = message.trim();
      if (!clean) return { source: "LOCAL GUIDE", text: "Enter a question first." };
      if (window.location.protocol !== "file:" && navigator.onLine) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 8000);
        try {
          const response = await fetch("/api/assistant", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: clean }),
            signal: controller.signal
          });
          const data = await response.json().catch(() => null);
          window.clearTimeout(timer);
          if (response.ok && data && typeof data.reply === "string" && data.reply.trim()) {
            return { source: "LIVE AI", text: data.reply.trim() };
          }
        } catch {
          window.clearTimeout(timer);
        }
      }
      return { source: "LOCAL PORTFOLIO BOT", text: getLocalBotResponse(clean) };
    }

    const aiBotToggle = document.querySelector("#ai-bot-toggle");
    const aiBotPanel = document.querySelector("#ai-bot-panel");
    const aiBotClose = document.querySelector("#ai-bot-close");
    const aiBotClear = document.querySelector("#ai-bot-clear");
    const aiBotMessages = document.querySelector("#ai-bot-messages");
    const aiBotForm = document.querySelector("#ai-bot-form");
    const aiBotInput = document.querySelector("#ai-bot-input");
    const aiBotStatus = document.querySelector("#ai-bot-status");
    const aiBotHistoryKey = "dilshaj-portfolio-bot-history";

    function appendBotBubble(role, text, badgeText) {
      if (!aiBotMessages) return;
      const bubble = document.createElement("div");
      bubble.className = `ai-bot-msg ai-bot-msg--${role}`;
      if (badgeText) {
        const meta = document.createElement("span");
        meta.className = "ai-bot-msg-meta";
        meta.textContent = badgeText;
        bubble.append(meta);
      }
      const copy = document.createElement("p");
      copy.textContent = text;
      bubble.append(copy);
      aiBotMessages.append(bubble);
      aiBotMessages.scrollTop = aiBotMessages.scrollHeight;
    }

    function saveBotHistory() {
      if (!aiBotMessages) return;
      try {
        const items = [...aiBotMessages.querySelectorAll(".ai-bot-msg")].slice(-12).map((el) => ({
          role: el.classList.contains("ai-bot-msg--user") ? "user" : "bot",
          badge: el.querySelector(".ai-bot-msg-meta")?.textContent || "",
          text: el.querySelector("p")?.textContent || ""
        }));
        window.sessionStorage.setItem(aiBotHistoryKey, JSON.stringify(items));
      } catch {}
    }

    function setBotOpen(open) {
      if (!aiBotToggle || !aiBotPanel) return;
      aiBotPanel.hidden = !open;
      aiBotToggle.setAttribute("aria-expanded", String(open));
      if (open) {
        playUiChime("open");
        if (aiBotInput) aiBotInput.focus();
      }
    }

    if (aiBotToggle && aiBotPanel) {
      try {
        const saved = JSON.parse(window.sessionStorage.getItem(aiBotHistoryKey) || "[]");
        if (Array.isArray(saved) && saved.length && aiBotMessages) {
          aiBotMessages.replaceChildren();
          saved.forEach((item) => {
            if (item && item.text) appendBotBubble(item.role === "user" ? "user" : "bot", item.text, item.badge);
          });
        }
      } catch {}
      aiBotToggle.addEventListener("click", () => setBotOpen(aiBotPanel.hidden));
      aiBotClose?.addEventListener("click", () => setBotOpen(false));
      aiBotClear?.addEventListener("click", () => {
        if (aiBotMessages) {
          aiBotMessages.replaceChildren();
          appendBotBubble("bot", "Chat cleared. Ask anything about Dilshaj's projects, stack, resume, or how to collaborate.", "PERSONAL AI BOT");
        }
        try { window.sessionStorage.removeItem(aiBotHistoryKey); } catch {}
        if (aiBotStatus) aiBotStatus.textContent = "Conversation cleared.";
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !aiBotPanel.hidden) setBotOpen(false);
      });

      async function handleBotQuestion(question) {
        const clean = question.trim();
        if (!clean) return;
        appendBotBubble("user", clean, "YOU");
        saveBotHistory();
        if (aiBotInput) aiBotInput.value = "";
        if (aiBotStatus) aiBotStatus.textContent = "Thinking…";
        const reply = await askDilshajBot(clean);
        playUiChime("send");
        appendBotBubble("bot", reply.text, reply.source);
        saveBotHistory();
        if (aiBotStatus) aiBotStatus.textContent = `${reply.source} replied.`;
      }

      aiBotForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        if (aiBotInput) handleBotQuestion(aiBotInput.value);
      });
      aiBotPanel.querySelectorAll("[data-bot-prompt]").forEach((btn) => {
        btn.addEventListener("click", () => handleBotQuestion(btn.dataset.botPrompt || ""));
      });
    }

    const liveWaveCanvas = document.querySelector("#live-wave-canvas");
    const energyModeBtn = document.querySelector("#energy-mode-btn");
    const pulseBurstBtn = document.querySelector("#pulse-burst-btn");
    const quickThemeBtn = document.querySelector("#quick-theme-btn");
    const liveUptimeEl = document.querySelector("#live-session-uptime");
    const instantAiOutput = document.querySelector("#instant-ai-output");
    const deckArcadeRankEl = document.querySelector("#deck-arcade-rank");

    if (liveUptimeEl) {
      let uptimeSecs = 0;
      const uptimeTimer = window.setInterval(() => {
        if (document.hidden) return;
        uptimeSecs += 1;
        const mm = String(Math.floor(uptimeSecs / 60)).padStart(2, "0");
        const ss = String(uptimeSecs % 60).padStart(2, "0");
        liveUptimeEl.textContent = `UPTIME ${mm}:${ss}`;
      }, 1000);
      if (uptimeTimer && typeof uptimeTimer.unref === "function") uptimeTimer.unref();
    }

    let waveSurge = 1;
    let matrixStreamActive = false;
    let wavePointerNormX = 0.5;
    function playSynthTone(freq = 523.25) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (typeof AudioCtx !== "function") return;
      try {
        if (!uiAudioContext) uiAudioContext = new AudioCtx();
        if (uiAudioContext.state === "suspended" && typeof uiAudioContext.resume === "function") {
          uiAudioContext.resume().catch(() => {});
        }
        const now = uiAudioContext.currentTime;
        const osc = uiAudioContext.createOscillator();
        const gain = uiAudioContext.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.14);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(gain);
        gain.connect(uiAudioContext.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      } catch {}
    }

    if (liveWaveCanvas) {
      const waveCtx = liveWaveCanvas.getContext?.("2d");
      let wavePhase = 0;
      let waveFrame = 0;
      const matrixCols = Array.from({ length: 24 }, (_, idx) => ({
        x: idx * 13.5 + 4,
        y: Math.random() * 78,
        speed: 1.1 + Math.random() * 1.5
      }));

      liveWaveCanvas.addEventListener("pointermove", (event) => {
        const rect = liveWaveCanvas.getBoundingClientRect();
        if (rect.width) wavePointerNormX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      });
      liveWaveCanvas.addEventListener("pointerdown", () => {
        waveSurge = 2.15;
        playSynthTone(440 + wavePointerNormX * 440);
      });

      function drawWaveSynth() {
        waveFrame = 0;
        if (!waveCtx || document.hidden || motionLimited) return;
        const w = liveWaveCanvas.width || 320;
        const h = liveWaveCanvas.height || 78;
        const boost = (window.__heroEnergyBoost || 1) * waveSurge;
        wavePhase += 0.055 * boost;
        waveSurge = Math.max(1, waveSurge * 0.96);
        waveCtx.clearRect(0, 0, w, h);

        if (matrixStreamActive) {
          waveCtx.fillStyle = `rgba(${themeAccentRgb}, 0.52)`;
          waveCtx.font = "9px monospace";
          const glyphs = "01AI<>/+*";
          for (const col of matrixCols) {
            col.y = (col.y + col.speed * boost) % (h + 12);
            const ch = glyphs[Math.floor((col.y + col.x) % glyphs.length)];
            waveCtx.fillText?.(ch, col.x, col.y);
          }
        }

        const barCount = 22;
        const barStep = w / barCount;
        for (let b = 0; b < barCount; b += 1) {
          const norm = b / barCount;
          const focusDist = Math.abs(norm - wavePointerNormX);
          const pointerLift = Math.max(0, 1 - focusDist * 3.5) * 14;
          const barH = Math.max(6, ((Math.sin(wavePhase * 1.4 + b * 0.55) + 1) * 11 * Math.min(1.8, boost)) + pointerLift);
          waveCtx.fillStyle = `rgba(${themeAccentRgb}, ${(0.22 + (barH / h) * 0.45).toFixed(2)})`;
          waveCtx.fillRect(b * barStep + 2, h - barH, barStep - 4, barH);
        }

        waveCtx.strokeStyle = `rgba(${themeAccentRgb}, 0.95)`;
        waveCtx.lineWidth = 2;
        waveCtx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const y = h / 2 + Math.sin(x * 0.04 + wavePhase) * (14 * Math.min(2, boost)) + Math.cos(x * 0.02 - wavePhase * 0.7) * 6;
          if (x === 0) waveCtx.moveTo(x, y);
          else waveCtx.lineTo(x, y);
        }
        waveCtx.stroke();
        waveCtx.strokeStyle = `rgba(${themePrimaryTextRgb}, 0.34)`;
        waveCtx.lineWidth = 1.2;
        waveCtx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = h / 2 + Math.cos(x * 0.035 - wavePhase * 0.9) * 10;
          if (x === 0) waveCtx.moveTo(x, y);
          else waveCtx.lineTo(x, y);
        }
        waveCtx.stroke();
        waveFrame = requestAnimationFrame(drawWaveSynth);
      }
      if (!motionLimited) waveFrame = requestAnimationFrame(drawWaveSynth);
      document.addEventListener("visibilitychange", () => { if (!document.hidden && !motionLimited && !waveFrame) waveFrame = requestAnimationFrame(drawWaveSynth); });
    }

    document.querySelectorAll("[data-synth-freq]").forEach((pad) => {
      pad.addEventListener("click", () => {
        const freq = Number.parseFloat(pad.getAttribute("data-synth-freq") || "523.25");
        waveSurge = 2.25;
        playSynthTone(freq);
      });
    });

    const chordBtn = document.querySelector("#play-synth-chord");
    if (chordBtn) {
      chordBtn.addEventListener("click", () => {
        const notes = [523.25, 659.25, 783.99, 987.77];
        notes.forEach((freq, idx) => {
          const timer = window.setTimeout(() => {
            waveSurge = 2.4;
            playSynthTone(freq);
          }, idx * 95);
          if (timer && typeof timer.unref === "function") timer.unref();
        });
      });
    }

    const auroraGlowBtn = document.querySelector("#toggle-vivid-glow");
    if (auroraGlowBtn) {
      auroraGlowBtn.addEventListener("click", () => {
        const vivid = auroraGlowBtn.getAttribute("aria-pressed") !== "true";
        auroraGlowBtn.setAttribute("aria-pressed", String(vivid));
        auroraGlowBtn.textContent = vivid ? "> AURORA: VIVID" : "> AURORA: SOFT";
        if (vivid) document.documentElement.setAttribute("data-aurora", "vivid");
        else document.documentElement.removeAttribute("data-aurora");
        playSynthTone(vivid ? 880 : 587.33);
      });
    }

    const blueprintGridBtn = document.querySelector("#toggle-blueprint-grid");
    if (blueprintGridBtn) {
      blueprintGridBtn.addEventListener("click", () => {
        const isBlueprint = blueprintGridBtn.getAttribute("aria-pressed") !== "true";
        blueprintGridBtn.setAttribute("aria-pressed", String(isBlueprint));
        blueprintGridBtn.textContent = isBlueprint ? "> BLUEPRINT GRID: ON" : "> BLUEPRINT GRID";
        document.body.classList.toggle("blueprint-surface", isBlueprint);
        playSynthTone(isBlueprint ? 783.99 : 523.25);
      });
    }

    const synthLoopBtn = document.querySelector("#toggle-synth-loop");
    if (synthLoopBtn) {
      const synthPadButtons = [...document.querySelectorAll("[data-synth-freq]")];
      const loopFreqs = [523.25, 659.25, 783.99, 987.77];
      let loopTimer = null;
      let loopStep = 0;
      synthLoopBtn.addEventListener("click", () => {
        const isPlaying = synthLoopBtn.getAttribute("aria-pressed") !== "true";
        synthLoopBtn.setAttribute("aria-pressed", String(isPlaying));
        synthLoopBtn.textContent = isPlaying ? "■ STOP LOOP" : "▶ BEAT LOOP";
        if (loopTimer) {
          window.clearInterval(loopTimer);
          loopTimer = null;
        }
        synthPadButtons.forEach((b) => b.classList.remove("is-step-active"));
        if (!isPlaying) return;
        const triggerStep = () => {
          if (document.hidden) return;
          synthPadButtons.forEach((b, idx) => b.classList.toggle("is-step-active", idx === loopStep));
          waveSurge = 2.05;
          playSynthTone(loopFreqs[loopStep % loopFreqs.length]);
          loopStep = (loopStep + 1) % loopFreqs.length;
        };
        triggerStep();
        loopTimer = window.setInterval(triggerStep, 300);
        if (loopTimer && typeof loopTimer.unref === "function") loopTimer.unref();
      });
    }

    const showcaseTitleEl = document.querySelector("#showcase-title");
    const showcaseKickerEl = document.querySelector("#showcase-kicker");
    const showcaseSummaryEl = document.querySelector("#showcase-summary");
    const showcaseLinkEl = document.querySelector("#showcase-primary-link");
    const showcaseNodeDetailEl = document.querySelector("#showcase-node-detail");
    const breatheToggleBtn = document.querySelector("#toggle-breathe-guide");
    const breatheBoxEl = document.querySelector("#showcase-breathe-box");

    if (showcaseTitleEl && showcaseNodeDetailEl) {
      const showcaseCatalog = {
        kisaan: {
          kicker: "AGRI-TECH / LIVE PRODUCTION",
          title: "Kisaan Sathi AI Platform",
          summary: "Real-time farmer support connecting seasonal crop cycles, irrigation pacing, soil diagnostics, and verified scheme lookups into one intuitive multilingual experience.",
          href: "work.html#case-kisaan",
          linkLabel: "INSPECT CASE FILE ↗",
          steps: [
            { label: "Field Input", detail: "NODE 01 · Captures crop type, region, soil condition, and farmer questions cleanly on mobile or desktop." },
            { label: "Soil & Season Context", detail: "NODE 02 · Matches regional season timing, moisture needs, and local agricultural advisories." },
            { label: "AI Crop Synthesis", detail: "NODE 03 · Generates practical step-by-step guidance for irrigation, pest defense, and yield care." },
            { label: "Actionable Guidance", detail: "NODE 04 · Delivers clear bilingual next steps plus government scheme discovery live at kissansathiindia.vercel.app." }
          ]
        },
        assistant: {
          kicker: "AI ARCHITECTURE / KNOWLEDGE ENGINE",
          title: "Autonomous AI & Knowledge Engine",
          summary: "Structured reasoning pipeline linking user queries to indexed project chunks, grounded context trees, and deterministic fallbacks with zero hallucinated claims.",
          href: "work.html#case-assistant",
          linkLabel: "OPEN ARCHITECTURE ↗",
          steps: [
            { label: "Query Parser", detail: "NODE 01 · Tokenizes natural-language questions cleanly across CLI, bot dock, and Labs search." },
            { label: "Knowledge Index", detail: "NODE 02 · Scores weighted project chunks across architecture docs, resume milestones, and live code." },
            { label: "Model / Fallback Core", detail: "NODE 03 · Routes seamlessly between server-side Gemini inference and verified local portfolio grounding." },
            { label: "Verified Reply", detail: "NODE 04 · Streams concise, accurate guidance with source badges and keyboard-friendly controls." }
          ]
        },
        "mind-care": {
          kicker: "WELLBEING WEB APP / HUMAN-CENTERED UX",
          title: "Mind Care Student Companion",
          summary: "Reflective focus timers, guided breathing cadences, bilingual accessibility, and optional supportive AI chat built for calm student daily habits.",
          href: "work.html#case-mind-care",
          linkLabel: "EXPLORE MIND CARE ↗",
          steps: [
            { label: "Calm Check-In", detail: "NODE 01 · Welcomes students with low-clutter, eye-friendly Midnight & Crisp Cobalt typography." },
            { label: "Focus Pacing", detail: "NODE 02 · Coordinates distraction-free sprint timers and steady 6-second breathing visual rhythm." },
            { label: "Multilingual Support", detail: "NODE 03 · Ensures key flows remain understandable in English and Hindi without extra bloat." },
            { label: "Private Reflection", detail: "NODE 04 · Keeps personal reflections lightweight on the client with optional conversational prompts." }
          ]
        }
      };

      let activeShowcaseKey = "kisaan";
      let activeStepIdx = 0;

      function renderShowcaseBlueprint(projectKey = activeShowcaseKey, stepIdx = 0) {
        const data = showcaseCatalog[projectKey] || showcaseCatalog.kisaan;
        activeShowcaseKey = projectKey;
        activeStepIdx = stepIdx;
        if (showcaseKickerEl) showcaseKickerEl.textContent = data.kicker;
        showcaseTitleEl.textContent = data.title;
        if (showcaseSummaryEl) showcaseSummaryEl.textContent = data.summary;
        if (showcaseLinkEl) {
          showcaseLinkEl.setAttribute("href", data.href);
          showcaseLinkEl.textContent = data.linkLabel;
        }
        data.steps.forEach((st, idx) => {
          const lbl = document.querySelector(`#pipe-label-${idx}`);
          if (lbl) lbl.textContent = st.label;
        });
        document.querySelectorAll("[data-showcase-project]").forEach((tab) => {
          tab.setAttribute("aria-selected", String(tab.getAttribute("data-showcase-project") === projectKey));
        });
        document.querySelectorAll("[data-pipeline-step]").forEach((nodeBtn) => {
          nodeBtn.setAttribute("aria-pressed", String(Number(nodeBtn.getAttribute("data-pipeline-step")) === stepIdx));
        });
        showcaseNodeDetailEl.textContent = data.steps[stepIdx]?.detail || "";
      }

      document.querySelectorAll("[data-showcase-project]").forEach((tab) => {
        tab.addEventListener("click", () => {
          renderShowcaseBlueprint(tab.getAttribute("data-showcase-project") || "kisaan", 0);
          playUiChime("open");
        });
      });

      document.querySelectorAll("[data-pipeline-step]").forEach((nodeBtn) => {
        nodeBtn.addEventListener("click", () => {
          const idx = Number(nodeBtn.getAttribute("data-pipeline-step")) || 0;
          renderShowcaseBlueprint(activeShowcaseKey, idx);
          playUiChime("tap");
        });
      });

      if (breatheToggleBtn && breatheBoxEl) {
        breatheToggleBtn.addEventListener("click", () => {
          const isOpen = breatheToggleBtn.getAttribute("aria-pressed") !== "true";
          breatheToggleBtn.setAttribute("aria-pressed", String(isOpen));
          breatheToggleBtn.textContent = isOpen ? "HIDE CADENCE ◉" : "FOCUS CADENCE ◌";
          breatheBoxEl.hidden = !isOpen;
          playSynthTone(isOpen ? 523.25 : 440);
        });
      }
    }

    document.querySelectorAll("[data-craft-filter]").forEach((filterBtn) => {
      filterBtn.addEventListener("click", () => {
        const target = filterBtn.getAttribute("data-craft-filter") || "all";
        document.querySelectorAll("[data-craft-filter]").forEach((b) => {
          b.setAttribute("aria-pressed", String(b === filterBtn));
        });
        document.querySelectorAll("[data-craft-group]").forEach((card) => {
          const grp = card.getAttribute("data-craft-group");
          card.hidden = target !== "all" && grp !== target;
        });
        playUiChime("tap");
      });
    });

    const synergyReadout = document.querySelector("#craft-synergy-readout");
    if (synergyReadout) {
      const synergyCopy = {
        gemini: "Gemini AI powers the live assistant endpoint (/api/assistant) and backs the offline-aware Personal AI Bot across all portfolio pages.",
        sw: "Service Worker (dilshaj-portfolio-shell-v41) preloads core pages, styles, scripts, and Hindi offline packs for instant repeat visits.",
        canvas: "Hardware-accelerated HTML5 Canvas 2D powers the Wave Synth Studio visualizer and all 4 Cyber Arcade mini-games.",
        wcag: "Live WCAG AA/AAA luminance ratio checking in labs.html guarantees crisp contrast in both Midnight Cyan and Crisp Cobalt modes.",
        i18n: "Preloaded Hindi HTML snapshots and JSON attribute catalogs translate navigation and dynamic replies cleanly with zero external tracker scripts."
      };
      document.querySelectorAll("[data-synergy-tech]").forEach((techBtn) => {
        techBtn.addEventListener("click", () => {
          const key = techBtn.getAttribute("data-synergy-tech");
          document.querySelectorAll("[data-synergy-tech]").forEach((b) => b.setAttribute("aria-pressed", String(b === techBtn)));
          synergyReadout.textContent = synergyCopy[key] || synergyCopy.gemini;
          playUiChime("open");
        });
      });
    }

    if (energyModeBtn) {
      window.__heroEnergyBoost = 1;
      energyModeBtn.addEventListener("click", () => {
        const isHyper = energyModeBtn.getAttribute("aria-pressed") !== "true";
        energyModeBtn.setAttribute("aria-pressed", String(isHyper));
        energyModeBtn.textContent = isHyper ? "ENERGY: HYPER 2.4x" : "ENERGY: BALANCED";
        window.__heroEnergyBoost = isHyper ? 2.4 : 1;
        playUiChime("open");
      });
    }

    if (pulseBurstBtn) {
      pulseBurstBtn.addEventListener("click", () => {
        waveSurge = 2.4;
        playSynthTone(880);
      });
    }

    if (quickThemeBtn && themeToggle) {
      quickThemeBtn.addEventListener("click", () => themeToggle.click());
    }

    const speakBriefBtn = document.querySelector("#speak-brief-btn");
    if (instantAiOutput) {
      const instantTopics = {
        kisaan: "Kisaan Sathi is a live AI-powered farmer-support web app featuring crop planning, irrigation scheduling, soil health care, and government scheme discovery (kissansathiindia.vercel.app).",
        stack: "Core Stack: Modern HTML5 / CSS3 / JavaScript, React & Next.js workflows, REST & serverless APIs, Gemini / LLM integration, offline-first PWAs, and accessible UI architecture.",
        ai: "AI Projects: Built Kisaan Sathi farmer AI advisor, an Autonomous AI Knowledge Engine for connected task graphs, and Mind Care multilingual AI reflection support.",
        roadmap: "Active Roadmap: Expanding interactive tools, tightening English & Hindi offline performance, and shipping clean multi-page developer & AI showcases.",
        hire: "Dilshaj blends strong CSE + AI fundamentals with real shipped products (Kisaan Sathi, Autonomous AI Engine, Mind Care), rapid prototyping, and bilingual English/Hindi UX polish."
      };
      let typeTimer = null;
      document.querySelectorAll("[data-instant-topic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-instant-topic");
          const fullText = instantTopics[key] || instantTopics.kisaan;
          if (typeTimer) window.clearInterval(typeTimer);
          playUiChime("open");
          if (motionLimited) {
            instantAiOutput.textContent = fullText;
            return;
          }
          let cursor = 0;
          instantAiOutput.textContent = "";
          typeTimer = window.setInterval(() => {
            cursor += 3;
            instantAiOutput.textContent = fullText.slice(0, cursor);
            if (cursor >= fullText.length) {
              window.clearInterval(typeTimer);
              typeTimer = null;
            }
          }, 18);
          if (typeTimer && typeof typeTimer.unref === "function") typeTimer.unref();
        });
      });
      if (speakBriefBtn) {
        speakBriefBtn.addEventListener("click", () => {
          const text = instantAiOutput.textContent?.trim();
          if (!text || typeof window.speechSynthesis === "undefined" || typeof window.SpeechSynthesisUtterance !== "function") return;
          try {
            window.speechSynthesis.cancel();
            const utter = new window.SpeechSynthesisUtterance(text);
            utter.rate = 1.04;
            window.speechSynthesis.speak(utter);
          } catch {}
        });
      }
    }

    const sysCheckBtn = document.querySelector("#run-system-check");
    const matrixBtn = document.querySelector("#toggle-matrix-rain");
    const copyLinkBtn = document.querySelector("#copy-site-link");
    const cmdStatusEl = document.querySelector("#live-command-status");

    if (sysCheckBtn && cmdStatusEl) {
      sysCheckBtn.addEventListener("click", () => {
        playSynthTone(659.25);
        cmdStatusEl.textContent = "SCANNING: PAGES [8/8] · I18N [EN/HI] · ARCADE [4 GAMES]…";
        const t = window.setTimeout(() => {
          playSynthTone(987.77);
          cmdStatusEl.textContent = "ALL SYSTEMS OPTIMAL · PWA + AI BOT + 4-GAME ARCADE READY";
        }, 420);
        if (t && typeof t.unref === "function") t.unref();
      });
    }
    if (matrixBtn && cmdStatusEl) {
      matrixBtn.addEventListener("click", () => {
        matrixStreamActive = !matrixStreamActive;
        matrixBtn.setAttribute("aria-pressed", String(matrixStreamActive));
        matrixBtn.textContent = matrixStreamActive ? "> MATRIX STREAM: ON" : "> MATRIX STREAM";
        cmdStatusEl.textContent = matrixStreamActive ? "MATRIX DATA STREAM ACTIVE IN SYNTH DISPLAY" : "MATRIX STREAM PAUSED";
        playSynthTone(matrixStreamActive ? 783.99 : 523.25);
      });
    }
    if (copyLinkBtn && cmdStatusEl) {
      copyLinkBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard?.writeText?.(window.location.href);
          cmdStatusEl.textContent = "COPIED PORTFOLIO LINK TO CLIPBOARD";
          playSynthTone(880);
        } catch {
          cmdStatusEl.textContent = `SHARE URL: ${window.location.href}`;
        }
      });
    }

    document.querySelectorAll("[data-launch-arcade]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-launch-arcade") || "snake";
        if (typeof openMiniGame === "function") openMiniGame(mode);
      });
    });

    const aiBotDock = document.querySelector(".ai-bot-dock");
    if (aiBotDock && aiBotToggle) {
      function createGameEl(tag, attrs = {}, text = "") {
        const node = document.createElement(tag);
        Object.entries(attrs).forEach(([key, val]) => {
          if (val !== undefined && val !== null) node.setAttribute(key, String(val));
        });
        if (text) node.textContent = text;
        return node;
      }

      const dockActions = createGameEl("div", { class: "ai-bot-dock-actions" });
      const miniGameToggle = createGameEl("button", {
        class: "mini-game-toggle",
        id: "mini-game-toggle",
        type: "button",
        "aria-haspopup": "dialog",
        "aria-controls": "mini-game-dialog",
        "aria-label": "Play Cyber Arcade mini-games"
      });
      miniGameToggle.append(
        createGameEl("span", { class: "mini-game-glyph", "aria-hidden": "true" }, "◈"),
        createGameEl("span", { class: "mini-game-toggle-label-extra" }, "PLAY"),
        createGameEl("span", {}, "ARCADE")
      );
      dockActions.append(miniGameToggle, aiBotToggle);
      aiBotDock.append(dockActions);

      const gameDialog = createGameEl("dialog", {
        class: "mini-game-dialog",
        id: "mini-game-dialog",
        "data-translation-preserve": "",
        "aria-labelledby": "mini-game-title"
      });
      const gameShell = createGameEl("div", { class: "mini-game-shell" });
      const gameHead = createGameEl("div", { class: "mini-game-head" });
      const gameTitleWrap = createGameEl("div");
      const xpPill = createGameEl("div", { class: "mini-game-xp-pill", id: "mini-game-xp" }, "TOTAL XP: 0 · RANK: INITIATE");
      const badgeStrip = createGameEl("div", { class: "mini-game-badges", id: "mini-game-badges" });
      const badgeFirst = createGameEl("span", { class: "mini-game-badge" }, "FIRST SCORE");
      const badgeExplorer = createGameEl("span", { class: "mini-game-badge" }, "MULTI-GAME");
      const badgeLegend = createGameEl("span", { class: "mini-game-badge" }, "PRO 300+ XP");
      badgeStrip.append(badgeFirst, badgeExplorer, badgeLegend);
      gameTitleWrap.append(
        createGameEl("span", { class: "mini-game-kicker" }, "CYBER ARCADE / 4 PLAYABLE GAMES"),
        createGameEl("strong", { id: "mini-game-title" }, "Neon Node Snake"),
        xpPill,
        badgeStrip
      );
      const gameCloseBtn = createGameEl("button", {
        class: "mini-game-close",
        id: "mini-game-close",
        type: "button",
        "aria-label": "Close Cyber Arcade"
      }, "×");
      gameHead.append(gameTitleWrap, gameCloseBtn);

      const tabsBar = createGameEl("div", { class: "mini-game-tabs", role: "tablist", "aria-label": "Choose mini-game" });
      const tabSnake = createGameEl("button", { class: "mini-game-tab", type: "button", role: "tab", "data-game-mode": "snake", "aria-selected": "true" }, "01 · SNAKE");
      const tabBreaker = createGameEl("button", { class: "mini-game-tab", type: "button", role: "tab", "data-game-mode": "breaker", "aria-selected": "false" }, "02 · BREAKER");
      const tabReflex = createGameEl("button", { class: "mini-game-tab", type: "button", role: "tab", "data-game-mode": "reflex", "aria-selected": "false" }, "03 · REFLEX");
      const tabMemory = createGameEl("button", { class: "mini-game-tab", type: "button", role: "tab", "data-game-mode": "memory", "aria-selected": "false" }, "04 · MEMORY");
      tabsBar.append(tabSnake, tabBreaker, tabReflex, tabMemory);

      const statOneLabel = createGameEl("span", {}, "SCORE");
      const scoreValueEl = createGameEl("strong", { id: "mini-game-score" }, "0");
      const statTwoLabel = createGameEl("span", {}, "BEST");
      const bestValueEl = createGameEl("strong", { id: "mini-game-best" }, "0");
      const statThreeLabel = createGameEl("span", {}, "SPEED");
      const thirdValueEl = createGameEl("strong", { id: "mini-game-speed" }, "1.0x");
      const statsRow = createGameEl("div", { class: "mini-game-stats" });
      const scoreCard = createGameEl("div", { class: "mini-game-stat" });
      scoreCard.append(statOneLabel, scoreValueEl);
      const bestCard = createGameEl("div", { class: "mini-game-stat" });
      bestCard.append(statTwoLabel, bestValueEl);
      const speedCard = createGameEl("div", { class: "mini-game-stat" });
      speedCard.append(statThreeLabel, thirdValueEl);
      statsRow.append(scoreCard, bestCard, speedCard);

      const stage = createGameEl("div", { class: "mini-game-stage" });
      const gameCanvas = createGameEl("canvas", {
        id: "mini-game-canvas",
        width: "324",
        height: "324",
        "aria-label": "Cyber Arcade game board"
      });
      const overlay = createGameEl("div", { class: "mini-game-overlay", id: "mini-game-overlay" });
      const overlayTitle = createGameEl("strong", { id: "mini-game-status-title" }, "NEON NODE SNAKE");
      const overlayDesc = createGameEl("p", { id: "mini-game-status-copy" }, "Collect glowing nodes to grow. Bonus orbs award +25 pts.");
      const overlayActionBtn = createGameEl("button", { class: "mini-game-primary", id: "mini-game-start", type: "button" }, "START GAME");
      overlay.append(overlayTitle, overlayDesc, overlayActionBtn);
      stage.append(gameCanvas, overlay);

      const toolbar = createGameEl("div", { class: "mini-game-toolbar" });
      const pauseBtn = createGameEl("button", { class: "mini-game-btn", id: "mini-game-pause", type: "button" }, "PAUSE");
      const restartBtn = createGameEl("button", { class: "mini-game-btn", id: "mini-game-restart", type: "button" }, "RESTART");
      const turboBtn = createGameEl("button", { class: "mini-game-btn", id: "mini-game-turbo", type: "button", "aria-pressed": "false" }, "TURBO: OFF");
      const wallsBtn = createGameEl("button", { class: "mini-game-btn", id: "mini-game-walls", type: "button", "aria-pressed": "false" }, "WALLS: SOLID");
      toolbar.append(pauseBtn, restartBtn, turboBtn, wallsBtn);

      const dpad = createGameEl("div", { class: "mini-game-dpad", role: "group", "aria-label": "Game direction controls" });
      const btnUp = createGameEl("button", { type: "button", "data-dir": "up", "aria-label": "Move up" }, "▲");
      const btnLeft = createGameEl("button", { type: "button", "data-dir": "left", "aria-label": "Move left" }, "◀");
      const btnDown = createGameEl("button", { type: "button", "data-dir": "down", "aria-label": "Move down" }, "▼");
      const btnRight = createGameEl("button", { type: "button", "data-dir": "right", "aria-label": "Move right" }, "▶");
      dpad.append(btnUp, btnLeft, btnDown, btnRight);

      const hint = createGameEl("p", { class: "mini-game-hint" }, "Laptop: Arrow keys / WASD / Mouse · Phone: Swipe, slide, or tap targets");
      gameShell.append(gameHead, tabsBar, statsRow, stage, toolbar, dpad, hint);
      gameDialog.append(gameShell);
      document.body.append(gameDialog);

      const BOARD_PX = 324;
      const GRID_SIZE = 18;
      const CELL = 18;
      const BEST_KEYS = {
        snake: "dilshaj-portfolio-snake-best",
        breaker: "dilshaj-portfolio-breaker-best",
        reflex: "dilshaj-portfolio-reflex-best",
        memory: "dilshaj-portfolio-memory-best"
      };
      const bestScores = { snake: 0, breaker: 0, reflex: 0, memory: 0 };
      Object.entries(BEST_KEYS).forEach(([mode, key]) => {
        try {
          bestScores[mode] = Math.max(0, Number.parseInt(window.localStorage.getItem(key) || "0", 10) || 0);
        } catch {}
      });

      function saveBestScore(mode, val) {
        if (val > bestScores[mode]) {
          bestScores[mode] = val;
          try { window.localStorage.setItem(BEST_KEYS[mode], String(val)); } catch {}
        }
        const totalXp = bestScores.snake + bestScores.breaker + bestScores.reflex + bestScores.memory;
        const playedCount = Object.values(bestScores).filter((v) => v > 0).length;
        const rank = totalXp >= 600 ? "APEX" : totalXp >= 300 ? "ARCHITECT" : totalXp >= 100 ? "RUNNER" : "INITIATE";
        xpPill.textContent = `TOTAL XP: ${totalXp} · RANK: ${rank}`;
        if (deckArcadeRankEl) deckArcadeRankEl.textContent = `RANK: ${rank} (${totalXp} XP)`;
        badgeFirst.classList.toggle("is-unlocked", totalXp > 0);
        badgeExplorer.classList.toggle("is-unlocked", playedCount >= 2);
        badgeLegend.classList.toggle("is-unlocked", totalXp >= 300);
      }

      let activeMode = "snake";
      let gameState = "ready";
      let score = 0;
      let turboMode = false;
      let tickTimer = null;
      let frameId = 0;

      // Snake state
      let snake = [];
      let direction = { x: 1, y: 0 };
      let turnQueue = [];
      let food = { x: 12, y: 9, bonus: false };
      let eatenCount = 0;
      let wrapWalls = false;

      // Void Breaker state
      let paddle = { x: 122, w: 80, h: 10, vx: 0 };
      let ball = { x: 162, y: 268, vx: 3.1, vy: -3.2, r: 6.5 };
      let bricks = [];
      let breakerLives = 3;
      let breakerCombo = 1;

      // Cyber Reflex state
      let reflexTarget = null;
      let reflexTimeLeftMs = 25000;
      let reflexStreak = 0;
      let reflexLastMs = 0;
      let reflexLastTick = 0;

      // Neural Memory Matrix state
      let memorySequence = [];
      let memoryPlayerStep = 0;
      let memoryRound = 1;
      let memoryAccepting = false;
      let memoryActivePad = -1;
      const memoryPadFreqs = [523.25, 659.25, 783.99, 987.77];

      // Cyber Arcade particle sparks (pure 2D inside game canvas)
      let arcadeSparks = [];
      function spawnArcadeSparks(x, y, count = 10) {
        for (let i = 0; i < count; i += 1) {
          const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
          const sp = 1.4 + Math.random() * 2.2;
          arcadeSparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 });
        }
      }
      function renderArcadeSparks(ctx, pal) {
        if (!arcadeSparks.length) return;
        arcadeSparks = arcadeSparks.filter((s) => s.life > 0.06);
        for (const s of arcadeSparks) {
          s.x += s.vx;
          s.y += s.vy;
          s.life *= 0.88;
          ctx.fillStyle = pal.accent;
          ctx.globalAlpha = s.life;
          ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
        }
        ctx.globalAlpha = 1;
      }

      function getGamePalette() {
        const isLight = document.documentElement.dataset.theme === "light";
        const computed = typeof window.getComputedStyle === "function" ? window.getComputedStyle(document.documentElement) : null;
        const readToken = (name, fallback) => computed?.getPropertyValue?.(name)?.trim() || fallback;
        return {
          bg: readToken("--background", isLight ? "#F8FAFC" : "#0B1120"),
          surface: readToken("--surface", isLight ? "#FFFFFF" : "#1E293B"),
          border: readToken("--border", isLight ? "#E2E8F0" : "#334155"),
          accent: readToken("--accent", isLight ? "#2563EB" : "#38BDF8"),
          primary: readToken("--primary-text", isLight ? "#0F172A" : "#F8FAFC"),
          muted: readToken("--muted-text", isLight ? "#475569" : "#94A3B8")
        };
      }

      function currentSnakeStepMs() {
        const levelBoost = Math.min(85, Math.floor(eatenCount / 2) * 7);
        const baseMs = Math.max(75, 160 - levelBoost);
        return turboMode ? Math.max(52, Math.round(baseMs * 0.65)) : baseMs;
      }

      function stopAllLoops() {
        if (tickTimer !== null) {
          window.clearTimeout(tickTimer);
          tickTimer = null;
        }
        if (frameId) {
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
      }

      function showOverlay(title, copy, actionLabel) {
        overlayTitle.textContent = title;
        overlayDesc.textContent = copy;
        overlayActionBtn.textContent = actionLabel;
        overlay.hidden = false;
      }

      function syncHud() {
        saveBestScore(activeMode, score);
        scoreValueEl.textContent = String(score);
        bestValueEl.textContent = String(bestScores[activeMode]);
        pauseBtn.textContent = gameState === "playing" ? "PAUSE" : "RESUME";
        if (activeMode === "snake") {
          statThreeLabel.textContent = "SPEED";
          thirdValueEl.textContent = `${(160 / currentSnakeStepMs()).toFixed(1)}x`;
          wallsBtn.hidden = false;
          dpad.hidden = false;
          btnUp.hidden = false;
          btnDown.hidden = false;
          hint.textContent = "Laptop: Arrow keys / WASD · Space = Pause · Phone: Swipe or tap D-pad";
        } else if (activeMode === "breaker") {
          statThreeLabel.textContent = "LIVES";
          thirdValueEl.textContent = "●".repeat(Math.max(0, breakerLives)) || "0";
          wallsBtn.hidden = true;
          dpad.hidden = false;
          btnUp.hidden = true;
          btnDown.hidden = true;
          hint.textContent = "Move mouse / drag finger across board, use ◀ ▶ arrows, or tap D-pad";
        } else if (activeMode === "reflex") {
          statThreeLabel.textContent = "TIME";
          thirdValueEl.textContent = `${Math.max(0, reflexTimeLeftMs / 1000).toFixed(1)}s`;
          wallsBtn.hidden = true;
          dpad.hidden = true;
          hint.textContent = reflexLastMs ? `Last reaction: ${reflexLastMs}ms · Tap glowing orbs before rings fade!` : "Tap or click glowing target orbs quickly for streak multipliers!";
        } else {
          statThreeLabel.textContent = "ROUND";
          thirdValueEl.textContent = String(memoryRound);
          wallsBtn.hidden = true;
          dpad.hidden = true;
          hint.textContent = "Watch the lit pad sequence, then tap pads or press keys 1 2 3 4!";
        }
      }

      function drawGridBackdrop(ctx, pal) {
        ctx.fillStyle = pal.bg;
        ctx.fillRect(0, 0, BOARD_PX, BOARD_PX);
        ctx.strokeStyle = pal.border;
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = 0.3;
        for (let i = 1; i < GRID_SIZE; i += 1) {
          ctx.beginPath();
          ctx.moveTo(i * CELL, 0);
          ctx.lineTo(i * CELL, BOARD_PX);
          ctx.moveTo(0, i * CELL);
          ctx.lineTo(BOARD_PX, i * CELL);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      function placeSnakeFood() {
        const occupied = new Set(snake.map((seg) => `${seg.x},${seg.y}`));
        const free = [];
        for (let y = 0; y < GRID_SIZE; y += 1) {
          for (let x = 0; x < GRID_SIZE; x += 1) {
            if (!occupied.has(`${x},${y}`)) free.push({ x, y });
          }
        }
        if (!free.length) return;
        const pick = free[Math.floor(Math.random() * free.length)];
        food = { x: pick.x, y: pick.y, bonus: (eatenCount + 1) % 5 === 0 };
      }

      function buildBreakerBricks() {
        bricks = [];
        const rows = 4;
        const cols = 7;
        const gap = 6;
        const bw = (BOARD_PX - 24 - gap * (cols - 1)) / cols;
        const bh = 16;
        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            bricks.push({ x: 12 + c * (bw + gap), y: 28 + r * (bh + gap), w: bw, h: bh, alive: true, tier: r });
          }
        }
      }

      function spawnReflexTarget() {
        const radius = Math.max(15, 25 - Math.min(10, reflexStreak));
        reflexTarget = {
          x: 34 + Math.random() * (BOARD_PX - 68),
          y: 34 + Math.random() * (BOARD_PX - 68),
          r: radius,
          born: Date.now(),
          ttl: Math.max(950, 2100 - reflexStreak * 65)
        };
      }

      function drawBoard() {
        const ctx = gameCanvas.getContext?.("2d");
        if (!ctx) return;
        const pal = getGamePalette();
        drawGridBackdrop(ctx, pal);

        if (activeMode === "snake") {
          const fx = food.x * CELL + CELL / 2;
          const fy = food.y * CELL + CELL / 2;
          ctx.fillStyle = food.bonus ? pal.primary : pal.accent;
          ctx.beginPath();
          ctx.arc(fx, fy, food.bonus ? CELL * 0.38 : CELL * 0.32, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(fx, fy, CELL * 0.44, 0, Math.PI * 2);
          ctx.stroke();
          snake.forEach((seg, idx) => {
            const pad = idx === 0 ? 1.5 : 2.5;
            ctx.fillStyle = idx === 0 ? pal.accent : pal.primary;
            ctx.globalAlpha = idx === 0 ? 1 : Math.max(0.45, 0.92 - idx * 0.025);
            ctx.fillRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2);
          });
          ctx.globalAlpha = 1;
        } else if (activeMode === "breaker") {
          bricks.forEach((b) => {
            if (!b.alive) return;
            ctx.fillStyle = b.tier === 0 ? pal.accent : b.tier === 1 ? pal.primary : pal.surface;
            ctx.globalAlpha = b.tier >= 2 ? 0.9 : 1;
            ctx.fillRect(b.x, b.y, b.w, b.h);
            ctx.strokeStyle = pal.accent;
            ctx.lineWidth = 1;
            ctx.strokeRect?.(b.x, b.y, b.w, b.h);
          });
          ctx.globalAlpha = 1;
          ctx.fillStyle = pal.accent;
          ctx.fillRect(paddle.x, BOARD_PX - 24, paddle.w, paddle.h);
          ctx.fillStyle = pal.primary;
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (activeMode === "reflex" && reflexTarget) {
          const lifeRatio = Math.max(0, 1 - (Date.now() - reflexTarget.born) / reflexTarget.ttl);
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(reflexTarget.x, reflexTarget.y, reflexTarget.r + lifeRatio * 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = pal.accent;
          ctx.globalAlpha = 0.25 + lifeRatio * 0.65;
          ctx.beginPath();
          ctx.arc(reflexTarget.x, reflexTarget.y, reflexTarget.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = pal.primary;
          ctx.beginPath();
          ctx.arc(reflexTarget.x, reflexTarget.y, 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (activeMode === "memory") {
          const padSize = (BOARD_PX - 36) / 2;
          const offsets = [[12, 12], [24 + padSize, 12], [12, 24 + padSize], [24 + padSize, 24 + padSize]];
          offsets.forEach(([px, py], idx) => {
            const isLit = memoryActivePad === idx;
            ctx.fillStyle = isLit ? pal.accent : pal.surface;
            ctx.globalAlpha = isLit ? 0.95 : 0.72;
            ctx.fillRect(px, py, padSize, padSize);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = isLit ? pal.primary : pal.accent;
            ctx.lineWidth = isLit ? 3 : 1.5;
            ctx.strokeRect?.(px, py, padSize, padSize);
            ctx.fillStyle = isLit ? pal.bg : pal.accent;
            ctx.font = "bold 18px monospace";
            ctx.fillText?.(String(idx + 1), px + padSize / 2 - 5, py + padSize / 2 + 6);
          });
        }
        renderArcadeSparks(ctx, pal);
      }

      function resetModeState(mode = activeMode) {
        stopAllLoops();
        activeMode = mode;
        score = 0;
        gameState = "ready";

        [tabSnake, tabBreaker, tabReflex, tabMemory].forEach((tab) => {
          const match = tab.getAttribute("data-game-mode") === mode;
          tab.setAttribute("aria-selected", String(match));
        });

        const titleEl = document.querySelector("#mini-game-title");
        if (mode === "snake") {
          if (titleEl) titleEl.textContent = "Neon Node Snake";
          snake = [{ x: 6, y: 9 }, { x: 5, y: 9 }, { x: 4, y: 9 }];
          direction = { x: 1, y: 0 };
          turnQueue = [];
          eatenCount = 0;
          placeSnakeFood();
          showOverlay("NEON NODE SNAKE", "Collect glowing nodes to grow. Bonus orbs award +25 pts.", "START SNAKE");
        } else if (mode === "breaker") {
          if (titleEl) titleEl.textContent = "Void Breaker";
          paddle = { x: 122, w: 80, h: 10, vx: 0 };
          ball = { x: 162, y: 266, vx: 3.1, vy: -3.2, r: 6.5 };
          breakerLives = 3;
          breakerCombo = 1;
          buildBreakerBricks();
          showOverlay("VOID BREAKER", "Deflect the plasma orb to shatter firewall bricks.", "LAUNCH BALL");
        } else if (mode === "reflex") {
          if (titleEl) titleEl.textContent = "Cyber Reflex";
          reflexTimeLeftMs = 25000;
          reflexStreak = 0;
          reflexLastMs = 0;
          spawnReflexTarget();
          showOverlay("CYBER REFLEX", "25s target sprint. Hit glowing nodes before rings collapse.", "START SPRINT");
        } else {
          if (titleEl) titleEl.textContent = "Neural Memory Matrix";
          memorySequence = [];
          memoryPlayerStep = 0;
          memoryRound = 1;
          memoryAccepting = false;
          memoryActivePad = -1;
          showOverlay("MEMORY MATRIX", "Watch the glowing sequence and repeat it by tapping 1-4.", "START MATRIX");
        }
        syncHud();
        drawBoard();
      }

      function stepSnake() {
        if (gameState !== "playing" || activeMode !== "snake") return;
        if (turnQueue.length) direction = turnQueue.shift();
        let nx = snake[0].x + direction.x;
        let ny = snake[0].y + direction.y;
        if (wrapWalls) {
          nx = (nx + GRID_SIZE) % GRID_SIZE;
          ny = (ny + GRID_SIZE) % GRID_SIZE;
        } else if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) {
          gameState = "over";
          syncHud();
          showOverlay("GAME OVER", `Final Score: ${score} · Best: ${bestScores.snake}`, "PLAY AGAIN");
          return;
        }
        const willEat = nx === food.x && ny === food.y;
        const body = willEat ? snake : snake.slice(0, -1);
        if (body.some((seg) => seg.x === nx && seg.y === ny)) {
          gameState = "over";
          syncHud();
          showOverlay("GAME OVER", `Final Score: ${score} · Best: ${bestScores.snake}`, "PLAY AGAIN");
          return;
        }
        snake.unshift({ x: nx, y: ny });
        if (willEat) {
          score += food.bonus ? 25 : 10;
          eatenCount += 1;
          spawnArcadeSparks(nx * CELL + CELL / 2, ny * CELL + CELL / 2, food.bonus ? 14 : 8);
          playUiChime("send");
          placeSnakeFood();
        } else {
          snake.pop();
        }
        syncHud();
        drawBoard();
        tickTimer = window.setTimeout(stepSnake, currentSnakeStepMs());
      }

      function stepBreakerFrame() {
        if (gameState !== "playing" || activeMode !== "breaker") return;
        const speedMul = turboMode ? 1.38 : 1;
        paddle.x = Math.max(6, Math.min(BOARD_PX - paddle.w - 6, paddle.x + paddle.vx * speedMul));
        ball.x += ball.vx * speedMul;
        ball.y += ball.vy * speedMul;

        if (ball.x - ball.r <= 0 || ball.x + ball.r >= BOARD_PX) {
          ball.vx *= -1;
          ball.x = Math.max(ball.r, Math.min(BOARD_PX - ball.r, ball.x));
        }
        if (ball.y - ball.r <= 0) {
          ball.vy = Math.abs(ball.vy);
          ball.y = ball.r;
        }

        const paddleTop = BOARD_PX - 24;
        if (ball.vy > 0 && ball.y + ball.r >= paddleTop && ball.y - ball.r <= paddleTop + paddle.h
            && ball.x >= paddle.x - 4 && ball.x <= paddle.x + paddle.w + 4) {
          const hitNorm = ((ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2));
          ball.vx = Math.max(-4.8, Math.min(4.8, hitNorm * 4.2));
          ball.vy = -Math.min(5.2, Math.abs(ball.vy) * 1.02);
          breakerCombo = 1;
          playUiChime("open");
        }

        for (const b of bricks) {
          if (!b.alive) continue;
          if (ball.x + ball.r >= b.x && ball.x - ball.r <= b.x + b.w
              && ball.y + ball.r >= b.y && ball.y - ball.r <= b.y + b.h) {
            b.alive = false;
            ball.vy *= -1;
            score += 10 * breakerCombo;
            breakerCombo = Math.min(4, breakerCombo + 1);
            spawnArcadeSparks(b.x + b.w / 2, b.y + b.h / 2, 10);
            playUiChime("send");
            break;
          }
        }

        if (bricks.every((b) => !b.alive)) {
          score += 50;
          buildBreakerBricks();
          ball = { x: paddle.x + paddle.w / 2, y: paddleTop - 10, vx: 3.3, vy: -3.5, r: 6.5 };
        }

        if (ball.y - ball.r > BOARD_PX) {
          breakerLives -= 1;
          if (breakerLives <= 0) {
            gameState = "over";
            syncHud();
            showOverlay("GAME OVER", `Final Score: ${score} · Best: ${bestScores.breaker}`, "PLAY AGAIN");
            return;
          }
          ball = { x: paddle.x + paddle.w / 2, y: paddleTop - 10, vx: 3.0, vy: -3.2, r: 6.5 };
        }

        syncHud();
        drawBoard();
        frameId = requestAnimationFrame(stepBreakerFrame);
      }

      function stepReflexFrame() {
        if (gameState !== "playing" || activeMode !== "reflex") return;
        const now = Date.now();
        const dt = reflexLastTick ? Math.min(80, now - reflexLastTick) : 16;
        reflexLastTick = now;
        reflexTimeLeftMs -= dt;
        if (reflexTimeLeftMs <= 0) {
          reflexTimeLeftMs = 0;
          gameState = "over";
          syncHud();
          drawBoard();
          showOverlay("TIME UP", `Final Score: ${score} · Best: ${bestScores.reflex}`, "PLAY AGAIN");
          return;
        }
        if (reflexTarget && now - reflexTarget.born > reflexTarget.ttl) {
          reflexStreak = 0;
          spawnReflexTarget();
        }
        syncHud();
        drawBoard();
        frameId = requestAnimationFrame(stepReflexFrame);
      }

      function playNextMemoryRound() {
        memoryAccepting = false;
        memoryPlayerStep = 0;
        memorySequence.push(Math.floor(Math.random() * 4));
        let idx = 0;
        function flashStep() {
          if (gameState !== "playing" || activeMode !== "memory") return;
          if (idx >= memorySequence.length) {
            memoryActivePad = -1;
            drawBoard();
            memoryAccepting = true;
            return;
          }
          const pad = memorySequence[idx];
          memoryActivePad = pad;
          playSynthTone(memoryPadFreqs[pad]);
          drawBoard();
          tickTimer = window.setTimeout(() => {
            memoryActivePad = -1;
            drawBoard();
            idx += 1;
            tickTimer = window.setTimeout(flashStep, 180);
          }, 420);
        }
        tickTimer = window.setTimeout(flashStep, 320);
      }

      function handleMemoryInput(padIdx) {
        if (gameState !== "playing" || activeMode !== "memory" || !memoryAccepting) return;
        memoryActivePad = padIdx;
        playSynthTone(memoryPadFreqs[padIdx]);
        drawBoard();
        const clearT = window.setTimeout(() => {
          memoryActivePad = -1;
          drawBoard();
        }, 180);
        if (clearT && typeof clearT.unref === "function") clearT.unref();

        if (memorySequence[memoryPlayerStep] !== padIdx) {
          gameState = "over";
          memoryAccepting = false;
          syncHud();
          showOverlay("SEQUENCE BROKEN", `Score: ${score} · Best: ${bestScores.memory}`, "TRY AGAIN");
          return;
        }
        memoryPlayerStep += 1;
        score += 15;
        syncHud();
        if (memoryPlayerStep >= memorySequence.length) {
          score += memoryRound * 20;
          memoryRound += 1;
          syncHud();
          playNextMemoryRound();
        }
      }

      function startActiveGame() {
        if (gameState === "over") resetModeState(activeMode);
        overlay.hidden = true;
        gameState = "playing";
        syncHud();
        drawBoard();
        if (activeMode === "snake") {
          stopAllLoops();
          tickTimer = window.setTimeout(stepSnake, currentSnakeStepMs());
        } else if (activeMode === "breaker") {
          stopAllLoops();
          frameId = requestAnimationFrame(stepBreakerFrame);
        } else if (activeMode === "reflex") {
          stopAllLoops();
          reflexLastTick = Date.now();
          if (reflexTarget) reflexTarget.born = reflexLastTick;
          frameId = requestAnimationFrame(stepReflexFrame);
        } else {
          stopAllLoops();
          if (!memorySequence.length) playNextMemoryRound();
          else memoryAccepting = true;
        }
      }

      function pauseActiveGame() {
        if (gameState !== "playing") return;
        gameState = "paused";
        stopAllLoops();
        syncHud();
        showOverlay("PAUSED", `Current Score: ${score}`, "RESUME");
      }

      function queueSnakeDir(dx, dy) {
        if (activeMode !== "snake") return;
        const last = turnQueue.length ? turnQueue[turnQueue.length - 1] : direction;
        if ((dx === -last.x && dy === -last.y) || (dx === last.x && dy === last.y)) return;
        if (turnQueue.length < 2) turnQueue.push({ x: dx, y: dy });
        if (gameState === "ready") startActiveGame();
      }

      openMiniGame = (mode = activeMode) => {
        if (aiBotPanel && !aiBotPanel.hidden) setBotOpen(false);
        if (mode && mode !== activeMode) resetModeState(mode);
        playUiChime("open");
        if (typeof gameDialog.showModal === "function" && !gameDialog.open) {
          gameDialog.showModal();
        } else {
          gameDialog.open = true;
        }
        drawBoard();
      };

      miniGameToggle.addEventListener("click", () => openMiniGame(activeMode));
      [tabSnake, tabBreaker, tabReflex, tabMemory].forEach((tab) => {
        tab.addEventListener("click", () => {
          const nextMode = tab.getAttribute("data-game-mode");
          if (nextMode) resetModeState(nextMode);
        });
      });

      gameCloseBtn.addEventListener("click", () => {
        pauseActiveGame();
        if (typeof gameDialog.close === "function") gameDialog.close();
        else gameDialog.open = false;
      });
      gameDialog.addEventListener("click", (event) => {
        if (event.target === gameDialog) {
          pauseActiveGame();
          if (typeof gameDialog.close === "function") gameDialog.close();
        }
      });
      gameDialog.addEventListener("close", pauseActiveGame);

      overlayActionBtn.addEventListener("click", startActiveGame);
      pauseBtn.addEventListener("click", () => {
        if (gameState === "playing") pauseActiveGame();
        else startActiveGame();
      });
      restartBtn.addEventListener("click", () => {
        resetModeState(activeMode);
        startActiveGame();
      });
      turboBtn.addEventListener("click", () => {
        turboMode = !turboMode;
        turboBtn.textContent = turboMode ? "TURBO: ON" : "TURBO: OFF";
        turboBtn.setAttribute("aria-pressed", String(turboMode));
        playUiChime("open");
        syncHud();
      });
      wallsBtn.addEventListener("click", () => {
        wrapWalls = !wrapWalls;
        wallsBtn.textContent = wrapWalls ? "WALLS: WRAP" : "WALLS: SOLID";
        wallsBtn.setAttribute("aria-pressed", String(wrapWalls));
      });

      const dirMap = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      [btnUp, btnLeft, btnDown, btnRight].forEach((btn) => {
        btn.addEventListener("click", () => {
          const d = btn.getAttribute("data-dir");
          if (activeMode === "snake" && dirMap[d]) {
            queueSnakeDir(dirMap[d][0], dirMap[d][1]);
          } else if (activeMode === "breaker") {
            paddle.x = Math.max(6, Math.min(BOARD_PX - paddle.w - 6, paddle.x + (d === "left" ? -28 : 28)));
            drawBoard();
          }
        });
      });

      function canvasCoordsFromEvent(event) {
        const rect = gameCanvas.getBoundingClientRect();
        const clientX = event.touches?.[0]?.clientX ?? event.clientX;
        const clientY = event.touches?.[0]?.clientY ?? event.clientY;
        if (typeof clientX !== "number" || !rect.width) return null;
        return {
          x: ((clientX - rect.left) / rect.width) * BOARD_PX,
          y: ((clientY - rect.top) / rect.height) * BOARD_PX
        };
      }

      gameCanvas.addEventListener("pointermove", (event) => {
        if (activeMode !== "breaker" || gameState !== "playing") return;
        const pt = canvasCoordsFromEvent(event);
        if (pt) paddle.x = Math.max(6, Math.min(BOARD_PX - paddle.w - 6, pt.x - paddle.w / 2));
      });

      gameCanvas.addEventListener("pointerdown", (event) => {
        const pt = canvasCoordsFromEvent(event);
        if (!pt) return;
        if (activeMode === "breaker" && gameState === "playing") {
          paddle.x = Math.max(6, Math.min(BOARD_PX - paddle.w - 6, pt.x - paddle.w / 2));
          return;
        }
        if (activeMode === "reflex" && gameState === "playing" && reflexTarget) {
          const dist = Math.hypot(pt.x - reflexTarget.x, pt.y - reflexTarget.y);
          if (dist <= reflexTarget.r + 14) {
            reflexLastMs = Date.now() - reflexTarget.born;
            reflexStreak += 1;
            const bonus = reflexLastMs < 450 ? 2 : 1;
            score += 10 * bonus * Math.min(4, Math.max(1, Math.floor(reflexStreak / 3) + 1));
            playUiChime("send");
            spawnReflexTarget();
            syncHud();
            drawBoard();
          } else {
            reflexStreak = 0;
          }
        }
        if (activeMode === "memory" && gameState === "playing") {
          const col = pt.x >= BOARD_PX / 2 ? 1 : 0;
          const row = pt.y >= BOARD_PX / 2 ? 1 : 0;
          handleMemoryInput(row * 2 + col);
        }
      });

      let touchStartPoint = null;
      stage.addEventListener("touchstart", (event) => {
        const touch = event.touches?.[0];
        if (touch) touchStartPoint = { x: touch.clientX, y: touch.clientY };
      }, { passive: true });
      stage.addEventListener("touchend", (event) => {
        if (!touchStartPoint || activeMode !== "snake") return;
        const touch = event.changedTouches?.[0];
        if (!touch) return;
        const dx = touch.clientX - touchStartPoint.x;
        const dy = touch.clientY - touchStartPoint.y;
        touchStartPoint = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        if (Math.abs(dx) > Math.abs(dy)) queueSnakeDir(dx > 0 ? 1 : -1, 0);
        else queueSnakeDir(0, dy > 0 ? 1 : -1);
      }, { passive: true });

      document.addEventListener("keydown", (event) => {
        if (!gameDialog.open) return;
        const key = event.key;
        if (activeMode === "snake") {
          if (key === "ArrowUp" || key === "w" || key === "W") { event.preventDefault(); queueSnakeDir(0, -1); }
          else if (key === "ArrowDown" || key === "s" || key === "S") { event.preventDefault(); queueSnakeDir(0, 1); }
          else if (key === "ArrowLeft" || key === "a" || key === "A") { event.preventDefault(); queueSnakeDir(-1, 0); }
          else if (key === "ArrowRight" || key === "d" || key === "D") { event.preventDefault(); queueSnakeDir(1, 0); }
        } else if (activeMode === "breaker") {
          if (key === "ArrowLeft" || key === "a" || key === "A") { event.preventDefault(); paddle.vx = -6.5; }
          else if (key === "ArrowRight" || key === "d" || key === "D") { event.preventDefault(); paddle.vx = 6.5; }
        } else if (activeMode === "memory" && ["1", "2", "3", "4"].includes(key)) {
          event.preventDefault();
          handleMemoryInput(Number(key) - 1);
        }
        if (key === " ") {
          event.preventDefault();
          if (gameState === "playing") pauseActiveGame();
          else startActiveGame();
        }
      });
      document.addEventListener("keyup", (event) => {
        if (activeMode === "breaker" && ["ArrowLeft", "ArrowRight", "a", "A", "d", "D"].includes(event.key)) {
          paddle.vx = 0;
        }
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden && gameState === "playing") pauseActiveGame();
      });

      resetModeState("snake");
    }

    const assistantDemo = document.querySelector("#assistant-demo");
    const assistantDemoForm = document.querySelector("#assistant-demo-form");
    const assistantDemoInput = document.querySelector("#assistant-demo-query");
    const assistantDemoResults = document.querySelector("#assistant-demo-results");
    const assistantDemoStatus = document.querySelector("#assistant-demo-status");
    const knowledgeIndexChunks = [
      { id: "Kisaan Crop Engine", keywords: "kisaan crop irrigation soil pest schemes farming agriculture guidance", summary: "Organizes seasonal crop planning, soil care, irrigation timing, and scheme lookup into step-by-step web guidance.", route: "work.html#case-kisaan" },
      { id: "Autonomous Task Graph", keywords: "autonomous ai reasoning workflow connected memory knowledge synthesis", summary: "Connects related task notes and dependency steps so multi-step guidance stays coherent and grounded.", route: "work.html#case-assistant" },
      { id: "Hindi & English Offline Packs", keywords: "multilingual offline bilingual hindi english translation", summary: "Reconciles preloaded offline Hindi translation snapshots and JSON catalogs alongside English.", route: "index.html" },
      { id: "WCAG Contrast & Focus UI", keywords: "contrast accessibility wcag focus mind care wellbeing timer readable ui", summary: "Combines focus reflection tools with local WCAG AA/AAA readability checks using zero server tracking.", route: "labs.html" }
    ];
    let runKnowledgeQuery = null;
    if (assistantDemo && assistantDemoResults) {
      runKnowledgeQuery = (queryText) => {
        const clean = String(queryText || "").trim();
        const terms = clean.toLowerCase().split(/\s+/).filter(Boolean);
        const scored = knowledgeIndexChunks.map((chunk) => {
          const hay = `${chunk.id} ${chunk.keywords} ${chunk.summary}`.toLowerCase();
          const hits = terms.reduce((acc, term) => acc + (hay.includes(term) ? 1 : 0), 0);
          return { chunk, score: terms.length ? Math.round((hits / terms.length) * 100) : 50 };
        }).sort((a, b) => b.score - a.score);
        const matches = scored.filter((item) => item.score > 0);
        const display = matches.length ? matches : scored.slice(0, 2);
        assistantDemoResults.replaceChildren(...display.map((item) => {
          const li = document.createElement("li");
          li.className = "assistant-demo-item";
          const head = document.createElement("div");
          head.className = "assistant-demo-item-head";
          const title = document.createElement("strong");
          title.textContent = item.chunk.id;
          const badge = document.createElement("span");
          badge.textContent = `${Math.max(24, item.score)}% MATCH`;
          head.append(title, badge);
          const bar = document.createElement("div");
          bar.className = "assistant-demo-bar";
          const fill = document.createElement("i");
          fill.style.width = `${Math.max(24, item.score)}%`;
          bar.append(fill);
          const copy = document.createElement("p");
          copy.textContent = item.chunk.summary;
          li.append(head, bar, copy);
          return li;
        }));
        if (assistantDemoStatus) {
          assistantDemoStatus.textContent = matches.length
            ? `Ranked ${matches.length} indexed note(s) locally for "${clean}".`
            : `No exact keyword hits for "${clean}". Showing top related notes.`;
        }
      };
      assistantDemoForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        if (assistantDemoInput) runKnowledgeQuery(assistantDemoInput.value);
        playUiChime("send");
      });
      assistantDemo.querySelectorAll("[data-knowledge-query]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = btn.dataset.knowledgeQuery || "";
          if (assistantDemoInput) assistantDemoInput.value = q;
          runKnowledgeQuery(q);
          playUiChime("tap");
        });
      });
    }

    const contactForm = document.querySelector("#contact-form");
    if (contactForm) contactForm.addEventListener("submit", (event) => {
      if (!navigator.onLine) {
        event.preventDefault();
        document.querySelector("#form-status").textContent = "You are offline. Reconnect before sending your message.";
        return;
      }
      document.querySelector("#form-status").textContent = "Opening FormSubmit to send your message.";
    });
    const saveVcardBtn = document.querySelector("#save-vcard");
    const contactUtilityStatus = document.querySelector("#contact-utility-status");
    if (saveVcardBtn) {
      saveVcardBtn.addEventListener("click", () => {
        const vcard = [
          "BEGIN:VCARD",
          "VERSION:3.0",
          "N:Ashrafi;Dilshaj;;;",
          "FN:Dilshaj Ashrafi",
          "TITLE:CSE + AI Student · Web & App Developer",
          "TEL;TYPE=CELL:+918292992959",
          "EMAIL;TYPE=INTERNET:dilshajashrafi@gmail.com",
          "URL:https://dilshaj.vercel.app/",
          "END:VCARD"
        ].join("\r\n");
        try {
          const blobUrl = URL.createObjectURL(new Blob([vcard], { type: "text/vcard;charset=utf-8" }));
          const a = document.createElement("a");
          a.href = blobUrl;
          a.download = "Dilshaj-Ashrafi.vcf";
          document.body.append(a);
          a.click();
          a.remove();
          window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
          playUiChime("open");
          if (contactUtilityStatus) contactUtilityStatus.textContent = "Downloaded Dilshaj-Ashrafi.vcf contact card.";
        } catch {
          if (contactUtilityStatus) contactUtilityStatus.textContent = "Contact card download failed in this browser.";
        }
      });
    }
    document.querySelectorAll("[data-copy-contact]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const value = btn.dataset.copyContact || "";
        if (!value) return;
        playUiChime("tap");
        try {
          if (!navigator.clipboard) throw new Error("Clipboard unavailable");
          await navigator.clipboard.writeText(value);
          if (contactUtilityStatus) contactUtilityStatus.textContent = `Copied ${value} to clipboard.`;
        } catch {
          if (contactUtilityStatus) contactUtilityStatus.textContent = `Copy manually: ${value}`;
        }
      });
    });
    const networkStatus = document.querySelector("#network-status");
    function updateNetworkStatus() {
      networkStatus.textContent = navigator.onLine ? "NETWORK / ONLINE · CONNECTION NOT VERIFIED" : "NETWORK / OFFLINE · CACHED PAGES MAY BE AVAILABLE";
    }
    window.addEventListener("online", updateNetworkStatus);
    window.addEventListener("offline", updateNetworkStatus);
    updateNetworkStatus();

    const siteLanguageSelect = document.querySelector("#site-language");
    const siteLanguageName = document.querySelector("#language-name");
    const siteLanguageCode = document.querySelector("#language-code");
    const languageFeedback = document.querySelector("#language-feedback");
    const languagePreferenceKey = "dilshaj-portfolio-language";
    const rtlSiteLanguages = new Set(["ar", "sd", "ur"]);
    let activeSiteLanguage = "en";
    let languageFeedbackTimer;

    try {
      const savedLanguage = window.localStorage.getItem(languagePreferenceKey);
      if (savedLanguage && [...siteLanguageSelect.options].some((option) => option.value === savedLanguage && !option.disabled)) {
        siteLanguageSelect.value = savedLanguage;
        activeSiteLanguage = savedLanguage;
      }
    } catch (error) {
      console.warn("Language preference could not be read:", error.message);
    }

    function updateLanguageBadge() {
      const selectedOption = siteLanguageSelect.selectedOptions[0];
      siteLanguageName.textContent = selectedOption.dataset.name;
      siteLanguageCode.textContent = selectedOption.dataset.code;
    }

    function updateLanguageDirection() {
      const direction = rtlSiteLanguages.has(activeSiteLanguage) ? "rtl" : "ltr";
      document.documentElement.lang = activeSiteLanguage;
      document.documentElement.dir = direction;
      document.documentElement.dataset.siteDirection = direction;
    }

    function setLanguageFeedback(message, persistent = false) {
      window.clearTimeout(languageFeedbackTimer);
      languageFeedback.textContent = message;
      if (!persistent) {
        languageFeedbackTimer = window.setTimeout(() => {
          languageFeedback.textContent = "";
        }, 6000);
      }
    }

    function stripRuntimeStateClasses(className) {
      if (typeof className !== "string") return "";
      return className
        .split(/\s+/)
        .filter((token) => token && !/^(visible|motion-paused|is-pointer-active|is-flipped|is-exiting|is-visible|is-changing)$/.test(token))
        .join(" ");
    }

    function findMatchingChild(sourceNode, candidates, usedNodes, cursor) {
      const matches = (candidate) => {
        if (usedNodes.has(candidate) || candidate.nodeType !== sourceNode.nodeType) return false;
        if (sourceNode.nodeType === Node.ELEMENT_NODE) {
          if (sourceNode.id) return candidate.id === sourceNode.id;
          return candidate.tagName === sourceNode.tagName
            && stripRuntimeStateClasses(candidate.className) === stripRuntimeStateClasses(sourceNode.className);
        }
        return sourceNode.nodeType === Node.TEXT_NODE || sourceNode.nodeType === Node.COMMENT_NODE;
      };
      const cursorIndex = cursor ? candidates.indexOf(cursor) : candidates.length;
      const localMatch = candidates.slice(Math.max(cursorIndex, 0)).find(matches) || candidates.find(matches);
      if (localMatch || sourceNode.nodeType !== Node.ELEMENT_NODE || !sourceNode.id) return localMatch || null;
      const existingElement = document.getElementById(sourceNode.id);
      return existingElement && existingElement.tagName === sourceNode.tagName && !usedNodes.has(existingElement)
        ? existingElement
        : null;
    }

    function isTranslationSkippedTarget(node) {
      if (!node || node.nodeType !== 1) return false;
      if (node.tagName === "SCRIPT" || node.tagName === "SVG") return true;
      if (node.hasAttribute("data-translation-preserve")) return true;
      if (typeof node.getAttribute === "function" && node.getAttribute("translate") === "no") return true;
      if (typeof node.className === "string" && /\b(nav-icon|brand-mark|chapter-hud-mark)\b/.test(node.className)) return true;
      return node.id === "chapter-hud-count" || node.id === "local-time";
    }

    function syncTranslatedAttributes(targetElement, sourceElement) {
      if (
        !targetElement ||
        !sourceElement ||
        typeof targetElement.getAttribute !== "function" ||
        typeof targetElement.setAttribute !== "function" ||
        typeof sourceElement.getAttribute !== "function" ||
        targetElement.hasAttribute("data-translation-preserve") ||
        targetElement.getAttribute("translate") === "no"
      ) return;
      for (const attribute of ["aria-label", "alt", "placeholder", "title", "label"]) {
        const value = sourceElement.getAttribute(attribute);
        if (typeof value === "string" && value !== targetElement.getAttribute(attribute)) {
          targetElement.setAttribute(attribute, value);
        }
      }
    }

    function reconcileTranslatedChildren(targetParent, sourceParent) {
      const currentChildren = [...targetParent.childNodes];
      const retainedChildren = new Set();
      let cursor = targetParent.firstChild;

      [...sourceParent.childNodes].forEach((sourceChild) => {
        let targetChild = findMatchingChild(sourceChild, currentChildren, retainedChildren, cursor);
        if (targetChild) {
          retainedChildren.add(targetChild);
          if (targetChild !== cursor) targetParent.insertBefore(targetChild, cursor);
          if (sourceChild.nodeType === Node.TEXT_NODE || sourceChild.nodeType === Node.COMMENT_NODE) {
            targetChild.data = sourceChild.data;
          } else if (!isTranslationSkippedTarget(targetChild)) {
            syncTranslatedAttributes(targetChild, sourceChild);
            reconcileTranslatedChildren(targetChild, sourceChild);
          }
        } else {
          targetChild = sourceChild.cloneNode(false);
          targetParent.insertBefore(targetChild, cursor);
          retainedChildren.add(targetChild);
          if (sourceChild.nodeType === Node.ELEMENT_NODE && sourceChild.tagName !== "SCRIPT") {
            reconcileTranslatedChildren(targetChild, sourceChild);
          }
        }
        cursor = targetChild.nextSibling;
      });

      [...targetParent.childNodes].forEach((child) => {
        const preserveForInteraction = child.nodeType === Node.ELEMENT_NODE && child.hasAttribute("data-translation-preserve");
        if (!retainedChildren.has(child) && !preserveForInteraction) child.remove();
      });
    }

    function sanitizeTranslationSnapshot(cachedDocument) {
      cachedDocument.querySelectorAll(
        ".skiptranslate, .goog-te-banner-frame, #goog-gt-tt, .goog-te-balloon-frame, .VIpgJd-ZVi9od-aZ2wEe-wOHMyf, #google_translate_element, #language-feedback"
      ).forEach((element) => element.remove());
    }

    const navRouteAliases = new Map([
      ["index.html", "#top"],
      ["work.html", "#work"],
      ["cli.html", "#terminal"],
      ["about.html", "#about"],
      ["labs.html", "#labs"],
      ["collaborate.html", "#collaboration"],
      ["contact.html", "#contact"],
      ["resume.html", "resume.html"],
    ]);

    function reconcileNavLabels(targetHeader, sourceHeader) {
      if (!targetHeader || !sourceHeader) return;
      const targetNavLinks = [...targetHeader.querySelectorAll(".nav-links a")];
      const sourceNavLinks = [...sourceHeader.querySelectorAll(".nav-links a")];
      targetNavLinks.forEach((targetLink) => {
        const href = targetLink.getAttribute("href");
        const alias = navRouteAliases.get(href) || href;
        const sourceLink = sourceNavLinks.find((link) => {
          const sHref = link.getAttribute("href");
          return sHref === href || sHref === alias;
        });
        if (!sourceLink) return;
        const targetLabel = targetLink.querySelector("span:not(.nav-icon)");
        const sourceLabel = sourceLink.querySelector("span:not(.nav-icon)");
        if (targetLabel && sourceLabel) targetLabel.textContent = sourceLabel.textContent.trim();
        syncTranslatedAttributes(targetLink, sourceLink);
      });
      const targetBrand = targetHeader.querySelector(".brand-name");
      const sourceBrand = sourceHeader.querySelector(".brand-name");
      if (targetBrand && sourceBrand) targetBrand.textContent = sourceBrand.textContent.trim();
      const targetThemeBtn = targetHeader.querySelector("#theme-toggle");
      const sourceThemeBtn = sourceHeader.querySelector("#theme-toggle");
      if (targetThemeBtn && sourceThemeBtn) {
        const tLabel = targetThemeBtn.querySelector(".theme-toggle-label");
        const sLabel = sourceThemeBtn.querySelector(".theme-toggle-label");
        if (tLabel && sLabel) tLabel.textContent = sLabel.textContent.trim();
        syncTranslatedAttributes(targetThemeBtn, sourceThemeBtn);
      }
      const targetAvail = targetHeader.querySelector(".nav-availability");
      const sourceAvail = sourceHeader.querySelector(".nav-availability");
      if (targetAvail && sourceAvail) reconcileTranslatedChildren(targetAvail, sourceAvail);
      const targetNav = targetHeader.querySelector("nav");
      const sourceNav = sourceHeader.querySelector("nav");
      if (targetNav && sourceNav) syncTranslatedAttributes(targetNav, sourceNav);
    }

    function applyCachedTranslation(pageMarkup, language) {
      const cachedDocument = new DOMParser().parseFromString(pageMarkup, "text/html");
      sanitizeTranslationSnapshot(cachedDocument);
      const targetMain = typeof document.querySelector === "function" ? document.querySelector("#main-content") : null;
      const sourceMain = typeof cachedDocument.querySelector === "function" ? cachedDocument.querySelector("#main-content") : null;
      const isMultiPageSubset = Boolean(
        targetMain &&
        sourceMain &&
        sourceMain.querySelector("#top") &&
        (!targetMain.querySelector("#top") || targetMain.querySelector(".home-directory"))
      );
      if (isMultiPageSubset) {
        reconcileNavLabels(document.querySelector(".site-header"), cachedDocument.querySelector(".site-header"));
        for (const selector of ["#entry-screen", "#command-dialog", "#tour-dialog", "#case-dialog", "footer", ".skip-link", ".return-orbit", ".chapter-hud"]) {
          const tEl = document.querySelector(selector);
          const sEl = cachedDocument.querySelector(selector);
          if (tEl && sEl) {
            syncTranslatedAttributes(tEl, sEl);
            reconcileTranslatedChildren(tEl, sEl);
          }
        }
        targetMain.querySelectorAll(":scope > section[id], :scope > .focus-marquee").forEach((tSection) => {
          const sSection = tSection.id
            ? cachedDocument.getElementById(tSection.id)
            : cachedDocument.querySelector(".focus-marquee");
          if (sSection) {
            if (tSection.id === "top" && tSection.querySelector(".hero-intro")) {
              const tIntro = tSection.querySelector(".hero-intro");
              const sHeroContent = cachedDocument.querySelector("#top .hero-content");
              if (tIntro && sHeroContent) {
                for (const sel of [".hero-topline", "#hero-welcome", ".hero-guide", ".hero-bottom"]) {
                  const tNode = tIntro.querySelector(sel);
                  const sNode = sHeroContent.querySelector(sel);
                  if (tNode && sNode) {
                    syncTranslatedAttributes(tNode, sNode);
                    reconcileTranslatedChildren(tNode, sNode);
                  }
                }
              }
              return;
            }
            syncTranslatedAttributes(tSection, sSection);
            reconcileTranslatedChildren(tSection, sSection);
          }
        });
      } else {
        reconcileTranslatedChildren(document.body, cachedDocument.body);
        if (typeof document.querySelector === "function" && typeof cachedDocument.querySelector === "function") {
          reconcileNavLabels(document.querySelector(".site-header"), cachedDocument.querySelector(".site-header"));
        }
      }
      document.title = cachedDocument.title;
      activeSiteLanguage = language;
      if (language === "en") delete document.documentElement.dataset.offlineTranslation;
      else document.documentElement.dataset.offlineTranslation = language;
      siteLanguageSelect.value = language;
      updateLanguageBadge();
      updateLanguageDirection();
      if (typeof document.querySelectorAll === "function") {
        document.querySelectorAll("[data-reveal]").forEach((element) => {
          const rect = element.getBoundingClientRect ? element.getBoundingClientRect() : null;
          if (rect && rect.top <= (window.innerHeight || 900) + 80) {
            element.classList.add("visible");
          } else if (typeof revealObserver !== "undefined") {
            revealObserver.observe(element);
          }
        });
      }
    }

    const dynamicTextRecords = new Map();
    const dynamicAttributeRecords = new Map();
    const translatedAttributes = ["aria-label", "alt", "placeholder", "title"];
    let activeLanguageCatalog = null;
    let dynamicContentObserver = null;

    function normalizeCatalogKey(value) {
      return value.replace(/\s+/g, " ").trim();
    }

    function preserveCatalogWhitespace(original, translated) {
      const leading = original.match(/^\s*/)[0];
      const trailing = original.match(/\s*$/)[0];
      return `${leading}${translated}${trailing}`;
    }

    function isDynamicTranslationExcluded(element) {
      return !element || element.closest(
        'script, style, noscript, svg, [aria-hidden="true"], #assistant-reply, .assistant-result'
      );
    }

    function protectDynamicContent(node) {
      const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
      if (element && element !== document.body) {
        element.setAttribute("data-translation-preserve", "");
      }
    }

    function applyDynamicTextRecord(record) {
      const normalizedKey = normalizeCatalogKey(record.original);
      if (/^[.,:;!?/\\-]+$/.test(normalizedKey)) {
        record.lastApplied = null;
        return;
      }
      const translated = activeLanguageCatalog?.text?.[normalizedKey];
      if (typeof translated !== "string") {
        record.lastApplied = null;
        return;
      }
      const value = preserveCatalogWhitespace(record.original, translated);
      record.lastApplied = value;
      if (record.node.data !== value) record.node.data = value;
    }

    function applyDynamicAttributeRecord(record) {
      const translated = activeLanguageCatalog?.attributes?.[record.attribute]?.[
        normalizeCatalogKey(record.original)
      ];
      if (typeof translated !== "string") {
        record.lastApplied = null;
        return;
      }
      const value = preserveCatalogWhitespace(record.original, translated);
      record.lastApplied = value;
      if (record.element.getAttribute(record.attribute) !== value) {
        record.element.setAttribute(record.attribute, value);
      }
    }

    function rememberDynamicText(node) {
      let record = dynamicTextRecords.get(node);
      if (!record) {
        record = { node, original: node.data, lastApplied: null };
        dynamicTextRecords.set(node, record);
      } else if (record.lastApplied !== node.data) {
        record.original = node.data;
        record.lastApplied = null;
      }
      applyDynamicTextRecord(record);
    }

    function rememberDynamicAttribute(element, attribute) {
      let records = dynamicAttributeRecords.get(element);
      if (!records) {
        records = new Map();
        dynamicAttributeRecords.set(element, records);
      }
      let record = records.get(attribute);
      const currentValue = element.getAttribute(attribute);
      if (!record) {
        record = { element, attribute, original: currentValue, lastApplied: null };
        records.set(attribute, record);
      } else if (record.lastApplied !== currentValue) {
        record.original = currentValue;
        record.lastApplied = null;
      }
      applyDynamicAttributeRecord(record);
    }

    function collectDynamicTranslationRecords(root) {
      if (root.nodeType === Node.TEXT_NODE) {
        if (root.data.trim() && !isDynamicTranslationExcluded(root.parentElement)) {
          rememberDynamicText(root);
        }
        return;
      }
      if (root.nodeType !== Node.ELEMENT_NODE || isDynamicTranslationExcluded(root)) return;

      translatedAttributes.forEach((attribute) => {
        if (root.hasAttribute(attribute)) rememberDynamicAttribute(root, attribute);
      });
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let textNode;
      while ((textNode = walker.nextNode())) {
        if (textNode.data.trim() && !isDynamicTranslationExcluded(textNode.parentElement)) {
          rememberDynamicText(textNode);
        }
      }
      root.querySelectorAll("*").forEach((element) => {
        if (isDynamicTranslationExcluded(element)) return;
        translatedAttributes.forEach((attribute) => {
          if (element.hasAttribute(attribute)) rememberDynamicAttribute(element, attribute);
        });
      });
    }

    function restoreDynamicTranslationRecords() {
      dynamicContentObserver?.disconnect();
      dynamicContentObserver = null;
      dynamicTextRecords.forEach((record, node) => {
        if (node.isConnected && record.lastApplied !== null && node.data === record.lastApplied) {
          node.data = record.original;
        }
        record.lastApplied = null;
        if (!node.isConnected) dynamicTextRecords.delete(node);
      });
      dynamicAttributeRecords.forEach((records, element) => {
        records.forEach((record) => {
          if (
            element.isConnected &&
            record.lastApplied !== null &&
            element.getAttribute(record.attribute) === record.lastApplied
          ) {
            element.setAttribute(record.attribute, record.original);
          }
          record.lastApplied = null;
          if (!element.isConnected) records.delete(record.attribute);
        });
        if (!element.isConnected) dynamicAttributeRecords.delete(element);
      });
      activeLanguageCatalog = null;
    }

    function observeDynamicContent(catalog) {
      activeLanguageCatalog = catalog;
      if (catalog && typeof document.querySelectorAll === "function") {
        document.querySelectorAll(".home-directory, .footer-page-links, .ai-bot-dock, .hero-stage").forEach((element) => {
          collectDynamicTranslationRecords(element);
        });
      }
      dynamicTextRecords.forEach((record) => {
        if (record.node.isConnected) applyDynamicTextRecord(record);
      });
      dynamicAttributeRecords.forEach((records, element) => {
        if (element.isConnected) records.forEach(applyDynamicAttributeRecord);
      });

      dynamicContentObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === "characterData") {
            const record = dynamicTextRecords.get(mutation.target);
            if (record && record.lastApplied === mutation.target.data) return;
            protectDynamicContent(mutation.target);
            rememberDynamicText(mutation.target);
            return;
          }
          if (mutation.type === "attributes") {
            const records = dynamicAttributeRecords.get(mutation.target);
            const record = records?.get(mutation.attributeName);
            if (record && record.lastApplied === mutation.target.getAttribute(mutation.attributeName)) return;
            protectDynamicContent(mutation.target);
            rememberDynamicAttribute(mutation.target, mutation.attributeName);
            return;
          }
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.TEXT_NODE) return;
            protectDynamicContent(node);
            collectDynamicTranslationRecords(node);
          });
        });
      });
      dynamicContentObserver.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: translatedAttributes,
      });
    }

    let languageRequestId = 0;

    function saveLanguagePreference(language) {
      try {
        window.localStorage.setItem(languagePreferenceKey, language);
      } catch (error) {
        console.warn("Language preference could not be saved:", error.message);
      }
    }

    const initialEnglishBody = document.body.cloneNode(true);
    const initialEnglishTitle = document.title;

    function syncTranslatedInterfaceState() {
      const isLight = document.documentElement.dataset.theme === "light";
      if (activeSiteLanguage === "en") {
        updateTheme(isLight ? "light" : "dark", false, false);
        updateMusicToggle();
        if (typeof updateFullscreenControl === "function") updateFullscreenControl();
        updateNetworkStatus();
        updateProjectFilter(false);
      } else {
        if (themeToggle) themeToggle.setAttribute("aria-pressed", String(isLight));
        if (themeToggleIcon) themeToggleIcon.textContent = isLight ? "☾" : "☀";
        updateMusicToggle();
        if (typeof updateFullscreenControl === "function") {
          updateFullscreenControl();
        }
      }
      updateLocalClock();
    }

    async function loadLanguagePack(language, previousLanguage) {
      const requestId = ++languageRequestId;
      const selectedOption = [...siteLanguageSelect.options].find((option) => option.value === language);
      if (!selectedOption) {
        console.error(`Language option "${language}" is unavailable.`);
        return;
      }
      setLanguageFeedback(`Loading the ${selectedOption.dataset.name} language pack.`);

      try {
        const [packResponse, catalogResponse] = await Promise.all([
          fetch(`./language-packs/${encodeURIComponent(language)}.html`),
          fetch(`./translation-catalogs/${encodeURIComponent(language)}.json`),
        ]);
        if (!packResponse.ok) throw new Error(`Language pack request failed with status ${packResponse.status}.`);
        if (!catalogResponse.ok) throw new Error(`Language catalog request failed with status ${catalogResponse.status}.`);
        const [pageMarkup, catalog] = await Promise.all([packResponse.text(), catalogResponse.json()]);
        if (requestId !== languageRequestId || activeSiteLanguage !== language) return;
        restoreDynamicTranslationRecords();
        applyCachedTranslation(pageMarkup, language);
        syncTranslatedInterfaceState();
        observeDynamicContent(catalog);
        saveLanguagePreference(language);
        setLanguageFeedback(`${selectedOption.dataset.name} pack is ready offline.`, true);
      } catch (error) {
        if (requestId !== languageRequestId || activeSiteLanguage !== language) return;
        console.error(`Could not load the ${selectedOption.dataset.name} language pack:`, error.message);
        activeSiteLanguage = previousLanguage;
        siteLanguageSelect.value = previousLanguage;
        updateLanguageBadge();
        updateLanguageDirection();
        saveLanguagePreference(previousLanguage);
        setLanguageFeedback(
          window.location.protocol === "file:"
            ? `${selectedOption.dataset.name} pack cannot load from file://. Open via a local server or the live site.`
            : `${selectedOption.dataset.name} pack could not be loaded. Reconnect and try again.`,
          true
        );
      }
    }

    updateLanguageBadge();
    updateLanguageDirection();
    observeDynamicContent(null);
    if (activeSiteLanguage !== "en") loadLanguagePack(activeSiteLanguage, "en");
    siteLanguageSelect.addEventListener("change", () => {
      const selectedOption = siteLanguageSelect.selectedOptions[0];
      if (!selectedOption || selectedOption.disabled) return;
      const previousLanguage = activeSiteLanguage;
      activeSiteLanguage = selectedOption.value;
      updateLanguageBadge();
      updateLanguageDirection();
      if (activeSiteLanguage === "en") {
        languageRequestId += 1;
        restoreDynamicTranslationRecords();
        reconcileTranslatedChildren(document.body, initialEnglishBody);
        document.title = initialEnglishTitle;
        delete document.documentElement.dataset.offlineTranslation;
        siteLanguageSelect.value = "en";
        updateLanguageBadge();
        updateLanguageDirection();
        syncTranslatedInterfaceState();
        observeDynamicContent(null);
        saveLanguagePreference("en");
        setLanguageFeedback("English restored.");
        return;
      }
      saveLanguagePreference(activeSiteLanguage);
      loadLanguagePack(activeSiteLanguage, previousLanguage);
    });

    const installAppButton = document.querySelector("#install-app");
    let installPromptEvent = null;
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      installPromptEvent = event;
      installAppButton.hidden = false;
    });
    installAppButton.addEventListener("click", async () => {
      if (!installPromptEvent) return;
      try {
        installPromptEvent.prompt();
        await installPromptEvent.userChoice;
      } catch (error) {
        console.error("Portfolio installation prompt failed:", error.message);
      } finally {
        installPromptEvent = null;
        installAppButton.hidden = true;
      }
    });
    window.addEventListener("appinstalled", () => {
      installPromptEvent = null;
      installAppButton.hidden = true;
    });

    if ("serviceWorker" in navigator && window.isSecureContext) {
      navigator.serviceWorker.register("./service-worker.js").catch((error) => {
        console.error("Portfolio offline support could not be registered:", error.message);
      });
    }
  