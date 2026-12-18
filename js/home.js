"use strict";

// 1. SAMPLE DATA (no backend yet)
const stories = [
  { initials: "ST", name: "StarBoy",    color: "violet" },
  { initials: "RU", name: "Ruthie",     color: "pink"   },
  { initials: "CO", name: "Coach_Mike", color: "cyan"   },
  { initials: "FO", name: "FootballQ",  color: "orange" },
  { initials: "KP", name: "KEE_Pro",    color: "lime"   }
];

const comments = [];

const people = [
  { id: "CM", name: "Coach Mike", color: "cyan"   },
  { id: "SB", name: "StarBoy",    color: "orange" },
  { id: "R",  name: "Ruthie",     color: "pink"   },
  { id: "FQ", name: "FootballQ",  color: "lime"   },
  { id: "TS", name: "Scout",      color: "violet" },
  { id: "OW", name: "Ola",        color: "pink"   }
];
const selectedPeople = new Set(["CM", "R"]);        
const photoColors = ["violet", "orange", "cyan", "lime", "violet", "orange", "cyan", "lime"];
let pickedPhotos = [0, 3, 5];                        

const state = {
  likes: 12500, liked: false,
  saves: 2100,  saved: false,
  shares: 342,
  commentsTotal: 0,
  following: false
};
let storyIndex = 0;
let peopleFilter = "";                               // what the user typed in "Search people"


//  2. HELPERS 
const $  = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const isMobile = () => window.matchMedia("(max-width: 767px)").matches;

// 12500 -> "12.5K"
function formatCount(n) {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(".0", "") + "K" : String(n);
}
// Updates every element showing a count, e.g. data-count="likes"
function setCount(name, value) {
  $$(`[data-count="${name}"]`).forEach(el => (el.textContent = formatCount(value)));
}

const feedView        = $("#feedView");
const liveView        = $("#liveView");
const commentsPanel   = $("#commentsPanel");
const commentsScrim   = $("#commentsScrim");
const shareOverlay    = $("#shareOverlay");
const createOverlay   = $("#createOverlay");
const storyOverlay    = $("#storyOverlay");
const addStoryOverlay = $("#addStoryOverlay");

//  3. RENDERING (building HTML from data)
function renderStories() {
  const html =
    `<button class="story" data-action="add-story">
       <span class="story-ring story-ring--add">+</span><small>Add</small>
     </button>` +
    stories.map((s, i) => `
      <button class="story" data-action="open-story" data-index="${i}">
        <span class="story-ring"><span class="avatar avatar--${s.color}">${s.initials}</span></span>
        <small>${s.name}</small>
      </button>`).join("");
 
  $$("[data-stories]").forEach(box => (box.innerHTML = html));
}

function renderComments() {
  $("#commentList").innerHTML = comments.map((c, i) => `
    <li class="comment">
      <span class="avatar avatar--${c.color}">${c.initials}</span>
      <div>
        ${c.pinned ? `<span class="pinned">Pinned by DavidKing</span>` : ""}
        <div class="comment-name">${c.name}
          ${c.role ? `<small class="role-${c.role}">${c.role}</small>` : ""}
          <span class="comment-time">${c.time}</span>
        </div>
        <p>${c.text}</p>
        <div class="comment-meta">
          <button class="comment-like ${c.liked ? "is-active" : ""}" data-action="like-comment" data-index="${i}">
            <svg class="icon"><use href="#i-heart"/></svg>${c.likes}
          </button>
          <button class="comment-reply">Reply</button>
        </div>
      </div>
      <button class="comment-more" aria-label="More options">•</button>
    </li>`).join("");
}

function renderPeople() {
 
  const visible = people.filter(p => p.name.toLowerCase().includes(peopleFilter));
  $("#sharePeople").innerHTML = visible.map(p => `
    <li>
      <button class="person ${selectedPeople.has(p.id) ? "is-selected" : ""}" data-action="toggle-person" data-id="${p.id}">
        <span class="avatar avatar--${p.color}">${p.id}</span>
        <i class="check">✓</i>
        <span>${p.name}</span>
      </button>
    </li>`).join("");
  updateSendButton();
}

function updateSendButton() {
  const n = selectedPeople.size;
  const btn = $("#sendBtn");
  btn.disabled = n === 0;
  btn.textContent = n === 0 ? "Select people" : `Send to ${n} ${n === 1 ? "person" : "people"}`;
}

