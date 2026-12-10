"use strict";

const STORAGE_KEY = "magamp_warranty_claims_v1";
const VALID_STATUSES = ["New", "Inspection", "Approved", "Rejected"];

const DEFAULT_CLAIMS = [
  {
    claimNo: "WC-1001",
    serial: "MB12-240518-0042",
    model: "MB-12V-100Ah",
    city: "Mysuru",
    date: "2026-11-28",
    status: "Inspection"
  },
  {
    claimNo: "WC-1002",
    serial: "MB12-240611-0118",
    model: "MB-12V-150Ah",
    city: "Bengaluru",
    date: "2026-11-29",
    status: "New"
  },
  {
    claimNo: "WC-1003",
    serial: "MB24-240309-0275",
    model: "MB-24V-200Ah",
    city: "Hubballi",
    date: "2026-11-24",
    status: "Approved"
  },
  {
    claimNo: "WC-1004",
    serial: "MB12-231104-0831",
    model: "MB-12V-75Ah",
    city: "Mangaluru",
    date: "2026-11-21",
    status: "Rejected"
  },
  {
    claimNo: "WC-1005",
    serial: "MB48-240822-0019",
    model: "MB-48V-100Ah",
    city: "Belagavi",
    date: "2026-12-01",
    status: "New"
  },
  {
    claimNo: "WC-1006",
    serial: "MB12-240415-0390",
    model: "MB-12V-100Ah",
    city: "Shivamogga",
    date: "2026-11-27",
    status: "Inspection"
  },
  {
    claimNo: "WC-1007",
    serial: "MB12-240119-0504",
    model: "MB-12V-150Ah",
    city: "Davanagere",
    date: "2026-11-18",
    status: "Approved"
  },
  {
    claimNo: "WC-1008",
    serial: "MB24-240703-0612",
    model: "MB-24V-200Ah",
    city: "Tumakuru",
    date: "2026-12-02",
    status: "New"
  },
  {
    claimNo: "WC-1009",
    serial: "MB12-230928-0745",
    model: "MB-12V-75Ah",
    city: "Kalaburagi",
    date: "2026-11-15",
    status: "Rejected"
  },
  {
    claimNo: "WC-1010",
    serial: "MB48-240914-0107",
    model: "MB-48V-100Ah",
    city: "Udupi",
    date: "2026-11-30",
    status: "Inspection"
  },
  {
    claimNo: "WC-1011",
    serial: "MB12-240207-0229",
    model: "MB-12V-100Ah",
    city: "Ballari",
    date: "2026-11-22",
    status: "Approved"
  },
  {
    claimNo: "WC-1012",
    serial: "MB12-241005-0913",
    model: "MB-12V-150Ah",
    city: "Hassan",
    date: "2026-12-04",
    status: "New"
  },
  {
    claimNo: "WC-1013",
    serial: "MB24-240430-0446",
    model: "MB-24V-200Ah",
    city: "Bidar",
    date: "2026-11-26",
    status: "Inspection"
  },
  {
    claimNo: "WC-1014",
    serial: "MB12-231212-0688",
    model: "MB-12V-75Ah",
    city: "Raichur",
    date: "2026-11-19",
    status: "Rejected"
  },
  {
    claimNo: "WC-1015",
    serial: "MB48-240625-0351",
    model: "MB-48V-100Ah",
    city: "Kolar",
    date: "2026-12-03",
    status: "Approved"
  }
];

let claims = [];
let activeClaimNo = null;
let feedbackTimer = null;

// DOM Elements
const countTotalEl = document.getElementById("countTotal");
const countNewEl = document.getElementById("countNew");
const countInspectionEl = document.getElementById("countInspection");
const countApprovedEl = document.getElementById("countApproved");
const countRejectedEl = document.getElementById("countRejected");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");
const emptyClearBtn = document.getElementById("emptyClearBtn");
const resetDemoBtn = document.getElementById("resetDemoBtn");

const resultsCountEl = document.getElementById("resultsCount");
const feedbackBannerEl = document.getElementById("feedbackBanner");
const claimsTable = document.getElementById("claimsTable");
const claimsTableBody = document.getElementById("claimsTableBody");
const emptyState = document.getElementById("emptyState");

