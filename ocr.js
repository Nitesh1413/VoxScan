/* Browser-only OCR layer.
   Tesseract.js is loaded from the CDN in index.html. */

window.LingoLensOCR = {
  async extractText(file, onProgress) {
    if (!window.Tesseract) {
      throw new Error("Tesseract.js did not load. Check your internet connection and reload the page.");
    }
    if (!(file instanceof File)) {
      throw new TypeError("A valid image file is required.");
    }

    const result = await Tesseract.recognize(file, "eng", {
      logger(message) {
        if (typeof onProgress === "function" && message && typeof message.progress === "number") {
          onProgress(message);
        }
      }
    });

    const text = (result?.data?.text || "").replace(/\r\n/g, "\n").trim();
    if (!text) {
      throw new Error("No readable text was detected. Try a clearer, better-lit image.");
    }
    return text;
  }
};
