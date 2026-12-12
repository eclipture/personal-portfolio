/**
 * Portfolio JavaScript interactions
 * This file is shared by the Home, About, and Projects pages.
 */

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Update the copyright year when the footer contains the expected element. */
function setupCopyrightYear() {
    const yearElement = document.querySelector("#copyright-year");

    if (yearElement) {
        yearElement.textContent = String(new Date().getFullYear());
    }
}

/* Reveal selected page elements as they enter the viewport. */
function setupScrollReveal() {
    const revealTargets = document.querySelectorAll(
        ".about-section, .timeline-item, .detail-card, .skill-category, " +
        ".content-card, .project-card, .logic-lab"
    );

    if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
        revealTargets.forEach((element) => {
            element.classList.remove("reveal-ready", "is-revealed");
        });
        return;
    }

    revealTargets.forEach((element) => {
        element.classList.add("reveal-ready");
    });

    try {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        return;
                    }

                    entry.target.classList.add("is-revealed");
                    observer.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -40px",
            }
        );

        revealTargets.forEach((element) => revealObserver.observe(element));
    } catch (error) {
        // Keep all content visible if observer setup fails unexpectedly.
        revealTargets.forEach((element) => {
            element.classList.remove("reveal-ready", "is-revealed");
        });
    }
}

/*
 * Add accessible expand/collapse controls to project cards.
 * The details remain visible in browsers where JavaScript is unavailable.
 */
function setupProjectCards() {
    const projectCards = document.querySelectorAll(".project-card");

    projectCards.forEach((card, index) => {
        const details = card.querySelector(".project-details");

        if (!details) {
            return;
        }

        const detailsId = card.id
            ? `${card.id}-details`
            : `project-details-${index + 1}`;

        details.id = detailsId;
        details.hidden = true;

        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.className = "project-toggle";
        toggleButton.setAttribute("aria-expanded", "false");
        toggleButton.setAttribute("aria-controls", detailsId);
        toggleButton.textContent = "Show details";

        toggleButton.addEventListener("click", () => {
            const isExpanded =
                toggleButton.getAttribute("aria-expanded") === "true";

            toggleButton.setAttribute(
                "aria-expanded",
                String(!isExpanded)
            );
            toggleButton.textContent = isExpanded
                ? "Show details"
                : "Hide details";
            details.hidden = isExpanded;
        });

        const content = card.querySelector(".project-content");

        if (content) {
            content.append(toggleButton);
        }
    });
}

