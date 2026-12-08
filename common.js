/*
  common.js – פונקציות עזר משותפות לכל עמודי האתר TRIM
  (תאריכים ושעות, הודעות שגיאה, פונקציות ולידציה)
*/

var DAY_NAMES = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
var DAY_SHORT = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];


/* ================= תאריכים ושעות ================= */

// מוסיף אפס מוביל למספר קטן מ-10: 5 -> "05"
function pad2(number) {
  if (number < 10) {
    return "0" + number;
  }
  return "" + number;
}

// אובייקט Date -> טקסט "2026-11-22" (לפי השעון המקומי, כמו הערך של input מסוג date)
function dateToString(date) {
  return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
}

// טקסט "2026-11-22" -> אובייקט Date בחצות של אותו יום
function stringToDate(text) {
  var year = Number(text.slice(0, 4));
  var month = Number(text.slice(5, 7));
  var day = Number(text.slice(8, 10));
  return new Date(year, month - 1, day);
}

// דקות מחצות -> "11:30"
function minutesToTime(minutes) {
  return pad2(Math.floor(minutes / 60)) + ":" + pad2(minutes % 60);
}

// "2026-11-22" -> "יום א׳, 22.11.2026"
function formatDateHe(text) {
  var date = stringToDate(text);
  return "יום " + DAY_SHORT[date.getDay()] + ", " + pad2(date.getDate()) + "." +
    pad2(date.getMonth() + 1) + "." + date.getFullYear();
}

// מחזיר אובייקט Date של מועד תחילת התור
function getAppointmentStart(appointment) {
  var date = stringToDate(appointment.date);
  date.setMinutes(appointment.start);   // מוסיף את הדקות מחצות (גם אם הן יותר מ-59)
  return date;
}

// כמה שעות נותרו עד התור (מספר עשרוני, שלילי אם התור כבר עבר)
function hoursUntil(appointment) {
  var diffMs = getAppointmentStart(appointment).getTime() - new Date().getTime();
  return diffMs / (1000 * 60 * 60);
}

// טקסט ידידותי: "בעוד 3 שעות" / "בעוד 5 ימים"
function timeUntilText(appointment) {
  var hours = hoursUntil(appointment);
  if (hours < 0) {
    return "התור כבר התחיל";
  }
  if (hours < 1) {
    return "בעוד פחות משעה";
  }
  if (hours < 24) {
    return "בעוד " + Math.floor(hours) + " שעות";
  }
  var days = Math.floor(hours / 24);
  if (days === 1) {
    return "בעוד יום אחד";
  }
  return "בעוד " + days + " ימים";
}

// ממיין רשימת תורים מהמוקדם למאוחר (מיון בועות פשוט)
function sortAppointments(list) {
  for (var i = 0; i < list.length; i++) {
    for (var j = 0; j < list.length - 1 - i; j++) {
      var timeA = getAppointmentStart(list[j]).getTime();
      var timeB = getAppointmentStart(list[j + 1]).getTime();
      if (timeA > timeB) {
        var temp = list[j];
        list[j] = list[j + 1];
        list[j + 1] = temp;
      }
    }
  }
  return list;
}


/* ================= הודעות למשתמש ================= */

// מציג טקסט שגיאה בתוך אלמנט (למשל <p class="field-error">)
function showError(boxId, message) {
  document.getElementById(boxId).textContent = message;
}

function clearError(boxId) {
  document.getElementById(boxId).textContent = "";
}

// שגיאה מתחת לשדה קלט + סימון השדה באדום (aria-invalid="true" מעוצב ב-CSS)
function setFieldError(fieldId, message) {
  showError(fieldId + "-error", message);
  document.getElementById(fieldId).setAttribute("aria-invalid", "true");
}

function clearFieldError(fieldId) {
  clearError(fieldId + "-error");
  document.getElementById(fieldId).setAttribute("aria-invalid", "false");
}

// מציג הודעה גדולה: type הוא "success" או "error"
function showMessage(boxId, text, type) {
  var box = document.getElementById(boxId);
  box.textContent = text;
  box.className = "message " + type;
  box.style.display = "block";
}

function hideMessage(boxId) {
  document.getElementById(boxId).style.display = "none";
}


/* ================= ולידציה ================= */
/* כל פונקציה מחזירה true אם הקלט תקין ו-false אחרת */

// האם הטקסט מורכב ספרות בלבד
function isDigits(text) {
  if (text.length === 0) {
    return false;
  }
  for (var ch of text) {
    if (ch < "0" || ch > "9") {
      return false;
    }
  }
  return true;
}

