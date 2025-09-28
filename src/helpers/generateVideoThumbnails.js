const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs').promises;

/**
 * Generates JPG thumbnails from video frames that are relatively different
 * @param {string} videoPath - Path to the input video file
 * @param {Object} options - Configuration options
 * @param {string} options.outputDir - Directory to save thumbnails (default: './output/thumbnails')
 * @param {number} options.threshold - Scene detection threshold 0.1-1.0 (default: 0.3)
 * @param {number} options.minInterval - Minimum seconds between thumbnails (default: 2)
 * @param {string} options.size - Thumbnail size WxH (default: '320x180')
 * @param {number} options.quality - JPEG quality 1-31, lower is better (default: 2)
 * @returns {Promise<Array>} Array of generated thumbnail file paths
 */
async function generateVideoThumbnails(videoPath, options = {}) {
  const {
    outputDir = './output/thumbnails',
    threshold = 0.3,
    minInterval = 2,
    size = '320x180',
    quality = 2
  } = options;

  try {
    // Ensure output directory exists
    await fs.mkdir(outputDir, { recursive: true });

    // Get video name without extension
    const videoName = path.basename(videoPath, path.extname(videoPath));
    const outputPattern = path.join(outputDir, `${videoName}_thumb_%03d.jpg`);

    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .videoFilters([
          `select=gt(scene\\,${threshold})`,
          `scale=${size}`
        ])
        .outputOptions([
          '-vsync', 'vfr',
          '-q:v', quality.toString(),
          '-f', 'image2'
        ])
        .output(outputPattern)
        .on('start', (commandLine) => {
          console.log(`Generating thumbnails for: ${videoName}`);
          console.log(`Command: ${commandLine}`);
        })
        .on('stderr', (stderrLine) => {
          console.log('FFmpeg:', stderrLine);
        })
        .on('end', async () => {
          try {
            const files = await fs.readdir(outputDir);
            const videoThumbnails = files
              .filter(file => file.startsWith(`${videoName}_thumb_`) && file.endsWith('.jpg'))
              .sort()
              .map(file => path.join(outputDir, file));

            console.log(`Generated ${videoThumbnails.length} thumbnails for ${videoName}`);
            resolve(videoThumbnails);
          } catch (error) {
            reject(error);
          }
        })
        .on('error', (error) => {
          console.error('Error generating thumbnails:', error.message);
          reject(error);
        })
        .run();
    });
  } catch (error) {
    console.error('Error in generateVideoThumbnails:', error.message);
    throw error;
  }
}

module.exports = {
  generateVideoThumbnails
};