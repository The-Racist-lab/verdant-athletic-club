/* Read the saved palette before the first paint. Storage may be disabled. */
const root = document.documentElement;
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const scrollTour = matchMedia("(min-height: 550px) and (prefers-reduced-motion: no-preference)");
const query = new URLSearchParams(location.search);
const byId = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const clamp = value => Math.min(1, Math.max(0, value));
try {
  if (localStorage.getItem("verdant-theme") === "dark") root.dataset.theme = "dark";
} catch { /* Use the light theme for this visit. */ }
root.classList.add("motion");

document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupMotion();
  setupPrograms();
  setupTimetable();
  setupDialogs();
  setupCalculator();
  setupInquiry();
});

function setupNavigation() {
  const theme = byId("themeToggle");
  function labelTheme() {
    const name = root.dataset.theme === "dark" ? "light" : "dark";
    theme.title = "Switch to " + name + " theme";
    theme.setAttribute("aria-label", theme.title);
  }
  labelTheme();
  theme.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    labelTheme();
    try {
      localStorage.setItem("verdant-theme", root.dataset.theme);
    } catch { /* A private window can still switch themes. */ }
  });

  const menu = byId("primaryNavMenu");
  const toggle = byId("menuToggle");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
  }
  toggle.addEventListener("click", () => {
    const opening = !menu.classList.contains("open");
    setMenu(opening);
    if (opening) menu.querySelector("a").focus({preventScroll:true});
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!event.target.closest(".main-nav")) setMenu(false);
  });
  matchMedia("(max-width: 950px)").addEventListener("change", () => setMenu(false));
  byId("backToTop").addEventListener("click", () => {
    window.scrollTo({top:0});
    document.querySelector(".main-nav .brand").focus({preventScroll:true});
  });

  const now = new Date();
  byId("currentYear").textContent = now.getFullYear();
  const hour = Number(now.toLocaleString("en-GB", {
    timeZone: "Asia/Karachi", hour: "2-digit", hourCycle: "h23"
  }));
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  byId("timeGreeting").textContent = greeting + ", Islamabad.";
}

/* Map the three rooms to a single scroll region. Arrows move to the
   corresponding point so the next scroll continues from the selected room. */
function createTour() {
  const tour = byId("club");
  if (!tour) return null;
  const stage = tour.querySelector(".tour-stage");
  const rooms = all(".room");
  const header = document.querySelector(".site-header");
  const play = byId("tourPlay");
  let timer = null;
  let current = 0;
  function select(index) {
    if (current === index) return;
    current = index;
    rooms.forEach((room, i) => {
      room.classList.toggle("current", i === current);
      room.setAttribute("aria-hidden", i !== current);
    });
    byId("roomIndex").textContent = String(current + 1).padStart(2, "0");
    byId("tourStatus").textContent = rooms[current].querySelector("h2").textContent;
  }

  function step(delta) {
    const next = (current + delta + rooms.length) % rooms.length;
    if (scrollTour.matches) {
      const start = scrollY + tour.getBoundingClientRect().top - header.offsetHeight;
      const duration = tour.offsetHeight - stage.offsetHeight;
      window.scrollTo({top:start + duration * (next + .5) / rooms.length, behavior:"instant"});
    }
    select(next);
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    play.classList.remove("playing");
    play.setAttribute("aria-label", "Play tour");
  }
  function advance() {
    if (current === rooms.length - 1) {
      stop();
      return;
    }
    step(1);
    timer = setTimeout(advance, 3600);
  }
  function start() {
    stop();
    if (current === rooms.length - 1) step(1);
    play.classList.add("playing");
    play.setAttribute("aria-label", "Pause tour");
    timer = setTimeout(advance, 3800);
  }
  function manual(delta) {
    stop();
    step(delta);
  }
  document.querySelector(".play-link").addEventListener("click", start);
  play.addEventListener("click", () => timer ? stop() : start());
  tour.querySelector(".prev").addEventListener("click", () => manual(-1));
  tour.querySelector(".next").addEventListener("click", () => manual(1));
  tour.querySelectorAll("a").forEach(link => link.addEventListener("click", stop));
  // Give control back as soon as the visitor starts navigating.
  for (const event of ["wheel", "touchmove", "pointerdown", "keydown"]) {
    window.addEventListener(event, e => {
      if (timer && !play.contains(e.target)) stop();
    }, {passive:true});
  }
  document.addEventListener("visibilitychange", stop);
  tour.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") manual(-1);
    if (event.key === "ArrowRight") manual(1);
  });
  return function updateTour() {
    if (!scrollTour.matches) {
      tour.removeAttribute("style");
      return;
    }
    const bounds = tour.getBoundingClientRect();
    const height = stage.offsetHeight;
    const top = bounds.top - header.offsetHeight;
    if (top > height * 1.1 || bounds.bottom < 0) return;
    const entrance = clamp(top / height);
    const progress = clamp(-top / (bounds.height - height));
    tour.style.setProperty("--inset", (entrance ** 1.7 * 13) + "%");
    tour.style.setProperty("--curve", (entrance * 42) + "px");
    tour.style.setProperty("--zoom", 1 + .055 * progress);
    select(Math.min(rooms.length - 1, Math.floor(progress * rooms.length)));
  };
}

