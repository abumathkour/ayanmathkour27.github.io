// ----------------------
// LOAD SELECTED SERVICE
// ----------------------
const chosenService = JSON.parse(localStorage.getItem("chosenService"));

const paymentFlow = document.getElementById("paymentFlow");

if (!chosenService) {
  paymentFlow.innerHTML = `<p class="error">No service selected. Please go back and book again.</p>`;
  throw new Error("No service selected");
}

// Show total price
paymentFlow.innerHTML = `
  <p><strong>Service:</strong> ${chosenService.service}</p>
  <p><strong>Date:</strong> ${chosenService.date}</p>
  <p><strong>Time:</strong> ${chosenService.time}</p>
  <p style="margin-top: 1rem; font-size: 1.25rem;"><strong>Total:</strong> $${chosenService.price}</p>

  <hr style="margin: 1.5rem 0;">

  <h3>Payment Details</h3>

  <label>Card Number</label>
  <input type="text" class="input" placeholder="1234 5678 9012 3456">

  <label>Expiration</label>
  <input type="text" class="input" placeholder="MM/YY">

  <label>CVC</label>
  <input type="text" class="input" placeholder="123">

  <button id="confirmPay" class="btn" style="margin-top: 1rem;">
    Confirm Payment
  </button>
`;

// ----------------------
// HANDLE PAYMENT CONFIRM
// ----------------------
document.getElementById("confirmPay").addEventListener("click", () => {

  // Retrieve existing appointments or create empty list
  const history = JSON.parse(localStorage.getItem("appointments")) || [];

  // Add new appointment
  history.push({
    service: chosenService.service,
    date: chosenService.date,
    time: chosenService.time,
    price: chosenService.price,
    status: "Paid"
  });

  localStorage.setItem("appointments", JSON.stringify(history));

  // Clear chosen service
  localStorage.removeItem("chosenService");

  alert("Payment successful! Your appointment has been booked.");

  // Redirect
  window.location.href = "dashboard.html";
});
