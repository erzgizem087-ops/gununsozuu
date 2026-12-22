
document.addEventListener("DOMContentLoaded", function () {

    const calendar = document.getElementById("calendar");
    const monthTitle = document.getElementById("monthTitle");
    const selectedDate = document.getElementById("selectedDate");
    const selectedInfo = document.getElementById("selectedInfo");
    const prevMonth = document.getElementById("prevMonth");
    const nextMonth = document.getElementById("nextMonth");

    if (!calendar || !monthTitle) return;

    const STORAGE_KEY = "takvimKayitlari";

    const today = new Date();

    let currentMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    let selectedDay = formatDate(today);

    let records = {};

    try {
        records = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
        records = {};
    }

    // Tarihi YYYY-MM-DD biçimine dönüştür

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Tarihi Türkçe göster

    function readableDate(dateString) {
        const [year, month, day] = dateString.split("-");

        return `${Number(day)} ${new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        ).toLocaleDateString("tr-TR", { month: "long" })} ${year}`;
    }

    // Haftanın günleri

    function addWeekdays() {
        const weekdays = [
            "Pzt", "Sal", "Çar", "Per",
            "Cum", "Cmt", "Paz"
        ];

        weekdays.forEach(day => {
            const element = document.createElement("div");
            element.className = "calendar-weekday";
            element.textContent = day;
            calendar.appendChild(element);
        });
    }

    // Takvimi oluştur

    function renderCalendar() {

        calendar.innerHTML = "";

        monthTitle.textContent = currentMonth.toLocaleDateString(
            "tr-TR",
            { month: "long", year: "numeric" }
        );

        addWeekdays();

        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDate = new Date(year, month + 1, 0).getDate();

        let startingDay = firstDay.getDay();

        // Haftayı pazartesi başlat

        startingDay = startingDay === 0 ? 6 : startingDay - 1;

        // Boş günler

        for (let i = 0; i < startingDay; i++) {
            const empty = document.createElement("div");
            empty.className = "calendar-empty";
            calendar.appendChild(empty);
        }

        // Ayın günleri

        for (let day = 1; day <= lastDate; day++) {

            const date = new Date(year, month, day);
            const dateKey = formatDate(date);

            const button = document.createElement("button");

            button.type = "button";
            button.className = "calendar-day";
            button.textContent = day;

            if (dateKey === formatDate(today)) {
                button.classList.add("today");
            }

            if (dateKey === selectedDay) {
                button.classList.add("selected");
            }

            if (records[dateKey] && records[dateKey].length > 0) {
                button.classList.add("has-record");

                const dot = document.createElement("span");
                dot.className = "calendar-dot";
                button.appendChild(dot);
            }

            button.addEventListener("click", function () {
                selectedDay = dateKey;
                renderCalendar();
                showSelectedDay();
            });

            calendar.appendChild(button);
        }
    }

    // Seçilen günün kayıtlarını göster

    function showSelectedDay() {

        selectedDate.textContent = readableDate(selectedDay);

        const dayRecords = records[selectedDay] || [];

        if (dayRecords.length === 0) {
            selectedInfo.textContent =
                "Bu gün için henüz bir anı kaydetmedin. Kendine ayırdığın yeni anları burada biriktirebilirsin.";
        } else {
            selectedInfo.textContent =
                `Bu güne ait ${dayRecords.length} güzel anın var. ♡`;
        }

        // Önceki kayıt alanını temizle

        let recordArea = document.getElementById("calendarRecords");

        if (!recordArea) {
            recordArea = document.createElement("div");
            recordArea.id = "calendarRecords";
            selectedInfo.insertAdjacentElement("afterend", recordArea);
        }

        recordArea.innerHTML = "";

dayRecords.forEach((record, index) => {

    const card = document.createElement("div");
    card.className = "calendar-memory";

    const heading = document.createElement("h3");
    heading.textContent = record.title || "Kendime ayırdığım bir an";

    const description = document.createElement("p");
    description.textContent = record.description || "";

    card.append(heading, description);

    if (record.detail) {
        const detail = document.createElement("p");
        detail.className = "calendar-memory-detail";
        detail.textContent = record.detail;
        card.appendChild(detail);
    }

    if (record.photo) {
        const image = document.createElement("img");
        image.src = record.photo;
        image.alt = "Kaydedilen anı fotoğrafı";
        card.appendChild(image);
    }

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "calendar-delete";
    deleteButton.textContent = "Takvimden Kaldır";

    deleteButton.addEventListener("click", function () {

        if (!confirm("Bu anıyı takvimden kaldırmak istiyor musun?")) {
            return;
        }

        records[selectedDay].splice(index, 1);

        if (records[selectedDay].length === 0) {
            delete records[selectedDay];
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(records));

        renderCalendar();
        showSelectedDay();
    });

    card.appendChild(deleteButton);
    recordArea.appendChild(card);

});

    }

    // Önceki ay

    prevMonth.addEventListener("click", function () {
        currentMonth.setMonth(currentMonth.getMonth() - 1);
        renderCalendar();
    });

    // Sonraki ay

    nextMonth.addEventListener("click", function () {
        currentMonth.setMonth(currentMonth.getMonth() + 1);
        renderCalendar();
    });

    // Diğer sayfaların kaydettiği verileri de yenile

    window.addEventListener("storage", function (event) {
        if (event.key === STORAGE_KEY) {
            try {
                records = JSON.parse(event.newValue) || {};
            } catch (error) {
                records = {};
            }

            renderCalendar();
            showSelectedDay();
        }
    });

    // Başlat

    renderCalendar();
    showSelectedDay();

});