function setupMotion() {
  const hero = byId("homeHero");
  const photo = document.querySelector(".wide-photo");
  const meter = document.querySelector(".scroll-meter");
  const updateTour = createTour();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("entered");
        entry.target.classList.remove("waiting");
        observer.unobserve(entry.target);
      }
    }, {rootMargin:"0px 0px -4% 0px"});
    all("[data-reveal]").forEach(element => {
      if (element.getBoundingClientRect().top < innerHeight) return;
      element.classList.add("waiting");
      observer.observe(element);
    });
  }

  let queued = false;
  let mx = 0, my = 0, x = 0, y = 0;
  function schedule() {
    if (!queued) requestAnimationFrame(render);
    queued = true;
  }
  function render() {
    queued = false;
    const progress = clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight));
    meter.style.setProperty("--read", progress);
    if (updateTour) updateTour();
    if (motionPreference.matches) {
      hero?.removeAttribute("style");
      photo?.removeAttribute("style");
      return;
    }
    if (hero && scrollY <= hero.offsetHeight + 120) {
      const travel = clamp(scrollY / hero.offsetHeight);
      hero.style.setProperty("--drift", (travel * 120) + "px");
      hero.style.setProperty("--turn", (travel * 48) + "deg");
      hero.style.setProperty("--spin", (travel * 175 - 58) + "deg");
      x += (mx - x) * .12;
      y += (my - y) * .12;
      hero.style.setProperty("--mx", x.toFixed(2) + "px");
      hero.style.setProperty("--my", y.toFixed(2) + "px");
      if (Math.abs(mx - x) + Math.abs(my - y) > .08) schedule();
    }
    if (photo) {
      const amount = clamp((innerHeight - photo.getBoundingClientRect().top) / (innerHeight + photo.offsetHeight));
      photo.style.setProperty("--offset", (amount * 8 - 4) + "%");
    }
  }
  if (hero) {
    hero.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || innerWidth <= 767 || motionPreference.matches) return;
      mx = (event.clientX / innerWidth - .5) * 23;
      my = (event.clientY / innerHeight - .5) * 14;
      schedule();
    });
    hero.addEventListener("pointerleave", () => { mx = my = 0; schedule(); });
  }
  window.addEventListener("scroll", schedule, {passive:true});
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", schedule);
  motionPreference.addEventListener("change", schedule);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.body);
  render();
}

function setFiltered(element, visible) {
  element.hidden = !visible;
  element.classList.toggle("refiltered", visible);
}

function setupPrograms() {
  const filters = all(".program-filter-btn");
  if (!filters.length) return;
  const programs = all(".program-item");
  function filter(category) {
    filters.forEach(button => button.setAttribute("aria-pressed", button.dataset.filter === category));
    let matches = 0;
    for (const item of programs) {
      const visible = category === "all" || category === item.dataset.category;
      setFiltered(item, visible);
      if (visible) matches++;
    }
    byId("programCount").textContent = matches + (matches === 1 ? " program" : " programs");
  }
  filters.forEach(button => button.addEventListener("click", () => filter(button.dataset.filter)));
  const selected = query.get("category");
  if (filters.some(button => button.dataset.filter === selected)) filter(selected);
}

function setupTimetable() {
  const intensity = byId("intensityFilter");
  if (!intensity) return;
  const buttons = all(".day-filter-btn");
  const rows = all(".schedule-row");
  let day = "all";
  function filter() {
    let matches = 0;
    for (const row of rows) {
      const visible = (day === "all" || day === row.dataset.day) &&
        (intensity.value === "all" || intensity.value === row.dataset.intensity);
      setFiltered(row, visible);
      if (visible) matches++;
    }
    byId("scheduleEmptyRow").hidden = matches !== 0;
    byId("scheduleMatchCount").textContent = matches + (matches === 1 ? " session" : " sessions");
  }
  buttons.forEach(button => button.addEventListener("click", () => {
    day = button.dataset.day;
    buttons.forEach(item => item.setAttribute("aria-pressed", item === button));
    filter();
  }));
  intensity.addEventListener("change", filter);
  filter();
}

