
/* TÜM SİTE İÇİN ORTAK TEMA SİSTEMİ */

function applyGlobalTheme(theme) {

    const selectedTheme = theme === "dark" ? "dark" : "light";

    document.body.classList.toggle(
        "dark-theme",
        selectedTheme === "dark"
    );

    localStorage.setItem("theme", selectedTheme);

    return selectedTheme;
}

/* Sayfa açıldığında kayıtlı temayı uygula */

document.addEventListener("DOMContentLoaded", function () {

    const savedTheme = localStorage.getItem("theme") || "light";

    applyGlobalTheme(savedTheme);

    /* Ayarlar sayfasındaki tema seçimi */

    const themeSelect = document.getElementById("themeSelect");

    if (themeSelect) {
        themeSelect.value = savedTheme;

        themeSelect.addEventListener("change", function () {
            applyGlobalTheme(this.value);
        });
    }

});
