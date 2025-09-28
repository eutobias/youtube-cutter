const { exec } = require('child_process');

/**
 * Get audio metadata including sample rate and bit depth from audio file
 * @param {string} audioPath - Path to the audio file
 * @returns {Promise<Object>} - Audio metadata
 */
function getAudioMetadata(audioPath) {
  return new Promise((resolve, reject) => {
    const cmd = `ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate,channels,bits_per_sample,duration -of json "${audioPath}"`;
    
    exec(cmd, (error, stdout) => {
      if (error) {
        reject(error);
        return;
      }
      
      try {
        const data = JSON.parse(stdout);
        const stream = data.streams[0];
        
        // Calculate buffer size (bytes per sample * channels)
        const bitsPerSample = stream.bits_per_sample || 16; // Default to 16 if not specified
        const bytesPerSample = bitsPerSample / 8;
        const channels = stream.channels || 2; // Default to stereo if not specified
        const bufferSize = bytesPerSample * channels;
        
        const metadata = {
          sampleRate: parseInt(stream.sample_rate, 10),
          channels: channels,
          bitsPerSample: bitsPerSample,
          bytesPerSample: bytesPerSample,
          bufferSize: bufferSize,
          duration: parseFloat(stream.duration)
        };
        
        resolve(metadata);
      } catch (parseError) {
        reject(new Error(`Failed to parse ffprobe output: ${parseError.message}`));
      }
    });
  });
}

module.exports = getAudioMetadata;