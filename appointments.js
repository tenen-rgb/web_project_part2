/*
  appointments.js – עמוד "התורים שלי": תורים עתידיים והיסטוריה, וביטול תור.
  כלל הביטול (מחלק א'): ביטול עד 6 שעות לפני התור ללא עלות; מאוחר יותר – קנס של 50 ₪.
  תלוי ב: common.js, data.js
*/

var currentTab = "upcoming";   // "upcoming" או "history"

function findAppointment(id) {
  for (var appointment of USER_APPOINTMENTS) {
    if (appointment.id === id) {
      return appointment;
    }
  }
  return null;
}

/* ---------- תצוגה ---------- */

var STATUS_LABELS = { active: "פעיל", done: "הושלם", cancelled: "בוטל" };

// בונה כרטיס HTML לתור אחד. כפתור הביטול מופיע רק בתורים פעילים
function buildAppointmentCard(appointment) {
  var barber = findBarber(appointment.barberId);
  var service = findService(barber, appointment.serviceId);

  var html = '<article class="appointment-card">' +
    '<div class="appointment-main">' +
    '<h3>' + service.name + ' · ' + barber.name + '</h3>' +
    '<p>' + formatDateHe(appointment.date) + ' · ' + minutesToTime(appointment.start) + '</p>' +
    '<p class="muted">' + service.duration + ' דקות · ₪' + service.price + '</p>';

  if (appointment.status === "active") {
    html += '<p class="countdown">' + timeUntilText(appointment) + '</p>';
  }
  if (appointment.fee > 0) {
    html += '<p class="fee">נרשם חיוב על ביטול מאוחר: ₪' + appointment.fee + '</p>';
  }

  html += '</div><div class="appointment-side">' +
    '<span class="badge badge-' + appointment.status + '">' + STATUS_LABELS[appointment.status] + '</span>';

  if (appointment.status === "active") {
    html += '<button type="button" class="btn btn-danger cancel-btn" value="' + appointment.id + '">ביטול תור</button>';
  }
  return html + '</div></article>';
}

function renderAppointments() {
  var upcoming = [];
  var history = [];
  for (var appointment of USER_APPOINTMENTS) {
    if (appointment.status === "active") {
      upcoming.push(appointment);
    } else {
      history.push(appointment);
    }
  }
  sortAppointments(upcoming);
  sortAppointments(history);

  var upcomingHtml = "";
  for (var item of upcoming) {
    upcomingHtml += buildAppointmentCard(item);
  }
  if (upcomingHtml === "") {
    upcomingHtml = '<p class="empty">אין לך תורים עתידיים. <a href="booking.html">קביעת תור חדש</a></p>';
  }

  // בהיסטוריה מציגים את החדש ראשון, לכן עוברים על הרשימה מהסוף להתחלה
  var historyHtml = "";
  for (var i = history.length - 1; i >= 0; i--) {
    historyHtml += buildAppointmentCard(history[i]);
  }
  if (historyHtml === "") {
    historyHtml = '<p class="empty">עדיין אין היסטוריית תורים.</p>';
  }

  document.getElementById("upcoming-list").innerHTML = upcomingHtml;
  document.getElementById("history-list").innerHTML = historyHtml;
  document.getElementById("tab-upcoming").textContent = "תורים עתידיים (" + upcoming.length + ")";
  document.getElementById("tab-history").textContent = "היסטוריה (" + history.length + ")";
}

function showTab(tabName) {
  currentTab = tabName;
  if (tabName === "upcoming") {
    document.getElementById("upcoming-list").style.display = "block";
    document.getElementById("history-list").style.display = "none";
    document.getElementById("tab-upcoming").className = "tab active";
    document.getElementById("tab-history").className = "tab";
  } else {
    document.getElementById("upcoming-list").style.display = "none";
    document.getElementById("history-list").style.display = "block";
    document.getElementById("tab-upcoming").className = "tab";
    document.getElementById("tab-history").className = "tab active";
  }
}

/* ---------- ביטול תור ---------- */

function cancelAppointment(id) {
  var appointment = findAppointment(id);
  if (appointment === null || appointment.status !== "active") {
    return;
  }

  var isLate = hoursUntil(appointment) < FREE_CANCEL_HOURS;
  var question = "האם לבטל את התור?";
  if (isLate) {
    question = "התור מתחיל בעוד פחות מ-" + FREE_CANCEL_HOURS + " שעות. ביטול כעת יחייב בקנס של ₪" +
      LATE_CANCEL_FEE + ". האם לבטל בכל זאת?";
  }

  if (!confirm(question)) {
    return;                                   // המשתמש התחרט - שום דבר לא משתנה
  }

  appointment.status = "cancelled";
  if (isLate) {
    appointment.fee = LATE_CANCEL_FEE;
    showMessage("page-message", "התור בוטל. נרשם חיוב של ₪" + LATE_CANCEL_FEE +
      " על ביטול מאוחר. התור התפנה ללקוחות אחרים.", "error");
  } else {
    showMessage("page-message", "התור בוטל בהצלחה, ללא עלות.", "success");
  }
  saveUserAppointments();
  renderAppointments();
}

function onUpcomingClick(event) {
  if (event.target.className === "btn btn-danger cancel-btn") {
    cancelAppointment(Number(event.target.value));
  }
}

// העמוד מיועד למשתמשים מחוברים בלבד
if (requireLogin()) {
  renderAppointments();
  showTab("upcoming");
  document.getElementById("tab-upcoming").addEventListener("click", function () { showTab("upcoming"); });
  document.getElementById("tab-history").addEventListener("click", function () { showTab("history"); });
  document.getElementById("upcoming-list").addEventListener("click", onUpcomingClick);
}
