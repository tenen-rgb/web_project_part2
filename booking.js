/*
  booking.js – אשף הזמנת תור: השירות המרכזי של האפליקציה.
  שלבים: 1) בחירת ספר  2) בחירת טיפול  3) בחירת תאריך ושעה  4) סיכום ואישור  5) תוצאה.
  כל שלב הוא <section> בעמוד, ובכל רגע מוצג רק אחד מהם (display: block / none).
  תלוי ב: common.js, data.js
*/

var TOTAL_STEPS = 4;
var STEP_TITLES = ["", "בחירת ספר", "בחירת טיפול", "בחירת תאריך ושעה", "סיכום ואישור"];
var MAX_NOTES_LENGTH = 150;

// מצב ההזמנה הנוכחית
var currentStep = 1;
var selectedBarber = null;
var selectedService = null;
var selectedDate = "";
var selectedTime = -1;          // דקות מחצות. -1 = עדיין לא נבחרה שעה
var availableSlotsCount = 0;


/* ================= ניווט בין השלבים ================= */

function showStep(stepNumber) {
  currentStep = stepNumber;

  // מציגים רק את השלב הנוכחי ומסתירים את האחרים
  for (var i = 1; i <= TOTAL_STEPS + 1; i++) {
    var section = document.getElementById("step-" + i);
    if (i === stepNumber) {
      section.style.display = "block";
    } else {
      section.style.display = "none";
    }
  }

  // סרגל התקדמות
  var progressText = document.getElementById("progress-text");
  var progressBar = document.getElementById("progress-bar");
  if (stepNumber <= TOTAL_STEPS) {
    progressText.textContent = "שלב " + stepNumber + " מתוך " + TOTAL_STEPS + " – " + STEP_TITLES[stepNumber];
    progressBar.style.width = (stepNumber / TOTAL_STEPS * 100) + "%";
  } else {
    progressText.textContent = "ההזמנה הושלמה";
    progressBar.style.width = "100%";
  }

  window.scrollTo(0, 0);
}


/* ================= שלב 1: בחירת ספר ================= */

function renderBarbers() {
  var html = "";
  for (var barber of BARBERS) {
    html += '<label class="choice-card">' +
      '<span class="avatar">' + barber.name.slice(0, 1) + '</span>' +
      '<span class="choice-info"><strong>' + barber.name + '</strong>' +
      '<span class="muted">' + barber.title + '</span></span>' +
      '<input type="radio" name="barber" value="' + barber.id + '">' +
      '</label>';
  }
  document.getElementById("barber-list").innerHTML = html;
}

// צובע את הכרטיס שנבחר (radio מסומן) ומנקה את הצביעה מהאחרים
function updateSelectedCards(containerId) {
  var cards = document.getElementById(containerId).getElementsByClassName("choice-card");
  for (var card of cards) {
    var radio = card.getElementsByTagName("input")[0];
    if (radio.checked) {
      card.className = "choice-card selected";
    } else {
      card.className = "choice-card";
    }
  }
}

function onBarberChange(event) {
  selectedBarber = findBarber(event.target.value);
  updateSelectedCards("barber-list");
  clearError("barber-error");

  // החלפת ספר מבטלת את הבחירות בשלבים הבאים
  selectedService = null;
  selectedDate = "";
  selectedTime = -1;
  document.getElementById("date").value = "";
  clearFieldError("date");
  clearSlots();
}

function onStep1Next() {
  if (selectedBarber === null) {
    showError("barber-error", "יש לבחור ספר כדי להמשיך.");
    return;
  }
  renderServices();
  showStep(2);
}


/* ================= שלב 2: בחירת טיפול ================= */

function renderServices() {
  document.getElementById("service-subtitle").textContent =
    "השירותים של " + selectedBarber.name + " (המחיר ומשך הזמן נקבעים על ידי הספר):";

  var html = "";
  for (var service of selectedBarber.services) {
    html += '<label class="choice-card">' +
      '<span class="choice-info"><strong>' + service.name + '</strong>' +
      '<span class="muted">' + service.duration + ' דקות</span></span>' +
      '<span class="price">₪' + service.price + '</span>' +
      '<input type="radio" name="service" value="' + service.id + '">' +
      '</label>';
  }
  document.getElementById("service-list").innerHTML = html;
}

