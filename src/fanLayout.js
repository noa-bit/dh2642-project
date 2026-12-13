// Räknar ut var varje plats ska ligga i en solfjäder (bågar, som i riksdagens plenisal).
// Returnerar positioner i procent, så att solfjädern kan skalas med CSS.
// Inställningarna (rows, innerRadius, spanDegrees, flatness) förklaras i votingsMapView.jsx.
//
// spanDegrees: om den finns täcker alla bågar samma vinkel (t.ex. 160),
// så att solfjädern blir en tårtbit med raka kanter ut från mitten.
// Annars används flatness: alla bågar skärs av vid samma vågräta linje.
// flatness = 0 ger en halvcirkel, högre = flackare och bredare.

export function fanLayout(numberOfSeats, settings) {
  const { rows, innerRadius, flatness = 0, spanDegrees } = settings;

  // Den raka linjen i botten, mätt uppåt från cirkelns mittpunkt
  const baseline = innerRadius * flatness;

  // Radien för varje båge, från innersta (innerRadius) till yttersta (1)
  const radii = [];
  for (let i = 0; i < rows; i++) {
    radii.push(innerRadius + (1 - innerRadius) * i / (rows - 1));
  }

  // Vinkeln varje båge täcker
  const spans = radii.map(function spanACB(r) {
    if (spanDegrees) return spanDegrees * Math.PI / 180;
    return Math.PI - 2 * Math.asin(baseline / r);
  });
  const lengths = radii.map(function lengthACB(r, i) { return r * spans[i]; });

  // Längre bågar får fler platser
  const lengthSum = lengths.reduce(function sumACB(sum, l) { return sum + l; }, 0);
  const seatsPerRow = lengths.map(function seatsACB(l) { return Math.round(numberOfSeats * l / lengthSum); });
  const rounded = seatsPerRow.reduce(function sumACB(sum, n) { return sum + n; }, 0);
  seatsPerRow[rows - 1] += numberOfSeats - rounded;

  // Bollens storlek: lite mindre än det minsta avståndet mellan två platser
  const rowGap = (1 - innerRadius) / (rows - 1);
  const arcGaps = lengths.map(function arcGapACB(l, i) { return l / (seatsPerRow[i] - 1); });
  const ball = 0.85 * Math.min(rowGap, ...arcGaps);

  // Alla platser, med yttersta radien = 1 och cirkelns mittpunkt i (0, 0)
  const seats = [];
  radii.forEach(function rowACB(r, rowIndex) {
    const count = seatsPerRow[rowIndex];
    const start = Math.PI / 2 + spans[rowIndex] / 2;
    for (let j = 0; j < count; j++) {
      const angle = start - spans[rowIndex] * j / (count - 1);
      seats.push({ r: r, angle: angle, x: r * Math.cos(angle), y: -r * Math.sin(angle) });
    }
  });

  // Numrera platserna efter vinkel, från vänster till höger, så att platser som
  // ligger efter varandra bildar "tårtbitar" med raka kanter ut från mitten
  seats.sort(function byAngleACB(a, b) { return (b.angle - a.angle) || (a.r - b.r); });

  // Ram runt alla platser, med en halv boll marginal på varje sida
  const xs = seats.map(function xACB(s) { return s.x; });
  const ys = seats.map(function yACB(s) { return s.y; });
  const left = Math.min(...xs) - ball / 2;
  const top = Math.min(...ys) - ball / 2;
  const width = Math.max(...xs) + ball / 2 - left;
  const height = Math.max(...ys) + ball / 2 - top;

  return {
    aspectRatio: width / height,
    ballSize: ball / width * 100,
    seats: seats.map(function toPercentACB(seat) {
      return {
        left: (seat.x - left) / width * 100,
        top: (seat.y - top) / height * 100,
        // Radie (rad) och vinkel, för att kunna ordna platser inom en sektor
        r: seat.r,
        angle: seat.angle,
      };
    }),
  };
}
