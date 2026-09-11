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
formData.append("full_name", document.getElementById("fullName").value);
formData.append("email", document.getElementById("email").value);
formData.append("phone", document.getElementById("phone").value);
formData.append("role", document.getElementById("role").value);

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

let allCandidates = [];
let skillMatchingIds = null;

let parsingStatusFilter = "";
let parsingStatusMap = new Map();

// ===============================
// Load Applications
// ===============================

if (applicationsBody) {
    loadCandidates();
}


// ===============================
// Load Candidates
// ===============================

async function loadCandidates() {

    try {

        console.log("Loading candidates...");

        const response = await fetch("/candidates");

        console.log("Candidate API status:", response.status);

        if (!response.ok) {
            throw new Error(
                `Candidate API failed: ${response.status}`
            );
        }

        const candidates = await response.json();

        console.log("Candidates received:", candidates);

        if (!Array.isArray(candidates)) {
            throw new Error("Candidate API did not return an array.");
        }

        allCandidates = candidates;

        // ===============================
// Load Resume Parsing Statuses
// ===============================

await loadParsingStatuses(candidates);

        // Read filters from URL
        const params =
            new URLSearchParams(window.location.search);

        const statusParam =
            params.get("status");

        const experienceParam =
            params.get("experience");
        const parsingParam =
    params.get("parsing");

if (parsingParam) {

    parsingStatusFilter =
        parsingParam;

}
const skillParam =
    params.get("skill");

if (skillParam) {

    const skillResponse =
        await fetch(
            `/dashboard/search-skill/${encodeURIComponent(skillParam)}`
        );

    if (skillResponse.ok) {

        const skillCandidates =
            await skillResponse.json();

        skillMatchingIds =
            new Set(
                skillCandidates.map(
                    candidate => candidate.id
                )
            );

    }

}
        if (statusParam && statusFilter) {

            statusFilter.value = statusParam;

        }

        if (experienceParam && experienceFilter) {

            // Dashboard sends "Experienced"
            // but the Applications HTML currently
            // does not have this option.
            if (experienceParam === "Experienced") {

                const option =
                    Array.from(
                        experienceFilter.options
                    ).find(
                        option => option.value === "Experienced"
                    );

                if (option) {
                    experienceFilter.value = "Experienced";
                }

            } else {

                experienceFilter.value = experienceParam;

            }

        }

        displayCandidates(candidates);

        applyFilters();

    } catch (error) {

        console.error(
            "Error loading candidates:",
            error
        );

        applicationsBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; padding:25px;">
                    Unable to load candidates.
                    Please check the backend server.
                </td>
            </tr>
        `;

    }

}

// ===============================
// Load Resume Parsing Status
// ===============================

async function loadParsingStatuses(candidates) {

    parsingStatusMap.clear();

    for (const candidate of candidates) {

        try {

            const response = await fetch(
                `/candidate/${candidate.id}/profile`
            );

            // If profile cannot be loaded → failed
            if (!response.ok) {

                parsingStatusMap.set(
                    candidate.id,
                    "parsing-failed"
                );

                continue;
            }

            const profile = await response.json();

            const candidateData =
                profile.candidate || {};

            const education =
                profile.education || [];

            const experience =
                profile.experience || [];

            const skills =
                profile.skills || [];


            // Check extracted fields

            const hasName =
                !!candidateData.name &&
                String(candidateData.name).trim() !== "";

            const hasEmail =
                !!candidateData.email &&
                String(candidateData.email).trim() !== "";

            const hasPhone =
                !!candidateData.phone &&
                String(candidateData.phone).trim() !== "";

            const hasEducation =
                education.length > 0;

            const hasExperience =
                experience.length > 0;

            const hasSkills =
                skills.length > 0;


            const extractedFields = [
                hasName,
                hasEmail,
                hasPhone,
                hasEducation,
                hasExperience,
                hasSkills
            ];

            const extractedCount =
                extractedFields.filter(Boolean).length;


            // Determine parsing status

            if (extractedCount === 6) {

                parsingStatusMap.set(
                    candidate.id,
                    "successfully-parsed"
                );

            }
            else if (extractedCount > 0) {

                parsingStatusMap.set(
                    candidate.id,
                    "partially-parsed"
                );

            }
            else {

                parsingStatusMap.set(
                    candidate.id,
                    "parsing-failed"
                );

            }

        }
        catch (error) {

            console.error(
                `Error checking parsing status for candidate ${candidate.id}:`,
                error
            );

            parsingStatusMap.set(
                candidate.id,
                "parsing-failed"
            );

        }
    }

    console.log(
        "Parsing Status Map:",
        parsingStatusMap
    );
}
// ===============================
// Display Candidates
// ===============================

function displayCandidates(candidates) {

    applicationsBody.innerHTML = "";

    if (!candidates || candidates.length === 0) {

        applicationsBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center; padding:25px;">
                    No candidates found.
                </td>
            </tr>
        `;

        return;
    }

    candidates.forEach(candidate => {

        const status =
            candidate.status || "Pending Review";

        const remarks =
            candidate.remarks || "-";

        const row =
            document.createElement("tr");

        row.dataset.candidateId =
            candidate.id;

        row.innerHTML = `
            <td>
                ${candidate.name || "-"}
            </td>
            <td>
                ${candidate.role || "-"}
            </td>
            <td>
                ${candidate.experience || "Fresher"}
            </td>

            <td>
                ${status}
            </td>

            <td>
                ${remarks}
            </td>

            <td>
                <a href="/candidate-profile?id=${candidate.id}">
                    <button type="button">
                        View
                    </button>
                </a>
            </td>
        `;

        applicationsBody.appendChild(row);

    });

}


