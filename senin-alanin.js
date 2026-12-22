
document.addEventListener("DOMContentLoaded", function () {

    const grid = document.getElementById("ideasGrid");
    const addArea = document.getElementById("addIdeaArea");
    const selectedArea = document.getElementById("selectedIdeaArea");

    const titleInput = document.getElementById("customIdeaTitle");
    const descriptionInput = document.getElementById("customIdeaDescription");
    const addButton = document.getElementById("addIdeaButton");

    const selectedTitle = document.getElementById("selectedIdeaTitle");
    const selectedDescription = document.getElementById("selectedIdeaDescription");
    const selectedDetail = document.getElementById("selectedIdeaDetail");

    const changeButton = document.getElementById("changeIdeaButton");
    const photoInput = document.getElementById("ideaPhoto");
    const photoPreview = document.getElementById("ideaPhotoPreview");
    const calendarButton = document.getElementById("saveIdeaToCalendar");

    const STORAGE_KEY = "seninAlaninData";

    let data = {
        customIdeas: [],
        selectedId: null,
        photo: null
    };

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (saved) data = { ...data, ...saved };
    } catch (error) {
        console.warn("Kayıtlı fikirler yüklenemedi.", error);
    }

    // Fikir kartı oluşturma

    function createCard(idea) {
        const card = document.createElement("div");
        card.className = "info-card idea-card";
        card.dataset.id = idea.id;
        card.dataset.title = idea.title;
        card.dataset.description = idea.description;
        card.dataset.detail = idea.detail || "";

        const label = document.createElement("span");
        label.textContent = idea.title;

        const heading = document.createElement("h3");
        heading.textContent = idea.description;

        const detail = document.createElement("p");
        detail.textContent = idea.detail || "";

const check = document.createElement("span");
check.className = "idea-check";
check.textContent = "✓";

card.append(label, heading, detail, check);

// Yalnızca kullanıcının eklediği fikirlere silme butonu
if (idea.id.startsWith("custom-")) {
    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-idea";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.title = "Fikri sil";

    deleteButton.addEventListener("click", function(event) {
        event.stopPropagation();

        if (!confirm("Bu fikri silmek istediğine emin misin?")) {
            return;
        }

        data.customIdeas = data.customIdeas.filter(
            item => item.id !== idea.id
        );

        if (data.selectedId === idea.id) {
            data.selectedId = null;
            data.photo = null;
            selectedArea.classList.remove("active");
            grid.style.display = "grid";
            addArea.style.display = "block";
            photoPreview.innerHTML = "";
        }

        card.remove();
        saveData();
    });

    card.appendChild(deleteButton);
}

        card.addEventListener("click", function () {
            selectIdea(idea);
        });

        return card;
    }

    // Özel fikirleri yükle

    function loadCustomIdeas() {
        data.customIdeas.forEach(idea => {
            const card = createCard(idea);
            grid.appendChild(card);
        });
    }

    // Verileri kaydet

    function saveData() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            alert("Kayıt alanı doldu. Daha küçük bir fotoğraf eklemeyi deneyebilirsin.");
        }
    }

// Fikir seçme

