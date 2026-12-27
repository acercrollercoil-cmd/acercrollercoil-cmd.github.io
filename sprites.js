/**
 * Hand-crafted pixel art bitmaps mapped to the curated winter palette.
 * Each row string is drawn 1:1 on the logical low-resolution canvas.
 */
(function () {
  const PALETTE = {
    ".": null,
    // Snow & highlights
    S: "#dce6f5", // sunlit snow
    s: "#9fb3d6", // mid snow
    d: "#566c94", // shaded snow
    // Sky / night accents
    M: "#fff6de", // moon cream
    m: "#d6e0f5", // moon cool rim
    // Cottages
    C: "#4f3a36", // chimney / dark brick
    c: "#352629", // deep brick / timber shadow
    W: "#26324d", // dark navy wall silhouette
    w: "#324161", // mid wall silhouette
    T: "#5b4139", // warm wood door/frame
    // Warm lights
    G: "#fff3c4", // brightest window core
    g: "#ffdf8e", // warm amber
    a: "#f29f4b", // soft orange glow
    o: "#b85d28", // deep ember
    // Festive accents
    r: "#c94c5b", // muted crimson wreath/ribbon
    p: "#162638", // dark pine shadow
    P: "#1f374a", // pine mid
    E: "#2d4f5c", // pine edge
  };

  // 24x20 cozy gabled cottage (chimney left, warm window facing right)
  const COTTAGE_LEFT = [
    "...CC...................",
    "...SS...................",
    "...CC......SS...........",
    "...CC....SSSSSS.........",
    "...CC...SSSSSSSS........",
    "...CC..SSSSssSSSS.......",
    "..SSS.SSSSs..sSSSS......",
    ".SSSSSSSs......sSSSS....",
    "SSSSSSSS..gggg..SSSSSS..",
    "ssSSSSss..gGGg..ssSSSS..",
    "..dWWdWWWWWWWWWWWWdWW...",
    "..dWWdWWWWWWWWWWWWdWW...",
    "..dWWdWWTTWWaGGaWWdWW...",
    "..dWWdWTrTWWaGGaWWdWW...",
    "..dWWdWTTTWWaGGaWWdWW...",
    "..dWWdWTTTWooooooWdWW...",
    "..dWWdWTTTWWWWWWWWdWW...",
    "..cWWcWTTTWWWWWWWWcWW...",
    ".sSSSSsTTTTTTTTTTsSSSS..",
    "ssSSSSssSSssSSssSSssSSs.",
  ];

  // Paired cottage (horizontal mirror so window faces left across the valley)
  const COTTAGE_RIGHT = COTTAGE_LEFT.map((row) =>
    row.split("").reverse().join("")
  );

  // 13x19 tall snowy pine
  const PINE_LARGE = [
    "......S......",
    ".....SSS.....",
    ".....sPs.....",
    "....pPPPp....",
    "...SSPPSS....",
    "...sPPPEs....",
    "...pPPPPp....",
    "..SSPPPPSS...",
    "..sPPPPPEs...",
    ".pPPPPPPPPp..",
    ".SSPPPPPPSS..",
    ".sPPPPPPPEs..",
    "pPPPPPPPPPPp.",
    "SSPPPPPPPPSS.",
    "sPPPPPPPPPEs.",
    ".pppppppppp..",
    ".....TT......",
    ".....TT......",
    "....sSSs.....",
  ];

  // 9x13 small snowy pine
  const PINE_SMALL = [
    "....S....",
    "...sPs...",
    "...pPp...",
    "..SSPSS..",
    "..sPPPs..",
    ".pPPPPp..",
    ".SSPPSS..",
    ".sPPPPE..",
    "pPPPPPPp.",
    "SSPPPPSS.",
    "..pppp...",
    "...TT....",
    "..sSSs...",
  ];

  // 11x16 special Christmas tree near her window (lights added dynamically in scene.js)
  const XMAS_TREE = [
    ".....p.....",
    "....pPp....",
    "....PPP....",
    "...pPPPp...",
    "...pPPPp...",
    "..pPPPPPp..",
    "..PPPEPPP..",
    ".pPPPPPPPp.",
    ".pPPPEPPPp.",
    "pPPPPPPPPp.",
    "pPPPPPPPPPp",
    "pPPPEPPPPPp",
    ".ppppppppp.",
    "....TTT....",
    "....TTT....",
    "...sSSSs...",
  ];

  // 15x15 crisp crescent moon
  const MOON = [
    ".....mmMM......",
    "...mmMMMMM.....",
    "..mMMMMMM......",
    ".mMMMMM........",
    ".MMMMM.........",
    "mMMMMM.........",
    "MMMMMM.........",
    "MMMMMM.........",
    "MMMMMM.........",
    "mMMMMM.........",
    ".MMMMM.........",
    ".mMMMMMM.......",
    "..mMMMMMMM.....",
    "...mmMMMMMMM...",
    ".....mmMMMMm...",
  ];

  // 5x7 warm floating paper lantern
  const LANTERN = [
    ".ooo.",
    "oaaao",
    "agGga",
    "agGga",
    "oaaao",
    ".ooo.",
    "..g..",
  ];

  function compileSprite(rows, overrides) {
    const h = rows.length;
    const w = rows[0].length;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const color = (overrides && overrides[ch]) || PALETTE[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  window.SPRITES = {
    palette: PALETTE,
    cottageLeft: compileSprite(COTTAGE_LEFT),
    cottageRight: compileSprite(COTTAGE_RIGHT),
    cottageLeftDim: compileSprite(COTTAGE_LEFT, {
      G: "#f29f4b",
      g: "#b85d28",
      a: "#6e3d28",
      o: "#452822",
    }),
    cottageRightDim: compileSprite(COTTAGE_RIGHT, {
      G: "#f29f4b",
      g: "#b85d28",
      a: "#6e3d28",
      o: "#452822",
    }),
    pineLarge: compileSprite(PINE_LARGE),
    pineSmall: compileSprite(PINE_SMALL),
    xmasTree: compileSprite(XMAS_TREE),
    moon: compileSprite(MOON),
    lantern: compileSprite(LANTERN),
  };
})();
