const form = document.getElementById("eventForm");
const timeline = document.getElementById("timeline");
const submitBtn = document.getElementById("submitBtn");

let editingIndex = -1;

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const story = document.getElementById("story").value.trim();
  const date = document.getElementById("date").value;
  const imageInput = document.getElementById("image");

  const newEvent = { title, story, date };

  if (imageInput.files.length > 0) {
    const reader = new FileReader();
    reader.onload = function () {
      newEvent.image = reader.result;
      saveEvent(newEvent);
      renderEvents(); // ✅ Ensures UI updates after image read
    };
    reader.readAsDataURL(imageInput.files[0]);
  } else {
    if (editingIndex >= 0) {
      const events = getEvents();
      newEvent.image = events[editingIndex].image || "";
    }
    saveEvent(newEvent);
    renderEvents(); // ✅ UI updates when no image
  }

  form.reset();
  editingIndex = -1;
  submitBtn.textContent = "Add Event";
});

function getEvents() {
  return JSON.parse(localStorage.getItem("events") || "[]");
}

function saveEvents(events) {
  localStorage.setItem("events", JSON.stringify(events));
}

function saveEvent(event) {
  let events = getEvents();

  if (editingIndex >= 0) {
    events[editingIndex] = event;
  } else {
    events.push(event);
  }

  saveEvents(events);
}

function renderEvents() {
  const events = getEvents();
  timeline.innerHTML = "";

  events.sort((a, b) => new Date(a.date) - new Date(b.date));

  events.forEach((event, index) => {
    const card = document.createElement("div");
    card.className = "event-card";

    card.innerHTML = `
      ${event.image ? `<img src="${event.image}" alt="Event Image" />` : ""}
      <h3>${event.title}</h3>
      <p><strong>Date:</strong> ${event.date}</p>
      <p>${event.story}</p>
      <div class="card-actions">
        <button class="edit-btn" onclick="editEvent(${index})">Edit</button>
        <button class="delete-btn" onclick="deleteEvent(${index})">Delete</button>
      </div>
    `;

    timeline.appendChild(card);
  });
}

function editEvent(index) {
  const event = getEvents()[index];

  document.getElementById("title").value = event.title;
  document.getElementById("story").value = event.story;
  document.getElementById("date").value = event.date;
  editingIndex = index;
  submitBtn.textContent = "Update Event";
}

function deleteEvent(index) {
  if (confirm("Delete this event?")) {
    const events = getEvents();
    events.splice(index, 1);
    saveEvents(events);
    renderEvents();
    form.reset();
    editingIndex = -1;
    submitBtn.textContent = "Add Event";
  }
}

renderEvents(); // Load existing events on page load
