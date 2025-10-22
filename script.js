// === КАСТОМНЫЕ АУДИО-КНОПКИ ===
const playButtons = document.querySelectorAll(".play-btn");
let currentAudio = null;
const audioInstances = new Map();

// Функция для управления ambient звуком
function toggleAmbientSound(play = false) {
  const ambientSound = document.getElementById('main-ambient-sound');
  if (ambientSound) {
    if (play) {
      ambientSound.play().catch(e => console.log('Ambient не воспроизведен:', e));
    } else {
      ambientSound.pause();
    }
  }
}

// Функция плавного затухания ambient звука
function fadeOutAmbient(callback) {
  const ambientSound = document.getElementById('main-ambient-sound');
  if (!ambientSound) return;
  
  let volume = ambientSound.volume;
  const fadeInterval = setInterval(() => {
    volume -= 0.05; // Быстрое затухание
    if (volume <= 0) {
      volume = 0;
      ambientSound.pause();
      clearInterval(fadeInterval);
      if (callback) callback();
    } else {
      ambientSound.volume = volume;
    }
  }, 50); // Каждые 50мс для быстрого затухания
}

// Функция плавного восстановления ambient звука
function fadeInAmbient() {
  const ambientSound = document.getElementById('main-ambient-sound');
  if (!ambientSound) return;
  
  ambientSound.play().catch(e => console.log('Ambient не воспроизведен:', e));
  let volume = 0;
  ambientSound.volume = volume;
  
  const fadeInterval = setInterval(() => {
    volume += 0.05; // Плавное восстановление
    if (volume >= 0.3) {
      volume = 0.3;
      clearInterval(fadeInterval);
    }
    ambientSound.volume = volume;
  }, 50); // Каждые 50мс
}

playButtons.forEach((btn) => {
  const audioFile = btn.dataset.audio;
  const audio = new Audio(audioFile);
  audioInstances.set(audioFile, audio);
  
  // Установка начальной громкости
  audio.volume = 0.7;

  btn.addEventListener("click", () => {
    if (currentAudio && currentAudio !== audio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      document.querySelectorAll(".play-btn").forEach(b => b.textContent = "▶");
      // Плавно восстанавливаем ambient при остановке предыдущего трека
      fadeInAmbient();
    }

    if (audio.paused) {
      // Плавно затухаем ambient перед воспроизведением трека
      fadeOutAmbient(() => {
        audio.play();
        btn.textContent = "⏸";
        currentAudio = audio;
      });
    } else {
      audio.pause();
      btn.textContent = "▶";
      // Плавно восстанавливаем ambient при паузе трека
      fadeInAmbient();
    }

    audio.onended = () => {
      btn.textContent = "▶";
      // Плавно восстанавливаем ambient при окончании трека
      fadeInAmbient();
    };
  });
});

// === КОНТРОЛЬ ГРОМКОСТИ АУДИО ===
const audioVolumeSliders = document.querySelectorAll('.volume-slider[data-audio]');
audioVolumeSliders.forEach(slider => {
  const audioFile = slider.dataset.audio;
  const audio = audioInstances.get(audioFile);
  
  slider.addEventListener('input', () => {
    const volume = slider.value / 100;
    audio.volume = volume;
    
    // Обновление иконки громкости
    const volumeIcon = slider.parentElement.querySelector('.volume-icon');
    if (volume === 0) {
      volumeIcon.textContent = '🔇';
    } else if (volume < 0.5) {
      volumeIcon.textContent = '🔉';
    } else {
      volumeIcon.textContent = '🔊';
    }
  });
});

// === КАСТОМНОЕ ВИДЕО ===
const video = document.getElementById("main-video");
const videoToggleSmall = document.getElementById("video-toggle-small");
const videoVolumeSlider = document.getElementById("video-volume");
const videoProgressSlider = document.getElementById("video-progress");
const timeDisplay = document.getElementById("time-display");
const fullscreenBtn = document.getElementById("fullscreen-btn");
const fullscreenMainBtn = document.getElementById("fullscreen-main-btn");

// Установка начальной громкости видео
video.volume = 0.7;

