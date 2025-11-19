(() => {
  document.addEventListener("DOMContentLoaded", () => {
    const sides = document.getElementsByClassName("side-content");

    // Config
    console.log(window.outerWidth);
    const BLOCKS_PER_SIDE =
      window.outerWidth > 770 ? 400 : 180; // moins d'éléments
    console.log(BLOCKS_PER_SIDE)
    const UPDATE_COUNT = Math.floor(BLOCKS_PER_SIDE * 0.3); // ~30 %
    const UPDATE_DELAY = 1200; // ms

    const memoryBlocks = [];
    let touchedLastFrame = new Set();

    for (const side of sides) {
      side.textContent = "";

      const frag = document.createDocumentFragment();
      for (let i = 0; i < BLOCKS_PER_SIDE; i++) {
        const span = document.createElement("span");
        span.className = "mem"; // base class
        span.textContent = "0000";
        frag.appendChild(span);
        frag.appendChild(document.createTextNode(" ")); // espace entre les blocs
        memoryBlocks.push(span);
      }
      side.appendChild(frag);
    }

    function randomBlock() {
      return memoryBlocks[(Math.random() * memoryBlocks.length) | 0];
    }

    function tick() {
      // Nettoyage uniquement des blocs touchés au tick précédent
      touchedLastFrame.forEach((span) => {
        span.classList.remove(
          "overwrite",
          "fadeout",
          "mem-v0",
          "mem-v1",
          "mem-v2",
          "mem-v3"
        );
      });
      touchedLastFrame.clear();

      // Appliquer les nouvelles variations
      for (let i = 0; i < UPDATE_COUNT; i++) {
        const span = randomBlock();

        span.textContent = getRandomAdress();

        const variant = (Math.random() * 4) | 0; // 0..3
        span.classList.add(`mem-v${variant}`);

        if (Math.random() < 0.2) span.classList.add("overwrite");
        if (Math.random() < 0.05) span.classList.add("fadeout");

        touchedLastFrame.add(span);
      }

      setTimeout(tick, UPDATE_DELAY);
    }

    // Laisser le temps au navigateur de peindre la page avant d'animer
    requestAnimationFrame(tick);
  });

  function getRandomAdress() {
    return Math.floor(Math.random() * 0x10000)
      .toString(16)
      .padStart(4, "0")
      .toUpperCase();
  }
})();
