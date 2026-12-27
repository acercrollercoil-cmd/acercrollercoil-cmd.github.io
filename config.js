/**
 * Edit this file to personalize your greeting.
 * Keep sensitive personal details out if hosting in a public GitHub repo.
 */
window.GREETING_CONFIG = {
  // Appears on the opening screen and browser tab
  recipientName: "You",
  senderName: "Ace",
  yearLabel: "2026 → 2027",
  dateLabel: "December 2026",

  opening: {
    eyebrow: "A little holiday card",
    title: "Season's Greetings", // Replace with her name if you'd like
    subtitle: "Merry Christmas & Happy New Year",
    buttonLabel: "Open",
  },

  // Lines fade in one by one during Scene 2 (the lantern journey)
  christmasLines: [
    "Merry Christmas.",
    "Wishing you a calm, bright holiday.",
    "And a gentle start to the New Year.",
  ],

  // Shown during Scene 3 (Christmas → New Year transition)
  transitionLine: "Here's to the year ahead.",

  // Shown during Scene 4 (New Year fireworks)
  newYear: {
    title: "Merry Christmas\n& Happy New Year",
    subtitle: "Wishing you peace, rest, and good days ahead.",
    envelopeLabel: "Read note",
  },

  // Shown inside the note card (Scene 5)
  letter: {
    greeting: "Merry Christmas & Happy New Year,",
    paragraphs: [
      "Hope you get to enjoy a peaceful holiday and a fresh, bright start to the New Year.",
      "Wishing you good health, calm days, and plenty of good things ahead.",
    ],
    closing: "Warm wishes,",
    signature: "— Ace",
    date: "December 2026",
  },

  // Timing in milliseconds (adjust if you want a slower or quicker pace)
  timing: {
    christmasDurationMs: 16500,
    transitionDurationMs: 8500,
  },

  // Gentle pure Web Audio music-box melody (plays after tapping "Open")
  audio: {
    enabledByDefault: true,
    volume: 0.28,
  },
};