// Modal Elements
const statusModal = document.getElementById("statusModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const modalClaimNoEl = document.getElementById("modalClaimNo");
const modalSerialEl = document.getElementById("modalSerial");
const modalModelEl = document.getElementById("modalModel");
const modalCurrentStatusEl = document.getElementById("modalCurrentStatus");
const modalStatusOptions = document.getElementById("modalStatusOptions");

/**
 * Returns a fresh copy of the default 15 claims.
 */
function cloneDefaultClaims() {
  return DEFAULT_CLAIMS.map((claim) => ({ ...claim }));
}

/**
 * Validates that stored claims match the expected schema and status rules.
 */
function isValidClaimsArray(data) {
  if (!Array.isArray(data) || data.length !== DEFAULT_CLAIMS.length) {
    return false;
  }

  return data.every(
    (item) =>
      item &&
      typeof item.claimNo === "string" &&
      typeof item.serial === "string" &&
      typeof item.model === "string" &&
      typeof item.city === "string" &&
      typeof item.date === "string" &&
      VALID_STATUSES.includes(item.status)
  );
}

/**
 * Loads claims from LocalStorage or initializes from DEFAULT_CLAIMS.
 */
function loadClaims() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidClaimsArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    // Fall back to default demo claims if LocalStorage is unavailable or malformed
  }

  const initial = cloneDefaultClaims();
  saveClaims(initial);
  return initial;
}

/**
 * Persists claims array to LocalStorage.
 */
function saveClaims(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Maps a claim status string to its CSS badge class.
 */
function getBadgeClass(status) {
  switch (status) {
    case "New":
      return "badge-new";
    case "Inspection":
      return "badge-inspection";
    case "Approved":
      return "badge-approved";
    case "Rejected":
      return "badge-rejected";
    default:
      return "badge-new";
  }
}

/**
 * Creates a DOM span element for a colored status badge.
 */
function createStatusBadge(status) {
  const badge = document.createElement("span");
  badge.className = `status-badge ${getBadgeClass(status)}`;
  badge.textContent = status;
  return badge;
}

/**
 * Recalculates and updates all five summary cards dynamically.
 */
function updateSummaryCards() {
  const counts = {
    total: claims.length,
    New: 0,
    Inspection: 0,
    Approved: 0,
    Rejected: 0
  };

  for (const claim of claims) {
    if (Object.prototype.hasOwnProperty.call(counts, claim.status)) {
      counts[claim.status] += 1;
    }
  }

  countTotalEl.textContent = String(counts.total);
  countNewEl.textContent = String(counts.New);
  countInspectionEl.textContent = String(counts.Inspection);
  countApprovedEl.textContent = String(counts.Approved);
  countRejectedEl.textContent = String(counts.Rejected);
}

/**
 * Filters claims by search query (Claim Number or Battery Serial Number) and status.
 */
function getFilteredClaims() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  return claims.filter((claim) => {
    const matchesStatus = selectedStatus === "All" || claim.status === selectedStatus;
    if (!matchesStatus) {
      return false;
    }

    if (!query) {
      return true;
    }

    const matchesClaimNo = claim.claimNo.toLowerCase().includes(query);
    const matchesSerial = claim.serial.toLowerCase().includes(query);
    return matchesClaimNo || matchesSerial;
  });
}

/**
 * Renders the filtered claims into the table body using DOM manipulation.
 */
function renderTable() {
  const filtered = getFilteredClaims();
  claimsTableBody.innerHTML = "";

  resultsCountEl.textContent = `Showing ${filtered.length} of ${claims.length} claims`;

  if (filtered.length === 0) {
    claimsTable.classList.add("hidden");
    emptyState.classList.remove("hidden");
    return;
  }

  claimsTable.classList.remove("hidden");
  emptyState.classList.add("hidden");

  const fragment = document.createDocumentFragment();

  for (const claim of filtered) {
    const row = document.createElement("tr");
    row.dataset.claimNo = claim.claimNo;

    const tdClaimNo = document.createElement("td");
    tdClaimNo.className = "claim-no";
    tdClaimNo.textContent = claim.claimNo;

    const tdSerial = document.createElement("td");
    tdSerial.className = "mono";
    tdSerial.textContent = claim.serial;

    const tdModel = document.createElement("td");
    tdModel.textContent = claim.model;

    const tdCity = document.createElement("td");
    tdCity.textContent = claim.city;

    const tdDate = document.createElement("td");
    tdDate.textContent = claim.date;

    const tdStatus = document.createElement("td");
    tdStatus.appendChild(createStatusBadge(claim.status));

    const tdAction = document.createElement("td");
    tdAction.className = "cell-action";

    const updateBtn = document.createElement("button");
    updateBtn.type = "button";
    updateBtn.className = "btn btn-update";
    updateBtn.textContent = "Update Status";
    updateBtn.setAttribute("aria-label", `Update status for ${claim.claimNo}`);
    updateBtn.addEventListener("click", () => openStatusModal(claim.claimNo));

    tdAction.appendChild(updateBtn);

    row.append(tdClaimNo, tdSerial, tdModel, tdCity, tdDate, tdStatus, tdAction);
    fragment.appendChild(row);
  }

  claimsTableBody.appendChild(fragment);
}