// ===============================
// Apply Filters
// ===============================

function applyFilters() {

    if (!applicationsBody) {
        return;
    }

    const searchValue =
        searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

    const skillValue =
        skillsFilter
            ? skillsFilter.value.toLowerCase().trim()
            : "";

    const experienceValue =
        experienceFilter
            ? experienceFilter.value
            : "";

    const statusValue =
        statusFilter
            ? statusFilter.value
            : "";

    const rows =
        Array.from(
            applicationsBody.querySelectorAll("tr")
        );

    const matchingRows = [];

    rows.forEach(row => {

        if (!row.cells || row.cells.length < 5) {
            return;
        }

        const candidateName =
            row.cells[0]
                .textContent
                .toLowerCase()
                .trim();

        const experience =
            row.cells[1]
                .textContent
                .trim();

        const status =
            row.cells[2]
                .textContent
                .trim();

        const candidateId =
    Number(row.dataset.candidateId);

        // Search
        const matchesSearch =
            candidateName.includes(searchValue);

        // Skill
        let matchesSkill = true;

        if (skillMatchingIds !== null) {

            const candidateId =
                Number(row.dataset.candidateId);

            matchesSkill =
                skillMatchingIds.has(candidateId);

        }

        // Experience
        let matchesExperience = true;

        if (experienceValue === "Fresher") {

            matchesExperience =
                experience === "Fresher";

        }

        else if (experienceValue === "Experienced") {

            matchesExperience =
                experience !== "Fresher";

        }

        // Status
        const matchesStatus =
            statusValue === "" ||
            status === statusValue;

// Resume Parsing Status
const candidateParsingStatus =
    parsingStatusMap.get(candidateId);

const matchesParsingStatus =
    parsingStatusFilter === "" ||
    candidateParsingStatus === parsingStatusFilter;

        if (
            matchesSearch &&
            matchesSkill &&
            matchesExperience &&
            matchesStatus &&
            matchesParsingStatus
        ) {

            matchingRows.push(row);

        }

    });


    // Hide every row
    rows.forEach(row => {
        row.style.display = "none";
    });


    // Pagination
    const totalPages =
        Math.ceil(
            matchingRows.length /
            candidatesPerPage
        );

    if (
        currentPage > totalPages &&
        totalPages > 0
    ) {
        currentPage = totalPages;
    }

    if (totalPages === 0) {
        currentPage = 1;
    }


    const startIndex =
        (currentPage - 1) *
        candidatesPerPage;

    const endIndex =
        startIndex +
        candidatesPerPage;


    matchingRows
        .slice(startIndex, endIndex)
        .forEach(row => {

            row.style.display = "";

        });


    createPagination(totalPages);

}


// ===============================
// Pagination
// ===============================

