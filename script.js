
/* =====================================
   HATIRLATMA SÖZLERİ
===================================== */

const quotes = [
    {
        title: "KENDİNE BİR HATIRLATMA",
        quote: "En güzel yolculuk, kendine yaptığın yolculuktur.",
        description: "Bugün kendine zaman ayırmayı unutma."
    },
    {
        title: "KÜÇÜK BİR NOT",
        quote: "Kendine gösterdiğin özen, en güzel başlangıçtır.",
        description: "Bugün kendin için küçük bir iyilik yap."
    },
    {
        title: "BUGÜNÜN MESAJI",
        quote: "Her şeyin hemen yoluna girmesi gerekmiyor.",
        description: "Kendine zaman tanı ve olduğun yerde nefes al."
    },
    {
        title: "UNUTMA",
        quote: "Küçük adımlar da seni ileriye götürür.",
        description: "Bugün attığın küçük bir adımı fark et."
    },
    {
        title: "KENDİNE DÖN",
        quote: "Bazen en güzel şey, kendine biraz zaman ayırmaktır.",
        description: "Sevdiğin bir şey için kendine vakit ayır."
    },
    {
        title: "BUGÜN SENİN GÜNÜN",
        quote: "Her yeni gün, kendin için yeni bir başlangıçtır.",
        description: "Düne takılmadan bugünün tadını çıkar."
    },
    {
        title: "KENDİNE İYİ DAVRAN",
        quote: "Kendinle kurduğun bağ, en özel bağdır.",
        description: "Bugün kendine biraz daha nazik davran."
    }
];


/* =====================================
   GÜNLÜK GÖREVLER
===================================== */

const tasks = [
    "Bugün kendine güzel bir kahve veya çay hazırla.",
    "En sevdiğin şarkıyı dinle ve kendine zaman ayır.",
    "Bugün kısa bir yürüyüş yap.",
    "Kendine güzel bir not yaz.",
    "Bir süre telefonundan uzaklaş ve dinlen.",
    "Sevdiğin bir kitabın birkaç sayfasını oku.",
    "Bugün kendin için küçük bir mutluluk oluştur."
];


/* =====================================
   HTML ELEMANLARI
===================================== */

const jar = document.getElementById("jar");
const jarLid = document.getElementById("jarLid");
const openPaper = document.getElementById("openPaper");

const quoteBox = document.getElementById("quoteBox");
const taskText = document.getElementById("taskText");

const reminderTitle = document.getElementById("reminderTitle");
const reminderQuote = document.getElementById("reminderQuote");
const reminderDescription = document.getElementById("reminderDescription");
const reminderHero = document.getElementById("reminderHero");

const favoriteQuoteButton = document.getElementById("favoriteQuoteButton");

const completeTask = document.getElementById("completeTask");
const photoArea = document.getElementById("photoArea");
const photoInput = document.getElementById("photoInput");
const preview = document.getElementById("preview");


/* =====================================
   DEĞİŞKENLER
===================================== */

let currentQuote = null;
let currentTask = "";
let isOpeningPaper = false;
let dailyDrawCount = Number(localStorage.getItem("dailyDrawCount")) || 0;
const MAX_DAILY_DRAWS = 2;


/* =====================================
   YARDIMCI FONKSİYONLAR
===================================== */

function getToday() {
    return new Date().toLocaleDateString("tr-TR");
}

function randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function getFavorites() {
    try {
        return JSON.parse(localStorage.getItem("favorites")) || [];
    } catch (error) {
        return [];
    }
}


/* =====================================
   FAVORİ BUTONU
===================================== */

function updateFavoriteButton() {

    if (!favoriteQuoteButton || !currentQuote) return;

    const favorites = getFavorites();

    const isFavorite = favorites.some(item =>
        typeof item === "string"
            ? item === currentQuote.quote
            : item.quote === currentQuote.quote
    );

    favoriteQuoteButton.textContent = isFavorite ? "♥" : "♡";

    favoriteQuoteButton.classList.toggle("active", isFavorite);
}


