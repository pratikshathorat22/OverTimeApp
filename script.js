// ====== DOM ======
const dateInput = document.getElementById("date");
const hoursInput = document.getElementById("hours");
const minutesInput = document.getElementById("minutes");
const recordsDiv = document.getElementById("records");
const monthSelect = document.getElementById("month");
const presentCount = document.getElementById("presentCount");
const absentCount = document.getElementById("absentCount");
const totalOT = document.getElementById("totalOT");

let data = JSON.parse(localStorage.getItem("otData")) || [];
let editIndex = -1;
let calendar;

// ====== Months ======
const months = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

// Fill month dropdown
months.forEach((m, i) => {
  const opt = document.createElement("option");
  opt.value = i;
  opt.textContent = m;
  monthSelect.appendChild(opt);
});
monthSelect.value = new Date().getMonth();
monthSelect.addEventListener("change", render);

// ====== Calendar (Flatpickr) ======
function initCalendar() {
  calendar = flatpickr("#date", {
    dateFormat: "Y-m-d",
    onDayCreate: function (dObj, dStr, fp, dayElem) {
      const dateStr = dayElem.dateObj.toISOString().split("T")[0];
      const rec = data.find(r => r.date === dateStr);
      if (rec) {
        if (rec.status === "Present") {
          dayElem.classList.add("present-day");
        } else {
          dayElem.classList.add("absent-day");
        }
      }
    }
  });
}

// ====== Status change ======
document.querySelectorAll('input[name="status"]').forEach(radio => {
  radio.addEventListener("change", () => {
    if (radio.value === "Absent" && radio.checked) {
      hoursInput.value = 0;
      minutesInput.value = 0;
      hoursInput.disabled = true;
      minutesInput.disabled = true;
    } else {
      hoursInput.disabled = false;
      minutesInput.disabled = false;
    }
  });
});

// ====== Save / Update ======
function saveOT() {
  const date = dateInput.value;
  if (!date) {
    alert("Date select kara");
    return;
  }

  const d = new Date(date);
  const status = document.querySelector('input[name="status"]:checked').value;
  const h = parseInt(hoursInput.value || 0);
  const m = parseInt(minutesInput.value || 0);

  const record = {
    date,
    status,
    h,
    m,
    month: d.getMonth(),
    year: d.getFullYear()
  };

  if (editIndex === -1) {
    data.push(record);
  } else {
    data[editIndex] = record;
    editIndex = -1;
    document.getElementById("saveBtn").innerText = "Save OT";
  }

  localStorage.setItem("otData", JSON.stringify(data));
  refreshCalendar();
  render();
}

// ====== Render month view ======
function render() {
  const month = parseInt(monthSelect.value);
  const year = new Date().getFullYear();

  const filtered = data
    .filter(d => d.month === month && d.year === year)
    .sort((a,b) => new Date(a.date) - new Date(b.date));

  recordsDiv.innerHTML = "";

  let pCount = 0, aCount = 0, totalMinutes = 0;

  recordsDiv.innerHTML += `
    <div class="record">
      <div class="recordTitle">${months[month]} ${year}</div>
      <div class="line"></div>
  `;

  filtered.forEach((r, idx) => {
    if (r.status === "Present") {
      pCount++;
      totalMinutes += r.h * 60 + r.m;
    } else {
      aCount++;
    }

    const d = new Date(r.date);
    const day = String(d.getDate()).padStart(2, "0");
    const mon = months[d.getMonth()].slice(0,3);

    recordsDiv.innerHTML += `
      <div class="recordItem">
        <span>${day} ${mon}</span>
        <span>${r.status}</span>
        <span>${r.h}:${String(r.m).padStart(2,"0")} hrs</span>
        <div class="btns">
          <button class="edit-btn" onclick="editRecord(${idx})">Edit</button>
          <button class="delete-btn" onclick="deleteRecord(${idx})">Delete</button>
        </div>
      </div>
    `;
  });

  recordsDiv.innerHTML += `</div>`;

  presentCount.innerText = pCount;
  absentCount.innerText = aCount;
  totalOT.innerText =
    Math.floor(totalMinutes/60) + "h " + (totalMinutes%60) + "m";
}

// ====== Edit ======
function editRecord(index) {
  const r = data[index];
  editIndex = index;

  dateInput.value = r.date;
  document.querySelector(`input[value="${r.status}"]`).checked = true;

  if (r.status === "Absent") {
    hoursInput.disabled = true;
    minutesInput.disabled = true;
  } else {
    hoursInput.disabled = false;
    minutesInput.disabled = false;
  }

  hoursInput.value = r.h;
  minutesInput.value = r.m;
  document.getElementById("saveBtn").innerText = "Update OT";
}

// ====== Delete ======
function deleteRecord(index) {
  data.splice(index, 1);
  localStorage.setItem("otData", JSON.stringify(data));
  refreshCalendar();
  render();
}

// ====== Calendar refresh ======
function refreshCalendar() {
  if (calendar) calendar.destroy();
  initCalendar();
}

// ====== Init ======
initCalendar();
render();