// שם מלא: לפחות שתי מילים, כל מילה לפחות 2 תווים, בלי ספרות
function isValidFullName(name) {
  var parts = name.trim().split(" ");
  var words = 0;
  for (var part of parts) {
    if (part === "") {
      continue;                 // רווחים כפולים
    }
    if (part.length < 2) {
      return false;
    }
    words++;
  }
  for (var ch of name) {
    if (ch >= "0" && ch <= "9") {
      return false;
    }
  }
  return words >= 2;
}

// דוא״ל: ללא רווחים, @ אחד, טקסט לפניו, ונקודה (שאינה האחרונה) אחריו
function isValidEmail(email) {
  if (email.includes(" ")) {
    return false;
  }
  var atPosition = email.indexOf("@");
  if (atPosition < 1 || atPosition !== email.lastIndexOf("@")) {
    return false;
  }
  var domain = email.slice(atPosition + 1);
  var dotPosition = domain.indexOf(".");
  return dotPosition > 0 && dotPosition < domain.length - 1;
}

// טלפון נייד ישראלי: 10 ספרות שמתחילות ב-05
function isValidPhone(phone) {
  return phone.length === 10 && isDigits(phone) && phone.slice(0, 2) === "05";
}

// סיסמה: לפחות 8 תווים, הכוללים אות לועזית וספרה
function isValidPassword(password) {
  var hasLetter = false;
  var hasDigit = false;
  for (var ch of password) {
    if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z")) {
      hasLetter = true;
    }
    if (ch >= "0" && ch <= "9") {
      hasDigit = true;
    }
  }
  return password.length >= 8 && hasLetter && hasDigit;
}

/*
  מחברת בדיקה לשדה:
  - כשהמשתמש עוזב את השדה (blur) מריצים את checkFunction ומציגים שגיאה אם צריך.
  - בזמן הקלדה (input) בודקים מחדש רק שדה שמסומן כשגוי, כדי שהשגיאה תיעלם ברגע שהתיקון נכון.
    (כך ההודעה לא "קופצת" ומזיזה את הכפתורים בדיוק כשהמשתמש לוחץ עליהם.)
  checkFunction מקבלת את ערך השדה ומחזירה הודעת שגיאה, או "" אם הכול תקין.
  הפונקציה נפרדת כדי שכל שדה "יזכור" את ה-fieldId וה-checkFunction שלו.
*/
function attachValidation(fieldId, checkFunction) {
  var field = document.getElementById(fieldId);
  field.addEventListener("blur", function () {
    validateField(fieldId, checkFunction);
  });
  field.addEventListener("input", function () {
    if (field.getAttribute("aria-invalid") === "true") {
      validateField(fieldId, checkFunction);
    }
  });
}

// בודקת שדה אחד, מציגה/מנקה שגיאה ומחזירה true אם השדה תקין
function validateField(fieldId, checkFunction) {
  var value = document.getElementById(fieldId).value;
  var error = checkFunction(value);
  if (error !== "") {
    setFieldError(fieldId, error);
    return false;
  }
  clearFieldError(fieldId);
  return true;
}


/* ================= מצב התחברות ================= */
/*
  מי שהתחבר נשמר ב-localStorage (נשאר גם אחרי סגירת הדפדפן, עד ההתנתקות).
  שומרים רק את כתובת הדוא״ל; שאר פרטי המשתמש נשלפים מ-DEMO_USERS לפי הדוא״ל.
*/
var LOGIN_KEY = "trimLoggedInEmail";

// כתובת הדוא״ל של המשתמש המחובר, או "" אם אף אחד לא מחובר
function getLoggedInEmail() {
  var email = localStorage.getItem(LOGIN_KEY);
  if (email === null) {
    return "";
  }
  return email;
}

function setLoggedIn(email) {
  localStorage.setItem(LOGIN_KEY, email);
}

function isLoggedIn() {
  return getLoggedInEmail() !== "";
}

// התנתקות: מוחקים את המשתמש המחובר וחוזרים למסך ההתחברות
function logout() {
  localStorage.removeItem(LOGIN_KEY);
  window.location.href = "login.html";
}

// מסך ההתחברות הוא המסך הראשון: מי שלא מחובר מועבר אליו מכל עמוד אחר.
// מחזיר true אם המשתמש מחובר (ואפשר להמשיך להפעיל את העמוד).
function requireLogin() {
  if (isLoggedIn()) {
    return true;
  }
  window.location.href = "login.html";
  return false;
}

// בכל עמוד חוץ מ-login.html נדרשת התחברות
if (!window.location.pathname.endsWith("login.html")) {
  requireLogin();
}