function renderPicker() {
  $("#pickerGrid").innerHTML = photoColors.map((color, i) => {
    const order = pickedPhotos.indexOf(i) + 1;      // 0 if not picked
    return `<button class="pick g-${color} ${order ? "is-picked" : ""}" data-action="pick-photo" data-index="${i}">
              <span class="pick-badge">${order || ""}</span>
            </button>`;
  }).join("");
}


//  4. TABS, LIKE, SAVE, FOLLOW 
function switchTab(tab) {
  document.body.dataset.tab = tab;                   
  $$(".tab").forEach(btn => btn.classList.toggle("is-active", btn.dataset.tab === tab));
  feedView.hidden = tab === "live";
  liveView.hidden = tab !== "live";
}

function toggleLike() {
  state.liked = !state.liked;
  state.likes += state.liked ? 1 : -1;
  setCount("likes", state.likes);
  $$('[data-action="like"]').forEach(btn => {
    btn.classList.toggle("is-active", state.liked);
    btn.setAttribute("aria-pressed", state.liked);
  });
}

function toggleSave() {
  state.saved = !state.saved;
  state.saves += state.saved ? 1 : -1;
  setCount("saves", state.saves);
  $$('[data-action="save"]').forEach(btn => {
    btn.classList.toggle("is-active", state.saved);
    btn.setAttribute("aria-pressed", state.saved);
  });
}

function toggleFollow() {
  state.following = !state.following;
 
  $$(".follow-btn").forEach(btn => {
    btn.textContent = state.following ? "Following" : "Follow";
    btn.classList.toggle("is-following", state.following);
  });
  $$(".rail-badge").forEach(b => (b.textContent = state.following ? "✓" : "+"));
}


// 5. COMMENTS
function openComments() {
  commentsPanel.hidden = false;
  commentsScrim.hidden = false;
  $("#commentInput").focus({ preventScroll: true });
}
function closeComments() {
  commentsPanel.hidden = true;
  commentsScrim.hidden = true;
}
function addComment(text) {
  const clean = text.trim();
  if (!clean) return;
  comments.unshift({ initials: "M", name: "You", role: "", time: "now", text: clean, likes: 0, color: "violet" });
  state.commentsTotal++;
  $("#commentTotal").textContent = state.commentsTotal;
  setCount("comments", state.commentsTotal);
  renderComments();
  $("#commentList").scrollTop = 0;
}

$("#commentForm").addEventListener("submit", (event) => {
  event.preventDefault();                            
  addComment($("#commentInput").value);
  $("#commentInput").value = "";
});

//  6. SHARE
function openShare()  { shareOverlay.hidden = false; }
function closeShare() { shareOverlay.hidden = true; }

function copyLink() {
  const link = "kee.pro/p/9fK2xL";
  const done = () => {
    const btn = $("#copyBtn");
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = "Copy"), 1500);
  };
  if (navigator.clipboard) navigator.clipboard.writeText(link).then(done).catch(done);
  else done();
}

// The desktop "Post to a forum" rows: highlight when ticked
shareOverlay.addEventListener("change", (event) => {
  const row = event.target.closest(".forum-option");
  if (row) row.classList.toggle("is-checked", event.target.checked);
});

// "Search people" box: filter the "Send to" list as the user types
$("#shareSearch").addEventListener("input", (event) => {
  peopleFilter = event.target.value.trim().toLowerCase();
  renderPeople();
});


//  7. CREATE POST
function showCreateView(name) {
  createOverlay.dataset.view = name;
  $$(".create-view", createOverlay).forEach(v => (v.hidden = v.dataset.view !== name));
}
function openCreate() {
  createOverlay.hidden = false;
  showCreateView(isMobile() ? "sheet" : "step1");    // mobile = sheet, desktop = full page
  updateCaptionCount();
}
function closeCreate() { createOverlay.hidden = true; }

function updateCaptionCount() {
  const box = $("#caption");
  $("#captionCount").textContent = `${box.value.length} / 500`;
}
$("#caption").addEventListener("input", updateCaptionCount);


// 8. STORIES
function renderStoryViewer() {
  const s = stories[storyIndex];
  const avatar = $("#storyAvatar");
  avatar.textContent = s.initials;
  avatar.className = `avatar avatar--${s.color}`;
  $("#storyName").textContent = s.name;

  // Side cards show the previous and next person
  const sideCard = (story) => story
    ? `<div class="story-side g-${story.color}"><span class="avatar avatar--${story.color}">${story.initials}</span>${story.name}</div>` : "";
  $("#storyPrev").innerHTML = sideCard(stories[storyIndex - 1]);
  $("#storyNext").innerHTML = sideCard(stories[storyIndex + 1]);
  $("#storyPrevBtn").style.visibility = storyIndex > 0 ? "visible" : "hidden";
  $("#storyNextBtn").style.visibility = storyIndex < stories.length - 1 ? "visible" : "hidden";
}
function openStory(index) { storyIndex = index; renderStoryViewer(); storyOverlay.hidden = false; }
function closeStory()     { storyOverlay.hidden = true; }