if (favoriteQuoteButton) {

    favoriteQuoteButton.addEventListener("click", function () {

        if (!currentQuote) return;

        let favorites = getFavorites();

        const existingIndex = favorites.findIndex(item =>
            typeof item === "string"
                ? item === currentQuote.quote
                : item.quote === currentQuote.quote
        );

        if (existingIndex !== -1) {

            favorites.splice(existingIndex, 1);

        } else {

            favorites.push({
                title: currentQuote.title,
                quote: currentQuote.quote,
                description: currentQuote.description
            });

        }

        localStorage.setItem("favorites", JSON.stringify(favorites));

        updateFavoriteButton();

    });

}


/* =====================================
   HATIRLATMA ALANINI GÜNCELLE
===================================== */

function showReminder(item) {

    if (!item) return;

    currentQuote = item;

    if (reminderHero) {
        reminderHero.classList.add("changing");
    }

    setTimeout(() => {

        if (reminderTitle) {
            reminderTitle.textContent = item.title;
        }

        if (reminderQuote) {
            reminderQuote.textContent = item.quote;
        }

        if (reminderDescription) {
            reminderDescription.textContent = item.description;
        }

        if (reminderHero) {
            reminderHero.classList.remove("changing");
        }

        updateFavoriteButton();

    }, 250);

    localStorage.setItem("dailyQuote", JSON.stringify(item));
}


/* =====================================
   FANUSTAN YENİ SÖZ SEÇ
===================================== */

function openRandomPaper() {

    if (isOpeningPaper) return;

    if (dailyDrawCount >= MAX_DAILY_DRAWS) return;

    isOpeningPaper = true;
    if (jar) {
    jar.classList.add("lid-open");
    document.querySelector(".section-heading")?.classList.add("heading-hidden");
}

    dailyDrawCount++;

    localStorage.setItem("dailyDrawCount", dailyDrawCount);

    if (jar) {

        // Fanusu salla.
        // Web Animations kullanıldığı için
        // CSS hover transform çakışması azaltılır.

        jar.animate(
            [
                { transform: "rotate(0deg)" },
                { transform: "rotate(-6deg)" },
                { transform: "rotate(6deg)" },
                { transform: "rotate(-5deg)" },
                { transform: "rotate(5deg)" },
                { transform: "rotate(0deg)" }
            ],
            {
                duration: 650,
                easing: "ease-in-out"
            }
        );

        // Kâğıdı oluştur.

        const paper = document.createElement("div");

        paper.className = "paper";

        paper.style.position = "absolute";
        paper.style.left = "50%";
        paper.style.top = "35%";
        paper.style.width = "35px";
        paper.style.height = "18px";
        paper.style.borderRadius = "5px";
        paper.style.border = "2px solid #C9AE89";
        paper.style.background = "#F0DFC0";
        paper.style.zIndex = "20";
        paper.style.pointerEvents = "none";
        paper.style.transform = "translate(-50%, -50%)";

        // Fanusun konumlandırmasını kontrol et.

        if (getComputedStyle(jar).position === "static") {
            jar.style.position = "relative";
        }

        jar.appendChild(paper);

        // Kâğıdı yukarı çıkar.

        requestAnimationFrame(() => {

            paper.animate(
                [
                    {
                        transform: "translate(-50%, -50%) scale(0.7)",
                        opacity: 1
                    },
                    {
                        transform: "translate(-50%, -180%) rotate(20deg) scale(1)",
                        opacity: 1
                    },
                    {
                        transform: "translate(-50%, -300%) rotate(35deg) scale(0.8)",
                        opacity: 0
                    }
                ],
                {
                    duration: 850,
                    easing: "ease-out",
                    fill: "forwards"
                }
            );

        });

        // Animasyon bitince yeni sözü göster.

setTimeout(() => {

    paper.remove();

    const newQuote = randomItem(quotes);

    showReminder(newQuote);

    // Kapağı tekrar kapat.
    if (jar) {
        jar.classList.remove("lid-open");
        document.querySelector(".section-heading")?.classList.remove("heading-hidden");
    }

    isOpeningPaper = false;
    updateDrawButton();

}, 900);

    } else {

        showReminder(randomItem(quotes));

        isOpeningPaper = false;
        updateDrawButton();

    }

}


/* =====================================
   GÜNLÜK İÇERİKLERİ YÜKLE
===================================== */

