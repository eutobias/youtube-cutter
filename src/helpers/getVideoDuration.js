const { exec } = require('child_process');

/**
 * Helper function to get video duration
 * @param {string} videoPath - Path to video file
 * @returns {Promise<number>} - Duration in seconds
 */
function getVideoDuration(videoPath) {
  return new Promise((resolve, reject) => {
    const cmd = `ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${videoPath}"`;
    
    exec(cmd, (error, stdout) => {
      if (error) {
        reject(error);
        return;
      }
      
      const duration = parseFloat(stdout.trim());
      resolve(duration);
    });
  });
}

module.exports = getVideoDuration;