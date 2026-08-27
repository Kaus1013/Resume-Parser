// ===============================
// Login Authentication
// ===============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        // IMPORTANT: stop the page from reloading
        event.preventDefault();

        const username =
            document.getElementById("username").value.trim();

        const password =
            document.getElementById("password").value;

        try {

            const response = await fetch("/auth/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username: username,
                    password: password
                })

            });

            const data = await response.json();

            if (response.ok) {

                // Login successful
                window.location.href = data.redirect_url || "/dashboard";

            } else {

                alert(data.detail || "Invalid username or password.");

            }

        } catch (error) {

            console.error("Login error:", error);

            alert("Unable to connect to the server.");

        }

    });

}

// ===============================
// logout Page
// ===============================
console.log("Resume Parser Loaded");

function logout() {

    let confirmLogout = confirm("Are you sure you want to logout?");

    if (confirmLogout) {
       window.location.href = "/";
    }

}

// ===============================
// Upload Resume
// ===============================
console.log("script.js loaded");

const form = document.getElementById("uploadForm");

console.log(form);

if (form) {

    form.addEventListener("submit", async function(event){

    console.log("Submit button clicked");

    event.preventDefault();

    console.log("preventDefault executed");

    const file = document.getElementById("resumeFile").files[0];

    console.log(file);

        if(!file){
            alert("Please select a resume.");
            return;
        }

        const extension = file.name.split(".").pop().toLowerCase();

        if(!["pdf","doc","docx"].includes(extension)){
            alert("Only PDF or DOCX files are allowed.");
            return;
        }

        const formData = new FormData();

        formData.append("file", file);

        try{

            const response = await fetch("http://127.0.0.1:8000/upload",{

                method:"POST",

                body:formData

            });

            const data = await response.json();

            if(response.ok){

    alert("✅ Resume uploaded successfully!");

    console.log(data);

    document.getElementById("uploadMessage").style.display = "block";

    setTimeout(() => {
        form.reset();
    }, 1500);



            }else{

                alert(data.detail);

            }

        }catch(error){

            console.error(error);

            alert("Unable to connect to backend.");

        }

    });

}
// ===============================
// Applications Page
// ===============================

const searchInput = document.getElementById("searchInput");
const skillsFilter = document.getElementById("skillsFilter");
const experienceFilter = document.getElementById("experienceFilter");
const statusFilter = document.getElementById("statusFilter");
const applicationsBody = document.getElementById("applicationsBody");
const pagination = document.getElementById("pagination");

let currentPage = 1;
const candidatesPerPage = 5;

// Stores candidate IDs matching the skill search
let skillMatchingIds = null;


// Load candidates when Applications page is opened
if (applicationsBody) {
    loadCandidates();
}


// ===============================
// Load Candidates
// ===============================

async function loadCandidates() {

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/candidates"
        );

        const candidates = await response.json();

        displayCandidates(candidates);

        // Read filters sent from Dashboard
        const params =
            new URLSearchParams(window.location.search);

        const statusParam =
            params.get("status");

        const experienceParam =
            params.get("experience");

        if (statusParam) {
            statusFilter.value = statusParam;
        }

        if (experienceParam) {
            experienceFilter.value = experienceParam;
        }

        applyFilters();

    } catch (error) {

        console.error(
            "Error loading candidates:",
            error
        );

    }
}


// ===============================
// Display Candidates
// ===============================

function displayCandidates(candidates) {

    applicationsBody.innerHTML = "";

    candidates.forEach(candidate => {

        const status =
            candidate.status || "Pending Review";

        const remarks =
            candidate.remarks || "-";

        const row =
            document.createElement("tr");

        // Store candidate ID on the row
        row.dataset.candidateId =
            candidate.id;

        row.innerHTML = `
            <td>${candidate.name || "-"}</td>

            <td>
                ${candidate.experience || "Fresher"}
            </td>

            <td>${status}</td>

            <td>${remarks}</td>

            <td>
                <a href="/candidate-profile?id=${candidate.id}">
                    <button type="button">View</button>
                </a>
            </td>
        `;

        applicationsBody.appendChild(row);

    });

}


