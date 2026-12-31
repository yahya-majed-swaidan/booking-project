// ---------- البيانات ----------

// إعدادات الدوام (يمكن تعديلها من هنا)
var settings = {
    workStart: "08:00",
    workEnd: "15:00",
    breakStart: "11:00",
    breakEnd: "12:00",
    slotMinutes: 20,
    idLength: 8
};

var courses = [
    { id: 1, name: "تصميم وإدارة مواقع الإنترنت", lecturers: [1, 2] },
    { id: 2, name: "قواعد البيانات", lecturers: [2, 3] },
    { id: 3, name: "تحليل وتصميم النظم", lecturers: [1, 3] }
];

var lecturers = [
    { id: 1, name: "د. خالد يوسف", days: ["2027-01-10", "2027-01-11"] },
    { id: 2, name: "د. منى سالم", days: ["2027-01-11", "2027-01-13"] },
    { id: 3, name: "د. سامي عمر", days: ["2027-01-10", "2027-01-12", "2027-01-14"] }
];

var dayNames = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

// اختيارات الطالب
var selectedCourse = null;
var selectedLecturer = null;
var selectedDay = null;
var selectedSlot = null;
var selectedButton = null;


// ---------- التخزين المحلي ----------

// قراءة الحجوزات من localStorage
function getBookings() {
    var data = localStorage.getItem("bookings");
    if (data == null) {
        return [];
    }
    return JSON.parse(data);
}

// إضافة حجز جديد
function saveBooking(booking) {
    var bookings = getBookings();
    bookings.push(booking);
    localStorage.setItem("bookings", JSON.stringify(bookings));
}

// هل الفترة محجوزة لنفس المحاضر في نفس اليوم؟
function isBooked(lecturerId, day, start) {
    var bookings = getBookings();
    for (var i = 0; i < bookings.length; i++) {
        if (bookings[i].lecturerId == lecturerId && bookings[i].day == day && bookings[i].start == start) {
            return true;
        }
    }
    return false;
}


// ---------- الوقت والفترات ----------

// تحويل الوقت مثل 08:20 إلى دقائق
function toMinutes(time) {
    var parts = time.split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
}

// تحويل الدقائق إلى وقت مثل 08:20
function toTime(minutes) {
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    if (h < 10) {
        h = "0" + h;
    }
    if (m < 10) {
        m = "0" + m;
    }
    return h + ":" + m;
}

// توليد الفترات بدون وقت الاستراحة
function generateSlots() {
    var slots = [];
    var start = toMinutes(settings.workStart);
    var workEnd = toMinutes(settings.workEnd);
    var breakStart = toMinutes(settings.breakStart);
    var breakEnd = toMinutes(settings.breakEnd);

    while (start + settings.slotMinutes <= workEnd) {
        var end = start + settings.slotMinutes;

        if (start < breakEnd && end > breakStart) {
            // الفترة تتداخل مع الاستراحة، ننتقل إلى نهايتها
            start = breakEnd;
        } else {
            slots.push({ start: toTime(start), end: toTime(end) });
            start = end;
        }
    }
    return slots;
}

function getDayName(day) {
    var date = new Date(day + "T00:00:00");
    return dayNames[date.getDay()];
}

function countFreeSlots(lecturerId, day) {
    var slots = generateSlots();
    var count = 0;
    for (var i = 0; i < slots.length; i++) {
        if (!isBooked(lecturerId, day, slots[i].start)) {
            count++;
        }
    }
    return count;
}


// ---------- التنقل بين المراحل ----------

// إظهار مرحلة واحدة وإخفاء الباقي
function showStep(number) {
    for (var i = 1; i <= 4; i++) {
        if (i == number) {
            document.getElementById("step" + i).style.display = "block";
            document.getElementById("tab" + i).className = "active";
        } else {
            document.getElementById("step" + i).style.display = "none";
            document.getElementById("tab" + i).className = "";
        }
    }
}

// إضافة بطاقة فيها عنوان ونص وزر
function addCard(list, title, text, clickFunction) {
    var card = document.createElement("div");
    card.className = "card";

    var h3 = document.createElement("h3");
    h3.appendChild(document.createTextNode(title));
    card.appendChild(h3);

    var p = document.createElement("p");
    p.appendChild(document.createTextNode(text));
    card.appendChild(p);

    var button = document.createElement("button");
    button.appendChild(document.createTextNode("اختيار"));
    button.addEventListener("click", clickFunction, false);
    card.appendChild(button);

    list.appendChild(card);
}


