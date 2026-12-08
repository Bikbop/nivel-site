(function () {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeTransition;

  window.animateNivelTheme = function (button, applyTheme) {
    if (reducedMotion.matches || typeof document.startViewTransition !== "function") {
      applyTheme();
      return;
    }

    const bounds = button.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(
      Math.max(Math.abs(x), Math.abs(window.innerWidth - x)),
      Math.max(Math.abs(y), Math.abs(window.innerHeight - y))
    );
    root.style.setProperty("--theme-wave-x", x + "px");
    root.style.setProperty("--theme-wave-y", y + "px");
    root.style.setProperty("--theme-wave-radius", Math.ceil(radius) + "px");
    root.classList.add("theme-transition");

    const transition = document.startViewTransition(() => {
      // Снимаем новую тему с готовыми цветами, включая кнопки и пункты меню.
      root.classList.add("theme-transition-capture");
      applyTheme();
    });
    activeTransition = transition;

    // Быстрый повторный клик может прервать предыдущую анимацию.
    function finishCapture() {
      if (activeTransition === transition) root.classList.remove("theme-transition-capture");
    }
    transition.ready.then(finishCapture, finishCapture);
    function cleanup() {
      if (activeTransition !== transition) return;
      activeTransition = undefined;
      root.classList.remove("theme-transition", "theme-transition-capture");
      root.style.removeProperty("--theme-wave-x");
      root.style.removeProperty("--theme-wave-y");
      root.style.removeProperty("--theme-wave-radius");
    }
    transition.finished.then(cleanup, cleanup);
  };
})();
