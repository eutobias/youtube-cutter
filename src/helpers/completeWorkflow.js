const fs = require("fs");
const downloadYouTubeVideo = require("./downloadYouTubeVideo");
const generate60SecondCuts = require("./generate60SecondCuts");
const combineVideosVertically = require("./combineVideosVertically");
const { generateVideoThumbnails } = require("./generateVideoThumbnails");
const path = require("path");

/**
 * Complete workflow: Download + Cut + Combine
 * @param {string} youtubeUrl - YouTube video URL
 * @param {string} loopVideoPath - Optional loop video path
 * @returns {Promise<Object>} - Workflow results
 */
async function completeWorkflow(youtubeUrl, loopVideoPath = null) {
  try {
    console.log("🚀 Starting complete workflow...");

    const downloadedVideo = await downloadYouTubeVideo(youtubeUrl);

    await generateVideoThumbnails(downloadedVideo, {
      outputDir: "../../output/thumbnails",
    });

    const cuts = await generate60SecondCuts(downloadedVideo);

    const loops = fs.readdirSync(path.resolve(__dirname, "../../output/loops"));

    for (let i = 0; i < cuts?.length; i++) {
      const randomLoop = path.resolve(
        __dirname,
        "../../output/loops",
        loops[Math.floor(Math.random() * loops.length)]
      );
      const combinedPath = path.resolve(
        __dirname,
        "../../output/combined",
        `combined-${i}.mp4`
      );
      const cutPath = path.resolve(
        __dirname,
        "../../output/cuts",
        cuts[i].videoName
      )
      await combineVideosVertically(cutPath, randomLoop, combinedPath);
      console.log(`🎬 Combined video created: ${combinedPath}`);
    }

    console.log("🎉 Workflow completed successfully!");

  } catch (error) {
    console.error("❌ Workflow failed:", error.message);
    throw error;
  }
}

module.exports = completeWorkflow;