// ---------- المرحلة 1: المساقات ----------

function showCourses() {
    document.getElementById("coursesList").innerHTML = "";
    for (var i = 0; i < courses.length; i++) {
        addCourse(courses[i]);
    }
    showStep(1);
}

function addCourse(course) {
    var list = document.getElementById("coursesList");
    addCard(list, course.name, "عدد المحاضرين: " + course.lecturers.length, function () {
        selectedCourse = course;
        showLecturers();
    });
}


// ---------- المرحلة 2: المحاضرون ----------

function showLecturers() {
    document.getElementById("lecturersList").innerHTML = "";
    document.getElementById("info2").textContent = "المساق: " + selectedCourse.name;

    // عرض محاضري المساق المختار فقط
    for (var i = 0; i < lecturers.length; i++) {
        for (var j = 0; j < selectedCourse.lecturers.length; j++) {
            if (lecturers[i].id == selectedCourse.lecturers[j]) {
                addLecturer(lecturers[i]);
            }
        }
    }
    showStep(2);
}

function addLecturer(lecturer) {
    var list = document.getElementById("lecturersList");
    addCard(list, lecturer.name, "عدد الأيام: " + lecturer.days.length, function () {
        selectedLecturer = lecturer;
        showDays();
    });
}


// ---------- المرحلة 3: الأيام ----------

function showDays() {
    document.getElementById("daysList").innerHTML = "";
    document.getElementById("info3").textContent = selectedCourse.name + " - " + selectedLecturer.name;
    for (var i = 0; i < selectedLecturer.days.length; i++) {
        addDay(selectedLecturer.days[i]);
    }
    showStep(3);
}

function addDay(day) {
    var list = document.getElementById("daysList");
    var free = countFreeSlots(selectedLecturer.id, day);
    addCard(list, getDayName(day) + " " + day, "الفترات المتاحة: " + free, function () {
        selectedDay = day;
        showMessage("", "");
        showSlots();
    });
}


// ---------- المرحلة 4: الفترات ----------

function showSlots() {
    var slots = generateSlots();
    var breakShown = false;

    document.getElementById("slotsList").innerHTML = "";
    document.getElementById("bookingForm").style.display = "none";
    document.getElementById("info4").textContent =
        selectedCourse.name + " - " + selectedLecturer.name + " - " + getDayName(selectedDay) + " " + selectedDay;
    selectedSlot = null;
    selectedButton = null;

    for (var i = 0; i < slots.length; i++) {
        // عرض الاستراحة قبل أول فترة بعدها
        if (breakShown == false && toMinutes(slots[i].start) >= toMinutes(settings.breakEnd)) {
            addBreak();
            breakShown = true;
        }
        addSlot(slots[i]);
    }
    showStep(4);
}

function addBreak() {
    var div = document.createElement("div");
    div.className = "breakTime";
    div.appendChild(document.createTextNode("استراحة من " + settings.breakStart + " إلى " + settings.breakEnd));
    document.getElementById("slotsList").appendChild(div);
}

function addSlot(slot) {
    var button = document.createElement("button");
    var text = slot.start + " إلى " + slot.end;

    if (isBooked(selectedLecturer.id, selectedDay, slot.start)) {
        button.className = "slot booked";
        button.disabled = true;
        text = text + " (محجوز)";
    } else {
        button.className = "slot";
        button.addEventListener("click", function () {
            selectSlot(slot, button);
        }, false);
        text = text + " (متاح)";
    }

    button.appendChild(document.createTextNode(text));
    document.getElementById("slotsList").appendChild(button);
}

function selectSlot(slot, button) {
    // إرجاع الزر السابق إلى لونه
    if (selectedButton != null) {
        selectedButton.className = "slot";
    }
    button.className = "slot selected";
    selectedButton = button;
    selectedSlot = slot;

    showMessage("", "");
    clearErrors();
    document.getElementById("selectedTime").textContent = "من " + slot.start + " إلى " + slot.end;
    document.getElementById("bookingForm").style.display = "block";
    document.getElementById("bookingForm").scrollIntoView();
}


