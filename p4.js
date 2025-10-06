// -------------------- CONSTANTS --------------------
const prices = { Regular: 500, VIP: 1000, Student: 300 };

// -------------------- ELEMENTS --------------------
const bookingForm = document.getElementById('bookingForm');
const totalPrice = document.getElementById('totalPrice');
const minusBtn = document.getElementById('minusBtn');
const plusBtn = document.getElementById('plusBtn');
const ticketCount = document.getElementById('ticketCount');
const errorMsg = document.getElementById('errorMsg');
const historyList = document.getElementById('historyList');

let ticketType = 'Regular';
let count = 1;
let total = 500;

let history = JSON.parse(localStorage.getItem('bookingHistory')) || [];

// -------------------- LOAD SESSION DATA --------------------
const sessionData = JSON.parse(sessionStorage.getItem('currentBooking'));
if (sessionData) {
  document.getElementById('name').value = sessionData.name || "";
  document.getElementById('email').value = sessionData.email || "";
  document.getElementById('phone').value = sessionData.phone || "";
  document.getElementById('eventDate').value = sessionData.eventDate || "";
  ticketCount.value = sessionData.count || 1;
  count = sessionData.count || 1;
  document.querySelector(`input[value='${sessionData.ticketType}']`)?.click();
  updateTotal();
}

// -------------------- FOCUS & BLUR VALIDATION --------------------
bookingForm.addEventListener('focusin', e => {
  if (e.target.tagName === 'INPUT') e.target.style.borderColor = '#4CAF50';
});
bookingForm.addEventListener('focusout', e => {
  if (e.target.tagName === 'INPUT') {
    e.target.style.borderColor = '#ccc';
    validateField(e.target);
  }
});

function validateField(input) {
  const id = input.id;
  if (id === 'email' && input.value && !input.value.includes('@')) {
    errorMsg.textContent = "Invalid email format.";
  } else if (id === 'phone' && (isNaN(input.value) || input.value.length !== 10)) {
    errorMsg.textContent = "Phone number must be 10 digits.";
  } else {
    errorMsg.textContent = "";
  }
}

// -------------------- TICKET COUNT BUTTONS --------------------
plusBtn.addEventListener('click', () => {
  count++;
  ticketCount.value = count;
  updateTotal();
  saveProgress();
});
minusBtn.addEventListener('click', () => {
  if (count > 1) {
    count--;
    ticketCount.value = count;
    updateTotal();
    saveProgress();
  }
});

// -------------------- TICKET TYPE CHANGE --------------------
bookingForm.addEventListener('change', e => {
  if (e.target.name === 'ticketType') {
    ticketType = e.target.value;
    updateTotal();
    saveProgress();
  }
});

// -------------------- UPDATE TOTAL PRICE --------------------
function updateTotal() {
  total = prices[ticketType] * count;
  totalPrice.textContent = `Total: ₹${total}`;
}

// -------------------- SAVE PROGRESS (SESSION STORAGE) --------------------
function saveProgress() {
  const currentBooking = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    eventDate: document.getElementById('eventDate').value,
    ticketType,
    count
  };
  sessionStorage.setItem('currentBooking', JSON.stringify(currentBooking));
}

// Save form inputs on change
bookingForm.addEventListener('input', saveProgress);

// -------------------- FORM SUBMIT --------------------
bookingForm.addEventListener('submit', e => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const eventDate = document.getElementById('eventDate').value;

  // Validation
  if (!name || !email || !phone || !eventDate || !ticketType) {
    errorMsg.textContent = "Please fill in all fields.";
    return;
  }
  if (!email.includes('@')) {
    errorMsg.textContent = "Invalid email address.";
    return;
  }
  if (isNaN(phone) || phone.length !== 10) {
    errorMsg.textContent = "Phone number must be 10 digits.";
    return;
  }

  errorMsg.textContent = "";

  // Save booking to localStorage
  const booking = {
    id: Date.now(),
    name,
    email,
    phone,
    eventDate,
    ticketType,
    count,
    total
  };
  history.push(booking);
  localStorage.setItem('bookingHistory', JSON.stringify(history));
  sessionStorage.removeItem('currentBooking');
  displayHistory();

  alert(`✅ Booking Confirmed!\nName: ${name}\nTickets: ${count} (${ticketType})\nTotal: ₹${total}`);
  bookingForm.reset();
  ticketCount.value = 1;
  count = 1;
  ticketType = 'Regular';
  updateTotal();
});

// -------------------- DISPLAY HISTORY --------------------
function displayHistory() {
  const bookings = JSON.parse(localStorage.getItem('bookingHistory')) || [];
  if (bookings.length === 0) {
    historyList.innerHTML = "No previous bookings.";
    return;
  }

  let html = "";
  bookings.forEach(b => {
    html += `
      <div class="booking-card" data-id="${b.id}">
        <button class="history-btn delete-btn">Delete</button>
        <button class="history-btn edit-btn">Edit</button>
        <strong>${b.name}</strong> (${b.email})<br>
        <em>${b.eventDate}</em><br>
        ${b.count} × ${b.ticketType} Tickets — <b>₹${b.total}</b>
      </div>
    `;
  });
  historyList.innerHTML = html;
}
displayHistory();

// -------------------- EVENT DELEGATION (EDIT/DELETE) --------------------
historyList.addEventListener('click', e => {
  const card = e.target.closest('.booking-card');
  if (!card) return;
  const id = card.dataset.id;
  let bookings = JSON.parse(localStorage.getItem('bookingHistory')) || [];

  if (e.target.classList.contains('delete-btn')) {
    bookings = bookings.filter(b => b.id != id);
    localStorage.setItem('bookingHistory', JSON.stringify(bookings));
    displayHistory();
  }

  if (e.target.classList.contains('edit-btn')) {
    const booking = bookings.find(b => b.id == id);
    if (booking) {
      document.getElementById('name').value = booking.name;
      document.getElementById('email').value = booking.email;
      document.getElementById('phone').value = booking.phone;
      document.getElementById('eventDate').value = booking.eventDate;
      document.querySelector(`input[value='${booking.ticketType}']`).checked = true;
      ticketCount.value = booking.count;
      ticketType = booking.ticketType;
      count = booking.count;
      updateTotal();
      saveProgress();
      alert("✏️ Booking details loaded into the form for editing.");
    }
  }
});