/*
  login.js – עמוד התחברות והרשמה, כולל ולידציה של כל שדה.
  שרת האימות יתחבר בחלק ג'; כאן הבדיקה מתבצעת מול DEMO_USERS בקובץ data.js.
  תלוי ב: common.js, data.js
*/

/* ================= החלפה בין לשוניות ================= */

function showAuthTab(tabName) {
  if (tabName === "login") {
    document.getElementById("login-section").style.display = "block";
    document.getElementById("register-section").style.display = "none";
    document.getElementById("tab-login").className = "tab active";
    document.getElementById("tab-register").className = "tab";
  } else {
    document.getElementById("login-section").style.display = "none";
    document.getElementById("register-section").style.display = "block";
    document.getElementById("tab-login").className = "tab";
    document.getElementById("tab-register").className = "tab active";
  }
}


/* ================= פונקציות בדיקה לכל שדה ================= */
/* כל פונקציה מחזירה הודעת שגיאה, או "" אם הערך תקין */

function checkFullName(value) {
  if (value.trim() === "") {
    return "יש להזין שם מלא.";
  }
  if (!isValidFullName(value)) {
    return "יש להזין שם פרטי ושם משפחה (ללא ספרות).";
  }
  return "";
}

function checkEmail(value) {
  if (value.trim() === "") {
    return "יש להזין כתובת דוא״ל.";
  }
  if (!isValidEmail(value.trim())) {
    return "כתובת הדוא״ל אינה תקינה (לדוגמה: name@example.com).";
  }
  return "";
}

function checkPhone(value) {
  if (value === "") {
    return "יש להזין מספר טלפון.";
  }
  if (!isValidPhone(value)) {
    return "מספר טלפון נייד צריך להכיל 10 ספרות ולהתחיל ב-05 (לדוגמה: 0501234567).";
  }
  return "";
}

function checkNewPassword(value) {
  if (value === "") {
    return "יש להזין סיסמה.";
  }
  if (!isValidPassword(value)) {
    return "הסיסמה חייבת להכיל לפחות 8 תווים, כולל אותיות באנגלית וספרות.";
  }
  return "";
}

function checkLoginPassword(value) {
  if (value === "") {
    return "יש להזין סיסמה.";
  }
  return "";
}

function checkPasswordConfirm(value) {
  if (value === "") {
    return "יש לחזור על הסיסמה.";
  }
  if (value !== document.getElementById("reg-password").value) {
    return "הסיסמאות אינן תואמות.";
  }
  return "";
}


/* ================= התחברות ================= */

function onLoginSubmit(event) {
  event.preventDefault();
  hideMessage("login-message");

  // בודקים את כל השדות (ולא עוצרים בשדה הראשון) כדי להציג את כל השגיאות יחד
  var emailOk = validateField("login-email", checkEmail);
  var passwordOk = validateField("login-password", checkLoginPassword);
  if (!emailOk || !passwordOk) {
    return;
  }

  var email = document.getElementById("login-email").value.trim();
  var password = document.getElementById("login-password").value;

  for (var user of DEMO_USERS) {
    if (user.email.toLowerCase() === email.toLowerCase() && user.password === password) {
      setLoggedIn(user.email);
      window.location.href = "index.html";
      return;
    }
  }

  // הודעה כללית בכוונה: לא חושפים אם האימייל קיים או שרק הסיסמה שגויה
  showMessage("login-message", "האימייל או הסיסמה שגויים. נסו שוב.", "error");
}


/* ================= הרשמה ================= */

function onRegisterSubmit(event) {
  event.preventDefault();
  hideMessage("register-message");

  var nameOk = validateField("reg-name", checkFullName);
  var emailOk = validateField("reg-email", checkEmail);
  var phoneOk = validateField("reg-phone", checkPhone);
  var passwordOk = validateField("reg-password", checkNewPassword);
  var confirmOk = validateField("reg-confirm", checkPasswordConfirm);
  if (!nameOk || !emailOk || !phoneOk || !passwordOk || !confirmOk) {
    showMessage("register-message", "יש לתקן את השדות המסומנים באדום.", "error");
    return;
  }

  var email = document.getElementById("reg-email").value.trim();

  // האם כבר קיים משתמש עם אותו אימייל?
  for (var user of DEMO_USERS) {
    if (user.email.toLowerCase() === email.toLowerCase()) {
      setFieldError("reg-email", "כבר קיים חשבון עם כתובת הדוא״ל הזו. אפשר להתחבר במקום.");
      showMessage("register-message", "ההרשמה לא הושלמה.", "error");
      return;
    }
  }

  DEMO_USERS.push({
    fullName: document.getElementById("reg-name").value.trim(),
    email: email,
    phone: document.getElementById("reg-phone").value,
    password: document.getElementById("reg-password").value
  });
  saveRegisteredUsers();

  // מעבירים את המשתמש ללשונית ההתחברות, עם האימייל כבר מוזן
  document.getElementById("register-form").reset();
  hideMessage("register-message");
  showAuthTab("login");
  // הרשמה מוצלחת מחברת את המשתמש החדש ומעבירה אותו לדף הבית
  setLoggedIn(email);
  window.location.href = "index.html";
}


/* ================= חיבור אירועים ================= */

document.getElementById("tab-login").addEventListener("click", function () { showAuthTab("login"); });
document.getElementById("tab-register").addEventListener("click", function () { showAuthTab("register"); });
document.getElementById("login-form").addEventListener("submit", onLoginSubmit);
document.getElementById("register-form").addEventListener("submit", onRegisterSubmit);

// ולידציה "חיה" כשעוזבים כל שדה
attachValidation("login-email", checkEmail);
attachValidation("login-password", checkLoginPassword);
attachValidation("reg-name", checkFullName);
attachValidation("reg-email", checkEmail);
attachValidation("reg-phone", checkPhone);
attachValidation("reg-password", checkNewPassword);
attachValidation("reg-confirm", checkPasswordConfirm);

showAuthTab("login");

// מי שכבר מחובר עובר ישר לדף הבית
if (isLoggedIn()) {
  window.location.href = "index.html";
}