function createPagination(totalPages) {

    if (!pagination) {
        return;
    }

    pagination.innerHTML = "";

    if (totalPages <= 1) {
        return;
    }


    // Previous
    const previousButton =
        document.createElement("button");

    previousButton.textContent =
        "Previous";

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

    pagination.appendChild(
        previousButton
    );


    // Page numbers
    for (
        let page = 1;
        page <= totalPages;
        page++
    ) {

        const pageButton =
            document.createElement("button");

        pageButton.textContent =
            page;

        if (page === currentPage) {

            pageButton.classList.add(
                "active"
            );

        }

        pageButton.addEventListener(
            "click",
            function () {

                currentPage = page;

                applyFilters();

            }
        );

        pagination.appendChild(
            pageButton
        );

    }


    // Next
    const nextButton =
        document.createElement("button");

    nextButton.textContent =
        "Next";

    nextButton.disabled =
        currentPage === totalPages;

    nextButton.addEventListener(
        "click",
        function () {

            if (
                currentPage < totalPages
            ) {

                currentPage++;

                applyFilters();

            }

        }
    );

    pagination.appendChild(
        nextButton
    );

}


// ===============================
// Skill Filter
// ===============================

async function filterBySkill() {

    if (!skillsFilter) {
        return;
    }

    const skill =
        skillsFilter.value
            .trim();


    // Empty skill
    if (!skill) {

        skillMatchingIds = null;

        currentPage = 1;

        applyFilters();

        return;
    }


    try {

        const response =
            await fetch(
                `/dashboard/search-skill/${encodeURIComponent(skill)}`
            );

        if (!response.ok) {

            throw new Error(
                `Skill search failed: ${response.status}`
            );

        }

        const candidates =
            await response.json();

        skillMatchingIds =
            new Set(
                candidates.map(
                    candidate => candidate.id
                )
            );

        currentPage = 1;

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
        "input",
        function () {

            currentPage = 1;

            applyFilters();

        }
    );

}