/* Logic Lab: three real Boolean-circuit challenges. */
function setupLogicLab() {
    const lab = document.querySelector("#logic-lab");

    if (!lab) {
        return;
    }

    const levels = [
        {
            title: "AND Gate",
            objective: "Switch both inputs until the AND gate produces the target output.",
            target: 1,
            inputs: ["A", "B"],
            hint: "For an AND gate, only 1 AND 1 produces 1.",
            calculate: (inputs) => Boolean(inputs[0] && inputs[1]) ? 1 : 0,
        },
        {
            title: "OR Gate",
            objective: "Find an input combination that makes the OR gate produce the target output.",
            target: 1,
            inputs: ["A", "B"],
            hint: "An OR gate produces 1 when at least one input is 1.",
            calculate: (inputs) => Boolean(inputs[0] || inputs[1]) ? 1 : 0,
        },
        {
            title: "Combined Circuit",
            objective: "Use AND, NOT, and OR together to produce the target output.",
            target: 0,
            inputs: ["A", "B", "C"],
            hint: "Set C to 1 to make NOT C equal 0. Set A to 0 so A AND B stays 0.",
            calculate: (inputs) => {
                const andResult = Boolean(inputs[0] && inputs[1]);
                const notResult = !inputs[2];
                return Boolean(andResult || notResult) ? 1 : 0;
            },
        },
    ];

    const scoreValue = document.querySelector("#logic-score-value");
    const levelLabel = document.querySelector("#logic-level-label");
    const levelTitle = document.querySelector("#logic-level-title");
    const objective = document.querySelector("#logic-objective");
    const targetValue = document.querySelector("#logic-target-value");
    const controls = document.querySelector("#logic-controls");
    const outputValue = document.querySelector("#logic-output-value");
    const circuit = document.querySelector("#logic-circuit");
    const feedback = document.querySelector("#logic-feedback");
    const checkButton = document.querySelector("#logic-check");
    const hintButton = document.querySelector("#logic-hint");
    const completeScreen = document.querySelector("#logic-complete");
    const finalScore = document.querySelector("#logic-final-score");
    const replayButton = document.querySelector("#logic-replay");
    const consolePanel = document.querySelector("#logic-console");
    const levelSteps = Array.from(lab.querySelectorAll("[data-level-step]"));
    const skipButton = document.querySelector("#logic-skip");
    const progressLabel = document.querySelector("#logic-progress-label");
    const progressTrack = document.querySelector("#logic-progress-track");
    const progressFill = document.querySelector("#logic-progress-fill");
    const unlockNotice = document.querySelector("#logic-unlock-notice");
    const moduleCards = Array.from(
        lab.querySelectorAll("[data-profile-module]")
    );
    const unlockedModules = new Set();
    const unlockStorageKey = "portfolioUnlockedModules";
    let profileSkipped = false;

    function updateOverallProgress(restoredCount = currentLevel + 1) {
        if (progressLabel) {
            progressLabel.textContent =
                `${restoredCount} of 3 circuits restored`;
        }
        if (progressTrack) {
            progressTrack.setAttribute("aria-valuenow", String(restoredCount));
        }
        if (progressFill) {
            progressFill.style.width = `${(restoredCount / 3) * 100}%`;
        }
    }

    function revealProfileSection(moduleName) {
        const sectionIds = {
            education: ["education"],
            achievements: ["qualifications", "achievements"],
            projects: ["activities"],
            vision: ["personal-vision"],
        };

        (sectionIds[moduleName] || []).forEach((id) => {
            const element = document.getElementById(id);
            if (element) {
                element.hidden = false;
            }
        });
    }

    function saveProfileAccess() {
        try {
            sessionStorage.setItem(
                unlockStorageKey,
                JSON.stringify({
                    modules: Array.from(unlockedModules),
                    skipped: profileSkipped,
                })
            );
        } catch (error) {
            console.warn("Unable to save unlocked profile modules for this session.", error);
        }
    }

    function lockProfileSections() {
        ["education", "qualifications", "achievements", "activities"].forEach((id) => {
            const element = document.getElementById(id);
            if (element) {
                element.hidden = true;
            }
        });

        const vision = document.getElementById("personal-vision");
        if (vision) {
            vision.hidden = true;
        }
    }

    function unlockProfileModule(moduleName, persist = true) {
        const moduleCard = moduleCards.find(
            (card) => card.dataset.profileModule === moduleName
        );
        const isNewUnlock = !unlockedModules.has(moduleName);

        if (moduleCard) {
            const button = moduleCard.querySelector(".logic-module-button");
            const status = moduleCard.querySelector("small");
            const icon = moduleCard.querySelector(".logic-module-icon");

            unlockedModules.add(moduleName);
            moduleCard.classList.add("is-unlocked");

            if (button) {
                button.disabled = false;
                button.removeAttribute("aria-disabled");
                button.setAttribute("aria-label", "Open unlocked profile module");
            }
            if (status) {
                status.textContent = "Unlocked - open module";
            }
            if (icon) {
                icon.textContent = "OPEN";
            }

            const preview = moduleCard.querySelector(".logic-module-preview");
            if (preview) {
                preview.hidden = false;
            }

            if (isNewUnlock) {
                moduleCard.classList.remove("is-unlocking");
                void moduleCard.offsetWidth;
                moduleCard.classList.add("is-unlocking");
            }
        }

        revealProfileSection(moduleName);

        if (persist && isNewUnlock) {
            saveProfileAccess();
        }
    }

    moduleCards.forEach((moduleCard) => {
        const button = moduleCard.querySelector(".logic-module-button");
        const targetId = button
            ? button.dataset.moduleTarget
            : null;

        if (!button || !targetId) {
            return;
        }

        button.addEventListener("click", () => {
            if (button.disabled || button.getAttribute("aria-disabled") === "true") {
                return;
            }

            const target = document.getElementById(targetId);
            if (target) {
                target.scrollIntoView({
                    behavior: reducedMotionQuery.matches ? "auto" : "smooth",
                    block: "start",
                });
                target.setAttribute("tabindex", "-1");
                target.focus({ preventScroll: true });
            }
        });
    });

    lockProfileSections();

    let currentLevel = 0;
    let score = 0;
    let hintUsed = false;
    let levelSolved = false;
    let inputValues = [0, 0, 0];
    function restoreProfileAccess() {
        let savedState;

        try {
            const storedState = sessionStorage.getItem(unlockStorageKey);
            savedState = storedState ? JSON.parse(storedState) : null;
        } catch (error) {
            console.warn("Unable to restore unlocked profile modules for this session.", error);
            return;
        }

        if (!savedState || typeof savedState !== "object") {
            return;
        }

        const validModules = ["education", "achievements", "projects", "vision"];
        if (Array.isArray(savedState.modules)) {
            savedState.modules.forEach((moduleName) => {
                if (validModules.includes(moduleName)) {
                    unlockProfileModule(moduleName, false);
                }
            });
        }

        if (savedState.skipped === true) {
            profileSkipped = true;
            validModules.forEach((moduleName) => {
                unlockProfileModule(moduleName, false);
            });
            if (skipButton) {
                skipButton.textContent = "Profile is visible";
                skipButton.disabled = true;
            }
        }
    }

    restoreProfileAccess();

    function gateSvg(levelIndex) {
        if (levelIndex === 0) {
            return `
                <line class="logic-wire ${inputValues[0] ? "is-high" : ""}" x1="70" y1="105" x2="230" y2="105"/>
                <line class="logic-wire ${inputValues[1] ? "is-high" : ""}" x1="70" y1="195" x2="230" y2="195"/>
                <rect class="logic-gate" x="230" y="95" width="150" height="110" rx="55"/>
                <text class="logic-gate-text" x="305" y="158">AND</text>
                <line class="logic-wire ${Boolean(inputValues[0] && inputValues[1]) ? "is-high" : ""}" x1="380" y1="150" x2="500" y2="150"/>
                <circle class="logic-node" cx="70" cy="105" r="9"/><circle class="logic-node" cx="70" cy="195" r="9"/>
                <text class="logic-node-text" x="35" y="110">A</text><text class="logic-node-text" x="35" y="200">B</text>
                <circle class="logic-node" cx="500" cy="150" r="9"/><text class="logic-node-text" x="525" y="155">Y</text>`;
        }

        if (levelIndex === 1) {
            return `
                <line class="logic-wire ${inputValues[0] ? "is-high" : ""}" x1="70" y1="105" x2="230" y2="105"/>
                <line class="logic-wire ${inputValues[1] ? "is-high" : ""}" x1="70" y1="195" x2="230" y2="195"/>
                <rect class="logic-gate" x="230" y="95" width="150" height="110" rx="55"/>
                <text class="logic-gate-text" x="305" y="158">OR</text>
                <line class="logic-wire ${Boolean(inputValues[0] || inputValues[1]) ? "is-high" : ""}" x1="380" y1="150" x2="500" y2="150"/>
                <circle class="logic-node" cx="70" cy="105" r="9"/><circle class="logic-node" cx="70" cy="195" r="9"/>
                <text class="logic-node-text" x="35" y="110">A</text><text class="logic-node-text" x="35" y="200">B</text>
                <circle class="logic-node" cx="500" cy="150" r="9"/><text class="logic-node-text" x="525" y="155">Y</text>`;
        }

        const andResult = Boolean(inputValues[0] && inputValues[1]);
        const notResult = !inputValues[2];
        const finalResult = Boolean(andResult || notResult);
        return `
            <line class="logic-wire ${inputValues[0] ? "is-high" : ""}" x1="55" y1="75" x2="190" y2="75"/>
            <line class="logic-wire ${inputValues[1] ? "is-high" : ""}" x1="55" y1="145" x2="190" y2="145"/>
            <rect class="logic-gate" x="190" y="65" width="120" height="90" rx="45"/>
            <text class="logic-gate-text" x="250" y="116">AND</text>
            <line class="logic-wire ${andResult ? "is-high" : ""}" x1="310" y1="110" x2="390" y2="110"/>

            <line class="logic-wire ${inputValues[2] ? "is-high" : ""}" x1="55" y1="225" x2="190" y2="225"/>
            <rect class="logic-gate" x="190" y="185" width="120" height="80" rx="40"/>
            <text class="logic-gate-text" x="250" y="230">NOT</text>
            <line class="logic-wire ${notResult ? "is-high" : ""}" x1="310" y1="225" x2="390" y2="225"/>

            <rect class="logic-gate" x="390" y="135" width="110" height="90" rx="45"/>
            <text class="logic-gate-text" x="445" y="186">OR</text>
            <line class="logic-wire ${finalResult ? "is-high" : ""}" x1="500" y1="180" x2="535" y2="180"/>
            <circle class="logic-node" cx="55" cy="75" r="8"/><circle class="logic-node" cx="55" cy="145" r="8"/><circle class="logic-node" cx="55" cy="225" r="8"/>
            <text class="logic-node-text" x="28" y="80">A</text><text class="logic-node-text" x="28" y="150">B</text><text class="logic-node-text" x="28" y="230">C</text>
            <circle class="logic-node" cx="535" cy="180" r="9"/><text class="logic-node-text" x="535" y="205">Y</text>`;
    }

    function updateCircuitOutput() {
        if (!controls || !circuit || !outputValue) {
            return;
        }

        const level = levels[currentLevel];
        const activeInputs = inputValues.slice(0, level.inputs.length);
        const result = level.calculate(activeInputs);
        outputValue.textContent = String(result);
        circuit.innerHTML = gateSvg(currentLevel);
        circuit.setAttribute(
            "aria-label",
            `${level.title} diagram. Current output ${result}.`
        );

        controls.querySelectorAll(".logic-switch").forEach((button, index) => {
            button.setAttribute("aria-checked", String(Boolean(inputValues[index])));
            button.setAttribute(
                "aria-label",
                `Input ${level.inputs[index]}, currently ${inputValues[index]}`
            );
            button.textContent = String(inputValues[index]);
        });
    }

    function renderLevel() {
        const level = levels[currentLevel];
        hintUsed = false;
        levelSolved = false;
        inputValues = [0, 0, 0];
        updateOverallProgress(currentLevel);

        levelLabel.textContent = `LEVEL ${currentLevel + 1} / ${levels.length}`;
        levelTitle.textContent = level.title;
        objective.textContent = level.objective;
        targetValue.textContent = String(level.target);
        feedback.textContent = "";
        feedback.className = "logic-feedback";
        checkButton.disabled = false;
        checkButton.textContent = "Check answer";
        hintButton.disabled = false;
        hintButton.textContent = "Show hint";

        levelSteps.forEach((step, index) => {
            step.classList.toggle("is-active", index === currentLevel);
            step.classList.remove("is-complete");
            if (index < currentLevel) {
                step.classList.add("is-complete");
            }
        });

        controls.innerHTML = level.inputs.map((name, index) => `
            <div class="logic-input-control">
                <strong>${name}</strong>
                <button
                    class="logic-switch"
                    type="button"
                    role="switch"
                    aria-checked="false"
                    aria-label="Input ${name}, currently 0"
                    data-input-index="${index}"
                >0</button>
            </div>
        `).join("");

        controls.querySelectorAll(".logic-switch").forEach((button) => {
            button.addEventListener("click", () => {
                if (levelSolved) {
                    return;
                }

                const index = Number(button.dataset.inputIndex);
                inputValues[index] = inputValues[index] === 0 ? 1 : 0;
                feedback.textContent = "";
                feedback.className = "logic-feedback";
                updateCircuitOutput();
            });
        });

        updateCircuitOutput();
    }

    checkButton.addEventListener("click", () => {
        if (levelSolved) {
            if (currentLevel < levels.length - 1) {
                currentLevel += 1;
                renderLevel();
            } else {
                finishGame();
            }
            return;
        }

        const level = levels[currentLevel];
        const activeInputs = inputValues.slice(0, level.inputs.length);
        const result = level.calculate(activeInputs);

        if (result === level.target) {
            levelSolved = true;
            const levelScore = hintUsed ? 75 : 100;
            score += levelScore;
            scoreValue.textContent = String(score);
            feedback.textContent = `Correct - Level ${currentLevel + 1} solved.`;
            feedback.className = "logic-feedback is-correct";
            levelSteps[currentLevel].classList.add("is-complete");
            hintButton.disabled = true;

            if (currentLevel === 0) {
                unlockProfileModule("education");
                if (unlockNotice) {
                    unlockNotice.textContent =
                        "Education module unlocked: School No. 23, Landau School, and ADA University.";
                    unlockNotice.hidden = false;
                }
            } else if (currentLevel === 1) {
                unlockProfileModule("achievements");
                if (unlockNotice) {
                    unlockNotice.textContent =
                        "Achievements module unlocked: qualifications, competitions, and chess.";
                    unlockNotice.hidden = false;
                }
            } else if (currentLevel === 2) {
                unlockProfileModule("projects");
                if (unlockNotice) {
                    unlockNotice.textContent =
                        "Projects & Experience module unlocked: Logic Gates, Hour of Code, and LEGO Mindstorms Robotics.";
                    unlockNotice.hidden = false;
                }
            }

            updateOverallProgress(currentLevel + 1);

            if (currentLevel < levels.length - 1) {
                checkButton.textContent = "Continue to next level";
            } else {
                checkButton.textContent = "Complete challenge";
            }
        } else {
            feedback.textContent =
                `Not quite. The circuit is currently outputting ${result}; try another combination.`;
            feedback.className = "logic-feedback is-incorrect";
        }
    });

    hintButton.addEventListener("click", () => {
        if (hintUsed || levelSolved) {
            return;
        }

        hintUsed = true;
        feedback.textContent = levels[currentLevel].hint;
        feedback.className = "logic-feedback";
        hintButton.textContent = "Hint used (-25 points)";
        hintButton.disabled = true;
    });

    if (skipButton) {
        skipButton.addEventListener("click", () => {
            profileSkipped = true;
            ["education", "achievements", "projects", "vision"].forEach((name) => {
                unlockProfileModule(name);
            });

            skipButton.textContent = "Profile is visible";
            skipButton.disabled = true;
            saveProfileAccess();

            if (unlockNotice) {
                unlockNotice.textContent =
                    "Profile sections are now available. You can continue using the game or read the page normally.";
                unlockNotice.hidden = false;
            }
        });
    }

    replayButton.addEventListener("click", () => {
        currentLevel = 0;
        score = 0;
        scoreValue.textContent = "0";
        completeScreen.hidden = true;
        consolePanel.hidden = false;

        if (progressLabel) {
            progressLabel.textContent = "0 of 3 circuits restored";
        }
        if (progressTrack) {
            progressTrack.setAttribute("aria-valuenow", "0");
        }
        if (progressFill) {
            progressFill.style.width = "0%";
        }

        renderLevel();
    });

    function finishGame() {
        unlockProfileModule("vision");
        updateOverallProgress(3);

        if (unlockNotice) {
            unlockNotice.textContent =
                "Personal Vision module unlocked: IT, Data Science, AI, and future ambitions.";
            unlockNotice.hidden = false;
        }

        if (consolePanel) {
            consolePanel.hidden = true;
        }
        completeScreen.hidden = false;
        completeScreen.classList.add("is-visible");
        finalScore.textContent = String(score);
        levelSteps.forEach((step) => step.classList.add("is-complete"));
    }

    renderLevel();
}

/* Create and manage an accessible back-to-top button. */
function setupBackToTop() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "back-to-top";
    button.id = "back-to-top";
    button.setAttribute("aria-label", "Back to top");
    button.textContent = "Back to top";
    button.hidden = true;

    const updateVisibility = () => {
        button.hidden = window.scrollY < 400;
    };

    button.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: reducedMotionQuery.matches ? "auto" : "smooth",
        });
    });

    window.addEventListener("scroll", updateVisibility, { passive: true });
    document.body.append(button);
    updateVisibility();
}

setupCopyrightYear();
setupScrollReveal();
setupProjectCards();
setupLogicLab();
setupBackToTop();