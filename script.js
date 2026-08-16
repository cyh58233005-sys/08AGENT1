(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dotsContainer = document.getElementById("dots");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const progressFill = document.getElementById("progressFill");
  const counterCurrent = document.getElementById("counterCurrent");
  const counterTotal = document.getElementById("counterTotal");

  const total = slides.length;
  let current = 0;
  let isAnimating = false;

  counterTotal.textContent = total;

  // build dot indicators
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot" + (i === 0 ? " is-active" : "");
    dot.setAttribute("aria-label", `${i + 1}번 슬라이드로 이동`);
    dot.addEventListener("click", () => goTo(i));
    dotsContainer.appendChild(dot);
  });
  const dots = Array.from(dotsContainer.children);

  function restartTextAnimations(slide) {
    const animated = slide.querySelectorAll(
      ".eyebrow, h1, h2, .subtitle, .lead, .body-text, .byline, .icon-card, .cup, .tags"
    );
    animated.forEach((el) => {
      el.style.animation = "none";
      // force reflow so the animation restarts
      void el.offsetWidth;
      el.style.animation = "";
    });
  }

  function render() {
    slides.forEach((slide, i) => {
      slide.classList.remove("is-active", "is-prev");
      if (i === current) {
        slide.classList.add("is-active");
      } else if (i < current) {
        slide.classList.add("is-prev");
      }
    });

    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === current));

    progressFill.style.width = `${((current + 1) / total) * 100}%`;
    counterCurrent.textContent = current + 1;

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;

    restartTextAnimations(slides[current]);
  }

  function goTo(index) {
    if (isAnimating || index < 0 || index >= total || index === current) return;
    isAnimating = true;
    current = index;
    render();
    window.setTimeout(() => { isAnimating = false; }, 600);
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);

  window.addEventListener("keydown", (e) => {
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) {
      e.preventDefault();
      next();
    } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
      e.preventDefault();
      prev();
    } else if (e.key === "Home") {
      goTo(0);
    } else if (e.key === "End") {
      goTo(total - 1);
    }
  });

  // touch swipe support
  let touchStartX = 0;
  window.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  window.addEventListener("touchend", (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const delta = touchEndX - touchStartX;
    if (Math.abs(delta) > 50) {
      delta < 0 ? next() : prev();
    }
  }, { passive: true });

  // mouse wheel navigation (throttled)
  let wheelLocked = false;
  window.addEventListener("wheel", (e) => {
    if (wheelLocked) return;
    if (Math.abs(e.deltaY) < 30) return;
    wheelLocked = true;
    e.deltaY > 0 ? next() : prev();
    window.setTimeout(() => { wheelLocked = false; }, 700);
  }, { passive: true });

  render();
})();