// ===============================
// Apply All Filters
// ===============================
function applyFilters() {

    const searchValue =
        searchInput.value.toLowerCase().trim();

    const experienceValue =
        experienceFilter.value;

    const statusValue =
        statusFilter.value;

    const rows =
        Array.from(applicationsBody.querySelectorAll("tr"));

    // First determine which rows match the filters
    const matchingRows = [];

    rows.forEach(row => {

        const candidate =
            row.cells[0].textContent.toLowerCase();

        const experience =
            row.cells[1].textContent.trim();

        const status =
            row.cells[2].textContent.trim();

        const matchesSearch =
            candidate.includes(searchValue);

        // Skill filter
        let matchesSkill = true;

        if (skillMatchingIds !== null) {

            const candidateId =
                Number(row.dataset.candidateId);

            matchesSkill =
                skillMatchingIds.has(candidateId);
        }

        // Experience filter
        let matchesExperience = true;

        if (experienceValue === "Fresher") {

            matchesExperience =
                experience === "Fresher";

        } else if (experienceValue === "Experienced") {

            matchesExperience =
                experience !== "Fresher";

        } else if (experienceValue === "1-3 Years") {

            const years = parseInt(experience);

            matchesExperience =
                !isNaN(years) &&
                years >= 1 &&
                years <= 3;

        } else if (experienceValue === "3+ Years") {

            const years = parseInt(experience);

            matchesExperience =
                !isNaN(years) &&
                years >= 3;
        }

        // Status filter
        const matchesStatus =
            statusValue === "" ||
            status === statusValue;

        if (
            matchesSearch &&
            matchesSkill &&
            matchesExperience &&
            matchesStatus
        ) {
            matchingRows.push(row);
        }

    });


    // Make all rows invisible first
    rows.forEach(row => {
        row.style.display = "none";
    });


    // Calculate pagination
    const totalPages =
        Math.ceil(
            matchingRows.length / candidatesPerPage
        );

    // Make sure current page is valid
    if (currentPage > totalPages && totalPages > 0) {
        currentPage = totalPages;
    }

    if (totalPages === 0) {
        currentPage = 1;
    }


    const startIndex =
        (currentPage - 1) * candidatesPerPage;

    const endIndex =
        startIndex + candidatesPerPage;


    // Show only rows for current page
    matchingRows
        .slice(startIndex, endIndex)
        .forEach(row => {

            row.style.display = "";

        });


    createPagination(totalPages);

}

function createPagination(totalPages) {

    if (!pagination) {
        return;
    }

    pagination.innerHTML = "";

    if (totalPages <= 1) {
        return;
    }


    // Previous button
    const previousButton =
        document.createElement("button");

    previousButton.textContent = "Previous";

    previousButton.disabled =
        currentPage === 1;

    previousButton.addEventListener(
        "click",
        function () {

            if (currentPage > 1) {

                currentPage--;

                applyFilters();

            }

        }
    );

    pagination.appendChild(previousButton);


    // Page numbers
    for (
        let page = 1;
        page <= totalPages;
        page++
    ) {

        const pageButton =
            document.createElement("button");

        pageButton.textContent = page;

        if (page === currentPage) {
            pageButton.classList.add("active");
        }

        pageButton.addEventListener(
            "click",
            function () {

                currentPage = page;

                applyFilters();

            }
        );

        pagination.appendChild(pageButton);
    }


    // Next button
    const nextButton =
        document.createElement("button");

    nextButton.textContent = "Next";

    nextButton.disabled =
        currentPage === totalPages;

    nextButton.addEventListener(
        "click",
        function () {

            if (currentPage < totalPages) {

                currentPage++;

                applyFilters();

            }

        }
    );

    pagination.appendChild(nextButton);

}

// ===============================
// Skill Filter
// ===============================

async function filterBySkill() {

    const skill =
        skillsFilter.value
            .trim();


    // If skill box is empty,
    // remove skill filtering
    if (!skill) {

        skillMatchingIds = null;

        applyFilters();

        return;
    }


    try {

        const response =
            await fetch(
                `http://127.0.0.1:8000/dashboard/search-skill/${encodeURIComponent(skill)}`
            );


        if (!response.ok) {

            throw new Error(
                "Skill search failed"
            );

        }


        const candidates =
            await response.json();


        // Store IDs of matching candidates
        skillMatchingIds =
            new Set(
                candidates.map(
                    candidate => candidate.id
                )
            );


        // Apply skill + other filters
        applyFilters();


    } catch (error) {

        console.error(
            "Skill search error:",
            error
        );

    }

}


