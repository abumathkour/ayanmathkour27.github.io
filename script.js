/* script.js
   Simple front-end logic using localStorage to persist:
   - user (object)
   - contractors (mock)
   - appointments (array)
*/

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------- MOCK CONTRACTORS (for front-end demo) ---------- */
const MOCK_CONTRACTORS = [
  { id: 'c1', name: 'GreenPro Lawncare', phone: '555-0101', distanceMiles: 6, rating: 4.8 },
  { id: 'c2', name: 'FreshCut Landscaping', phone: '555-0202', distanceMiles: 12, rating: 4.6 },
  { id: 'c3', name: 'EcoLawn Services', phone: '555-0303', distanceMiles: 20, rating: 4.4 },
  { id: 'c4', name: 'Neighborhood Mowers', phone: '555-0404', distanceMiles: 24, rating: 4.1 },
];

/* ---------- STORAGE HELPERS ---------- */
function readStore(key, fallback=null){
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch(e){ return fallback; }
}
function writeStore(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

/* Initialize mock contractors once */
if (!readStore('contractors')) {
  writeStore('contractors', MOCK_CONTRACTORS);
}

/* ---------- REGISTRATION ---------- */
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', function(e){
    e.preventDefault();
    const user = {
      fullName: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      address: document.getElementById('address').value.trim(),
      age: Number(document.getElementById('age').value),
      income: document.getElementById('income').value,
      verified: false, // will be computed
      createdAt: new Date().toISOString()
    };

    // Simple mock verification rule: age >= 50 and income === 'low' => mark verified
    if (user.age >= 50 && user.income === 'low') {
      user.verified = true;
    }

    // Save user to localStorage (front-end demo)
    writeStore('user', user);
    document.getElementById('regMessage').textContent = user.verified
      ? '✅ Registration complete — you are eligible for free services. Redirecting to dashboard...'
      : 'Registration saved. You are not eligible for free service. Redirecting to dashboard...';

    setTimeout(()=>{ window.location.href = 'dashboard.html'; }, 900);
  });
}

/* ---------- DASHBOARD POPULATION ---------- */
function populateDashboard(){
  const user = readStore('user');
  if (user) {
    const nameEl = document.getElementById('userName');
    const emailEl = document.getElementById('userEmail');
    const badgeEl = document.getElementById('verificationBadge');
    if (nameEl) nameEl.textContent = `Hello, ${user.fullName}`;
    if (emailEl) emailEl.textContent = user.email || '';
    if (badgeEl) {
      badgeEl.textContent = user.verified ? 'Verified — Free service' : 'Not verified';
      badgeEl.classList.toggle('badge', true);
      badgeEl.style.background = user.verified ? '#f2fff4' : '#fff7f0';
      badgeEl.style.color = user.verified ? 'var(--green-500)' : '#d97706';
    }
  }

  // Contractors
  const contractors = readStore('contractors', []);
  const contractorList = document.getElementById('contractorList');
  if (contractorList) {
    contractorList.innerHTML = '';
    contractors.forEach(c => {
      const el = document.createElement('div');
      el.className = 'contractor';
      el.innerHTML = `
        <div class="meta">
          <strong>${c.name}</strong><div class="muted">${c.distanceMiles} miles • Rating: ${c.rating} ★</div>
        </div>
        <div>
          <a class="btn ghost" href="booking.html?contractor=${c.id}">Book</a>
        </div>`;
      contractorList.appendChild(el);
    });
  }

  // Appointments
  const appts = readStore('appointments', []);
  const appsEl = document.getElementById('appointmentsList');
  if (appsEl) {
    appsEl.innerHTML = '';
    if (!appts || appts.length === 0) {
      appsEl.innerHTML = `<div class="muted">No appointments yet</div>`;
    } else {
      appts.forEach(a => {
        const contractor = (readStore('contractors') || []).find(c => c.id === a.contractorId) || { name: 'Unknown' };
        const div = document.createElement('div');
        div.className = 'appt';
        div.innerHTML = `<strong>${contractor.name}</strong> • ${a.serviceType} • ${a.date} ${a.time}
                         <div class="muted">Status: ${a.status}${a.paid ? ' • Paid' : ''}</div>`;
        appsEl.appendChild(div);
      });
    }
  }
}
if (document.location.pathname.endsWith('dashboard.html')) {
  populateDashboard();
}

