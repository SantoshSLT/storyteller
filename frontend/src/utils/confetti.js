import confetti from 'canvas-confetti';

/**
 * Trigger colorful confetti rain
 */
export const confettiRain = () => {
  const duration = 3000;
  const end = Date.now() + duration;

  const colors = ['#a855f7', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#f97316'];

  const interval = setInterval(() => {
    if (Date.now() > end) {
      return clearInterval(interval);
    }

    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors,
    });

    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors,
    });
  }, 200);
};

/**
 * Trigger fireworks effect
 */
export const fireworks = () => {
  const duration = 2000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);

    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      colors: ['#a855f7', '#ec4899', '#f59e0b'],
    });

    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      colors: ['#10b981', '#3b82f6', '#f97316'],
    });
  }, 250);
};

/**
 * Trigger celebration confetti (for high scores)
 */
export const celebration = () => {
  const duration = 5000;
  const end = Date.now() + duration;

  const colors = ['#a855f7', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#f97316', '#ef4444', '#8b5cf6'];

  (function frame() {
    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors,
    });

    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());

  // Add center burst
  setTimeout(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: colors,
    });
  }, 500);
};

/**
 * Trigger score-based celebration
 * @param {number} percentage - Score percentage (0-100)
 */
export const celebrateScore = (percentage) => {
  if (percentage >= 90) {
    // Perfect or near perfect - fireworks!
    fireworks();
    setTimeout(() => celebration(), 2000);
  } else if (percentage >= 70) {
    // Good score - confetti rain
    confettiRain();
    setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#a855f7', '#ec4899', '#f59e0b', '#10b981'],
      });
    }, 1500);
  } else if (percentage >= 50) {
    // Decent score - light confetti
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.6 },
      colors: ['#a855f7', '#10b981', '#3b82f6'],
    });
  } else {
    // Encouragement confetti
    confetti({
      particleCount: 20,
      spread: 40,
      origin: { y: 0.6 },
      colors: ['#a855f7', '#10b981'],
    });
  }
};

/**
 * Trigger confetti for game completion
 */
export const gameComplete = () => {
  celebration();
};