//  9. NAVIGATION & TOP BAR SEARCH 

const PAGES_READY = true;

document.addEventListener("click", (event) => {
  const link = event.target.closest(".nav-link, .bottom-link");
  if (!link) return;
  if (link.hasAttribute("data-home")) { event.preventDefault(); }      
  else if (!PAGES_READY) { event.preventDefault(); }
  if (!PAGES_READY || link.hasAttribute("data-home")) {
    const group = link.closest("nav");
    $$(".is-active", group).forEach(el => el.classList.remove("is-active"));
    link.classList.add("is-active");
  }
});

// Top bar search: pressing Enter opens the results page
$(".search input").addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  const query = event.target.value.trim();
  if (query) window.location.href = `search.html?q=${encodeURIComponent(query)}`;
});



// 10. ONE CLICK LISTENER FOR ALL data-action BUTTONS 
document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    // feed
    case "tab":            switchTab(el.dataset.tab); break;
    case "like":           toggleLike(); break;
    case "save":           toggleSave(); break;
    case "follow":         toggleFollow(); break;

    // comments
    case "open-comments":  openComments(); break;
    case "close-comments": closeComments(); break;
    case "comment-filter":
      $$('[data-action="comment-filter"]').forEach(c => c.classList.remove("is-active"));
      el.classList.add("is-active"); break;
    case "quick":          $("#commentInput").value = el.dataset.text; $("#commentInput").focus(); break;
    case "like-comment": {
      const c = comments[el.dataset.index];
      c.liked = !c.liked;
      c.likes += c.liked ? 1 : -1;
      renderComments(); break;
    }

    // share
    case "open-share":     openShare(); break;
    case "close-share":    closeShare(); break;
    case "copy-link":      copyLink(); break;
    case "send-share":     closeShare(); break;
    case "toggle-person":
      selectedPeople.has(el.dataset.id) ? selectedPeople.delete(el.dataset.id) : selectedPeople.add(el.dataset.id);
      renderPeople(); break;

    // create post
    case "open-create":    openCreate(); break;
    case "close-create":   closeCreate(); break;
    case "choose-type":
      $$(".type-card").forEach(card => {
        card.classList.remove("is-selected");
        $("em", card).innerHTML = "Select &gt;";
      });
      el.classList.add("is-selected");
      $("em", el).textContent = "Selected ✓"; break;
    case "create-next":    showCreateView("step2"); break;
    case "create-photo":   showCreateView("picker"); renderPicker(); break;
    case "create-story":   closeCreate(); addStoryOverlay.hidden = false; break;
    case "pick-photo": {
      const i = Number(el.dataset.index);
      pickedPhotos = pickedPhotos.includes(i) ? pickedPhotos.filter(n => n !== i) : [...pickedPhotos, i];
      renderPicker(); break;
    }
    case "add-tag": {
      const box = $("#caption");
      if (!box.value.includes(el.dataset.tag)) box.value = (box.value + " " + el.dataset.tag).trim();
      updateCaptionCount(); break;
    }
    case "audience":
      $$('[data-action="audience"]').forEach(b => b.classList.remove("is-active"));
      el.classList.add("is-active"); break;

    // stories
    case "open-story":     openStory(Number(el.dataset.index)); break;
    case "story-nav":
      storyIndex = Math.min(Math.max(storyIndex + Number(el.dataset.dir), 0), stories.length - 1);
      renderStoryViewer(); break;
    case "close-story":    closeStory(); break;
    case "story-like":
      el.classList.toggle("is-active");
      el.setAttribute("aria-pressed", el.classList.contains("is-active")); break;
    case "add-story":      addStoryOverlay.hidden = false; break;
    case "close-add-story": addStoryOverlay.hidden = true; break;
    case "camera-mode":
      $$('[data-action="camera-mode"]').forEach(b => b.classList.remove("is-active"));
      el.classList.add("is-active"); break;
  }
});

// Escape closes whatever is open
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeShare(); closeCreate(); closeStory(); closeComments();
  addStoryOverlay.hidden = true;
});


//  START
renderStories();
renderComments();
renderPeople();
renderPicker();
updateCaptionCount();

