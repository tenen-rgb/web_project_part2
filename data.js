/*
  data.js – נתוני דמה (במקום שרת ובסיס נתונים).
  בחלק ג' הנתונים האלה יגיעו מהשרת. כאן הם משמשים כדי לדמות את התנהגות המערכת.
  חשוב: הקובץ נטען אחרי common.js כי הוא משתמש בפונקציות התאריכים שלו.
*/

/* ---------- חוקי העסק (מהאפיון בחלק א') ---------- */
var MAX_DAYS_AHEAD = 30;       // אפשר להזמין תור עד חודש קדימה
var FREE_CANCEL_HOURS = 6;     // ביטול ללא קנס עד 6 שעות לפני התור
var LATE_CANCEL_FEE = 50;      // קנס על ביטול מאוחר (בשקלים)
var SLOT_STEP = 30;            // הפרש בדקות בין שעות התחלה אפשריות

/*
  הספרים. hours: מפתח = מספר היום בשבוע (0 = ראשון ... 6 = שבת)
  והערך = [שעת פתיחה, שעת סגירה]. יום שאין לו מפתח = הספר לא עובד באותו יום.
*/
var BARBERS = [
  {
    id: "daniel",
    name: "דניאל",
    title: "ספר בכיר",
    about: "מתמחה בתספורות קלאסיות ובעיצוב זקן.",
    hours: { 0: [9, 19], 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [8, 14] },
    services: [
      { id: "haircut", name: "תספורת גברים", duration: 30, price: 80 },
      { id: "combo", name: "תספורת וזקן", duration: 45, price: 120 },
      { id: "beard", name: "עיצוב זקן", duration: 20, price: 60 },
      { id: "wash", name: "חפיפת שיער", duration: 15, price: 40 },
      { id: "color", name: "צביעת שיער", duration: 60, price: 150 }
    ]
  },
  {
    id: "itay",
    name: "איתי",
    title: "ספר",
    about: "תספורות מודרניות, פייד וטקסטורות.",
    hours: { 0: [10, 20], 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [9, 14] },
    services: [
      { id: "haircut", name: "תספורת גברים", duration: 30, price: 70 },
      { id: "combo", name: "תספורת וזקן", duration: 45, price: 110 },
      { id: "beard", name: "עיצוב זקן", duration: 20, price: 50 },
      { id: "kids", name: "תספורת ילדים", duration: 25, price: 60 },
      { id: "wash", name: "חפיפת שיער", duration: 15, price: 35 }
    ]
  },
  {
    id: "roei",
    name: "רועי",
    title: "ספר ומעצב שיער",
    about: "שיער מתולתל, צבע ועבודת מספריים.",
    hours: { 0: [9, 15], 1: [9, 15], 2: [9, 15], 3: [12, 20], 4: [12, 20] },
    services: [
      { id: "haircut", name: "תספורת גברים", duration: 40, price: 90 },
      { id: "combo", name: "תספורת וזקן", duration: 55, price: 130 },
      { id: "beard", name: "עיצוב זקן", duration: 25, price: 60 },
      { id: "color", name: "צביעת שיער", duration: 70, price: 160 }
    ]
  }
];

/* ---------- פונקציות חיפוש ---------- */

function findBarber(barberId) {
  for (var barber of BARBERS) {
    if (barber.id === barberId) {
      return barber;
    }
  }
  return null;
}

function findService(barber, serviceId) {
  for (var service of barber.services) {
    if (service.id === serviceId) {
      return service;
    }
  }
  return null;
}


/* ---------- התורים של הלקוח המחובר (דוד) ---------- */
/*
  status: "active" = תור עתידי, "done" = בוצע, "cancelled" = בוטל.
  start = דקות מחצות (11:30 = 690). fee = קנס ביטול שנרשם (אם היה).
  התאריכים מחושבים ביחס להיום כדי שהדמו יעבוד בכל יום.
*/
var nextAppointmentId = 100;

function createAppointment(barberId, serviceId, date, start, status) {
  nextAppointmentId++;
  return {
    id: nextAppointmentId,
    barberId: barberId,
    serviceId: serviceId,
    date: date,
    start: start,
    status: status,
    fee: 0,
    notes: ""
  };
}

// התאריך (כטקסט) של "היום + daysFromToday"
function dayFromToday(daysFromToday) {
  var today = new Date();
  return dateToString(new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysFromToday));
}

function buildUserAppointments() {
  var list = [];

  // תור שמתחיל בעוד כ-4 שעות (מעוגל לחצי שעה) - מאפשר להדגים את כלל "ביטול פחות מ-6 שעות"
  var soon = new Date();
  soon.setMinutes(soon.getMinutes() + 240);
  soon.setMinutes(soon.getMinutes() + (30 - soon.getMinutes() % 30) % 30);
  list.push(createAppointment("daniel", "haircut", dateToString(soon),
    soon.getHours() * 60 + soon.getMinutes(), "active"));

  list.push(createAppointment("itay", "combo", dayFromToday(4), 10 * 60 + 30, "active"));
  list.push(createAppointment("roei", "beard", dayFromToday(12), 13 * 60, "active"));

  list.push(createAppointment("daniel", "haircut", dayFromToday(-9), 17 * 60, "done"));
  list.push(createAppointment("itay", "beard", dayFromToday(-25), 11 * 60, "done"));

  list.push(createAppointment("roei", "color", dayFromToday(-14), 14 * 60, "cancelled"));

  return list;
}

var USER_APPOINTMENTS = buildUserAppointments();


