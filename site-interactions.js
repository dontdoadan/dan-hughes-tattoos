/* Lightweight interactions for the Daniel Hughes Tattoos static website. */
(() => {
  const root = document.documentElement;
  root.classList.add("dh-js");

  const progress = document.getElementById("site-progress");
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    progress.style.transform = "scaleX(" + value + ")";
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  const revealItems = Array.from(document.querySelectorAll(".dh-reveal"));
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  const artwork = document.getElementById("heroArtwork");
  const artButtons = Array.from(document.querySelectorAll("[data-art-option]"));
  const artKicker = document.getElementById("heroArtworkKicker");
  const artTitle = document.getElementById("heroArtworkTitle");
  const artDescription = document.getElementById("heroArtworkDescription");
  const artCount = document.querySelector(".dh-art-count");

  artButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      if (!artwork) return;
      artButtons.forEach(item => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      artwork.style.opacity = "0.25";
      const nextImage = button.dataset.image;
      const applyArtwork = () => {
        artwork.src = nextImage;
        artwork.alt = button.dataset.alt || "Selected tattoo artwork by Daniel Hughes";
        if (artKicker) artKicker.textContent = button.dataset.kicker || "";
        if (artTitle) artTitle.textContent = button.dataset.title || "";
        if (artDescription) artDescription.textContent = button.dataset.description || "";
        if (artCount) artCount.textContent = String(index + 1).padStart(2, "0") + " / " + String(artButtons.length).padStart(2, "0");
        artwork.style.opacity = "1";
      };
      const preload = new Image();
      preload.onload = applyArtwork;
      preload.onerror = applyArtwork;
      preload.src = nextImage;
    });
  });

  const journeyButtons = Array.from(document.querySelectorAll("[data-journey-step]"));
  const journeyNumber = document.getElementById("journeyNumber");
  const journeyKicker = document.getElementById("journeyKicker");
  const journeyTitle = document.getElementById("journeyTitle");
  const journeyCopy = document.getElementById("journeyCopy");
  journeyButtons.forEach(button => {
    const selectStage = () => {
      journeyButtons.forEach(item => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      if (journeyNumber) journeyNumber.textContent = button.dataset.number || "";
      if (journeyKicker) journeyKicker.textContent = button.dataset.kicker || "";
      if (journeyTitle) journeyTitle.textContent = button.dataset.title || "";
      if (journeyCopy) journeyCopy.textContent = button.dataset.copy || "";
    };
    button.addEventListener("click", selectStage);
    button.addEventListener("focus", selectStage);
  });

  document.querySelectorAll("[data-current-year]").forEach(node => {
    node.textContent = String(new Date().getFullYear());
  });
})();