const fs = require('fs');
const path = require('path');
const ytdl = require('@distube/ytdl-core');

/**
 * Download YouTube video in best quality up to Full HD
 * @param {string} url - YouTube video URL
 * @param {string} outputDir - Output directory (default: './output')
 * @returns {Promise<string>} - Path to downloaded video
 */
async function downloadYouTubeVideo(url, outputDir = './output') {
  try {
    // Validate YouTube URL
    if (!ytdl.validateURL(url)) {
      throw new Error('Invalid YouTube URL');
    }

    // Get video info
    const info = await ytdl.getInfo(url);
    const title = info.videoDetails.title.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_');
    
    // Create output directory
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Get best format up to Full HD (1920x1080)
    const formats = ytdl.filterFormats(info.formats, 'videoandaudio');
    
    // Sort by quality, prefer formats <= 1080p
    const bestFormat = formats
      .filter(format => {
        const height = format.height || 0;
        return height <= 1080; // Max Full HD
      })
      .sort((a, b) => {
        const aHeight = a.height || 0;
        const bHeight = b.height || 0;
        return bHeight - aHeight; // Descending order
      })[0];

    if (!bestFormat) {
      throw new Error('No suitable video format found');
    }

    const outputPath = path.join(outputDir, `${title}_${info.videoDetails.videoId}.mp4`);
    
    console.log(`📥 Downloading: ${info.videoDetails.title}`);
    console.log(`📺 Quality: ${bestFormat.height}p`);
    console.log(`💾 Output: ${outputPath}`);

    return new Promise((resolve, reject) => {
      const stream = ytdl(url, { format: bestFormat });
      const writeStream = fs.createWriteStream(outputPath);
      
      stream.pipe(writeStream);
      
      let downloadedBytes = 0;
      const totalBytes = parseInt(bestFormat.contentLength) || 0;
      
      stream.on('progress', (chunkLength, downloaded, total) => {
        downloadedBytes = downloaded;
        const percent = totalBytes > 0 ? (downloaded / totalBytes * 100).toFixed(1) : 0;
        process.stdout.write(`\r⬇️  Progress: ${percent}%`);
      });
      
      writeStream.on('finish', () => {
        console.log('\n✅ Download completed!');
        resolve(outputPath);
      });
      
      stream.on('error', reject);
      writeStream.on('error', reject);
    });
    
  } catch (error) {
    console.error('❌ Download failed:', error.message);
    throw error;
  }
}

module.exports = downloadYouTubeVideo;