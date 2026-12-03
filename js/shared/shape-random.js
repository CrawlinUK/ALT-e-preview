/* Independent random shape, quantity and colour selection. */
(function (global) {
  "use strict";
  function canRandomise(state, card) {
    return Boolean(card?.category === "shapes" && state.gameMode === "flashcards"
      && state.displayMode === "pictureText" && state.shapeNumberEnabled && state.shapeColourPhraseEnabled);
  }
  function randomise(state, card, counts, colours, colourName, random = Math.random) {
    if (!canRandomise(state, card)) return false;
    const positions = state.deck.map((entry, index) => ({entry, index}))
      .filter(({entry}) => entry.category === "shapes");
    const colourIds = colours.map(entry => entry.id);
    if (!positions.length || !counts.length || !colourIds.length) return false;
    const pick = values => values[Math.floor(random() * values.length)];
    const next = pick(positions);
    let count = pick(counts);
    let colour = pick(colourIds);
    // Avoid an identical phrase if another combination is possible.
    if (next.entry.id === card.id && count === state.shapeCount && colour === colourName(card)) {
      const otherCounts = counts.filter(value => value !== count);
      const otherColours = colourIds.filter(value => value !== colour);
      if (otherCounts.length) count = pick(otherCounts);
      else if (otherColours.length) colour = pick(otherColours);
    }
    state.position = next.index;
    state.shapeCount = count;
    state.shapeColours[next.entry.id] = colour;
    return true;
  }
  global.ALTE_SHAPE_RANDOM = Object.freeze({canRandomise, randomise});
})(window);