if (skillsFilter) {

    skillsFilter.addEventListener(
        "input",
        async function () {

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
        document.getElementById("candidateRole").textContent =
        data.candidate.role || "Role Not Specified";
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
}   // closes loadProfile()
const profileName = document.getElementById("candidateName");

if (profileName) {
    loadProfile();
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
            `http://127.0.0.1:8000/candidate/${id}/status`,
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
    if (!document.getElementById("exportReport")) {
        return;
    }

    try {

        const response = await fetch(
    "http://127.0.0.1:8000/candidates"
);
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

const processedCount = candidates.length;

let successfulCount = 0;
let partialCount = 0;
let failedCount = 0;

let nameCount = 0;
let emailCount = 0;
let phoneCount = 0;
let educationCount = 0;
let experienceCount = 0;
let skillsCount = 0;


// Check every candidate profile
for (const candidate of candidates) {

    try {

        const profileResponse = await fetch(
            `/candidate/${candidate.id}/profile`
        );

        if (!profileResponse.ok) {
            failedCount++;
            continue;
        }

        const profile = await profileResponse.json();

        const candidateData =
            profile.candidate || {};

        const education =
            profile.education || [];

        const experience =
            profile.experience || [];

        const skills =
            profile.skills || [];

        const extraInfo =
            profile.extra_info || null;


        // -----------------------------
        // Check extracted fields
        // -----------------------------

        const hasName =
            !!candidateData.name &&
            candidateData.name.trim() !== "";

        const hasEmail =
            !!candidateData.email &&
            candidateData.email.trim() !== "";

        const hasPhone =
            !!candidateData.phone &&
            candidateData.phone.trim() !== "";

        const hasEducation =
            education.length > 0;

const isFresher =
    candidate.experience === null ||
    candidate.experience === undefined ||
    String(candidate.experience).toLowerCase().trim() === "" ||
    String(candidate.experience).toLowerCase().trim() === "fresher" ||
    String(candidate.experience).trim() === "0";

const hasExperience =
    experience.length > 0 || isFresher;

        const hasSkills =
            skills.length > 0;


        // -----------------------------
        // Extraction counts
        // -----------------------------

        if (hasName) {
            nameCount++;
        }

        if (hasEmail) {
            emailCount++;
        }

        if (hasPhone) {
            phoneCount++;
        }

        if (hasEducation) {
            educationCount++;
        }

        if (hasExperience) {
            experienceCount++;
        }

        if (hasSkills) {
            skillsCount++;
        }


        // -----------------------------
        // Determine parsing status
        // -----------------------------

        const extractedFields = [
            hasName,
            hasEmail,
            hasPhone,
            hasEducation,
            hasExperience,
            hasSkills
        ];

        const extractedCount =
            extractedFields.filter(Boolean).length;


        if (extractedCount === 6) {

            successfulCount++;

        } else if (extractedCount > 0) {

            partialCount++;

        } else {

            failedCount++;

        }

    } catch (error) {

        console.error(
            `Error checking candidate ${candidate.id}:`,
            error
        );

        failedCount++;
    }
}


// -----------------------------
// Display Resume Counts
// -----------------------------

document.getElementById("processedResumes").textContent =
    processedCount;

document.getElementById("successfulResumes").textContent =
    successfulCount;

document.getElementById("partialResumes").textContent =
    partialCount;

document.getElementById("failedResumes").textContent =
    failedCount;


// -----------------------------
// Extraction Percentages
// -----------------------------

function extractionPercentage(count) {

    if (processedCount === 0) {
        return "0%";
    }

    return Math.round(
        (count / processedCount) * 100
    ) + "%";
}


document.getElementById("nameExtraction").textContent =
    extractionPercentage(nameCount);

document.getElementById("emailExtraction").textContent =
    extractionPercentage(emailCount);

document.getElementById("phoneExtraction").textContent =
    extractionPercentage(phoneCount);

document.getElementById("educationExtraction").textContent =
    extractionPercentage(educationCount);

document.getElementById("experienceExtraction").textContent =
    extractionPercentage(experienceCount);

document.getElementById("skillsExtraction").textContent =
    extractionPercentage(skillsCount);


console.log("Resume Processing:", {
    processed: processedCount,
    successful: successfulCount,
    partial: partialCount,
    failed: failedCount,
    extraction: {
        name: nameCount,
        email: emailCount,
        phone: phoneCount,
        education: educationCount,
        experience: experienceCount,
        skills: skillsCount
    }
});
}  catch (error) {

        console.error(
            "Error loading Reports data:",
            error
        );

    }

}   // closes loadReportsData()

// ============================================
// EXPORT REPORT AS PDF
// ============================================

async function exportReportAsPDF() {

    const report = document.querySelector(".reports-card");

    if (!report) {
        console.error("Reports section not found.");
        return;
    }

    const button = document.getElementById("exportReport");

    try {

        // Temporarily change button text
        if (button) {
            button.textContent = "Generating PDF...";
            button.disabled = true;
        }

        const options = {

            margin: 0.3,

            filename: "Resume_Parser_Report.pdf",

            image: {
                type: "jpeg",
                quality: 0.98
            },

            html2canvas: {
                scale: 2,
                useCORS: true,
                backgroundColor: "#ffffff"
            },

            jsPDF: {
                unit: "in",
                format: "a4",
                orientation: "portrait"
            }

        };

        await html2pdf()
            .set(options)
            .from(report)
            .save();

    } catch (error) {

        console.error(
            "Error exporting report:",
            error
        );

        alert("Unable to generate the PDF.");

    } finally {

        if (button) {
            button.textContent = "Export Report";
            button.disabled = false;
        }

    }
}
document.addEventListener("DOMContentLoaded", function () {

    const exportButton =
        document.getElementById("exportReport");

    if (exportButton) {

        exportButton.addEventListener(
            "click",
            exportReportAsPDF
        );

    }

});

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

// ============================================
// REPORTS - REQUIRED SKILLS
// ============================================

const addSkillBtn = document.getElementById("addSkillBtn");
const addSkillForm = document.getElementById("addSkillForm");
const skillInput = document.getElementById("skillInput");
const saveSkillBtn = document.getElementById("saveSkillBtn");
const cancelSkillBtn = document.getElementById("cancelSkillBtn");
const skillTags = document.getElementById("skillTags");


// Store required skills in browser
let requiredSkills =
    JSON.parse(localStorage.getItem("requiredSkills")) || [];


// ============================================
// SHOW REQUIRED SKILL FORM
// ============================================

if (addSkillBtn) {

    addSkillBtn.addEventListener("click", function () {

        addSkillForm.style.display = "flex";

        skillInput.focus();

    });

}


// ============================================
// CANCEL ADD SKILL
// ============================================

if (cancelSkillBtn) {

    cancelSkillBtn.addEventListener("click", function () {

        skillInput.value = "";

        addSkillForm.style.display = "none";

    });

}


// ============================================
// DISPLAY REQUIRED SKILLS
// ============================================

function displayRequiredSkills() {

    if (!skillTags) {
        return;
    }

    skillTags.innerHTML = "";

    requiredSkills.forEach(skill => {

        const tag = document.createElement("span");

        tag.className = "skill-tag";

        tag.innerHTML = `
            ${skill}
            <button type="button"
                    class="remove-skill"
                    data-skill="${skill}">
                ×
            </button>
        `;

        skillTags.appendChild(tag);

    });

}


// ============================================
// SAVE REQUIRED SKILL
// ============================================

if (saveSkillBtn) {

    saveSkillBtn.addEventListener("click", function () {

        const skill =
            skillInput.value.trim();

        if (!skill) {

            alert("Please enter a skill.");

            return;

        }

        const alreadyExists =
            requiredSkills.some(
                existingSkill =>
                    existingSkill.toLowerCase() ===
                    skill.toLowerCase()
            );

        if (alreadyExists) {

            alert("This skill has already been added.");

            return;

        }

        requiredSkills.push(skill);

        localStorage.setItem(
            "requiredSkills",
            JSON.stringify(requiredSkills)
        );

        skillInput.value = "";

        addSkillForm.style.display = "none";

        displayRequiredSkills();

        loadSkillAvailability();

        loadSkillMatching();

    });

}


// ============================================
// REMOVE REQUIRED SKILL
// ============================================

if (skillTags) {

    skillTags.addEventListener("click", function (event) {

        if (!event.target.classList.contains("remove-skill")) {
            return;
        }

        const skill =
            event.target.dataset.skill;

        requiredSkills =
            requiredSkills.filter(
                item => item !== skill
            );

        localStorage.setItem(
            "requiredSkills",
            JSON.stringify(requiredSkills)
        );

        displayRequiredSkills();

        loadSkillAvailability();

        loadSkillMatching();

    });

}


// ============================================
// SKILL AVAILABILITY
// ============================================

async function loadSkillAvailability() {

    const container =
        document.getElementById("skillAvailability");

    if (!container) {
        return;
    }

    if (requiredSkills.length === 0) {

        container.innerHTML =
            "<p>No required skills added yet.</p>";

        return;

    }

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/dashboard/skill-count"
        );

        if (!response.ok) {
            throw new Error(
                `Skill API failed: ${response.status}`
            );
        }

        const skillData =
            await response.json();

        container.innerHTML = "";

        requiredSkills.forEach(requiredSkill => {

            const match =
                skillData.find(item =>
                    String(item.skill)
                        .toLowerCase()
                        .trim() ===
                    requiredSkill.toLowerCase().trim()
                );

            const count =
                match ? match.count : 0;

            const skillRow =
    document.createElement("div");

skillRow.className =
    "skill-availability-item clickable-skill";

skillRow.dataset.skill =
    requiredSkill;

skillRow.innerHTML = `
    <span>${requiredSkill}</span>
    <strong>${count}</strong>
`;

skillRow.addEventListener("click", function () {

    const skill =
        this.dataset.skill;

    window.location.href =
        "/applications?skill=" +
        encodeURIComponent(skill);

});

container.appendChild(skillRow);

        });

    } catch (error) {

        console.error(
            "Error loading skill availability:",
            error
        );

        container.innerHTML =
            "<p>Unable to load skill availability.</p>";

    }

}