function setupDialogs() {
  all("dialog").forEach(dialog => {
    dialog.querySelector(".close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });

  all(".trainer-profile-btn").forEach(button => button.addEventListener("click", () => {
    const coach = button.dataset;
    byId("trainerModalName").textContent = coach.name;
    byId("trainerModalRole").textContent = coach.role;
    byId("trainerModalCert").textContent = coach.cert;
    byId("trainerModalHours").textContent = coach.hours;
    byId("trainerModalBio").textContent = coach.bio;
    byId("trainerModalImg").src = button.querySelector("img").src;
    byId("trainerInquiry").href = "contact.html?interest=personal&coach=" + encodeURIComponent(coach.name);
    byId("trainerModal").showModal();
  }));

  all(".gallery-tile").forEach(button => button.addEventListener("click", () => {
    byId("lightboxImage").src = button.querySelector("img").src;
    byId("lightboxTitle").textContent = button.querySelector(".gallery-title").textContent;
    byId("lightboxZone").textContent = button.querySelector(".micro").textContent;
    byId("lightboxDesc").textContent = button.dataset.desc;
    byId("lightboxModal").showModal();
  }));
}

function setupCalculator() {
  const form = byId("bmiForm");
  if (!form) return;
  const error = byId("bmiError");
  const result = byId("bmiResultBox");
  form.addEventListener("input", () => {
    result.hidden = true;
    error.textContent = "";
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.checkValidity()) {
      error.textContent = "Enter a height of 100–250 cm and a weight of 30–250 kg.";
      form.querySelector(":invalid").focus();
      return;
    }
    const meters = byId("bmiHeight").valueAsNumber / 100;
    const kilograms = byId("bmiWeight").valueAsNumber;
    byId("bmiScore").textContent = (kilograms / (meters * meters)).toFixed(1);
    // Match programs to stated interests independently of the BMI number.
    const goal = byId("trainingGoal").value;
    const program = {strength:"strength training",hiit:"metabolic HIIT",mobility:"mobility and flow",personal:"personal coaching"}[goal];
    byId("bmiRecommendation").textContent = program
      ? "Based on your training goal, explore " + program + "."
      : "A coach can help you choose a program based on your goals.";
    byId("trainingLink").href = program ? "contact.html?interest=" + goal : "about.html#coaches";
    byId("trainingLink").textContent = program ? "Ask about this program" : "Meet a coach";
    result.hidden = false;
  });
}

/* Client-only semester project. Do not transmit form data or claim a
   reservation until a real booking service is connected. */
function setupInquiry() {
  const form = byId("contactForm");
  if (!form) return;
  const subject = byId("subject");
  const session = byId("session");
  const note = byId("message");
  const visit = byId("visitDate");
  const feedback = byId("formFeedback");
  const interest = query.get("interest");

  if ([...subject.options].some(option => option.value === interest)) subject.value = interest;
  if (subject.value === "class" && [...session.options].some(option => option.value === query.get("session"))) {
    session.value = query.get("session");
  }
  const coach = query.get("coach");
  if (subject.value === "personal" && coach && /^[a-z ]{2,50}$/i.test(coach)) {
    note.value = "I’d like to book a session with " + coach + ".";
  }
  function showInterest() {
    byId("sessionField").hidden = subject.value !== "class";
    byId("contactTitle").textContent = {
      trial:"Book a free trial", class:"Request a class", personal:"Personal coaching",
      essential:"Essential membership", performance:"Performance membership", founders:"Founders membership"
    }[subject.value] || "Get in touch";
  }
  function count() {
    byId("charCount").textContent = note.value.length + " / 300";
  }
  function today() {
    return new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Karachi"}).format(new Date());
  }
  visit.min = today();
  showInterest();
  count();
  subject.addEventListener("change", showInterest);
  form.addEventListener("input", event => {
    feedback.hidden = true;
    event.target.removeAttribute("aria-invalid");
    const error = byId(event.target.id + "Error");
    if (error) error.textContent = "";
    count();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    visit.min = today();
    const phone = byId("phone").value.trim();
    const checks = {
      fullName: [byId("fullName").value.trim().length >= 2, "Enter your full name."],
      email: [byId("email").validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(byId("email").value), "Enter a valid email address."],
      phone: [/^\+?[\d ()-]+$/.test(phone) && /^\d{7,18}$/.test(phone.replace(/\D/g, "")), "Enter a phone number with 7–18 digits."],
      visitDate: [visit.validity.valid, "Select today or a future date."],
      subject: [!!subject.value, "Choose a topic."],
      message: [note.value.trim().length >= 10 && note.value.length <= 300, "Use 10–300 characters."]
    };
    for (const [id, [valid, error]] of Object.entries(checks)) {
      byId(id).setAttribute("aria-invalid", !valid);
      byId(id + "Error").textContent = valid ? "" : error;
    }
    const invalid = form.querySelector('[aria-invalid="true"]');
    if (invalid) {
      feedback.hidden = true;
      invalid.focus();
      return;
    }
    const choice = subject.value === "class" ? session.selectedOptions[0] : subject.selectedOptions[0];
    const lines = [
      "Request preview · " + choice.textContent,
      byId("fullName").value.trim() + " · " + byId("email").value + " · " + phone,
      visit.value && "Preferred visit on " + visit.value,
      note.value.trim(),
      "Demo only. No request was sent or reservation made."
    ];
    feedback.textContent = lines.filter(Boolean).join("\n\n");
    feedback.hidden = false;
    feedback.focus();
  });

  byId("showMap").addEventListener("click", event => {
    const map = document.querySelector(".map iframe");
    map.src = map.dataset.src;
    map.hidden = false;
    event.currentTarget.hidden = true;
    map.focus();
  });
}
