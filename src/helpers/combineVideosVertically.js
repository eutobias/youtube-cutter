const { exec } = require('child_process');

/**
 * Combine two videos vertically (920x1080) with loop
 * @param {string} topVideoPath - Path to top video (main)
 * @param {string} bottomVideoPath - Path to bottom video (loop)
 * @param {string} outputPath - Output path for combined video
 * @returns {Promise<string>} - Path to combined video
 */
async function combineVideosVertically(topVideoPath, bottomVideoPath, outputPath) {
  return new Promise((resolve, reject) => {
    // Get duration of the main video
    const getDurationCmd = `ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${topVideoPath}"`;
    
    exec(getDurationCmd, (error, stdout) => {
      if (error) {
        reject(new Error(`Error getting video duration: ${error.message}`));
        return;
      }
      
      const duration = parseFloat(stdout.trim());
      
      // FFmpeg command to combine videos vertically
      const ffmpegCmd = `ffmpeg -i "${topVideoPath}" -stream_loop -1 -i "${bottomVideoPath}" -filter_complex "[0:v]scale=920:540[top];[1:v]scale=920:540[bottom];[top][bottom]vstack=inputs=2[v]" -map "[v]" -map 0:a -t ${duration} -c:v libx264 -c:a aac -y "${outputPath}"`;
      
      console.log(`🔄 Combining videos vertically...`);
      console.log(`📹 Top: ${topVideoPath}`);
      console.log(`🔁 Bottom (loop): ${bottomVideoPath}`);
      console.log(`💾 Output: ${outputPath}`);
      console.log(`⏱️  Duration: ${duration} seconds`);
      
      exec(ffmpegCmd, (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`FFmpeg error: ${error.message}`));
          return;
        }
        
        console.log(`✅ Combined video created: ${outputPath}`);
        resolve(outputPath);
      });
    });
  });
}

module.exports = combineVideosVertically;