// ============================================
// CANDIDATE SKILL MATCHING
// ============================================

async function loadSkillMatching() {

    const matchingElement =
        document.getElementById("matchingCandidates");

    const partialElement =
        document.getElementById("partialMatchingCandidates");

    if (!matchingElement || !partialElement) {
        return;
    }

    // No required skills
    if (requiredSkills.length === 0) {

        matchingElement.textContent = "0";
        partialElement.textContent = "0";

        return;
    }

    try {

        // Get all candidates
        const response =
            await fetch("/candidates");

        if (!response.ok) {
            throw new Error(
                `Candidates API failed: ${response.status}`
            );
        }

        const candidates =
            await response.json();

        let fullMatches = 0;
        let partialMatches = 0;

        // Check every candidate
        for (const candidate of candidates) {

            try {

                // Get ONLY this candidate's skills
                const skillsResponse =
                    await fetch(
                        `/candidate/${candidate.id}/skills`
                    );

                if (!skillsResponse.ok) {
                    continue;
                }

                const skills =
                    await skillsResponse.json();

                // Convert candidate skills to lowercase
                const candidateSkills =
                    skills.map(skill =>
                        String(skill.skill)
                            .toLowerCase()
                            .trim()
                    );

                // Find matching required skills
                const matchedSkills =
                    requiredSkills.filter(
                        requiredSkill =>
                            candidateSkills.includes(
                                String(requiredSkill)
                                    .toLowerCase()
                                    .trim()
                            )
                    );

                // ALL required skills matched
                if (
                    matchedSkills.length ===
                    requiredSkills.length
                ) {

                    fullMatches++;

                }

                // SOME but not all matched
                else if (
                    matchedSkills.length > 0
                ) {

                    partialMatches++;

                }

            } catch (error) {

                console.error(
                    `Error loading skills for candidate ${candidate.id}:`,
                    error
                );

            }

        }

        // Display results
        matchingElement.textContent =
            fullMatches;

        partialElement.textContent =
            partialMatches;

        console.log(
            "Required Skills:",
            requiredSkills
        );

        console.log(
            "Full Matches:",
            fullMatches
        );

        console.log(
            "Partial Matches:",
            partialMatches
        );

    } catch (error) {

        console.error(
            "Error loading candidate skill matching:",
            error
        );

        matchingElement.textContent = "0";
        partialElement.textContent = "0";
    }
}

