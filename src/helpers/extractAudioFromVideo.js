const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Extract audio track from video file
 * @param {string} videoPath - Path to the input video file
 * @param {string} outputFormat - Audio format (default: 'wav')
 * @returns {Promise<string>} - Path to extracted audio file
 */
async function extractAudioFromVideo(videoPath, outputFormat = 'wav') {
  try {
    // Validate input
    if (!fs.existsSync(videoPath)) {
      throw new Error(`Video file not found: ${videoPath}`);
    }
    
    // Create output path in the same directory as the video
    const videoDir = path.dirname(videoPath);
    const videoName = path.basename(videoPath, path.extname(videoPath));
    const outputPath = path.join(videoDir, `${videoName}.${outputFormat}`);
    
    console.log(`🔊 Extracting audio from: ${videoPath}`);
    console.log(`💾 Output: ${outputPath}`);
    
    return new Promise((resolve, reject) => {
      // FFmpeg command to extract audio
      const cmd = `ffmpeg -i "${videoPath}" -vn -acodec ${getAudioCodec(outputFormat)} "${outputPath}" -y`;
      
      exec(cmd, (error, stdout, stderr) => {
        if (error) {
          console.error('❌ Audio extraction failed:', error.message);
          reject(error);
          return;
        }
        
        console.log('✅ Audio extraction completed!');
        resolve(outputPath);
      });
    });
    
  } catch (error) {
    console.error('❌ Audio extraction failed:', error.message);
    throw error;
  }
}

/**
 * Get the appropriate audio codec based on format
 * @param {string} format - Audio format
 * @returns {string} - FFmpeg audio codec parameter
 */
function getAudioCodec(format) {
  switch (format.toLowerCase()) {
    case 'mp3':
      return 'libmp3lame';
    case 'wav':
      return 'pcm_s16le';
    case 'aac':
      return 'aac';
    case 'flac':
      return 'flac';
    default:
      return 'copy';
  }
}

module.exports = extractAudioFromVideo;