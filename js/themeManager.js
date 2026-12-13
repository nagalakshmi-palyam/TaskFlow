// ========================================
// TASKFLOW - THEME MANAGER CLASS
// Handles dark/light theme state, UI updates & localStorage persistence
// ========================================

class ThemeManager {
    constructor({
        toggleBtn,
        storageKey = "taskflow-theme",
        defaultTheme = "dark"
    } = {}) {
        this.toggleBtn = toggleBtn;
        this.themeLabel = toggleBtn ? toggleBtn.querySelector(".theme-label") : null;
        this.sunIcon = toggleBtn ? toggleBtn.querySelector(".theme-icon-sun") : null;
        this.moonIcon = toggleBtn ? toggleBtn.querySelector(".theme-icon-moon") : null;
        this.storageKey = storageKey;
        this.defaultTheme = defaultTheme;
    }

    init() {
        this.loadSavedTheme();
        if (this.toggleBtn) {
            this.toggleBtn.addEventListener("click", () => {
                this.toggleTheme();
            });
        }
    }

    getCurrentTheme() {
        return document.documentElement.dataset.theme === "light" ? "light" : "dark";
    }

    applyTheme(theme) {
        const nextTheme = theme === "light" ? "light" : "dark";
        const isLight = nextTheme === "light";

        document.documentElement.dataset.theme = nextTheme;

        if (this.toggleBtn) {
            this.toggleBtn.setAttribute("aria-pressed", String(isLight));
            this.toggleBtn.setAttribute(
                "aria-label",
                isLight ? "Switch to dark theme" : "Switch to light theme"
            );
        }

        if (this.themeLabel) {
            this.themeLabel.textContent = isLight ? "Dark Mode" : "Light Mode";
        }

        if (this.sunIcon) {
            this.sunIcon.hidden = isLight;
        }

        if (this.moonIcon) {
            this.moonIcon.hidden = !isLight;
        }
    }

    toggleTheme() {
        const nextTheme = this.getCurrentTheme() === "light" ? "dark" : "light";
        this.applyTheme(nextTheme);

        try {
            localStorage.setItem(this.storageKey, nextTheme);
        } catch (error) {
            // Ignore storage write errors; theme still updates for the session
        }

        return nextTheme;
    }

    loadSavedTheme() {
        try {
            const savedTheme = localStorage.getItem(this.storageKey);
            if (savedTheme === "light" || savedTheme === "dark") {
                this.applyTheme(savedTheme);
                return;
            }
        } catch (error) {
            // Ignore storage read errors and fall back to default theme
        }

        this.applyTheme(document.documentElement.dataset.theme || this.defaultTheme);
    }
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = ThemeManager;
}
