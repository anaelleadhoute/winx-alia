const vision = require('@google-cloud/vision');

// Lazy singleton: the Vision client is only built the first time it's needed.
// This keeps cold start from touching credentials in environments (like the
// lean test bot) that never process images or PDFs.
let _visionApi: any;
function getVisionApi() {
  if (!_visionApi) {
    // When deployed, use the project's own credentials; locally fall back to cert.json.
    const hasAmbient =
      process.env.GCLOUD_PROJECT ||
      process.env.GCP_PROJECT_ID ||
      process.env.GOOGLE_CLOUD_PROJECT;
    _visionApi = new vision.ImageAnnotatorClient(
      hasAmbient ? {} : { keyFilename: 'cert.json' },
    );
  }
  return _visionApi;
}

// Backwards-compatible accessor used elsewhere via a getter-like proxy.
export const visionApi: any = {
  textDetection: (...args: any[]) => getVisionApi().textDetection(...args),
  documentTextDetection: (...args: any[]) =>
    getVisionApi().documentTextDetection(...args),
};

export async function detectTextOnImage(imageBuffer: Buffer) {
  // Convert buffer to base64
  const base64Image = imageBuffer.toString('base64');

  // Send a request to the Vision API
  const [result] = await getVisionApi().textDetection({
    image: { content: base64Image },
  });

  return result.fullTextAnnotation?.text;
}