function selectIdea(idea, keepPhoto = false) {
    data.selectedId = idea.id;

    if (!keepPhoto) {
        data.photo = null;
    }

    saveData();

    document.querySelectorAll(".idea-card").forEach(card => {
        card.classList.remove("selected");
    });

    const selectedCard = document.querySelector(
        `.idea-card[data-id="${CSS.escape(idea.id)}"]`
    );

    if (selectedCard) selectedCard.classList.add("selected");

    selectedTitle.textContent = idea.title;
    selectedDescription.textContent = idea.description;
    selectedDetail.textContent = idea.detail || "";

    grid.style.display = "none";
    addArea.style.display = "none";
    selectedArea.classList.add("active");

    if (!keepPhoto) {
        photoInput.value = "";
        photoPreview.innerHTML = "";
    }
}
    // Fikri değiştirme

    changeButton.addEventListener("click", function () {
        data.selectedId = null;
        data.photo = null;
        saveData();

        selectedArea.classList.remove("active");
        grid.style.display = "grid";
        addArea.style.display = "block";

        photoInput.value = "";
        photoPreview.innerHTML = "";

        document.querySelectorAll(".idea-card").forEach(card => {
            card.classList.remove("selected");
        });
    });

    // İlk kartların tıklama işlemleri

    document.querySelectorAll(".idea-card").forEach((card, index) => {
        const idea = {
            id: "default-" + (index + 1),
            title: card.dataset.title,
            description: card.dataset.description,
            detail: card.dataset.detail
        };

        card.dataset.id = idea.id;

        card.addEventListener("click", function () {
            selectIdea(idea);
        });
    });

    // Kendi fikrini ekleme

    addButton.addEventListener("click", function () {
        const title = titleInput.value.trim();
        const description = descriptionInput.value.trim();

        if (!title || !description) {
            alert("Lütfen fikrine bir başlık ve açıklama ekle.");
            return;
        }

        const number = String(
            document.querySelectorAll(".idea-card").length + 1
        ).padStart(2, "0");

        const idea = {
            id: "custom-" + Date.now(),
            title: number + " · " + title.toLocaleUpperCase("tr-TR"),
            description: description,
            detail: "Bu fikri kendin için seçtin."
        };

        data.customIdeas.push(idea);

        const card = createCard(idea);
        grid.appendChild(card);

        saveData();

        titleInput.value = "";
        descriptionInput.value = "";
    });

    // Fotoğrafı küçülterek kaydetme

    photoInput.addEventListener("change", function () {
        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Lütfen bir fotoğraf dosyası seç.");
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            const image = new Image();

            image.onload = function () {
                const canvas = document.createElement("canvas");

                const maxWidth = 1200;
                const scale = Math.min(1, maxWidth / image.width);

                canvas.width = image.width * scale;
                canvas.height = image.height * scale;

                const context = canvas.getContext("2d");
                context.drawImage(
                    image, 0, 0, canvas.width, canvas.height
                );

                data.photo = canvas.toDataURL("image/jpeg", 0.75);

                saveData();
                showPhoto();
                const calendarButton = document.getElementById("saveIdeaToCalendar");

if (calendarButton) {
    calendarButton.hidden = !data.photo;
}
            };

            image.src = event.target.result;
        };

        reader.readAsDataURL(file);
    });

    // Fotoğrafı gösterme

  function showPhoto() {
    photoPreview.innerHTML = "";

    if (calendarButton) {
        calendarButton.hidden = !data.photo;
    }

    if (!data.photo) return;

        const image = document.createElement("img");
        image.src = data.photo;
        image.alt = "Kendine ayırdığın andan bir fotoğraf";

        const removeButton = document.createElement("button");
        removeButton.className = "remove-idea-photo";
        removeButton.textContent = "Fotoğrafı kaldır";

        removeButton.addEventListener("click", function () {
            data.photo = null;
            saveData();
            photoInput.value = "";
            showPhoto();
        });

        photoPreview.append(image, removeButton);
    }

    // Sayfa açıldığında kayıtları yükle

    loadCustomIdeas();

    if (data.selectedId) {
        const allIdeas = [
            ...Array.from(document.querySelectorAll(".idea-card"))
                .map(card => ({
                    id: card.dataset.id,
                    title: card.dataset.title,
                    description: card.dataset.description,
                    detail: card.dataset.detail
                }))
        ];

        const selectedIdea = allIdeas.find(
            idea => idea.id === data.selectedId
        );

        if (selectedIdea) {
selectIdea(selectedIdea, true);
showPhoto();
        }
    }
// TAKVİME KAYDETME

if (calendarButton) {
    calendarButton.addEventListener("click", function () {

        if (!data.selectedId) {
            alert("Önce bir fikir seçmelisin.");
            return;
        }

        if (!data.photo) {
            alert("Takvime kaydetmek için önce bir fotoğraf eklemelisin.");
            return;
        }

        const selectedCard = document.querySelector(
            `.idea-card[data-id="${CSS.escape(data.selectedId)}"]`
        );

        if (!selectedCard) {
            alert("Seçtiğin fikir bulunamadı.");
            return;
        }

        const now = new Date();

        const dateKey =
            now.getFullYear() + "-" +
            String(now.getMonth() + 1).padStart(2, "0") + "-" +
            String(now.getDate()).padStart(2, "0");

        const record = {
            id: "memory-" + Date.now(),
            title: selectedCard.dataset.title,
            description: selectedCard.dataset.description,
            detail: selectedCard.dataset.detail || "",
            photo: data.photo,
            source: "Senin Alanın"
        };

        let calendarRecords = {};

        try {
            calendarRecords = JSON.parse(
                localStorage.getItem("takvimKayitlari")
            ) || {};
        } catch (error) {
            calendarRecords = {};
        }

        if (!calendarRecords[dateKey]) {
            calendarRecords[dateKey] = [];
        }

        calendarRecords[dateKey].push(record);

        try {
            localStorage.setItem(
                "takvimKayitlari",
                JSON.stringify(calendarRecords)
            );

            alert("Anın başarıyla takvimine kaydedildi! ♡");

        } catch (error) {
            alert("Kayıt alanı doldu. Fotoğrafı yeniden küçültüp deneyebilirsin.");
        }

    });
}
});