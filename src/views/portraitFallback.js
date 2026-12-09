// Om en porträttbild inte går att ladda (t.ex. att bild_url_max saknas för
// vissa ledamöter) provas en reservbild. Går inte heller den att ladda döljs
// bilden och elementet direkt efter (".. Ingen bild") visas i stället.
export function portraitErrorACB(fallbackSrc) {
  return function onErrorACB(event) {
    const img = event.currentTarget;

    if (fallbackSrc && !img.dataset.triedFallback) {
      img.dataset.triedFallback = "true";
      img.src = fallbackSrc;
      return;
    }

    img.style.display = "none";
    if (img.nextElementSibling) img.nextElementSibling.style.display = "flex";
  };
}
