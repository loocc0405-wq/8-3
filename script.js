const isMobile = window.matchMedia("(max-width: 768px)").matches;

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  body.classList.add("is-loading");

  const loadingScreen = document.getElementById("loading-screen");
  const loadingProgress = document.getElementById("loading-progress");
  const loadingPercent = document.getElementById("loading-percent");

  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  const giftTrigger = document.getElementById("gift-trigger");
  const finalHeartBtn = document.getElementById("final-heart-btn");

  const audio = document.getElementById("bg-music");
  const topbar = document.querySelector(".topbar");

  const hero = document.getElementById("hero");
  const parallaxLayers = document.querySelectorAll(".hero-parallax");
  const revealEls = document.querySelectorAll(".reveal");

  const petalsLayer = document.getElementById("petals-layer");
  const sparkleLayer = document.getElementById("sparkle-layer");
  const heartsLayer = document.getElementById("hearts-layer");

  const playlist = [
    "assets/track-1.mp4",
    "assets/track-2.mp4",
    "assets/track-3.mp4",
    "assets/track-4.mp4",
    "assets/track-5.mp4"
  ];

  let currentTrackIndex = 0;
  let isPlaying = false;
  let fadeFrame = null;

  function simulateLoading() {
    let progress = 0;
    const timer = setInterval(() => {
      progress += Math.random() * 14 + 5;
      if (progress >= 100) {
        progress = 100;
      }

      loadingProgress.style.width = `${progress}%`;
      loadingPercent.textContent = `${Math.floor(progress)}%`;

      if (progress >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          loadingScreen.classList.add("is-hidden");
          body.classList.remove("is-loading");
          revealInitial();
        }, 500);
      }
    }, 120);
  }

  function revealInitial() {
    const firstBatch = document.querySelectorAll(".hero .reveal, .hero-floating-card");
    firstBatch.forEach((el) => el.classList.add("is-visible"));
  }

  function setupRevealOnScroll() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  function setupParallax() {
    window.addEventListener("scroll", () => {
      const scrollY = window.scrollY;
      const heroHeight = hero.offsetHeight;

      if (scrollY < heroHeight * 1.3) {
        parallaxLayers.forEach((layer, index) => {
          const depth = (index + 1) * 0.12;
          layer.style.transform = `translate3d(0, ${scrollY * depth}px, 0) scale(1.08)`;
        });
      }

      if (scrollY > 10) {
        topbar.classList.add("scrolled");
      } else {
        topbar.classList.remove("scrolled");
      }
    });

    window.addEventListener("mousemove", (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 10;
      const y = (e.clientY / window.innerHeight - 0.5) * 10;

      parallaxLayers.forEach((layer, index) => {
        const factor = (index + 1) * 0.8;
        layer.style.transform += ` translate(${x / factor}px, ${y / factor}px)`;
      });
    });
  }

  function setTrack(index) {
    currentTrackIndex = index % playlist.length;
    audio.src = playlist[currentTrackIndex];
    audio.load();
  }

  function fadeVolume(from, to, duration, callback) {
    if (fadeFrame) {
      cancelAnimationFrame(fadeFrame);
    }

    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      audio.volume = from + (to - from) * eased;

      if (progress < 1) {
        fadeFrame = requestAnimationFrame(step);
      } else {
        if (callback) callback();
      }
    }

    fadeFrame = requestAnimationFrame(step);
  }

  async function playCurrentTrack() {
    try {
      audio.volume = 0;
      await audio.play();
      isPlaying = true;
      musicLabel.textContent = "Tắt nhạc";
      musicToggle.classList.add("is-playing");
      fadeVolume(0, 1, 1400);
    } catch (error) {
      isPlaying = false;
      musicLabel.textContent = "Bật nhạc";
      musicToggle.classList.remove("is-playing");
      console.warn("Trình duyệt đang chặn autoplay cho tới khi người dùng tương tác.");
    }
  }

  function stopMusic() {
    fadeVolume(audio.volume, 0, 700, () => {
      audio.pause();
      isPlaying = false;
      musicLabel.textContent = "Bật nhạc";
      musicToggle.classList.remove("is-playing");
    });
  }

  function nextTrackWithFade() {
    fadeVolume(audio.volume, 0, 900, async () => {
      currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
      setTrack(currentTrackIndex);
      try {
        audio.volume = 0;
        await audio.play();
        fadeVolume(0, 1, 1200);
      } catch (error) {
        console.warn("Không thể chuyển bài tự động:", error);
      }
    });
  }

  function toggleMusic() {
    if (!audio.src) {
      setTrack(currentTrackIndex);
    }

    if (isPlaying) {
      stopMusic();
    } else {
      playCurrentTrack();
    }
  }

  function setupMusic() {
    audio.preload = "auto";
    audio.loop = false;

    setTrack(currentTrackIndex);

    audio.addEventListener("ended", () => {
      nextTrackWithFade();
    });

    musicToggle.addEventListener("click", toggleMusic);

    giftTrigger.addEventListener("click", () => {
      document.getElementById("reveal").scrollIntoView({ behavior: "smooth", block: "start" });
      createHeartBurst(window.innerWidth / 2, window.innerHeight / 2);
      if (!isPlaying) {
        toggleMusic();
      }
    });

    finalHeartBtn.addEventListener("click", () => {
      createHeartBurst(window.innerWidth / 2, window.innerHeight * 0.5);
    });

    document.addEventListener(
      "click",
      () => {
        if (!isPlaying && audio.paused) {
          // Chỉ chuẩn bị quyền phát sau tương tác người dùng
          audio.load();
        }
      },
      { once: true }
    );
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createSparkles(count = 32) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "sparkle";
      el.style.left = `${random(0, 100)}%`;
      el.style.top = `${random(0, 100)}%`;
      el.style.animationDuration = `${random(2.2, 4.5)}s`;
      el.style.animationDelay = `${random(0, 3)}s`;
      el.style.transform = `scale(${random(0.6, 1.4)})`;
      sparkleLayer.appendChild(el);
    }
  }

  function spawnPetal() {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${random(-5, 100)}vw`;
    petal.style.top = `-10vh`;
    petal.style.opacity = `${random(0.35, 0.8)}`;
    petal.style.transform = `scale(${random(0.7, 1.4)}) rotate(${random(0, 180)}deg)`;
    petal.style.setProperty("--petal-x", `${random(-160, 180)}px`);
    petal.style.animationDuration = `${random(10, 18)}s`;
    petalsLayer.appendChild(petal);

    setTimeout(() => petal.remove(), 19000);
  }

  function spawnHeart(xPercent = null) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = "❤";
    heart.style.left = `${xPercent ?? random(8, 92)}%`;
    heart.style.bottom = `-20px`;
    heart.style.setProperty("--heart-x", `${random(-80, 80)}px`);
    heart.style.animationDuration = `${random(5.5, 9)}s`;
    heart.style.fontSize = `${random(12, 22)}px`;
    heartsLayer.appendChild(heart);

    setTimeout(() => heart.remove(), 9500);
  }

  function createHeartBurst(x, y) {
  const total = isMobile ? 8 : 14;

  for (let i = 0; i < total; i++) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = "❤";
    heart.style.left = `${x + random(-40, 40)}px`;
    heart.style.top = `${y + random(-18, 18)}px`;
    heart.style.bottom = "auto";
    heart.style.setProperty("--heart-x", `${random(-90, 90)}px`);
    heart.style.animationDuration = `${random(2.8, 5)}s`;
    heart.style.fontSize = `${random(13, 20)}px`;
    heartsLayer.appendChild(heart);

    setTimeout(() => heart.remove(), 5500);
  }
}

  function setupFloatingEffects() {
  createSparkles(isMobile ? 12 : 28);

  setInterval(() => {
    spawnPetal();
  }, isMobile ? 1700 : 900);

  setInterval(() => {
    if (Math.random() > (isMobile ? 0.78 : 0.45)) {
      spawnHeart();
    }
  }, isMobile ? 2600 : 1800);
}

  simulateLoading();
  setupRevealOnScroll();
  setupParallax();
  setupMusic();
  setupFloatingEffects();
});