function onServiceChange(event) {
  selectedService = findService(selectedBarber, event.target.value);
  updateSelectedCards("service-list");
  clearError("service-error");

  // משך הטיפול משפיע על השעות הפנויות, לכן מאפסים בחירת שעה
  selectedTime = -1;
  if (selectedDate !== "") {
    renderSlots();
  }
}

function onStep2Next() {
  if (selectedService === null) {
    showError("service-error", "יש לבחור סוג טיפול כדי להמשיך.");
    return;
  }

  // התאריכים המותרים: מהיום ועד חודש קדימה
  var dateInput = document.getElementById("date");
  dateInput.setAttribute("min", dayFromToday(0));
  dateInput.setAttribute("max", dayFromToday(MAX_DAYS_AHEAD));

  document.getElementById("step3-subtitle").textContent =
    selectedService.name + " אצל " + selectedBarber.name + " (" + selectedService.duration + " דקות)";
  showStep(3);
}


/* ================= שלב 3: תאריך ושעה ================= */

// בודקת את התאריך. מחזירה הודעת שגיאה, או "" אם התאריך תקין
function validateDateValue(value) {
  if (value === "") {
    return "יש לבחור תאריך.";
  }
  if (value < dayFromToday(0)) {
    return "לא ניתן לקבוע תור לתאריך שכבר עבר.";
  }
  if (value > dayFromToday(MAX_DAYS_AHEAD)) {
    return "ניתן לקבוע תור עד " + MAX_DAYS_AHEAD + " ימים מראש.";
  }
  var dayOfWeek = stringToDate(value).getDay();
  if (selectedBarber.hours[dayOfWeek] === undefined) {
    return selectedBarber.name + " אינו עובד ביום " + DAY_NAMES[dayOfWeek] + ". אפשר לבחור תאריך אחר.";
  }
  return "";
}

function onDateChange() {
  var value = document.getElementById("date").value;
  selectedDate = "";
  selectedTime = -1;
  clearError("time-error");

  var error = validateDateValue(value);
  if (error !== "") {
    setFieldError("date", error);
    clearSlots();
    return;
  }

  clearFieldError("date");
  selectedDate = value;
  renderSlots();
}

function clearSlots() {
  document.getElementById("slots").innerHTML = "";
  document.getElementById("slots-title").style.display = "none";
  hideMessage("slots-message");
  availableSlotsCount = 0;
}

// בונה את רשימת השעות הפנויות לתאריך שנבחר
function renderSlots() {
  var dayOfWeek = stringToDate(selectedDate).getDay();
  var workHours = selectedBarber.hours[dayOfWeek];
  var openMinutes = workHours[0] * 60;
  var closeMinutes = workHours[1] * 60;
  var duration = selectedService.duration;

  var now = new Date();
  var nowMinutes = now.getHours() * 60 + now.getMinutes();
  var isToday = (selectedDate === dateToString(now));

  var html = "";
  availableSlotsCount = 0;

  // כל שעת התחלה אפשרית: הטיפול חייב להסתיים עד שעת הסגירה
  for (var start = openMinutes; start + duration <= closeMinutes; start += SLOT_STEP) {
    if (isToday && start <= nowMinutes) {
      continue;                         // שעה שכבר עברה
    }
    if (getSlotStatus(selectedBarber.id, selectedDate, start, duration) !== "free") {
      continue;                         // תפוס
    }
    html += '<button type="button" class="slot" value="' + start + '">' + minutesToTime(start) + '</button>';
    availableSlotsCount++;
  }

  document.getElementById("slots").innerHTML = html;

  if (availableSlotsCount === 0) {
    document.getElementById("slots-title").style.display = "none";
    showMessage("slots-message", "לא נמצאו תורים פנויים בתאריך זה. אפשר לבחור תאריך אחר.", "error");
  } else {
    document.getElementById("slots-title").style.display = "block";
    showMessage("slots-message", "נמצאו " + availableSlotsCount + " שעות פנויות ב" +
      formatDateHe(selectedDate) + ".", "success");
  }
}

