let currentSpeed = 1.0;

// Update speed display
function updateSpeedDisplay() {
  document.getElementById('speedDisplay').textContent = currentSpeed.toFixed(2) + 'x';
}

// Set playback speed in the active tab
async function setPlaybackSpeed(speed) {
  try {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    if (tabs[0] && tabs[0].url.includes('youtube.com')) {
      const result = await browser.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: (playbackSpeed) => {
          const video = document.querySelector('video');
          if (video) {
            video.playbackRate = playbackSpeed;
            return playbackSpeed;
          }
          return null;
        },
        args: [speed]
      });
      
      if (result && result[0] && result[0].result !== null) {
        currentSpeed = speed;
        updateSpeedDisplay();
      }
    }
  } catch (error) {
    console.error('Error setting playback speed:', error);
  }
}

// Get current playback speed from active tab
async function getCurrentPlaybackSpeed() {
  try {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    if (tabs[0] && tabs[0].url.includes('youtube.com')) {
      const result = await browser.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => {
          const video = document.querySelector('video');
          if (video) {
            return video.playbackRate;
          }
          return null;
        }
      });
      
      if (result && result[0] && result[0].result !== null) {
        currentSpeed = result[0].result;
        updateSpeedDisplay();
      }
    }
  } catch (error) {
    console.error('Error getting playback speed:', error);
  }
}

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const speed = parseFloat(btn.dataset.speed);
    setPlaybackSpeed(speed);
  });
});

// Decrease speed button
document.getElementById('decreaseBtn').addEventListener('click', () => {
  const newSpeed = Math.max(1, currentSpeed - 0.25);
  setPlaybackSpeed(newSpeed);
});

// Increase speed button
document.getElementById('increaseBtn').addEventListener('click', () => {
  const newSpeed = Math.min(5, currentSpeed + 0.25);
  setPlaybackSpeed(newSpeed);
});

// Reset button
document.getElementById('resetBtn').addEventListener('click', () => {
  setPlaybackSpeed(1.0);
});

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
  getCurrentPlaybackSpeed();
});
