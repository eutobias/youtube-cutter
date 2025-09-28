const { exec } = require('child_process');

/**
 * Helper function to create a single cut
 * @param {string} inputPath - Input video path
 * @param {number} startTime - Start time in seconds
 * @param {number} duration - Duration in seconds
 * @param {string} outputPath - Output path for cut
 * @returns {Promise<string>} - Output path
 */
function createCut(inputPath, startTime, duration, outputPath) {
  return new Promise((resolve, reject) => {
    const cmd = `ffmpeg -i "${inputPath}" -ss ${startTime} -t ${duration} -c copy "${outputPath}" -y`;
    
    exec(cmd, (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(outputPath);
    });
  });
}

module.exports = createCut;