/* ---------- BOOKING PAGE ---------- */
const bookingSelect = document.getElementById('contractorSelect');
if (bookingSelect) {
  const contractors = readStore('contractors', []);
  // Allow pre-select via ?contractor=id
  const urlParams = new URLSearchParams(location.search);
  const preId = urlParams.get('contractor');

  contractors.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.name} — ${c.distanceMiles}mi — ${c.rating}★`;
    if (c.id === preId) opt.selected = true;
    bookingSelect.appendChild(opt);
  });

  const bForm = document.getElementById('bookingForm');
  bForm.addEventListener('submit', function(e){
    e.preventDefault();
    const user = readStore('user');
    if (!user) {
      // For demo, require registration first
      document.getElementById('bookingMessage').textContent = 'Please register first. Redirecting...';
      setTimeout(()=>window.location.href = 'register.html', 900);
      return;
    }

    const appt = {
      id: `A${Date.now()}`,
      userEmail: user.email,
      contractorId: document.getElementById('contractorSelect').value,
      serviceType: document.getElementById('serviceType').value,
      date: document.getElementById('date').value,
      time: document.getElementById('time').value,
      notes: document.getElementById('notes').value,
      status: 'Pending',
      paid: false,
      createdAt: new Date().toISOString()
    };

    const appts = readStore('appointments', []);
    appts.unshift(appt);
    writeStore('appointments', appts);

    // If user verified => free service => mark paid and confirm immediately
    if (user.verified) {
      appt.paid = true;
      appt.status = 'Confirmed';
      writeStore('appointments', appts);
      document.getElementById('bookingMessage').textContent = '✅ Booking complete (free for verified users). Redirecting to dashboard...';
      setTimeout(()=>window.location.href='dashboard.html', 1000);
    } else {
      // redirect to payment page with appointment id
      document.getElementById('bookingMessage').textContent = 'Booking saved. Redirecting to payment...';
      setTimeout(()=>window.location.href = `payment.html?appt=${appt.id}`, 900);
    }
  });
}

/* ---------- PAYMENT PAGE ---------- */
if (document.location.pathname.endsWith('payment.html')) {
  const container = document.getElementById('paymentFlow');
  const urlParams = new URLSearchParams(location.search);
  const apptId = urlParams.get('appt');
  const appts = readStore('appointments', []);
  const appt = appts.find(a => a.id === apptId) || appts[0];

  const user = readStore('user');

  if (!appt) {
    container.innerHTML = `<p class="muted">No appointment found. Go back to <a href="dashboard.html">Dashboard</a>.</p>`;
  } else if (user && user.verified) {
    // Shouldn't normally reach here, but handle gracefully
    container.innerHTML = `
      <div class="muted">This appointment is eligible for free service.</div>
      <div style="margin-top:1rem">
        <a class="btn primary" id="confirmFree">Confirm & Finish</a>
      </div>`;
    document.getElementById('confirmFree').addEventListener('click', ()=>{
      appt.status = 'Confirmed';
      appt.paid = true;
      writeStore('appointments', appts);
      document.getElementById('paymentMessage').textContent = '✅ Confirmed — appointment finalized. Redirecting to dashboard...';
      setTimeout(()=>window.location.href='dashboard.html',900);
    });
  } else {
    // Show mock payment UI
    container.innerHTML = `
      <div class="muted">This is a demo payment page. No real payments are processed.</div>
      <div style="margin-top:.8rem">
        <label>Cardholder name</label>
        <input id="cardName" />
        <label>Card number</label>
        <input id="cardNumber" placeholder="4242 4242 4242 4242" />
        <div class="grid-2">
          <div><label>Expiry</label><input id="cardExp" placeholder="MM/YY" /></div>
          <div><label>CVC</label><input id="cardCVC" /></div>
        </div>
        <div style="margin-top:1rem">
          <button class="btn primary" id="payNow">Pay & Confirm</button>
          <a class="btn ghost" href="dashboard.html">Cancel</a>
        </div>
      </div>
    `;
    document.getElementById('payNow').addEventListener('click', ()=>{
      // Mock success
      appt.paid = true;
      appt.status = 'Confirmed';
      writeStore('appointments', appts);
      document.getElementById('paymentMessage').textContent = '✅ Payment successful. Appointment confirmed. Redirecting to dashboard...';
      setTimeout(()=>window.location.href='dashboard.html',900);
    });
  }
}

/* ---------- UTILITY: If we are on pages that need to route quickly ---------- */
if (document.location.pathname.endsWith('index.html') || document.location.pathname === '/' ) {
  // nothing extra
}

/* ---------- Helper to ensure localStorage keys exist ---------- */
(function ensureStorage(){
  if (!readStore('appointments')) writeStore('appointments', []); // initialize
})();
// Example: after successful login
const customerName = "John Doe"; // Replace with actual input
localStorage.setItem("customerName", customerName);
function saveBooking(companyName, appointmentDate, appointmentTime) {
    // Load existing bookings or start with empty array
    let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
    
    // Add new booking
    bookings.push({
        customerName: localStorage.getItem("customerName"),
        companyName: companyName,
        appointmentDate: appointmentDate,
        appointmentTime: appointmentTime
    });
    
    // Save back to localStorage
    localStorage.setItem("bookings", JSON.stringify(bookings));
}
// Example usage
saveBooking("GreenCare Pro", "2025-11-26", "10:00 AM");
