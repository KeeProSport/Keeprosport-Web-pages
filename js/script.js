const app = document.getElementById("app");
const screens = document.querySelectorAll(".screen");
const byId = (id) => document.getElementById(id);

// NAVIGATION
function showScreen() {
  const requested = location.hash.slice(1);
  const target = [...screens].find((s) => s.id === requested) || screens[0];

  screens.forEach((s) => s.classList.toggle("active", s === target));
  app.classList.toggle("full", target.id === "success" || target.id === "done");
  byId("generalList").hidden = target.id === "verify";
  byId("secureList").hidden = target.id !== "verify";

  window.scrollTo(0, 0);
  target.querySelector("h1").focus({ preventScroll: true });
}

function goTo(id) {
  location.hash = id;
}

window.addEventListener("hashchange", showScreen);

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => goTo(button.dataset.go));
});

// MISSING IMAGES FALLBACK
document.querySelectorAll("img").forEach((img) => {
  const markBroken = () => img.parentElement.classList.add("broken");
  img.addEventListener("error", markBroken);
  if (img.complete && img.naturalWidth === 0) markBroken();
});

// SCREEN 1: SIMULATED SOCIAL SIGN-UP
document.querySelectorAll("[data-provider]").forEach((button) => {
  button.addEventListener("click", () => {
    alert(`Demo: ${button.dataset.provider} sign-in is simulated.`);
    goTo("role");
  });
});

// SCREEN 2: LOGIN FORM
byId("eye").addEventListener("click", () => {
  const input = byId("password");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  byId("eye").setAttribute("aria-pressed", String(show));
  byId("eye").setAttribute("aria-label", show ? "Hide password" : "Show password");
});

byId("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const error = event.target.querySelector(".error");
  error.textContent = "";

  if (!byId("email").validity.valid) {
    error.textContent = "Enter a valid email address.";
  } else if (byId("password").value.length < 8) {
    error.textContent = "Password needs at least 8 characters.";
  } else if (!byId("terms").checked) {
    error.textContent = "Please accept the terms below.";
  } else {
    byId("password").value = "";
    goTo("role");
  }
});

// SCREEN 3: ROLE CARDS
const roles = document.querySelectorAll(".role");

roles.forEach((card) => {
  card.addEventListener("click", () => {
    roles.forEach((other) => {
      other.classList.toggle("selected", other === card);
      other.setAttribute("aria-pressed", String(other === card));
    });
    byId("roleError").textContent = "";
  });
});

byId("roleNext").addEventListener("click", () => {
  if (document.querySelector(".role.selected")) goTo("sport");
  else byId("roleError").textContent = "Select a role to continue.";
});

// SCREEN 4: PREFERRED SPORT INPUT

byId("sportInput").addEventListener("input", () => {
    byId("sportError").textContent = "";
});

byId("sportNext").addEventListener("click", () => {
    const sport = byId("sportInput").value.trim();

    if (sport.length > 0) {
        byId("sportError").textContent = "";
        goTo("about");
    } else {
        byId("sportError").textContent =
            "Please enter at least one preferred sport.";
    }
});


// SCREEN 5: PHOTO AND FORM
let photoURL = "";

byId("photoInput").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const error = document.querySelector("#aboutForm .error");

  if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 5 * 1024 * 1024) {
    error.textContent = "Choose a JPG or PNG up to 5 MB.";
    event.target.value = "";
    return;
  }

  if (photoURL) URL.revokeObjectURL(photoURL);
  photoURL = URL.createObjectURL(file);
  byId("avatar").style.backgroundImage = `url("${photoURL}")`;
  error.textContent = "";
});

function isRealPastDate(text) {
  const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const [, day, month, year] = match.map(Number);
  const date = new Date(year, month - 1, day);
  return year >= 1900 && date < new Date() &&
    date.getDate() === day && date.getMonth() === month - 1;
}

// Date of birth:automatic slash formatting
byId("dob").addEventListener("input", (event) => {
  let value = event.target.value.replace(/\D/g, "");

  if (value.length > 2) {
    value = value.slice(0, 2) + "/" + value.slice(2);
  }

  if (value.length > 5) {
    value = value.slice(0, 5) + "/" + value.slice(5, 9);
  }

  event.target.value = value;
});

byId("aboutForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const error = event.target.querySelector(".error");
  error.textContent = "";

  if (!byId("fullName").value.trim() || !byId("location").value.trim()) {
    error.textContent = "Enter your name and location.";
  } else if (!isRealPastDate(byId("dob").value)) {
    error.textContent = "Enter your birth date as DD/MM/YYYY.";
  } else {
    goTo("verify");
  }
});

// SCREEN 6: SIMULATED VERIFICATION
const completed = new Set();

function setStep(button, key, done) {
  if (done) completed.add(key);
  else completed.delete(key);
  button.textContent = done ? "Done ✓" : "Start";
  button.closest(".step").classList.toggle("complete", done);
  byId("verifyError").textContent = "";
}

document.querySelectorAll("[data-file]").forEach((button) => {
  const input = byId(button.dataset.file);
  button.addEventListener("click", () => input.click());
  input.addEventListener("change", () => setStep(button, input.id, input.files.length > 0));
});

byId("detailsStart").addEventListener("click", () => {
  const panel = byId("detailsPanel");
  panel.hidden = !panel.hidden;
  byId("detailsStart").setAttribute("aria-expanded", String(!panel.hidden));
});

byId("detailsSave").addEventListener("click", () => {
  const filled = byId("address").value.trim() !== "";
  setStep(byId("detailsStart"), "details", filled);
  if (filled) byId("detailsPanel").hidden = true;
  else byId("verifyError").textContent = "Enter a sample address.";
});

byId("submitVerify").addEventListener("click", () => {
  if (completed.size === 3) goTo("success");
  else byId("verifyError").textContent = "Complete all three steps, or skip for now.";
});

// SCREEN 7 AND 8: CONFETTI
// [LEFT %, TOP px, COLOUR, ROTATION]
const pieces = [
  [14,67,"#f40d0d",-45], [34,53,"#ffb70a",-45], [58,30,"#f40d0d",-45],
  [80,50,"#1ed337",30],  [2,136,"#ffb70a",90],  [48,102,"#7532d6",30],
  [68,88,"#ffb70a",30],  [93,104,"#f40d0d",-45],[24,153,"#1ed337",30],
  [74,148,"#1ed337",30], [94,184,"#ffb70a",90], [4,245,"#7532d6",-45],
  [21,237,"#f40d0d",5],  [80,238,"#7532d6",-45],[90,253,"#7532d6",-45]
];

document.querySelectorAll(".confetti").forEach((box) => {
  pieces.forEach(([left, top, colour, angle]) => {
    const piece = document.createElement("i");
    piece.style.cssText =
      `left:${left}%;top:${top}px;background:${colour};transform:rotate(${angle}deg)`;
    box.appendChild(piece);
  });
});

// FINAL SCREEN: FEED BUTTON AND RESTART
byId("feedButton").addEventListener("click", () => {
  
  localStorage.setItem("keeOnboarded", "true");

  window.location.href = "pages/home.html";
});

byId("restart").addEventListener("click", () => {
  // Reloading the first screen clears every form
  location.href = location.pathname;
});

showScreen();
