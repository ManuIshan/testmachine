const API_BASE_URL = "http://127.0.0.1:8000/api";

let modules = [];
let selectedModuleIds = JSON.parse(
    localStorage.getItem("selectedModuleIds") || "[]"
);

const modulesContainer = document.getElementById("modulesContainer");
const modulesLoading = document.getElementById("modulesLoading");
const selectedPath = document.getElementById("selectedPath");
const emptyPath = document.getElementById("emptyPath");
const moduleCount = document.getElementById("moduleCount");
const pathCount = document.getElementById("pathCount");
const savePathBtn = document.getElementById("savePathBtn");
const alertContainer = document.getElementById("alertContainer");

async function loadModules() {
    try {
        modulesLoading.classList.remove("d-none");

        const response = await fetch(`${API_BASE_URL}/modules/`);

        if (!response.ok) {
            throw new Error("Unable to load modules.");
        }

        modules = await response.json();

        selectedModuleIds = selectedModuleIds.filter(id =>
            modules.some(module => module.id === id)
        );

        saveSelectedModules();
        renderModules();
        renderSelectedPath();
        updateCounts();
    } catch (error) {
        console.error(error);
        showAlert(
            "Unable to load modules. Please make sure Django is running.",
            "danger"
        );
    } finally {
        modulesLoading.classList.add("d-none");
    }
}

function renderModules() {
    modulesContainer.innerHTML = "";

    modules.forEach(module => {
        const selected = selectedModuleIds.includes(module.id);
        const prerequisite = module.prerequisite
            ? modules.find(item => item.id === module.prerequisite)
            : null;

        const card = document.createElement("div");

        card.className = "card module-card border-0 shadow-sm rounded-4";

        card.innerHTML = `
            <div class="card-body p-4">
                <div class="d-flex justify-content-between align-items-start gap-3">
                    <div class="d-flex gap-3">
                        <div class="module-icon bg-primary-subtle text-primary rounded-3 d-flex align-items-center justify-content-center flex-shrink-0">
                            <i class="bi bi-journal-code"></i>
                        </div>
                        <div>
                            <h3 class="h6 fw-bold mb-1">${escapeHtml(module.title)}</h3>
                            <span class="badge ${getTierClass(module.tier)}">
                                ${escapeHtml(module.tier)}
                            </span>
                        </div>
                    </div>
                </div>

                <p class="text-secondary small mt-3 mb-3">
                    ${escapeHtml(module.description)}
                </p>

                <div class="d-flex justify-content-between align-items-center gap-2">
                    ${
                        prerequisite
                            ? `
                                <small class="text-secondary">
                                    <i class="bi bi-lock me-1"></i>
                                    Requires <strong>${escapeHtml(prerequisite.title)}</strong>
                                </small>
                            `
                            : `
                                <small class="text-success">
                                    <i class="bi bi-unlock me-1"></i>
                                    No prerequisite
                                </small>
                            `
                    }

                    <button
                        type="button"
                        class="btn ${selected ? "btn-outline-danger" : "btn-primary"} btn-sm rounded-3 module-action-btn"
                    >
                        <i class="bi ${selected ? "bi-dash-circle" : "bi-plus-circle"} me-1"></i>
                        ${selected ? "Remove" : "Add to Plan"}
                    </button>
                </div>
            </div>
        `;

        card.querySelector(".module-action-btn").addEventListener(
            "click",
            () => toggleModule(module.id)
        );

        modulesContainer.appendChild(card);
    });
}

function toggleModule(moduleId) {
    if (selectedModuleIds.includes(moduleId)) {
        removeModule(moduleId);
    } else {
        addModule(moduleId);
    }
}

function addModule(moduleId) {
    const module = modules.find(item => item.id === moduleId);

    if (!module) return;

    if (module.prerequisite && !selectedModuleIds.includes(module.prerequisite)) {
        const prerequisite = modules.find(
            item => item.id === module.prerequisite
        );

        showAlert(
            `<strong>${escapeHtml(module.title)}</strong> requires <strong>${escapeHtml(prerequisite?.title || "its prerequisite")}</strong> to be selected first.`,
            "danger",
            6000
        );

        return;
    }

    if (!selectedModuleIds.includes(moduleId)) {
        selectedModuleIds.push(moduleId);
    }

    saveSelectedModules();
    renderModules();
    renderSelectedPath();
    updateCounts();

    showAlert(
        `<strong>${escapeHtml(module.title)}</strong> added to your learning path.`,
        "success"
    );
}

