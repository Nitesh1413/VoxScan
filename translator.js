/* Frontend translation adapter.
   This keeps translation isolated so a real backend can replace it later. */

window.LingoLensTranslator = {
  async translate(text, targetLang) {
    const source = String(text ?? "").trim();
    const lang = String(targetLang ?? "en").split("-")[0];

    if (!source || lang === "en") return source;

    const url =
      "https://translate.googleapis.com/translate_a/single" +
      "?client=gtx&sl=auto&tl=" + encodeURIComponent(lang) +
      "&dt=t&q=" + encodeURIComponent(source);

    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      throw new Error("Translation service returned HTTP " + response.status);
    }

    const data = await response.json();
    const parts = Array.isArray(data?.[0]) ? data[0] : [];
    const translated = parts
      .map(part => Array.isArray(part) ? part[0] : "")
      .filter(Boolean)
      .join("");

    if (!translated) throw new Error("Translation response was empty.");
    return translated;
  }
};