function onSlotClick(event) {
  if (event.target.tagName !== "BUTTON") {
    return;                             // לחיצה על הרווח בין הכפתורים
  }
  selectedTime = Number(event.target.value);
  clearError("time-error");

  // מסמנים את השעה שנבחרה
  var buttons = document.getElementById("slots").getElementsByTagName("button");
  for (var button of buttons) {
    if (Number(button.value) === selectedTime) {
      button.className = "slot selected";
    } else {
      button.className = "slot";
    }
  }
}

function onStep3Next() {
  var error = validateDateValue(document.getElementById("date").value);
  if (error !== "") {
    setFieldError("date", error);
    return;
  }
  if (availableSlotsCount === 0) {
    showError("time-error", "אין שעות פנויות בתאריך הזה. יש לבחור תאריך אחר.");
    return;
  }
  if (selectedTime < 0) {
    showError("time-error", "יש לבחור שעה מהרשימה.");
    return;
  }
  fillSummary();
  showStep(4);
}


/* ================= שלב 4: סיכום ואישור ================= */

function fillSummary() {
  document.getElementById("sum-barber").textContent = selectedBarber.name;
  document.getElementById("sum-service").textContent = selectedService.name;
  document.getElementById("sum-date").textContent = formatDateHe(selectedDate);
  document.getElementById("sum-time").textContent = minutesToTime(selectedTime) + " – " +
    minutesToTime(selectedTime + selectedService.duration);
  document.getElementById("sum-price").textContent = "₪" + selectedService.price;
}

// מונה תווים להערות (כמו התרגיל על 140 תווים בכיתה)
function updateNotesCounter() {
  var length = document.getElementById("notes").value.length;
  var left = MAX_NOTES_LENGTH - length;
  var counter = document.getElementById("notes-counter");
  if (left >= 0) {
    counter.textContent = "נותרו " + left + " תווים";
    clearFieldError("notes");
  } else {
    counter.textContent = "";
    setFieldError("notes", "ההערה ארוכה מדי: " + (-left) + " תווים מעל המותר (" + MAX_NOTES_LENGTH + ").");
  }
}

// בדיקה סופית לפני שליחה. מחזירה true רק אם הכול תקין
function validateBookingForm() {
  var valid = true;

  if (document.getElementById("notes").value.length > MAX_NOTES_LENGTH) {
    setFieldError("notes", "ההערה ארוכה מדי (עד " + MAX_NOTES_LENGTH + " תווים).");
    valid = false;
  }

  if (!document.getElementById("terms").checked) {
    showError("terms-error", "יש לאשר את מדיניות הביטול כדי להשלים את ההזמנה.");
    valid = false;
  } else {
    clearError("terms-error");
  }

  return valid;
}

function onBookingSubmit(event) {
  event.preventDefault();               // לא לרענן את העמוד
  hideMessage("submit-message");

  if (!validateBookingForm()) {
    return;
  }

  // "בדיקת שרת": טוענים מחדש את התורים השמורים (ייתכן שנקבע תור בלשונית אחרת)
  // ומוודאים שהשעה עדיין פנויה ממש לפני השמירה
  loadUserAppointments();
  var status = getSlotStatus(selectedBarber.id, selectedDate, selectedTime, selectedService.duration);
  if (status !== "free") {
    selectedTime = -1;
    renderSlots();
    showStep(3);
    showMessage("slots-message", "המועד שבחרת אינו פנוי עוד. אנא בחר מועד אחר.", "error");
    return;
  }

  var notes = document.getElementById("notes").value.trim();
  var appointment = createAppointment(selectedBarber.id, selectedService.id, selectedDate, selectedTime, "active");
  appointment.notes = notes;
  USER_APPOINTMENTS.push(appointment);
  saveUserAppointments();               // (בחלק ג' – שמירה בבסיס הנתונים)

  showBookingResult(appointment);
}