// ---------- الرسائل والتحقق ----------

// رسالة النجاح أو الخطأ
function showMessage(text, className) {
    var message = document.getElementById("message");
    message.textContent = text;
    message.className = className;
    if (text != "") {
        message.scrollIntoView();
    }
}

function clearErrors() {
    document.getElementById("nameError").textContent = "";
    document.getElementById("idError").textContent = "";
    document.getElementById("emailError").textContent = "";
    document.getElementById("titleError").textContent = "";
}

function checkName(name) {
    var letters = /^[A-Za-z\u0621-\u0652 ]+$/;   // حروف عربية وإنجليزية ومسافات
    if (name == "") {
        document.getElementById("nameError").textContent = "الاسم مطلوب";
        return false;
    }
    if (name.length < 3 || name.length > 100) {
        document.getElementById("nameError").textContent = "الاسم يجب أن يكون من 3 إلى 100 حرف";
        return false;
    }
    if (!letters.test(name)) {
        document.getElementById("nameError").textContent = "الاسم يجب أن يحتوي على حروف فقط";
        return false;
    }
    return true;
}

function checkId(id) {
    var numbers = /^[0-9]+$/;   // أرقام فقط
    if (id.trim() == "") {
        document.getElementById("idError").textContent = "الرقم الجامعي مطلوب";
        return false;
    }
    if (!numbers.test(id) || id.length != settings.idLength) {
        document.getElementById("idError").textContent =
            "الرقم الجامعي يجب أن يتكون من " + settings.idLength + " أرقام فقط";
        return false;
    }
    return true;
}

function checkEmail(email) {
    var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // نص ثم @ ثم نص ثم نقطة ثم نص
    if (email == "") {
        document.getElementById("emailError").textContent = "البريد الإلكتروني مطلوب";
        return false;
    }
    if (!pattern.test(email) || email.length > 100) {
        document.getElementById("emailError").textContent = "البريد الإلكتروني غير صحيح";
        return false;
    }
    return true;
}

function checkTitle(title) {
    if (title == "") {
        document.getElementById("titleError").textContent = "عنوان المشروع مطلوب";
        return false;
    }
    if (title.length < 5 || title.length > 100) {
        document.getElementById("titleError").textContent = "العنوان يجب أن يكون من 5 إلى 100 حرف";
        return false;
    }
    return true;
}


// ---------- تأكيد الحجز ----------

function submitBooking(event) {
    event.preventDefault();   // منع إعادة تحميل الصفحة
    clearErrors();

    // حذف المسافات الزائدة من البيانات
    var name = document.getElementById("studentName").value.trim().replace(/\s+/g, " ");
    var id = document.getElementById("studentId").value;
    var email = document.getElementById("studentEmail").value.trim();
    var title = document.getElementById("projectTitle").value.trim();

    var nameOk = checkName(name);
    var idOk = checkId(id);
    var emailOk = checkEmail(email);
    var titleOk = checkTitle(title);

    if (!nameOk || !idOk || !emailOk || !titleOk) {
        return;
    }

    // التأكد مرة ثانية أن الفترة ما زالت متاحة
    if (isBooked(selectedLecturer.id, selectedDay, selectedSlot.start)) {
        showSlots();
        showMessage("هذه الفترة محجوزة، اختر فترة أخرى", "fail");
        return;
    }

    var booking = {
        courseId: selectedCourse.id,
        lecturerId: selectedLecturer.id,
        day: selectedDay,
        start: selectedSlot.start,
        end: selectedSlot.end,
        studentName: name,
        studentId: id,
        studentEmail: email,
        projectTitle: title
    };
    saveBooking(booking);

    document.getElementById("bookingForm").reset();
    showSlots();
    showMessage("تم الحجز بنجاح للطالب " + name + " يوم " + getDayName(booking.day) + " " + booking.day +
        " من " + booking.start + " إلى " + booking.end, "success");
}


// ---------- تشغيل الصفحة ----------

document.getElementById("back1").addEventListener("click", showCourses, false);
document.getElementById("back2").addEventListener("click", showLecturers, false);
document.getElementById("back3").addEventListener("click", showDays, false);
document.getElementById("bookingForm").addEventListener("submit", submitBooking, false);

showCourses();
