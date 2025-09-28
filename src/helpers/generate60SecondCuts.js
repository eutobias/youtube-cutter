const fs = require('fs');
const path = require('path');
const getVideoDuration = require('./getVideoDuration');
const createCut = require('./createCut');

/**
 * Generate 60-second cuts from video
 * @param {string} videoPath - Path to input video
 * @param {string} outputDir - Output directory for cuts (default: './output/cuts')
 * @returns {Promise<Array>} - Array of cut file paths
 */
async function generate60SecondCuts(videoPath, outputDir = './output/cuts') {
  try {
    if (!fs.existsSync(videoPath)) {
      throw new Error(`Video file not found: ${videoPath}`);
    }

    // Create output directory
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Get video duration
    const duration = await getVideoDuration(videoPath);
    console.log(`🎬 Video duration: ${duration} seconds`);

    const segmentDuration = 60; // 60 seconds
    const totalSegments = Math.ceil(duration / segmentDuration);
    
    console.log(`✂️  Generating ${totalSegments} cuts of 60 seconds each...`);

    const cuts = [];
    const originalVideoName = path.basename(videoPath, path.extname(videoPath));

    for (let i = 0; i < totalSegments; i++) {
      const startTime = i * segmentDuration;
      const endTime = Math.min((i + 1) * segmentDuration, duration);
      const actualDuration = endTime - startTime;
      
      // Skip segments shorter than 5 seconds
      if (actualDuration < 5) {
        console.log(`⏭️  Skipping segment ${i + 1} (too short: ${actualDuration}s)`);
        continue;
      }

      const videoName = `${originalVideoName}_cut_${i + 1}.mp4`
      const outputPath = path.join(outputDir, videoName);

      
      try {
        await createCut(videoPath, startTime, actualDuration, outputPath);
        cuts.push({
          index: i + 1,
          startTime,
          duration: actualDuration,
          videoName,
          outputPath
        });
        console.log(`✅ Cut ${i + 1}/${totalSegments}: ${startTime}s-${endTime}s`);
      } catch (error) {
        console.error(`❌ Failed to create cut ${i + 1}:`, error.message);
      }
    }

    console.log(`🎉 Generated ${cuts.length} cuts successfully!`);
    return cuts;
    
  } catch (error) {
    console.error('❌ Cut generation failed:', error.message);
    throw error;
  }
}

module.exports = generate60SecondCuts;