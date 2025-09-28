const path = require("path");
const downloadYouTubeVideo = require("./helpers/downloadYouTubeVideo");
const { generateVideoThumbnails } = require("./helpers/generateVideoThumbnails");

async function completeWorkflow(youtubeUrl) {
  try {
    console.log("🚀 Starting complete workflow...");

    const downloadedVideo = await downloadYouTubeVideo(youtubeUrl);

    await generateVideoThumbnails(downloadedVideo, {
      outputDir: path.resolve(__dirname, "../output/thumbnails"),
    });

    console.log("✅ Thumbnails generated successfully!");
  } catch (error) {
    console.error("❌ Error in complete workflow:", error);
  }
}

completeWorkflow("https://www.youtube.com/watch?v=817E64rtzj8")
