const downloadYouTubeVideo = require('./helpers/downloadYouTubeVideo');
const extractAudioFromVideo = require('./helpers/extractAudioFromVideo');

/**
 * Downloads a YouTube video and extracts its audio track
 * @param {string} url - YouTube video URL
 * @param {string} outputDir - Output directory (default: './output')
 * @param {string} audioFormat - Audio format (default: 'wav')
 * @returns {Promise<string>} - Path to extracted audio file
 */
async function downloadAndExtractAudio(url, outputDir = './output', audioFormat = 'wav') {
  try {
    console.log(`🎬 Processing YouTube video: ${url}`);
    
    // Step 1: Download the video
    const videoPath = await downloadYouTubeVideo(url, outputDir);
    
    // Step 2: Extract audio from the video
    const audioPath = await extractAudioFromVideo(videoPath, audioFormat);
    
    console.log(`✅ Process completed!`);
    console.log(`🎵 Audio saved to: ${audioPath}`);
    
    return audioPath;
  } catch (error) {
    console.error('❌ Process failed:', error.message);
    throw error;
  }
}

// Example usage with a hardcoded YouTube URL
const youtubeUrl = "https://www.youtube.com/shorts/pBbep8TN7jI";

// Run the function
downloadAndExtractAudio(youtubeUrl)
  .then(audioPath => {
    console.log(`🎉 Success! Audio file saved at: ${audioPath}`);
  })
  .catch(error => {
    console.error('Error:', error.message);
  });

// Export the function for use in other files
module.exports = downloadAndExtractAudio;