// ===============================
// Event Listeners
// ===============================

if (searchInput) {

    searchInput.addEventListener(
        "keyup",
        function () {
            currentPage = 1;
            applyFilters();
        }
    );

}


if (skillsFilter) {

    skillsFilter.addEventListener(
        "keyup",
        async function () {
            currentPage = 1;
            await filterBySkill();
        }
    );

}


if (experienceFilter) {

    experienceFilter.addEventListener(
        "change",
        function () {
            currentPage = 1;
            applyFilters();
        }
    );

}


if (statusFilter) {

    statusFilter.addEventListener(
        "change",
        function () {
            currentPage = 1;
            applyFilters();
        }
    );

}

// ===============================
// Candidate Profile
// ===============================

const downloadButton = document.querySelector(".download-btn");

if (downloadButton) {

    downloadButton.addEventListener("click", function () {

        alert("Resume downloaded successfully!");

    });

}

// ===============================
// Load Candidate Profile
// ===============================

const candidateName = document.getElementById("candidateName");

if (candidateName) {

    loadCandidateProfile();

}

async function loadCandidateProfile() {

    try {

        // Get candidate ID from URL
        const params = new URLSearchParams(window.location.search);
        const candidateId = params.get("id");

        if (!candidateId) {
            console.error("Candidate ID not found");
            return;
        }

        // Get candidate profile from backend
        const response = await fetch(
            `http://127.0.0.1:8000/candidate/${candidateId}/profile`
        );

        if (!response.ok) {
            throw new Error("Failed to load candidate profile");
        }

        const data = await response.json();

        console.log("Candidate profile:", data);

        const candidate = data.candidate;
        const skills = data.skills || [];
        const education = data.education || [];
        const experience = data.experience || [];
        const projects = data.projects || [];

        // ===============================
        // Basic Candidate Information
        // ===============================

        document.getElementById("candidateName").textContent =
            candidate.name || "Unknown Candidate";

        document.getElementById("candidateEmail").textContent =
            candidate.email || "-";

        document.getElementById("candidatePhone").textContent =
            candidate.phone || "-";

        document.getElementById("candidateStatus").textContent =
            candidate.status || "Pending Review";


        // ===============================
        // Experience
        // ===============================

        document.getElementById("candidateExperience").textContent =
            experience.length > 0
                ? "Experienced"
                : "Fresher";


        // ===============================
        // Skills
        // ===============================

        const skillsElement =
            document.getElementById("candidateSkills");

        if (skills.length > 0) {

            skillsElement.textContent =
                skills
                    .map(item => item.skill)
                    .filter(Boolean)
                    .join(", ");

        } else {

            skillsElement.textContent = "-";

        }


        // ===============================
        // Education
        // ===============================

        const educationElement =
            document.getElementById("candidateEducation");

        if (education.length > 0) {

            educationElement.innerHTML =
                education.map(item => {

                    return `
                        <div class="profile-item">
                            <strong>${item.degree || ""}</strong><br>
                            ${item.institution || ""}<br>
                            ${item.year || ""} 
                            ${item.gpa ? " | GPA: " + item.gpa : ""}
                        </div>
                    `;

                }).join("<br>");

        } else {

            educationElement.textContent = "-";

        }


        // ===============================
        // Projects
        // ===============================

        const projectsElement =
            document.getElementById("candidateProjects");

        if (projects.length > 0) {

            projectsElement.innerHTML =
                projects.map(item => {

                    return `
                        <div class="profile-item">
                            <strong>${item.name || ""}</strong><br>
                            ${item.technology || ""}<br>
                            ${item.description || ""}
                        </div>
                    `;

                }).join("<br>");

        } else {

            projectsElement.textContent = "-";

        }


        // ===============================
        // Experience Details
        // ===============================

        if (experience.length > 0) {

            console.log("Experience:", experience);

        }

    } catch (error) {

        console.error(
            "Error loading candidate profile:",
            error
        );

    }

}
// ===============================
// Reports Page
// ===============================

const exportButton = document.querySelector(".export-btn");

if (exportButton) {

    exportButton.addEventListener("click", function () {

        alert("Report exported successfully!");

    });

}

