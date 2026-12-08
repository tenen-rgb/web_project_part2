/*
  barbers.js – עמוד "הצוות והשירותים":
  כרטיסי ספרים עם הצגה/הסתרה של שעות עבודה, וטבלת שירותים עם סינון לפי ספר וחיפוש טקסט.
  תלוי ב: common.js, data.js
*/

/* ---------- כרטיסי הספרים ---------- */

// בונה רשימת HTML של שעות העבודה של ספר, יום ביומו
function buildHoursList(barber) {
  var html = "<ul>";
  for (var day = 0; day < 7; day++) {
    var hours = barber.hours[day];
    if (hours === undefined) {
      html += "<li><span>יום " + DAY_SHORT[day] + "</span><span>סגור</span></li>";
    } else {
      // dir="ltr" כדי ששעת ההתחלה תופיע לפני שעת הסיום (09:00–15:00)
      html += "<li><span>יום " + DAY_SHORT[day] + '</span><span dir="ltr">' + pad2(hours[0]) + ":00–" + pad2(hours[1]) + ":00</span></li>";
    }
  }
  return html + "</ul>";
}

function renderTeam() {
  var html = "";
  for (var barber of BARBERS) {
    html += '<article class="card barber-card">' +
      '<span class="avatar avatar-large">' + barber.name.slice(0, 1) + '</span>' +
      '<h3>' + barber.name + '</h3>' +
      '<p class="muted">' + barber.title + '</p>' +
      '<p class="barber-about">' + barber.about + '</p>' +
      '<button type="button" class="btn btn-outline hours-toggle" value="' + barber.id + '">הצגת שעות עבודה</button>' +
      '<div class="hours-list" id="hours-' + barber.id + '">' + buildHoursList(barber) + '</div>' +
      '</article>';
  }
  document.getElementById("team-grid").innerHTML = html;
}

// מציג/מסתיר את שעות העבודה ומחליף את טקסט הכפתור
function onTeamClick(event) {
  if (event.target.className !== "btn btn-outline hours-toggle") {
    return;
  }
  var box = document.getElementById("hours-" + event.target.value);
  if (box.style.display === "block") {
    box.style.display = "none";
    event.target.textContent = "הצגת שעות עבודה";
  } else {
    box.style.display = "block";
    event.target.textContent = "הסתרת שעות עבודה";
  }
}


/* ---------- טבלת השירותים והמחירים ---------- */

// שמות הספרים ברשימת הסינון נוספים מתוך נתוני הדמה
function fillBarberFilter() {
  var select = document.getElementById("filter-barber");
  for (var barber of BARBERS) {
    var option = document.createElement("option");
    option.value = barber.id;
    option.textContent = barber.name;
    select.appendChild(option);
  }
}


function renderServicesTable() {
  var barberFilter = document.getElementById("filter-barber").value;       // "all" או id של ספר
  var searchText = document.getElementById("filter-search").value.trim();

  var rows = "";
  var count = 0;
  for (var barber of BARBERS) {
    if (barberFilter !== "all" && barber.id !== barberFilter) {
      continue;
    }
    for (var service of barber.services) {
      if (searchText !== "" && !service.name.includes(searchText)) {
        continue;
      }
      rows += "<tr><td>" + service.name + "</td><td>" + barber.name + "</td><td>" +
        service.duration + " דק׳</td><td>₪" + service.price + "</td></tr>";
      count++;
    }
  }

  document.getElementById("services-body").innerHTML = rows;

  if (count === 0) {
    document.getElementById("services-count").textContent = "לא נמצאו שירותים שמתאימים לסינון.";
    document.getElementById("services-table").style.display = "none";
  } else {
    document.getElementById("services-count").textContent = "מוצגים " + count + " שירותים.";
    document.getElementById("services-table").style.display = "table";
  }
}

renderTeam();
renderServicesTable();
document.getElementById("team-grid").addEventListener("click", onTeamClick);
fillBarberFilter();
document.getElementById("filter-barber").addEventListener("change", renderServicesTable);
document.getElementById("filter-search").addEventListener("input", renderServicesTable);
