/*
  home.js – מסך הבית: הודעות מהספרה (אפשר לסגור) והתור הקרוב של הלקוח.
  תלוי ב: common.js, data.js
*/

/* ---------- הודעות מהספרה ---------- */

// סוגר הודעה אחת, ואם לא נשארו הודעות מציג "אין הודעות חדשות"
function closeNotice(noticeId) {
  document.getElementById(noticeId).style.display = "none";

  var notices = document.getElementsByClassName("notice");
  var visibleCount = 0;
  for (var notice of notices) {
    if (notice.style.display !== "none") {
      visibleCount++;
    }
  }
  if (visibleCount === 0) {
    document.getElementById("no-notices").style.display = "block";
  }
}

// כל כפתורי ה-X חולקים מאזין אחד: ה-value של הכפתור הוא ה-id של ההודעה
function onNoticeAreaClick(event) {
  if (event.target.className === "notice-close") {
    closeNotice(event.target.value);
  }
}

/* ---------- התור הקרוב ---------- */

function renderNextAppointment() {
  var box = document.getElementById("next-appointment");

  // אוספים את התורים הפעילים וממיינים לפי מועד
  var active = [];
  for (var appointment of USER_APPOINTMENTS) {
    if (appointment.status === "active") {
      active.push(appointment);
    }
  }
  sortAppointments(active);

  if (active.length === 0) {
    box.innerHTML = '<p>אין לך תורים עתידיים כרגע.</p>';
    return;
  }

  var next = active[0];
  var barber = findBarber(next.barberId);
  var service = findService(barber, next.serviceId);

  box.innerHTML = '<span class="avatar">' + barber.name.slice(0, 1) + '</span>' +
    '<div class="next-info">' +
    '<h3>' + service.name + ' · ' + barber.name + '</h3>' +
    '<p>' + formatDateHe(next.date) + ' · ' + minutesToTime(next.start) + '</p>' +
    '<p class="countdown">' + timeUntilText(next) + '</p>' +
    '</div>' +
    '<a class="btn btn-outline" href="appointments.html">לניהול התור</a>';
}

/* ---------- ברכה: כללית לאורח, אישית למי שהתחבר ---------- */

function showWelcome() {
  if (isLoggedIn()) {
    var user = findUserByEmail(getLoggedInEmail());
    var firstName = user.fullName.split(" ")[0];
    // ברכה זהה לכולם: בטופס ההרשמה אין שדה מגדר
    document.getElementById("greeting").textContent = "שלום, " + firstName;
  }
}

showWelcome();
document.getElementById("notice-area").addEventListener("click", onNoticeAreaClick);
renderNextAppointment();
