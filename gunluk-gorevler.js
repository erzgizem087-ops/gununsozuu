
document.addEventListener("DOMContentLoaded", function () {

    const taskDate = document.getElementById("taskDate");
    const dailyTask = document.getElementById("dailyTask");
    const completeButton = document.getElementById("completeTask");
    const taskStatus = document.getElementById("taskStatus");

    const photoArea = document.getElementById("photoArea");
    const photoInput = document.getElementById("photoInput");
    const photoPreview = document.getElementById("photoPreview");
    const savePhoto = document.getElementById("savePhoto");
    const photoStatus = document.getElementById("photoStatus");

    const RECORD_KEY = "takvimKayitlari";
    const ASSIGNMENT_KEY = "gunlukGorevAtamalari";

    if (!dailyTask || !completeButton) return;

    // Günlük görev havuzu

    const tasks = [
        "Bugün kendine sevdiğin bir içeceği hazırla.",
        "Biraz açık havada zaman geçir.",
        "Sevdiğin bir şarkıyı dinle ve anın tadını çıkar.",
        "Bugün kendine güzel bir mola ver.",
        "Uzun zamandır dinlemediğin bir şarkıyı aç.",
        "Kendin için küçük bir iyilik yap.",
        "Biraz kitap oku.",
        "Bugün telefonundan uzaklaşıp kendine zaman ayır.",
        "Pencereden dışarıyı izle ve biraz dinlen.",
        "Sevdiğin bir filmi veya diziyi izlemek için zaman ayır.",
        "Bugün kendine güzel bir not yaz.",
        "Biraz yürüyüş yap.",
        "Kendine sevdiğin bir atıştırmalığı hazırla.",
        "Bugün seni mutlu eden üç şeyi düşün.",
        "Odanı veya çalışma alanını küçük bir dokunuşla güzelleştir.",
        "Bir arkadaşına güzel bir mesaj gönder.",
        "Bugün yeni bir şey öğren.",
        "Kendine sakin bir akşam hazırla.",
        "Sevdiğin bir fotoğrafı seç ve neden sevdiğini hatırla.",
        "Bugün sadece kendin için bir şey yap."
    ];

    // Bugünün tarihi

    const today = new Date();

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    const todayKey = formatDate(today);

    taskDate.textContent = today.toLocaleDateString("tr-TR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    // Kayıtları güvenli şekilde oku

    function readStorage(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || {};
        } catch (error) {
            return {};
        }
    }

    // Bugünün görevini belirle

    function getDailyTask() {

        const assignments = readStorage(ASSIGNMENT_KEY);

        if (assignments[todayKey] !== undefined) {
            return tasks[assignments[todayKey]];
        }

        const randomIndex = Math.floor(Math.random() * tasks.length);

        assignments[todayKey] = randomIndex;

        localStorage.setItem(
            ASSIGNMENT_KEY,
            JSON.stringify(assignments)
        );

        return tasks[randomIndex];
    }

    const currentTask = getDailyTask();

    dailyTask.textContent = currentTask;

    // Bugünün tamamlanmış görev kaydını bul

    function getTaskRecord() {

        const records = readStorage(RECORD_KEY);

        if (!Array.isArray(records[todayKey])) {
            records[todayKey] = [];
        }

        return records[todayKey].find(
            record => record.type === "daily-task"
        );
    }

    // Fotoğrafı küçült

    function compressImage(file) {

        return new Promise((resolve, reject) => {

            const image = new Image();

            image.onload = function () {

                const canvas = document.createElement("canvas");

                const maxSize = 900;

                let width = image.width;
                let height = image.height;

                if (width > height && width > maxSize) {
                    height = height * maxSize / width;
                    width = maxSize;
                } else if (height > maxSize) {
                    width = width * maxSize / height;
                    height = maxSize;
                }

                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");

                context.drawImage(image, 0, 0, width, height);

                resolve(canvas.toDataURL("image/jpeg", 0.75));

                URL.revokeObjectURL(image.src);
            };

            image.onerror = reject;

            image.src = URL.createObjectURL(file);

        });
    }

    // Görevin tamamlanma durumunu göster

    function updateScreen() {

        const record = getTaskRecord();

        if (record) {

            completeButton.textContent = "Görev Tamamlandı ♡";
            completeButton.disabled = true;

            taskStatus.textContent =
                "Bugünkü görevini tamamladın. Kendin için ayırdığın bu an takvimine eklendi. ♡";

            photoArea.hidden = false;

            if (record.photo) {
                photoPreview.src = record.photo;
                photoPreview.style.display = "block";
                photoStatus.textContent = "Fotoğrafın takvimine kaydedildi. ♡";
            }

        } else {

            completeButton.textContent = "Görevimi Tamamladım ♡";
            completeButton.disabled = false;

            taskStatus.textContent = "";
            photoArea.hidden = true;
        }
    }

    // Görevi tamamla

    completeButton.addEventListener("click", function () {

        const records = readStorage(RECORD_KEY);

        if (!Array.isArray(records[todayKey])) {
            records[todayKey] = [];
        }

        const existingRecord = records[todayKey].find(
            record => record.type === "daily-task"
        );

        if (existingRecord) {
            updateScreen();
            return;
        }

        records[todayKey].push({

            type: "daily-task",

            title: "Günlük Görev Tamamlandı ♡",

            description: currentTask,

            detail: "Bugün kendin için küçük bir adım attın. ♡",

            photo: ""

        });

        try {

            localStorage.setItem(
                RECORD_KEY,
                JSON.stringify(records)
            );

            updateScreen();

        } catch (error) {

            alert("Görev kaydedilemedi. Tarayıcı depolama alanını kontrol et.");

        }

    });

    // Fotoğraf seçildiğinde önizleme oluştur

    let pendingPhoto = "";

    photoInput.addEventListener("change", async function () {

        const file = photoInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Lütfen bir fotoğraf seç.");
            return;
        }

        photoStatus.textContent = "Fotoğraf hazırlanıyor...";
        savePhoto.disabled = true;

        try {

            pendingPhoto = await compressImage(file);

            photoPreview.src = pendingPhoto;
            photoPreview.style.display = "block";

            photoStatus.textContent = "Fotoğrafın hazır. ♡";
            savePhoto.disabled = false;

        } catch (error) {

            photoStatus.textContent = "Fotoğraf yüklenemedi.";

        }

    });

    // Fotoğrafı takvimdeki görev kaydına ekle

    savePhoto.addEventListener("click", function () {

        if (!pendingPhoto) return;

        const records = readStorage(RECORD_KEY);

        if (!Array.isArray(records[todayKey])) return;

        const record = records[todayKey].find(
            item => item.type === "daily-task"
        );

        if (!record) return;

        record.photo = pendingPhoto;

        try {

            localStorage.setItem(
                RECORD_KEY,
                JSON.stringify(records)
            );

            photoStatus.textContent =
                "Fotoğrafın Takvimim'e kaydedildi. ♡";

            savePhoto.disabled = true;

        } catch (error) {

            photoStatus.textContent =
                "Fotoğraf kaydedilemedi. Başka bir fotoğraf deneyebilirsin.";

        }

    });

    // Sayfa açıldığında mevcut durumu göster

    updateScreen();

});