function loadDailyContent() {

    const savedDate = localStorage.getItem("dailyDate");

    if (savedDate === getToday()) {

        // Kaydedilmiş günlük söz.

        const savedQuote = localStorage.getItem("dailyQuote");

        if (savedQuote) {

            try {

                currentQuote = JSON.parse(savedQuote);

                if (typeof currentQuote === "string") {
                    currentQuote = {
                        title: "KENDİNE BİR HATIRLATMA",
                        quote: currentQuote,
                        description: "Bugün kendine zaman ayırmayı unutma."
                    };
                }

            } catch (error) {

                currentQuote = {
                    title: "KENDİNE BİR HATIRLATMA",
                    quote: savedQuote,
                    description: "Bugün kendine zaman ayırmayı unutma."
                };

            }

        }

        // Kaydedilmiş günlük görev.

        currentTask = localStorage.getItem("dailyTask") || "";

    } else {

        // Yeni gün için yeni içerikler.

        currentQuote = randomItem(quotes);
        currentTask = randomItem(tasks);

        localStorage.setItem("dailyDate", getToday());
        dailyDrawCount = 0;
localStorage.setItem("dailyDrawCount", "0");
        localStorage.setItem("dailyQuote", JSON.stringify(currentQuote));
        localStorage.setItem("dailyTask", currentTask);
        localStorage.setItem("taskCompleted", "false");
        localStorage.removeItem("dailyPhoto");

    }


    // Hatırlatma sözünü göster.

    if (currentQuote) {

        if (reminderTitle) {
            reminderTitle.textContent = currentQuote.title;
        }

        if (reminderQuote) {
            reminderQuote.textContent = currentQuote.quote;
        }

        if (reminderDescription) {
            reminderDescription.textContent = currentQuote.description;
        }

    }


    // Günlük görevi göster.

    if (taskText) {
        taskText.textContent = currentTask;
    }


    // Görev tamamlandı mı?

    const isCompleted = localStorage.getItem("taskCompleted") === "true";

    if (isCompleted) {

        if (completeTask) {
            completeTask.textContent = "Bugün tamamlandı ✓";
        }

        if (photoArea) {
            photoArea.hidden = false;
        }

    }


    // Kaydedilmiş fotoğrafı göster.

    const savedPhoto = localStorage.getItem("dailyPhoto");

    if (savedPhoto && preview) {

        preview.src = savedPhoto;

        if (photoArea) {
            photoArea.hidden = false;
        }

    }

    updateFavoriteButton();

}


/* =====================================
   FANUS VE KÂĞIT BUTONU
===================================== */

if (jar) {

    jar.addEventListener("click", openRandomPaper);

}

if (openPaper) {

    openPaper.addEventListener("click", function(event) {

        // Fanus içindeyse çift tıklama olayını önle.

        event.stopPropagation();

        openRandomPaper();

    });

}


/* =====================================
   GÖREV TAMAMLAMA
===================================== */

if (completeTask) {

    completeTask.addEventListener("click", function() {

        localStorage.setItem("taskCompleted", "true");

        completeTask.textContent = "Bugün tamamlandı ✓";

        if (photoArea) {
            photoArea.hidden = false;
        }

    });

}


/* =====================================
   FOTOĞRAF YÜKLEME
===================================== */

if (photoInput) {

    photoInput.addEventListener("change", function(event) {

        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Lütfen bir fotoğraf dosyası seç.");
            return;
        }

        const reader = new FileReader();

        reader.onload = function(e) {

            if (preview) {
                preview.src = e.target.result;
            }

            localStorage.setItem("dailyPhoto", e.target.result);

            if (photoArea) {
                photoArea.hidden = false;
            }

        };

        reader.readAsDataURL(file);

    });

}
function updateDrawButton() {

    if (!openPaper) return;

    const remaining = MAX_DAILY_DRAWS - dailyDrawCount;

    if (remaining <= 0) {
        openPaper.textContent = "Yarın yeniden seçebilirsin ♡";
        openPaper.disabled = true;
    } else {
        openPaper.textContent = `Bir kâğıt seç ♡ (${remaining} hakkın kaldı)`;
        openPaper.disabled = false;
    }
}

/* =====================================
   BAŞLAT
===================================== */
loadDailyContent();
updateFavoriteButton();
updateDrawButton();