// ============================================
// INITIALIZE REPORT SKILLS
// ============================================

if (document.getElementById("exportReport")) {

    displayRequiredSkills();

    loadSkillAvailability();

    loadSkillMatching();

}
// ===============================
// REPORT CARD NAVIGATION
// ===============================

function openApplications(filter) {

    if (filter === "all") {

        window.location.href =
            "/applications";

        return;
    }


    if (filter === "Shortlisted") {

        window.location.href =
            "/applications?status=Shortlisted";

        return;
    }


    if (filter === "Pending") {

        window.location.href =
            "/applications?status=Pending Review";

        return;
    }


    if (filter === "Rejected") {

        window.location.href =
            "/applications?status=Rejected";

        return;
    }


    // Resume parsing filters

    if (filter === "successfully-parsed") {

        window.location.href =
            "/applications?parsing=successfully-parsed";

        return;
    }


    if (filter === "partially-parsed") {

        window.location.href =
            "/applications?parsing=partially-parsed";

        return;
    }


    if (filter === "parsing-failed") {

        window.location.href =
            "/applications?parsing=parsing-failed";

        return;
    }

}
// ============================================
// SIDEBAR TOGGLE
// ============================================

document.addEventListener("DOMContentLoaded", function () {

    const hamburgerBtn =
        document.getElementById("hamburgerBtn");

    const sidebar =
        document.getElementById("sidebar");

    if (hamburgerBtn && sidebar) {

        hamburgerBtn.addEventListener(
            "click",
            function () {

                sidebar.classList.toggle("open");

            }
        );

    }

});

// ===============================
// Track Application
// ===============================

async function trackApplication() {

    const email = document.getElementById("trackEmail").value.trim();
    const result = document.getElementById("trackingResult");

    if (!email) {
        result.innerHTML = `
            <p style="color: #d32f2f;">
                Please enter your email address.
            </p>
        `;
        return;
    }

    try {

        const response = await fetch(
            `http://127.0.0.1:8000/track-application?email=${encodeURIComponent(email)}`
        );

        const data = await response.json();

        if (!response.ok) {

            result.innerHTML = `
                <p style="color: #d32f2f;">
                    ${data.detail || "No application found."}
                </p>
            `;

            return;
        }

        result.innerHTML = `
            <div class="tracking-card">

                <h2>Application Details</h2>

                <p>
                    <strong>Name:</strong>
                    ${data.name || "-"}
                </p>

                <p>
                    <strong>Email:</strong>
                    ${data.email || "-"}
                </p>

                <p>
                    <strong>Role Applied For:</strong>
                    ${data.role || "Not Specified"}
                </p>

                <p>
                    <strong>Status:</strong>
                    <span class="tracking-status status-${(data.status || "Pending Review").toLowerCase().replace(/\s+/g, "-")}">
    ${data.status || "Pending Review"}
</span>
                </p>

                ${
                    data.remarks
                    ? `
                    <p>
                        <strong>HR Remarks:</strong>
                        ${data.remarks}
                    </p>
                    `
                    : ""
                }

            </div>
        `;

    } catch (error) {

        console.error("Tracking error:", error);

        result.innerHTML = `
            <p style="color: #d32f2f;">
                Unable to connect to the server.
            </p>
        `;
    }
}