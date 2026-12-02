// Split an element's text into one <span class="char"> per character.
// Animating text letter by letter is impossible on a plain text node, so we give
// every letter its own element that GSAP can move, rotate and fade independently.
//
// The letters of each word are wrapped in a <span class="word"> that can't break inside
// (CSS: white-space: nowrap). Without it, the browser may wrap a line between ANY two letters
// on a narrow screen ("Sp / ain."). Spaces stay outside the words, so lines break only there.
export function splitLetters(el) {
  const text = el.textContent;
  el.textContent = '';
  el.setAttribute('aria-label', text); // screen readers still read the whole sentence

  const chars = [];
  const makeChar = (ch) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = ch === ' ' ? ' ' : ch; // a plain space span would collapse to zero width
    chars.push(span);
    return span;
  };

  text.split(' ').forEach((wordText, i) => {
    if (i > 0) el.appendChild(makeChar(' '));
    const word = document.createElement('span');
    word.className = 'word';
    [...wordText].forEach((ch) => word.appendChild(makeChar(ch)));
    el.appendChild(word);
  });
  return chars;
}

// Split a heading into lines (at each <br>) for a "mask reveal": every line is wrapped in a
// clipping box (.line, overflow hidden) with the text inside it (.line__inner). Animating the inner
// part from below the box up into place makes each line rise out of an invisible slot — the
// editorial headline effect on many award sites. Returns the inner spans, in order.
export function splitLines(el) {
  const parts = el.innerHTML.split(/<br\s*\/?>/i);
  el.innerHTML = '';
  return parts.map((html) => {
    const line = document.createElement('span');
    line.className = 'line';
    const inner = document.createElement('span');
    inner.className = 'line__inner';
    inner.innerHTML = html.trim();
    line.appendChild(inner);
    el.appendChild(line);
    return inner;
  });
}