/* ================= שלב 5: תוצאה ================= */

// קובץ ICS: מאפשר להוסיף את התור ליומן האישי
function buildIcs(appointment) {
  var service = findService(selectedBarber, appointment.serviceId);
  var dateCode = appointment.date.slice(0, 4) + appointment.date.slice(5, 7) + appointment.date.slice(8, 10);
  var startCode = dateCode + "T" + pad2(Math.floor(appointment.start / 60)) + pad2(appointment.start % 60) + "00";
  var endMinutes = appointment.start + service.duration;
  var endCode = dateCode + "T" + pad2(Math.floor(endMinutes / 60)) + pad2(endMinutes % 60) + "00";

  return "BEGIN:VCALENDAR\r\n" +
    "VERSION:2.0\r\n" +
    "PRODID:-//TRIM Barbershop//HE\r\n" +
    "BEGIN:VEVENT\r\n" +
    "UID:trim-" + appointment.id + "@trim.example\r\n" +
    "DTSTAMP:" + startCode + "\r\n" +
    "DTSTART:" + startCode + "\r\n" +
    "DTEND:" + endCode + "\r\n" +
    "SUMMARY:TRIM - " + service.name + " עם " + selectedBarber.name + "\r\n" +
    "END:VEVENT\r\n" +
    "END:VCALENDAR";
}

function showBookingResult(appointment) {
  document.getElementById("res-barber").textContent = selectedBarber.name;
  document.getElementById("res-service").textContent = selectedService.name;
  document.getElementById("res-date").textContent = formatDateHe(appointment.date);
  document.getElementById("res-time").textContent = minutesToTime(appointment.start) + " – " +
    minutesToTime(appointment.start + selectedService.duration);
  document.getElementById("res-price").textContent = "₪" + selectedService.price;

  var calendarLink = document.getElementById("calendar-link");
  calendarLink.setAttribute("href", "data:text/calendar;charset=utf-8," + encodeURIComponent(buildIcs(appointment)));
  calendarLink.setAttribute("download", "trim-appointment.ics");

  showStep(5);
}

// "קביעת תור נוסף": מאפסים את כל הבחירות וחוזרים לשלב 1
function resetBooking() {
  selectedBarber = null;
  selectedService = null;
  selectedDate = "";
  selectedTime = -1;
  document.getElementById("booking-form").reset();
  clearSlots();
  clearFieldError("date");
  clearError("time-error");
  document.getElementById("notes-counter").textContent = "נותרו " + MAX_NOTES_LENGTH + " תווים";
  hideMessage("submit-message");
  renderBarbers();
  showStep(1);
}


/* ================= חיבור אירועים ================= */

function initBooking() {
  renderBarbers();
  showStep(1);

  document.getElementById("barber-list").addEventListener("change", onBarberChange);
  document.getElementById("service-list").addEventListener("change", onServiceChange);
  document.getElementById("date").addEventListener("change", onDateChange);
  document.getElementById("slots").addEventListener("click", onSlotClick);
  document.getElementById("notes").addEventListener("input", updateNotesCounter);
  document.getElementById("booking-form").addEventListener("submit", onBookingSubmit);
  document.getElementById("new-booking").addEventListener("click", resetBooking);

  document.getElementById("step1-next").addEventListener("click", onStep1Next);
  document.getElementById("step2-next").addEventListener("click", onStep2Next);
  document.getElementById("step3-next").addEventListener("click", onStep3Next);

  // כפתורי "חזרה"
  document.getElementById("step2-back").addEventListener("click", function () { showStep(1); });
  document.getElementById("step3-back").addEventListener("click", function () { showStep(2); });
  document.getElementById("step4-back").addEventListener("click", function () { showStep(3); });
}

// הזמנת תור מיועדת למשתמשים מחוברים בלבד (פרטי הלקוח משויכים להזמנה אוטומטית)
if (requireLogin()) {
  initBooking();
}
