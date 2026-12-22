const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon path");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navigationLinks = [...document.querySelectorAll(".nav-link")];
const portrait = document.querySelector(".portrait");

const themeIcons = {
  light: "M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z",
  dark: "M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
};

function setTheme(theme) {
  root.dataset.theme = theme;
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeIcon.setAttribute("d", themeIcons[theme]);
  document.querySelector('meta[name="theme-color"]').setAttribute("content", isDark ? "#11131c" : "#f5f6fb");
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("portfolio-theme");
} catch (error) {
  console.warn("Theme preference could not be loaded.", error);
}
setTheme(savedTheme === "dark" ? "dark" : "light");

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  try {
    localStorage.setItem("portfolio-theme", nextTheme);
  } catch (error) {
    console.warn("Theme preference could not be saved.", error);
  }
});

function closeMenu() {
  navLinks.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  navLinks.classList.toggle("is-open", !isOpen);
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
});

navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});
document.addEventListener("click", (event) => {
  if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
});

const sections = [...document.querySelectorAll("main section[id]")];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navigationLinks.forEach((link) => {
      if (link.hash === `#${entry.target.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  });
}, { rootMargin: "-25% 0px -65% 0px" });
sections.forEach((section) => sectionObserver.observe(section));

function updatePortrait() {
  if (portrait.naturalWidth > 0) {
    portrait.closest(".portrait-shell").classList.add("has-photo");
  } else {
    portrait.hidden = true;
  }
}

portrait.addEventListener("load", updatePortrait);
portrait.addEventListener("error", updatePortrait);
if (portrait.complete) updatePortrait();

document.querySelectorAll(".skill-logo img").forEach((logo) => {
  logo.addEventListener("error", () => { logo.hidden = true; }, { once: true });
  if (logo.complete && logo.naturalWidth === 0) logo.hidden = true;
});

const repoGrid = document.querySelector("#repo-grid");
const repoStatus = document.querySelector("#repo-status");

function showRepoStatus(message) {
  repoGrid.replaceChildren();
  const status = document.createElement("p");
  status.className = "repo-status";
  status.textContent = message;
  repoGrid.append(status);
}

function createRepoCard(repo) {
  const card = document.createElement("article");
  card.className = "repo-card";

  const link = document.createElement("a");
  link.href = repo.html_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = repo.name;

  const description = document.createElement("p");
  description.textContent = repo.description || "No description provided.";

  const language = document.createElement("span");
  language.className = "repo-language";
  language.textContent = repo.language || "Language not specified";

  card.append(link, description, language);
  return card;
}

async function loadRepositories() {
  try {
    const response = await fetch("https://api.github.com/users/priyagopisetti2007-sketch/repos?type=owner&sort=updated&per_page=6", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);

    const repositories = await response.json();
    if (!Array.isArray(repositories)) throw new Error("GitHub returned an unexpected repository list");
    if (repositories.length === 0) {
      showRepoStatus("No public repositories were found on this profile.");
      return;
    }

    repoGrid.replaceChildren(...repositories.map(createRepoCard));
  } catch (error) {
    console.error("Could not load public GitHub repositories.", error);
    showRepoStatus("Public repositories couldn’t be loaded right now. Visit the GitHub profile to view them.");
  }
}

loadRepositories();

const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const name = formData.get("name").toString().trim();
  const email = formData.get("email").toString().trim();
  const message = formData.get("message").toString().trim();
  const subject = encodeURIComponent(`Portfolio message from ${name}`);
  const body = encodeURIComponent(`From: ${name}\nEmail: ${email}\n\n${message}`);

  contactStatus.textContent = "Opening a draft in your email app. Send it there to deliver your message.";
  window.location.href = `mailto:priyagopisetti2007@gmail.com?subject=${subject}&body=${body}`;
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