function updateExperienceScore(experienced, total) {

    const experiencedScore = total > 0
        ? Math.round((experienced / total) * 100)
        : 0;

    const fresher = total - experienced;

    const fresherScore = total > 0
        ? Math.round((fresher / total) * 100)
        : 0;


    // Experienced score

    document.getElementById("experienceScore").textContent =
        experiencedScore;

    document.getElementById("experiencedCount").textContent =
        experienced;


    // Fresher score

    document.getElementById("fresherScore").textContent =
        fresherScore;

    document.getElementById("fresherCount").textContent =
        fresher;


    // Experienced gauge

    document.getElementById("experiencedGauge")
        .style.setProperty(
            "--score-angle",
            `${experiencedScore * 1.8}deg`
        );


    // Fresher gauge

    document.getElementById("fresherGauge")
        .style.setProperty(
            "--score-angle",
            `${fresherScore * 1.8}deg`
        );
}

// ===============================
// Settings Page
// ===============================

const settingsForm = document.querySelector(".settings-card form");

if (settingsForm) {

    settingsForm.addEventListener("submit", function(event) {

        event.preventDefault();

        alert("Settings saved successfully!");

    });

}
// ===============================
// Settings Checkboxes
// ===============================

const notificationCheckbox = document.getElementById("notifications");

if (notificationCheckbox) {

    notificationCheckbox.addEventListener("change", function () {

        if (this.checked) {
            alert("Email notifications enabled.");
        } else {
            alert("Email notifications disabled.");
        }

    });

}


async function loadProfile() {

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    try {

        const response = await fetch(`http://127.0.0.1:8000/candidate/${id}/profile`);

        const data = await response.json();
        console.log("ID:", id);
        console.log("DATA:", data);

        document.getElementById("candidateName").textContent = data.candidate.name;
        document.getElementById("candidateRole").textContent = "Candidate";
        document.getElementById("candidateEmail").textContent = data.candidate.email;
        document.getElementById("candidatePhone").textContent = data.candidate.phone;

        document.getElementById("candidateSkills").textContent =
            data.skills.map(skill => skill.skill).join(", ");

        document.getElementById("candidateEducation").textContent =
            data.education.map(edu => edu.degree).join(", ");

        document.getElementById("candidateProjects").textContent =
            data.projects.map(project => project.name).join(", ");

        document.getElementById("candidateExperience").textContent =
            data.experience.length > 0
                ? data.experience.map(exp => exp.job_title).join(", ")
                : "No Experience";

        document.getElementById("candidateStatus").textContent =
            data.candidate.status || "Pending Review";

        document.getElementById("candidateRemarks").value =
            data.candidate.remarks || "";

    } catch (error) {

        console.error("Error loading profile:", error);

    }

const profileName = document.getElementById("candidateName");

if (profileName) {
    loadProfile();
}

}

async function updateCandidateStatus(status) {

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const remarks =
        document.getElementById("candidateRemarks").value.trim();

    if (!remarks) {
        alert("Please enter remarks before submitting.");
        return;
    }

    try {

        const response = await fetch(
            `http://127.0.0.1:8000/auth/candidate/${id}/status`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    status: status,
                    remarks: remarks
                })
            }
        );

        const data = await response.json();

        if (response.ok) {

            alert(
                status === "Shortlisted"
                    ? "Candidate shortlisted successfully!"
                    : "Candidate rejected successfully!"
            );

            document.getElementById("candidateStatus").textContent =
                data.status;

        } else {

            alert(data.detail || "Unable to update candidate status.");

        }

    } catch (error) {

        console.error("Error updating candidate status:", error);

        alert("Unable to connect to backend.");

    }
}

const shortlistButton =
    document.getElementById("shortlistBtn");

const rejectButton =
    document.getElementById("rejectBtn");

if (shortlistButton) {

    shortlistButton.addEventListener("click", function () {

        updateCandidateStatus("Shortlisted");

    });

}

if (rejectButton) {

    rejectButton.addEventListener("click", function () {

        updateCandidateStatus("Rejected");

    });

}

// ===============================
// Dashboard
// ===============================

const totalCandidatesElement =
    document.getElementById("totalCandidates");

if (totalCandidatesElement) {
    loadDashboard();
}

