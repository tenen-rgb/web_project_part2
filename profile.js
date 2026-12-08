/*
  profile.js – עמוד הפרופיל: פרטי המשתמש המחובר, מספר התורים העתידיים,
  חיובים על ביטולים מאוחרים, והתנתקות.
  תלוי ב: common.js, data.js
*/

function renderProfile() {
  var user = findUserByEmail(getLoggedInEmail());
  if (user === null) {
    // משתמש שנשמר כמחובר אבל כבר לא קיים (למשל אחרי איפוס נתונים)
    logout();
    return;
  }

  document.getElementById("profile-avatar").className = "avatar avatar-large";
  document.getElementById("profile-avatar").textContent = user.fullName.slice(0, 1);
  document.getElementById("profile-name").textContent = user.fullName;
  document.getElementById("profile-email").textContent = user.email;
  document.getElementById("profile-phone").textContent = user.phone;

  // סופרים תורים עתידיים פעילים, וסוכמים חיובים על ביטולים מאוחרים
  var upcoming = 0;
  var fees = 0;
  for (var appointment of USER_APPOINTMENTS) {
    if (appointment.status === "active") {
      upcoming++;
    }
    if (appointment.fee > 0) {
      fees += appointment.fee;
    }
  }
  document.getElementById("profile-upcoming").textContent = upcoming;

  if (fees > 0) {
    showMessage("profile-fees", "יש חיוב על ביטולים מאוחרים: ₪" + fees, "error");
  }
}

if (requireLogin()) {
  renderProfile();
  document.getElementById("logout-btn").addEventListener("click", logout);
}
