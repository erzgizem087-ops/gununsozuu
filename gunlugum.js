
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("diaryForm");
    const dateInput = document.getElementById("diaryDate");
    const titleInput = document.getElementById("diaryTitle");
    const textInput = document.getElementById("diaryText");
    const photoInput = document.getElementById("diaryPhoto");
    const photoPreview = document.getElementById("diaryPhotoPreview");
    const saveButton = document.getElementById("saveDiary");
    const cancelButton = document.getElementById("cancelEdit");
    const status = document.getElementById("diaryStatus");
    const formHeading = document.getElementById("diaryFormHeading");
    const entriesContainer = document.getElementById("diaryEntries");

    if (!form || !entriesContainer) return;

    const STORAGE_KEY = "birazKendineDonGunlukKayitlari";

    let entries = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    let editingId = null;
    let selectedPhoto = "";

    dateInput.value = new Date().toISOString().slice(0, 10);

    function saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }

    function showStatus(message) {
        status.textContent = message;
        status.style.display = "block";

        setTimeout(() => {
            status.style.display = "none";
        }, 3000);
    }

    function formatDate(date) {
        return new Date(date + "T12:00:00").toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function resetForm() {
        form.reset();
        dateInput.value = new Date().toISOString().slice(0, 10);
        selectedPhoto = "";
        photoInput.value = "";
        photoPreview.replaceChildren();

        editingId = null;
        saveButton.textContent = "Günlüğümü Kaydet";
        cancelButton.hidden = true;
        formHeading.textContent = "Yeni Bir Anı Biriktir";
    }

    function renderEntries() {
        entriesContainer.replaceChildren();

        if (entries.length === 0) {
            const empty = document.createElement("div");
            empty.className = "diary-empty-state";
            empty.textContent = "Henüz bir günlük kaydın yok. İlk anını buraya ekleyebilirsin.";
            entriesContainer.appendChild(empty);
            return;
        }

        const sortedEntries = [...entries].sort((a, b) =>
            b.date.localeCompare(a.date)
        );

        sortedEntries.forEach(entry => {
            const card = document.createElement("article");
            card.className = "diary-entry-card";

            const date = document.createElement("p");
            date.className = "diary-entry-date";
            date.textContent = formatDate(entry.date);

            const title = document.createElement("h3");
            title.className = "diary-entry-title";
            title.textContent = entry.title;

            const content = document.createElement("p");
            content.className = "diary-entry-content";
            content.textContent = entry.text;

            card.append(date, title, content);

            if (entry.photo) {
                const image = document.createElement("img");
                image.className = "diary-entry-photo";
                image.src = entry.photo;
                image.alt = "Günlük fotoğrafı";
                card.appendChild(image);
            }

            const actions = document.createElement("div");
            actions.className = "diary-entry-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "diary-edit";
            editButton.textContent = "Düzenle";
            editButton.addEventListener("click", () => editEntry(entry.id));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "diary-delete";
            deleteButton.textContent = "Sil";
            deleteButton.addEventListener("click", () => deleteEntry(entry.id));

            actions.append(editButton, deleteButton);
            card.appendChild(actions);
            entriesContainer.appendChild(card);
        });
    }

    function editEntry(id) {
        const entry = entries.find(item => item.id === id);
        if (!entry) return;

        editingId = id;
        dateInput.value = entry.date;
        titleInput.value = entry.title;
        textInput.value = entry.text;
        selectedPhoto = entry.photo || "";

        photoPreview.replaceChildren();

        if (selectedPhoto) {
            showPhotoPreview(selectedPhoto);
        }

        formHeading.textContent = "Günlüğünü Düzenle";
        saveButton.textContent = "Değişiklikleri Kaydet";
        cancelButton.hidden = false;

        form.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function deleteEntry(id) {
        const approved = confirm("Bu günlük kaydını silmek istiyor musun?");
        if (!approved) return;

        entries = entries.filter(item => item.id !== id);
        saveToStorage();
        renderEntries();
        showStatus("Günlük kaydın silindi.");
    }

function showPhotoPreview(source) {
    photoPreview.replaceChildren();

    const wrapper = document.createElement("div");
    wrapper.className = "diary-preview-wrapper";

    const image = document.createElement("img");
    image.src = source;
    image.alt = "Seçilen fotoğraf";
    image.className = "diary-preview-image";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "diary-photo-remove";
    removeButton.innerHTML = "&#128465;";
    removeButton.title = "Fotoğrafı kaldır";
    removeButton.setAttribute("aria-label", "Fotoğrafı kaldır");

    removeButton.addEventListener("click", () => {
        selectedPhoto = "";
        photoInput.value = "";
        photoPreview.replaceChildren();
    });

    wrapper.append(image, removeButton);
    photoPreview.appendChild(wrapper);
}


    photoInput.addEventListener("change", function () {
        const file = photoInput.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showStatus("Lütfen bir fotoğraf dosyası seç.");
            photoInput.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            showStatus("Fotoğraf boyutu 2 MB'dan küçük olmalı.");
            photoInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            selectedPhoto = event.target.result;
            showPhotoPreview(selectedPhoto);
        };

        reader.readAsDataURL(file);
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const date = dateInput.value;
        const title = titleInput.value.trim();
        const text = textInput.value.trim();

        if (!date || !title || !text) {
            showStatus("Lütfen tarih, başlık ve yazı alanlarını doldur.");
            return;
        }

        const record = {
            id: editingId || String(Date.now()),
            date,
            title,
            text,
            photo: selectedPhoto
        };

        if (editingId) {
            entries = entries.map(item =>
                item.id === editingId ? record : item
            );
            showStatus("Günlük kaydın güncellendi.");
        } else {
            entries.push(record);
            showStatus("Günlük kaydın başarıyla kaydedildi.");
        }

        saveToStorage();
        renderEntries();
        resetForm();
    });

    cancelButton.addEventListener("click", resetForm);

    renderEntries();
});