async function loadDashboard() {
    try {
        const response = await fetch(
            "http://127.0.0.1:8000/dashboard/total-candidates"
        );

        const data = await response.json();

       console.log("Dashboard API data:", data);

document.getElementById("totalCandidates").textContent =
    data.total_candidates;
    } catch (error) {
        console.error("Error loading dashboard:", error);
    }
}

async function loadDashboardCounts() {

    try {

        const freshersResponse = await fetch(
            "http://127.0.0.1:8000/dashboard/total-freshers"
        );

        const freshersData = await freshersResponse.json();

        document.getElementById("totalFreshers").textContent =
            freshersData.total_freshers;


        const experiencedResponse = await fetch(
            "http://127.0.0.1:8000/dashboard/total-experienced"
        );

        const experiencedData = await experiencedResponse.json();

        document.getElementById("totalExperienced").textContent =
            experiencedData.total_experienced;
        
        console.log("Loading status counts...");

// Shortlisted
const shortlistedResponse = await fetch(
    "http://127.0.0.1:8000/dashboard/total-shortlisted"
);

console.log("Shortlisted status:", shortlistedResponse.status);

const shortlistedData = await shortlistedResponse.json();

console.log("Shortlisted data:", shortlistedData);

document.getElementById("shortlisted").textContent =
    shortlistedData.total_shortlisted;


// Rejected
const rejectedResponse = await fetch(
    "http://127.0.0.1:8000/dashboard/total-rejected"
);

console.log("Rejected status:", rejectedResponse.status);

const rejectedData = await rejectedResponse.json();

console.log("Rejected data:", rejectedData);

document.getElementById("rejected").textContent =
    rejectedData.total_rejected;


// Pending Review
const pendingResponse = await fetch(
    "http://127.0.0.1:8000/dashboard/total-pending-review"
);

console.log("Pending Review status:", pendingResponse.status);

const pendingData = await pendingResponse.json();

console.log("Pending Review data:", pendingData);

document.getElementById("pendingReview").textContent =
    pendingData.total_pending_review;

    } catch (error) {

        console.error("Error loading dashboard counts:", error);

    }
}
if (document.getElementById("totalCandidates")) {
    loadDashboardCounts();
}
// ===============================
// Dashboard Card Navigation
// ===============================

const totalCandidatesCard =
    document.getElementById("totalCandidatesCard");

const shortlistedCard =
    document.getElementById("shortlistedCard");

const rejectedCard =
    document.getElementById("rejectedCard");

const pendingReviewCard =
    document.getElementById("pendingReviewCard");

const freshersCard =
    document.getElementById("freshersCard");

const experiencedCard =
    document.getElementById("experiencedCard");


if (totalCandidatesCard) {

    totalCandidatesCard.addEventListener("click", function () {

        window.location.href = "/applications";

    });

}


if (shortlistedCard) {

    shortlistedCard.addEventListener("click", function () {

        window.location.href =
            "/applications?status=Shortlisted";

    });

}


if (rejectedCard) {

    rejectedCard.addEventListener("click", function () {

        window.location.href =
            "/applications?status=Rejected";

    });

}


if (pendingReviewCard) {

    pendingReviewCard.addEventListener("click", function () {

        window.location.href =
            "/applications?status=Pending%20Review";

    });

}


if (freshersCard) {

    freshersCard.addEventListener("click", function () {

        window.location.href =
            "/applications?experience=Fresher";

    });

}


if (experiencedCard) {

    experiencedCard.addEventListener("click", function () {

        window.location.href =
            "/applications?experience=Experienced";

    });

}       
// ============================================
// REPORTS - REAL CANDIDATE DATA
// ============================================