function removeModule(moduleId) {
    const module = modules.find(item => item.id === moduleId);

    if (!module) return;

    const dependentModule = modules.find(
        item =>
            item.prerequisite === moduleId &&
            selectedModuleIds.includes(item.id)
    );

    if (dependentModule) {
        showAlert(
            `Remove <strong>${escapeHtml(dependentModule.title)}</strong> first because it depends on <strong>${escapeHtml(module.title)}</strong>.`,
            "danger",
            6000
        );

        return;
    }

    selectedModuleIds = selectedModuleIds.filter(
        id => id !== moduleId
    );

    saveSelectedModules();
    renderModules();
    renderSelectedPath();
    updateCounts();

    showAlert(
        `<strong>${escapeHtml(module.title)}</strong> removed from your learning path.`,
        "success"
    );
}

function renderSelectedPath() {
    if (selectedModuleIds.length === 0) {
        selectedPath.innerHTML = "";
        selectedPath.appendChild(emptyPath);
        emptyPath.classList.remove("d-none");
        return;
    }

    selectedPath.innerHTML = "";

    selectedModuleIds.forEach((moduleId, index) => {
        const module = modules.find(item => item.id === moduleId);

        if (!module) return;

        const selectedCard = document.createElement("div");

        selectedCard.className =
            "selected-module card border-0 bg-light rounded-3 mb-2";

        selectedCard.innerHTML = `
            <div class="card-body py-3 px-3">
                <div class="d-flex align-items-center gap-3">
                    <div
                        class="selected-number bg-primary text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                        style="width:32px;height:32px;"
                    >
                        ${index + 1}
                    </div>

                    <div class="flex-grow-1">
                        <h4 class="h6 fw-semibold mb-1">
                            ${escapeHtml(module.title)}
                        </h4>
                        <span class="text-secondary small">
                            ${escapeHtml(module.tier)}
                        </span>
                    </div>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-danger remove-selected rounded-3"
                        title="Remove module"
                    >
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
            </div>
        `;

        selectedCard
            .querySelector(".remove-selected")
            .addEventListener(
                "click",
                () => removeModule(module.id)
            );

        selectedPath.appendChild(selectedCard);
    });
}

function updateCounts() {
    moduleCount.textContent = `${modules.length} Modules`;
    pathCount.textContent = `${selectedModuleIds.length} Selected`;
}

async function savePath() {
    if (selectedModuleIds.length === 0) {
        showAlert(
            "Please add at least one module before saving your learning path.",
            "danger",
            5000
        );
        return;
    }

    const originalButton = savePathBtn.innerHTML;

    savePathBtn.disabled = true;
    savePathBtn.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        Saving...
    `;

    try {
        const response = await fetch(`${API_BASE_URL}/save-path/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                selected_ids: selectedModuleIds
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "The learning path could not be saved."
            );
        }

        showAlert(
            "Your learning path has been saved successfully.",
            "success",
            5000
        );
    } catch (error) {
        console.error(error);

        showAlert(
            error.message,
            "danger",
            6000
        );
    } finally {
        savePathBtn.disabled = false;
        savePathBtn.innerHTML = originalButton;
    }
}

function saveSelectedModules() {
    localStorage.setItem(
        "selectedModuleIds",
        JSON.stringify(selectedModuleIds)
    );
}

function showAlert(message, type = "success", duration = 4000) {
    const alertElement = document.createElement("div");

    alertElement.className =
        `alert alert-${type} alert-dismissible fade show shadow border-0 mb-2`;

    alertElement.setAttribute("role", "alert");

    const icon = type === "success"
        ? "bi-check-circle-fill"
        : type === "danger"
            ? "bi-exclamation-triangle-fill"
            : "bi-info-circle-fill";

    alertElement.innerHTML = `
        <div class="d-flex align-items-start gap-2">
            <i class="bi ${icon} fs-5"></i>
            <div class="flex-grow-1">${message}</div>
        </div>

        <button
            type="button"
            class="btn-close"
            aria-label="Close"
        ></button>
    `;

    const closeButton = alertElement.querySelector(".btn-close");

    alertContainer.appendChild(alertElement);

    const timeout = setTimeout(() => {
        if (alertElement.isConnected) {
            alertElement.classList.remove("show");

            setTimeout(() => {
                if (alertElement.isConnected) {
                    alertElement.remove();
                }
            }, 150);
        }
    }, duration);

    closeButton.addEventListener("click", () => {
        clearTimeout(timeout);
        alertElement.remove();
    });
}

function getTierClass(tier) {
    switch (tier.toLowerCase()) {
        case "beginner":
            return "text-bg-success";
        case "intermediate":
            return "text-bg-warning";
        case "advanced":
            return "text-bg-primary";
        default:
            return "text-bg-secondary";
    }
}

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value ?? "";
    return div.innerHTML;
}

savePathBtn.addEventListener("click", savePath);

document.addEventListener("DOMContentLoaded", loadModules);