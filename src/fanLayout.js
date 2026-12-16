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
    // Måtten som partyFanLayout behöver
    frame: { left, top, width, height },
    radii: radii,
    ball: ball,
    spanDegrees: spanDegrees,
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

// ===== Partivyns solfjäder =====
//
// Varje parti får en egen tårtbit med raka sidor. I varje rad ligger första och sista bollen
// precis intill sidorna och resten jämnt fördelade emellan, så att kanterna blir helt raka.

// Mått som andel av bollens storlek
const LINE_WIDTH = 0;                         // kantens tjocklek runt hela biten (0 = ingen kant)
const EDGE_GAP = 0.2;                         // luft mellan den tjocka kanten och bollarna
const EDGE_WIDTH = 0.5;                       // den tjocka kanten längst ut (yttre bågen)
const LINE_PADDING = LINE_WIDTH / 2 + 0.08;  // från bollarna till kantens mitt (0.08 = luft)
const LINE_MARGIN = LINE_WIDTH / 2 + 0.11;   // från kantens mitt till gränsen mot nästa parti (halva mellanrummet)
const MIN_SPACING = 1.06;  // minsta avstånd mellan två bollar i samma rad

// layout: resultatet från fanLayout. groupSizes: antal platser per parti, från vänster.
// Returnerar bollens storlek, platserna för varje parti och partiets kontur (SVG-path i
// måtten från layout.frame).
export function partyFanLayout(layout, groupSizes) {
  const { frame, radii } = layout;
  const span = layout.spanDegrees * Math.PI / 180;
  const innerFirst = radii.map(function rowACB(r, row) { return row; });
  const outerFirst = [...innerFirst].reverse();

  // Minska bollen om den inte får plats
  let ball = layout.ball;
  let spacing = findSpacing();
  for (let i = 0; i < 5 && spacing < ball * MIN_SPACING; i++) {
    ball = spacing / MIN_SPACING;
    spacing = findSpacing();
  }

  const widths = groupSizes.map(function widthACB(size, i) { return findWidth(size, i, spacing); });
  const unused = span - widths.reduce(function sumACB(sum, w) { return sum + w; }, 0);

  let start = Math.PI / 2 + span / 2;
  const groups = groupSizes.map(function groupACB(size, i) {
    const end = start - widths[i] - unused * size / sum(groupSizes);
    const group = {
      seats: placeSeats(size, i, start, end),
      path: getPath(i, start, end, false),
      edge: getPath(i, start, end, true),
      label: getLabelPosition(i, start, end)
    };
    start = end;
    return group;
  });

  return {
    ballSize: ball / frame.width * 100,
    lineWidth: ball * LINE_WIDTH,
    edgeWidth: ball * EDGE_WIDTH,
    groups: groups
  };

  function sum(numbers) {
    return numbers.reduce(function addACB(total, n) { return total + n; }, 0);
  }

  // Avståndet från partigränsen till bollarnas mittpunkter. Solfjäderns båda ändar är
  // ingen gräns: där ligger mittpunkterna på den raka linjen i botten.
  function seatInset(isEnd) {
    return isEnd ? 0 : ball * (0.5 + LINE_PADDING + LINE_MARGIN);
  }

  function lineInset(isEnd) {
    return isEnd ? -ball * (0.5 + LINE_PADDING) : ball * LINE_MARGIN;
  }

  function isFirst(i) { return i === 0; }
  function isLast(i) { return i === groupSizes.length - 1; }

  // Radens längd mellan första och sista bollens mittpunkt (negativ = ingen boll får plats)
  function rowLength(r, i, width) {
    return r * (width - Math.asin(seatInset(isFirst(i)) / r) - Math.asin(seatInset(isLast(i)) / r));
  }

  // Den smalaste tårtbiten som rymmer partiet med ett visst avstånd mellan bollarna
  function findWidth(size, i, distance) {
    let low = 0;
    let high = span * 2;
    for (let step = 0; step < 40; step++) {
      const width = (low + high) / 2;
      const room = sum(radii.map(function roomACB(r) {
        const length = rowLength(r, i, width);
        return length < 0 ? 0 : Math.floor(length / distance) + 1;
      }));
      if (room >= size) high = width;
      else low = width;
    }
    return high;
  }

  // Det största avståndet mellan bollarna där alla partier får plats
  function findSpacing() {
    let low = 0.001;
    let high = 0.5;
    for (let step = 0; step < 40; step++) {
      const distance = (low + high) / 2;
      const total = sum(groupSizes.map(function widthACB(size, i) { return findWidth(size, i, distance); }));
      if (total <= span) low = distance;
      else high = distance;
    }
    return low;
  }

  // Nästa plats hamnar alltid på raden där bollarna får störst avstånd (tomma rader först)
  function placeSeats(size, i, from, to) {
    const lengths = radii.map(function lengthACB(r) { return rowLength(r, i, from - to); });
    const counts = radii.map(function zeroACB() { return 0; });
    for (let n = 0; n < size; n++) {
      let best = -1;
      let bestDistance = -Infinity;
      outerFirst.forEach(function compareACB(row) {
        const distance = lengths[row] < 0 ? -1 : (counts[row] === 0 ? Infinity : lengths[row] / counts[row]);
        if (distance > bestDistance) { best = row; bestDistance = distance; }
      });
      counts[best]++;
    }

    return innerFirst.flatMap(function rowACB(row) {
      const r = radii[row];
      const first = from - Math.asin(seatInset(isFirst(i)) / r);
      const last = to + Math.asin(seatInset(isLast(i)) / r);
      return Array.from({ length: counts[row] }, function seatACB(_, j) {
        // En ensam boll läggs mitt i raden
        const part = counts[row] === 1 ? 0.5 : j / (counts[row] - 1);
        const angle = first + (last - first) * part;
        return {
          left: (r * Math.cos(angle) - frame.left) / frame.width * 100,
          top: (-r * Math.sin(angle) - frame.top) / frame.height * 100,
          r: r,
          angle: angle,
        };
      });
    });
  }

  // Var partiförkortningen står (i procent, som platserna): på bitens yttre kant, mitt för
  // biten. dx/dy pekar utåt; styles/votingMap.css flyttar texten dit med ett avstånd i em, så att den
  // aldrig hamnar på kanten oavsett textstorlek.
  function getLabelPosition(i, from, to) {
    const outer = radii[radii.length - 1] + ball * (0.5 + LINE_PADDING + EDGE_GAP + EDGE_WIDTH);
    const middle = (from - Math.asin(lineInset(isFirst(i)) / outer) + to + Math.asin(lineInset(isLast(i)) / outer)) / 2;
    return {
      left: (outer * Math.cos(middle) - frame.left) / frame.width * 100,
      top: (-outer * Math.sin(middle) - frame.top) / frame.height * 100,
      dx: Math.cos(middle),
      dy: -Math.sin(middle),
    };
  }

  // Tårtbitens kontur: två raka sidor, en yttre och en inre båge, och skarpa hörn.
  // onlyEdge: bara den yttre bågen, för den tjocka kanten längst ut.
  function getPath(i, from, to, onlyEdge) {
    // Den tjocka kanten ligger innanför konturen, så bitarna blir högre för att ge den plats
    const outer = radii[radii.length - 1] + ball * (0.5 + LINE_PADDING + EDGE_GAP + EDGE_WIDTH);
    const inner = radii[0] - ball * (0.5 + LINE_PADDING);

    function left(r) { return from - Math.asin(lineInset(isFirst(i)) / r); }
    function right(r) { return to + Math.asin(lineInset(isLast(i)) / r); }
    function at(r, angle) {
      return (r * Math.cos(angle)).toFixed(4) + " " + (-r * Math.sin(angle)).toFixed(4);
    }

    const outerArc = "M" + at(outer, left(outer)) +
      " A" + outer + " " + outer + " 0 0 1 " + at(outer, right(outer));
    if (onlyEdge) return outerArc;

    return outerArc +
      " L" + at(inner, right(inner)) +
      " A" + inner + " " + inner + " 0 0 0 " + at(inner, left(inner)) + " Z";
  }
}