/**
 * Shows a temporary status message in the toolbar feedback area.
 */
function showFeedback(message) {
  feedbackBannerEl.textContent = message;
  feedbackBannerEl.classList.add("visible");

  if (feedbackTimer) {
    clearTimeout(feedbackTimer);
  }

  feedbackTimer = setTimeout(() => {
    feedbackBannerEl.classList.remove("visible");
  }, 3000);
}

/**
 * Opens the Update Status modal for a given claim number.
 */
function openStatusModal(claimNo) {
  const claim = claims.find((item) => item.claimNo === claimNo);
  if (!claim) {
    return;
  }

  activeClaimNo = claimNo;
  modalClaimNoEl.textContent = claim.claimNo;
  modalSerialEl.textContent = claim.serial;
  modalModelEl.textContent = claim.model;

  modalCurrentStatusEl.innerHTML = "";
  modalCurrentStatusEl.appendChild(createStatusBadge(claim.status));

  const choiceButtons = modalStatusOptions.querySelectorAll(".status-choice");
  choiceButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.status === claim.status);
  });

  statusModal.classList.remove("hidden");

  const activeChoice = modalStatusOptions.querySelector(`.status-choice[data-status="${claim.status}"]`);
  if (activeChoice) {
    activeChoice.focus();
  }
}

/**
 * Closes the Update Status modal.
 */
function closeStatusModal() {
  statusModal.classList.add("hidden");
  activeClaimNo = null;
}

/**
 * Updates a claim's status immediately, updates UI & summary cards, and persists to LocalStorage.
 */
function updateClaimStatus(claimNo, newStatus) {
  if (!VALID_STATUSES.includes(newStatus)) {
    return;
  }

  const target = claims.find((item) => item.claimNo === claimNo);
  if (!target) {
    return;
  }

  target.status = newStatus;
  saveClaims(claims);
  updateSummaryCards();
  renderTable();
  closeStatusModal();
  showFeedback(`${claimNo} status updated to ${newStatus}`);
}

/**
 * Clears search query and status dropdown filter.
 */
function clearFilters() {
  searchInput.value = "";
  statusFilter.value = "All";
  renderTable();
  searchInput.focus();
}

/**
 * Restores the original 15 fictional demo claims and resets LocalStorage.
 */
function resetDemoData() {
  claims = cloneDefaultClaims();
  saveClaims(claims);
  searchInput.value = "";
  statusFilter.value = "All";
  updateSummaryCards();
  renderTable();
  showFeedback("Demo data restored to original 15 claims");
}

// Event Listeners
searchInput.addEventListener("input", renderTable);
statusFilter.addEventListener("change", renderTable);
clearFiltersBtn.addEventListener("click", clearFilters);
emptyClearBtn.addEventListener("click", clearFilters);
resetDemoBtn.addEventListener("click", resetDemoData);

closeModalBtn.addEventListener("click", closeStatusModal);
cancelModalBtn.addEventListener("click", closeStatusModal);

statusModal.addEventListener("click", (event) => {
  if (event.target === statusModal) {
    closeStatusModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !statusModal.classList.contains("hidden")) {
    closeStatusModal();
  }
});

modalStatusOptions.addEventListener("click", (event) => {
  const button = event.target.closest(".status-choice");
  if (!button || !activeClaimNo) {
    return;
  }
  const selectedStatus = button.dataset.status;
  updateClaimStatus(activeClaimNo, selectedStatus);
});

// Initialize Dashboard
function initDashboard() {
  claims = loadClaims();
  updateSummaryCards();
  renderTable();
}

initDashboard();
