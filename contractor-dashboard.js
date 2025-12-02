// Load logged in contractor
const contractor = JSON.parse(localStorage.getItem("loggedInContractor"));
if (!contractor) window.location.href = "login.html";

// Display contractor info
document.getElementById("contractorName").textContent = contractor.name;
document.getElementById("profileName").textContent = contractor.name;
document.getElementById("profileEmail").textContent = contractor.email;
document.getElementById("profilePhone").textContent = contractor.phone;
document.getElementById("profileServiceArea").textContent = contractor.serviceArea;
document.getElementById("profileSkills").textContent = contractor.skills.join(", ");
document.getElementById("earnings").textContent = contractor.earnings;

// Load jobs (in real use, admin or system assigns them)
const jobList = document.getElementById("jobList");

if (contractor.jobs.length === 0) {
  jobList.innerHTML = "<p>No jobs assigned yet.</p>";
} else {
  contractor.jobs.forEach((job, index) => {
    const jobDiv = document.createElement("div");
    jobDiv.className = "job-card";

    jobDiv.innerHTML = `
      <p><strong>Customer:</strong> ${job.customer}</p>
      <p><strong>Service:</strong> ${job.service}</p>
      <p><strong>Location:</strong> ${job.location}</p>
      <p><strong>Price:</strong> $${job.price}</p>
      <button data-index="${index}" class="completeJobBtn">Mark Completed</button>
    `;
    jobList.appendChild(jobDiv);
  });
}

// Mark job completed
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("completeJobBtn")) {
    const index = e.target.dataset.index;
    contractor.earnings += contractor.jobs[index].price;
    contractor.jobs.splice(index, 1);

    updateContractor();
    location.reload();
  }
});

// Save updates
function updateContractor() {
  let contractors = JSON.parse(localStorage.getItem("contractors")) || [];
  const index = contractors.findIndex(c => c.email === contractor.email);
  contractors[index] = contractor;

  localStorage.setItem("contractors", JSON.stringify(contractors));
  localStorage.setItem("loggedInContractor", JSON.stringify(contractor));
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("loggedInContractor");
  window.location.href = "login.html";
});
