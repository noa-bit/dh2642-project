// Om en porträttbild inte går att ladda provas den igen några gånger, eftersom
// riksdagens server ibland tappar anslutningar tillfälligt. Därefter provas en
// reservbild (t.ex. när bild_url_max saknas för vissa ledamöter). Går inte heller
// den att ladda döljs bilden och elementet direkt efter ("Ingen bild") visas i stället.
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1500;

export function portraitErrorACB(fallbackSrc) {
  return function onErrorACB(event) {
    const img = event.currentTarget;
    const retries = Number(img.dataset.retries || 0);

    if (retries < MAX_RETRIES) {
      img.dataset.retries = String(retries + 1);
      // En ny "#"-ändelse gör att webbläsaren hämtar bilden igen.
      // (Riksdagens server svarar 404 på query-parametrar, så "?" går inte.)
      const baseSrc = img.src.split("#")[0];
      setTimeout(function retryACB() {
        img.src = baseSrc + "#retry" + (retries + 1);
      }, RETRY_DELAY_MS * (retries + 1));
      return;
    }

    if (fallbackSrc && !img.dataset.triedFallback) {
      img.dataset.triedFallback = "true";
      img.dataset.retries = "0";
      img.src = fallbackSrc;
      return;
    }

    img.style.display = "none";
    if (img.nextElementSibling) img.nextElementSibling.style.display = "flex";
  };
}