// Функция форматирования времени
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Обновление времени
function updateTimeDisplay() {
  const current = formatTime(video.currentTime);
  const duration = formatTime(video.duration);
  timeDisplay.textContent = `${current} / ${duration}`;
}

// Обновление прогресса
function updateProgress() {
  if (video.duration) {
    const progress = (video.currentTime / video.duration) * 100;
    videoProgressSlider.value = progress;
  }
}

// Скрытие/показ кнопки воспроизведения (больше не нужна)
function togglePlayButton() {
  // Центральная кнопка удалена, функция оставлена для совместимости
}

// Управление видео пробелом
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !e.target.matches('input, textarea')) {
    e.preventDefault();
    if (video.paused) {
      // Плавно затухаем ambient перед воспроизведением видео
      fadeOutAmbient(() => {
        video.muted = false; // Убираем muted для воспроизведения
        video.play();
        videoToggleSmall.textContent = "⏸";
      });
    } else {
      video.pause();
      videoToggleSmall.textContent = "▶";
      // Плавно восстанавливаем ambient при паузе видео
      fadeInAmbient();
    }
    togglePlayButton();
  }
});

// Маленькая кнопка воспроизведения
videoToggleSmall.addEventListener("click", () => {
  if (video.paused) {
    // Плавно затухаем ambient перед воспроизведением видео
    fadeOutAmbient(() => {
      video.muted = false; // Убираем muted для воспроизведения
      video.play();
      videoToggleSmall.textContent = "⏸";
    });
  } else {
    video.pause();
    videoToggleSmall.textContent = "▶";
    // Плавно восстанавливаем ambient при паузе видео
    fadeInAmbient();
  }
  togglePlayButton();
});

// Полноэкранный режим (кнопка в панели управления)
fullscreenBtn.addEventListener("click", () => {
  if (!document.fullscreenElement) {
    video.requestFullscreen().catch(err => {
      console.log('Ошибка входа в полноэкранный режим:', err);
    });
    fullscreenBtn.textContent = "⛶";
  } else {
    document.exitFullscreen();
    fullscreenBtn.textContent = "⛶";
  }
});

// Полноэкранный режим (главная кнопка)
fullscreenMainBtn.addEventListener("click", () => {
  if (!document.fullscreenElement) {
    video.requestFullscreen().catch(err => {
      console.log('Ошибка входа в полноэкранный режим:', err);
    });
  } else {
    document.exitFullscreen();
  }
});

// Обработка изменения полноэкранного режима
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement) {
    fullscreenBtn.textContent = "⛶";
    fullscreenMainBtn.textContent = "⛶";
  } else {
    fullscreenBtn.textContent = "⛶";
    fullscreenMainBtn.textContent = "⛶";
  }
});

// События видео
video.addEventListener("ended", () => {
  videoToggleSmall.textContent = "▶";
  togglePlayButton();
  // Плавно восстанавливаем ambient при окончании видео
  fadeInAmbient();
});

video.addEventListener("play", () => {
  togglePlayButton();
  // Ambient уже затух перед воспроизведением
});

video.addEventListener("pause", () => {
  togglePlayButton();
  // Плавно восстанавливаем ambient при паузе видео
  fadeInAmbient();
});

video.addEventListener("timeupdate", () => {
  updateTimeDisplay();
  updateProgress();
});

video.addEventListener("loadedmetadata", () => {
  updateTimeDisplay();
});

// Перемотка по клику на прогресс-бар
videoProgressSlider.addEventListener("input", () => {
  const progress = videoProgressSlider.value;
  const time = (progress / 100) * video.duration;
  video.currentTime = time;
});

// === КОНТРОЛЬ ГРОМКОСТИ ВИДЕО ===
videoVolumeSlider.addEventListener('input', () => {
  const volume = videoVolumeSlider.value / 100;
  video.volume = volume;
  
  // Обновление иконки громкости
  const volumeIcon = videoVolumeSlider.parentElement.querySelector('.volume-icon');
  if (volume === 0) {
    volumeIcon.textContent = '🔇';
  } else if (volume < 0.5) {
    volumeIcon.textContent = '🔉';
  } else {
    volumeIcon.textContent = '🔊';
  }
});