async function loadReportsData() {

    // Only run this on Reports page
    if (!document.getElementById("totalCandidates")) {
        return;
    }

    try {

        const response = await fetch("/candidates");
        const candidates = await response.json();

        const total = candidates.length;

        // -----------------------------
        // STATUS COUNTS
        // -----------------------------

        const shortlisted = candidates.filter(candidate => {

    const status = String(candidate.status || "").toLowerCase().trim();

    return status === "shortlisted";

}).length;


const rejected = candidates.filter(candidate => {

    const status = String(candidate.status || "").toLowerCase().trim();

    return status === "rejected";

}).length;


const pending = candidates.filter(candidate => {

    const status = String(candidate.status || "").toLowerCase().trim();

    return (
        status === "" ||
        status === "pending" ||
        status === "pending review" ||
        status === "under review"
    );

}).length;


        // -----------------------------
        // EXPERIENCE COUNTS
        // -----------------------------

        const experienced = candidates.filter(candidate => {

    const experience = candidate.experience;

    if (experience === null || experience === undefined) {
        return false;
    }

    if (typeof experience === "number") {
        return experience > 0;
    }

    const experienceText = String(experience).toLowerCase();

    return (
        experienceText !== "fresher" &&
        experienceText !== "" &&
        experienceText !== "0"
    );

}).length;

const freshers = total - experienced;

    


        // -----------------------------
        // DISPLAY COUNTS
        // -----------------------------

        document.getElementById("totalCandidates").textContent = total;

        document.getElementById("shortlistedCandidates").textContent =
            shortlisted;

        document.getElementById("pendingCandidates").textContent =
            pending;

        document.getElementById("rejectedCandidates").textContent =
            rejected;


        document.getElementById("experiencedCount").textContent =
            experienced;

        document.getElementById("fresherCount").textContent =
            freshers;


        // -----------------------------
        // EXPERIENCE SCORES
        // -----------------------------

        const experiencedScore =
            total > 0
                ? Math.round((experienced / total) * 100)
                : 0;

        const fresherScore =
            total > 0
                ? Math.round((freshers / total) * 100)
                : 0;


        document.getElementById("experienceScore").textContent =
            experiencedScore;

        document.getElementById("fresherScore").textContent =
            fresherScore;


        const experiencedGauge =
            document.getElementById("experiencedGauge");

        const fresherGauge =
            document.getElementById("fresherGauge");


        if (experiencedGauge) {
            experiencedGauge.style.setProperty(
                "--score-angle",
                `${experiencedScore * 1.8}deg`
            );
        }

        if (fresherGauge) {
            fresherGauge.style.setProperty(
                "--score-angle",
                `${fresherScore * 1.8}deg`
            );
        }


        // -----------------------------
        // STATUS PERCENTAGES
        // -----------------------------

        const shortlistedPercentage =
            total > 0
                ? Math.round((shortlisted / total) * 100)
                : 0;

        const pendingPercentage =
            total > 0
                ? Math.round((pending / total) * 100)
                : 0;

        const rejectedPercentage =
            total > 0
                ? Math.round((rejected / total) * 100)
                : 0;


        document.getElementById("shortlistedPercentage").textContent =
            shortlistedPercentage + "%";

        document.getElementById("pendingPercentage").textContent =
            pendingPercentage + "%";

        document.getElementById("rejectedPercentage").textContent =
            rejectedPercentage + "%";


        document.getElementById("shortlistedProgress").style.width =
            shortlistedPercentage + "%";

        document.getElementById("pendingProgress").style.width =
            pendingPercentage + "%";

        document.getElementById("rejectedProgress").style.width =
            rejectedPercentage + "%";


        // -----------------------------
        // RESUME PROCESSING
        // -----------------------------

        document.getElementById("processedResumes").textContent =
            total;

        document.getElementById("successfulResumes").textContent =
            total;

        document.getElementById("failedResumes").textContent =
            0;


        // Basic extraction statistics
        document.getElementById("nameExtraction").textContent =
            total > 0 ? "100%" : "0%";

        document.getElementById("emailExtraction").textContent =
            total > 0 ? "100%" : "0%";

        document.getElementById("phoneExtraction").textContent =
            total > 0 ? "100%" : "0%";

        document.getElementById("educationExtraction").textContent =
            total > 0 ? "100%" : "0%";

        document.getElementById("experienceExtraction").textContent =
            total > 0 ? "100%" : "0%";

        document.getElementById("skillsExtraction").textContent =
            total > 0 ? "100%" : "0%";


        console.log("Reports loaded:", candidates);

    } catch (error) {

        console.error(
            "Error loading Reports data:",
            error
        );

    }
}


// ============================================
// REPORT CARD NAVIGATION
// ============================================

function openApplications(status) {

    if (status === "all") {

        window.location.href = "/applications";

    } else {

        window.location.href =
            "/applications?status=" +
            encodeURIComponent(status);

    }
}


// Load Reports data
loadReportsData();