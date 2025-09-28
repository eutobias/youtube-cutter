const path = require('path');
const vosk = require('vosk');
const fs = require('fs');
const { spawn } = require('child_process');
const getAudioMetadata = require('./helpers/getAudioMetadata');

/**
 * Transcribes audio from a WAV file and saves the text to a file
 * @param {string} audioPath - Path to the audio file
 * @param {string} modelLanguage - Language model to use ('en' or 'pt')
 * @returns {Promise<string>} - Path to the transcript file
 */
async function transcribeAudio(audioPath, modelLanguage = 'en') {
  let model = null;
  let rec = null;
  let outputStream = null;
  
  try {
    // Define model paths
    const models = {
      en: path.resolve(__dirname, '../vosk/vosk-model-small-en-us-0.15'),
      pt: path.resolve(__dirname, '../vosk/vosk-model-pt-fb-v0.1.1-20220516_2113'),
    };
    
    // Select model based on language
    const MODEL_PATH = models[modelLanguage] || models.en;
    
    // Check if model exists
    if (!fs.existsSync(MODEL_PATH)) {
      throw new Error(`Model not found at ${MODEL_PATH}. Please download from https://alphacephei.com/vosk/models`);
    }
    
    // Check if audio file exists
    if (!fs.existsSync(audioPath)) {
      throw new Error(`Audio file not found: ${audioPath}`);
    }
    
    console.log(`🎤 Transcribing audio: ${audioPath}`);
    console.log(`🔤 Using language model: ${modelLanguage}`);
    
    // Get audio metadata to set proper sample rate and buffer size
    const metadata = await getAudioMetadata(audioPath);
    const SAMPLE_RATE = metadata.sampleRate;
    const BUFFER_SIZE = metadata.bufferSize * 1000; // Adjust buffer size for better performance
    
    // Create output text file path in the same folder as the audio file
    const audioDir = path.dirname(audioPath);
    const audioName = path.basename(audioPath, path.extname(audioPath));
    const outputTextPath = path.join(audioDir, `${audioName}_transcript.txt`);
    
    // Create a write stream for the output text file
    outputStream = fs.createWriteStream(outputTextPath);
    
    console.log(`📊 Sample Rate: ${SAMPLE_RATE} Hz`);
    console.log(`📊 Buffer Size: ${BUFFER_SIZE} bytes`);
    console.log(`💾 Saving transcript to: ${outputTextPath}`);
    
    return new Promise((resolve, reject) => {
      try {
        // Initialize Vosk with the correct sample rate
        vosk.setLogLevel(0); // Reduce logging
        model = new vosk.Model(MODEL_PATH);
        rec = new vosk.Recognizer({model: model, sampleRate: SAMPLE_RATE});
        
        // Run ffmpeg with the correct parameters from metadata
        const ffmpeg_run = spawn('ffmpeg', [
          '-loglevel', 'quiet', 
          '-i', audioPath,
          '-ar', String(SAMPLE_RATE), 
          '-ac', '1',
          '-f', 's16le', 
          '-bufsize', String(BUFFER_SIZE), 
          '-'
        ]);
        
        ffmpeg_run.stdout.on('data', (stdout) => {
          try {
            if (rec && rec.acceptWaveform(stdout)) {
              const result = rec.result();
              if (result?.text) {
                outputStream.write(result.text.trim() + '\n');
              }
            }
          } catch (error) {
            console.error('Error processing audio chunk:', error.message);
          }
        });
        
        ffmpeg_run.stderr.on('data', (stderr) => {
          console.error('FFmpeg Error:', stderr.toString());
        });
        
        ffmpeg_run.on('close', () => {
          try {
            // Get final result and clean up
            if (rec) {
              const finalResult = rec.finalResult();
              if (finalResult.text) {
                outputStream.write(finalResult.text.trim() + '\n');
              }
            }
            
            // Close the output stream
            if (outputStream) {
              outputStream.end();
            }
            console.log(`✅ Transcript saved to: ${outputTextPath}`);
            
            // Clean up resources
            if (rec) rec.free();
            if (model) model.free();
            resolve(outputTextPath);
          } catch (error) {
            console.error('Error finalizing transcription:', error.message);
            reject(error);
          }
        });
        
        ffmpeg_run.on('error', (error) => {
          console.error('Process Error:', error.message);
          reject(error);
        });
      } catch (error) {
        console.error('Error during transcription setup:', error.message);
        // Clean up resources
        if (rec) rec.free();
        if (model) model.free();
        if (outputStream) outputStream.end();
        reject(error);
      }
    });
    
  } catch (error) {
    console.error('❌ Transcription failed:', error.message);
    // Clean up resources
    if (rec) rec.free();
    if (model) model.free();
    if (outputStream) outputStream.end();
    throw error;
  }
}

// Example usage with a hardcoded audio file path
const audioFile = path.resolve(__dirname, '../output/Qual_a_capital_mais_fresca_do_Nordeste_pBbep8TN7jI.wav');

// Run the function
transcribeAudio(audioFile, 'pt')
  .then(transcriptPath => {
    console.log(`🎉 Success! Transcript saved at: ${transcriptPath}`);
  })
  .catch(error => {
    console.error('Error:', error.message);
  });

// Export the function for use in other files
module.exports = transcribeAudio;