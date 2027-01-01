
(() => {
  const fonts = {
    Vazirmatn: '"Vazirmatn", sans-serif',
    Shabnam: '"Shabnam", sans-serif',
    Sahel: '"Sahel", sans-serif',
    Estedad: '"Estedad", sans-serif',
    Tahoma: 'Tahoma, sans-serif',
    Arial: 'Arial, sans-serif'
  };

  const savedTheme = localStorage.getItem("faraso-theme") || "light";
  const savedFont = localStorage.getItem("faraso-font") || "Vazirmatn";

  document.documentElement.dataset.theme = savedTheme;

  document.documentElement.style.setProperty(
    "--faraso-font",
    fonts[savedFont] || fonts.Vazirmatn
  );

  function setupFarasoToolbar() {
    if (document.querySelector(".faraso-toolbar")) return;

    const toolbar = document.createElement("div");
    toolbar.className = "faraso-toolbar";

    toolbar.innerHTML = `
      <button id="faraso-theme-button" type="button">
        <span id="faraso-theme-icon"></span>
        <span id="faraso-theme-text"></span>
      </button>

      <label for="faraso-font-select">فونت:</label>

      <select id="faraso-font-select">
        <option value="Vazirmatn">وزیرمتن</option>
        <option value="Shabnam">شبنم</option>
        <option value="Sahel">ساحل</option>
        <option value="Estedad">استعداد</option>
        <option value="Tahoma">Tahoma</option>
        <option value="Arial">Arial</option>
      </select>
    `;

    const main = document.querySelector("main") || document.body;
    main.insertBefore(toolbar, main.firstChild);

    const themeButton = toolbar.querySelector("#faraso-theme-button");
    const themeIcon = toolbar.querySelector("#faraso-theme-icon");
    const themeText = toolbar.querySelector("#faraso-theme-text");
    const fontSelect = toolbar.querySelector("#faraso-font-select");

    fontSelect.value = fonts[savedFont] ? savedFont : "Vazirmatn";

    function updateThemeButton() {
      const dark = document.documentElement.dataset.theme === "dark";

      themeIcon.textContent = dark ? "☀️" : "🌙";
      themeText.textContent = dark ? "تم روشن" : "تم تیره";
    }

    themeButton.addEventListener("click", () => {
      const dark = document.documentElement.dataset.theme === "dark";
      const newTheme = dark ? "light" : "dark";

      document.documentElement.dataset.theme = newTheme;
      localStorage.setItem("faraso-theme", newTheme);

      updateThemeButton();
    });

    fontSelect.addEventListener("change", () => {
      const font = fontSelect.value;

      document.documentElement.style.setProperty(
        "--faraso-font",
        fonts[font]
      );

      localStorage.setItem("faraso-font", font);
    });

    updateThemeButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupFarasoToolbar);
  } else {
    setupFarasoToolbar();
  }
})();