/* ---------- תורים תפוסים של לקוחות אחרים ---------- */
/*
  בונים לכל ספר ולכל יום כמה תורים "תפוסים" בצורה קבועה (לא אקראית)
  כדי שהמערכת תוכל להציג רק שעות פנויות ולדמות חפיפות.
*/
function buildBookedList() {
  var list = [];
  for (var dayIndex = 0; dayIndex <= MAX_DAYS_AHEAD; dayIndex++) {
    var dateText = dayFromToday(dayIndex);
    for (var b = 0; b < BARBERS.length; b++) {
      for (var k = 0; k < 3; k++) {
        var duration = 30;
        if ((k + b) % 2 === 0) {
          duration = 60;
        }
        list.push({
          barberId: BARBERS[b].id,
          date: dateText,
          start: 9 * 60 + ((dayIndex * 7 + b * 5 + k * 11) % 20) * SLOT_STEP,
          duration: duration
        });
      }
    }
  }
  return list;
}

var BOOKED = buildBookedList();


/* ---------- בדיקת זמינות (מדמה את בדיקת השרת מול בסיס הנתונים) ---------- */
/*
  מחזירה:
   "free"        - אפשר להזמין
   "barber_busy" - הספר תפוס בטווח הזה
   "user_busy"   - ללקוח כבר יש תור אחר החופף לטווח הזה
  שני טווחים חופפים אם ההתחלה של כל אחד קטנה מהסוף של השני.
*/
function getSlotStatus(barberId, dateText, start, duration) {
  var end = start + duration;

  for (var booked of BOOKED) {
    if (booked.barberId === barberId && booked.date === dateText &&
        start < booked.start + booked.duration && end > booked.start) {
      return "barber_busy";
    }
  }

  for (var appointment of USER_APPOINTMENTS) {
    if (appointment.status === "active" && appointment.date === dateText) {
      var barber = findBarber(appointment.barberId);
      var service = findService(barber, appointment.serviceId);
      if (start < appointment.start + service.duration && end > appointment.start) {
        if (appointment.barberId === barberId) {
          return "barber_busy";
        }
        return "user_busy";
      }
    }
  }

  return "free";
}


/* ---------- משתמשים רשומים (דמה) ---------- */
var DEMO_USERS = [
  { fullName: "דוד לוי", gender: "male", email: "david@example.com", phone: "0501234567", password: "Trim1234" }
];

/*
  משתמשים שנרשמו באתר נשמרים ב-localStorage, כדי שלא ייעלמו במעבר בין עמודים.
  (בחלק ג' כל זה יוחלף בשמירה בשרת ובמסד נתונים.)
*/
var REGISTERED_KEY = "trimRegisteredUsers";

function saveRegisteredUsers() {
  var registered = [];
  for (var i = 1; i < DEMO_USERS.length; i++) {   // מדלגים על דוד (איבר 0), שקיים תמיד
    registered.push(DEMO_USERS[i]);
  }
  localStorage.setItem(REGISTERED_KEY, JSON.stringify(registered));
}

var savedUsersText = localStorage.getItem(REGISTERED_KEY);
if (savedUsersText !== null) {
  var savedUsers = JSON.parse(savedUsersText);
  for (var savedUser of savedUsers) {
    DEMO_USERS.push(savedUser);
  }
}

// מחזיר את המשתמש הרשום לפי כתובת דוא״ל, או null אם לא נמצא
function findUserByEmail(email) {
  for (var user of DEMO_USERS) {
    if (user.email === email) {
      return user;
    }
  }
  return null;
}

/*
  התורים שמוגדרים למעלה שייכים ללקוח הדמה דוד לוי בלבד.
  מי שלא מחובר, או משתמש אחר שנרשם, מתחיל ללא תורים.
  תורים חדשים וביטולים נשמרים ב-localStorage לכל משתמש, כדי שיופיעו גם אחרי מעבר בין עמודים.
  (בחלק ג' השמירה תהיה בשרת ובמסד נתונים.)
*/
var currentUserEmail = getLoggedInEmail();

if (currentUserEmail !== "david@example.com") {
  USER_APPOINTMENTS = [];
}

function saveUserAppointments() {
  if (currentUserEmail !== "") {
    localStorage.setItem("trimAppointments_" + currentUserEmail, JSON.stringify(USER_APPOINTMENTS));
  }
}

// טוענת מחדש את התורים של המשתמש המחובר מהאחסון (אם נשמרו שם).
// נקראת בטעינת העמוד, וגם לפני אישור הזמנה – כדי לראות שינויים שנעשו בלשונית אחרת.
function loadUserAppointments() {
  if (currentUserEmail === "") {
    return;
  }
  var savedAppointmentsText = localStorage.getItem("trimAppointments_" + currentUserEmail);
  if (savedAppointmentsText !== null) {
    USER_APPOINTMENTS = JSON.parse(savedAppointmentsText);
    // ממשיכים את מספור התורים מהמספר הגבוה ביותר, כדי שלא יהיו שני תורים עם אותו מזהה
    for (var savedAppointment of USER_APPOINTMENTS) {
      if (savedAppointment.id > nextAppointmentId) {
        nextAppointmentId = savedAppointment.id;
      }
    }
  }
}

loadUserAppointments();


/* ---------- איפוס נתוני הדמה ---------- */
// להרצה מהקונסולה (F12): מוחק משתמשים, תורים והתחברות שנשמרו, ואז מרעננים את העמוד
function resetDemoData() {
  var keys = [];
  for (var i = 0; i < localStorage.length; i++) {
    var key = localStorage.key(i);
    if (key.indexOf("trim") === 0) {
      keys.push(key);
    }
  }
  for (var k of keys) {
    localStorage.removeItem(k);
  }
  console.log("נתוני הדמה אופסו. רעננו את העמוד.");
}
