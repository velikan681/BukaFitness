document.documentElement.classList.add("js-ready");

const body = document.body;
const navToggle = document.querySelector(".nav-toggle");
const navPanel = document.querySelector(".nav-panel");
const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("main section[id]");
const revealItems = document.querySelectorAll("[data-reveal]");
const forms = document.querySelectorAll(".form");
const toast = document.getElementById("toast");
const loader = document.getElementById("pageLoader");

const filterChips = document.querySelectorAll(".filter-chip");
const scheduleRows = document.querySelectorAll(".schedule-table tbody tr");

const faqItems = document.querySelectorAll(".faq-item");

const modal = document.getElementById("infoModal");
const modalTriggers = document.querySelectorAll(".modal-trigger");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalList = document.getElementById("modalList");
const modalCloseControls = document.querySelectorAll("[data-modal-close]");

const emailConfig = window.EMAILJS_CONFIG || {};
const requestsStorageKey = "bukafit_requests";

const isPlaceholderValue = (value) =>
  !value || /^YOUR_|^PASTE_|^REPLACE_/i.test(String(value).trim());

const isEmailJsReady =
  typeof window.emailjs !== "undefined" &&
  !isPlaceholderValue(emailConfig.publicKey) &&
  !isPlaceholderValue(emailConfig.serviceId) &&
  !isPlaceholderValue(emailConfig.templateId);

if (typeof window.emailjs !== "undefined" && !isPlaceholderValue(emailConfig.publicKey)) {
  window.emailjs.init({
    publicKey: emailConfig.publicKey,
    limitRate: {
      id: "bukafit-site",
      throttle: 10000,
    },
  });
}

const setPageLoaded = () => {
  if (!loader) {
    return;
  }

  window.setTimeout(() => {
    body.classList.add("page-loaded");
  }, 450);
};

if (document.readyState === "complete") {
  setPageLoaded();
} else {
  window.addEventListener("load", setPageLoaded, { once: true });
}

if (navToggle && navPanel) {
  navToggle.addEventListener("click", () => {
    const isOpen = navPanel.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navPanel.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const setActiveNavLink = () => {
  let currentId = "";

  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 140;
    const sectionBottom = sectionTop + section.offsetHeight;

    if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
      currentId = section.id;
    }
  });

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${currentId}`;
    link.classList.toggle("active", isActive);
  });
};

setActiveNavLink();
window.addEventListener("scroll", setActiveNavLink);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 60, 240)}ms`;
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("revealed"));
}

const showToast = (message) => {
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");

  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 3200);
};

const applyScheduleFilter = (filterValue) => {
  scheduleRows.forEach((row) => {
    const rowSlot = row.dataset.slot;
    const isVisible = filterValue === "all" || rowSlot === filterValue;
    row.classList.toggle("is-hidden", !isVisible);
  });

  filterChips.forEach((chip) => {
    const isActive = chip.dataset.filter === filterValue;
    chip.classList.toggle("active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
};

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    applyScheduleFilter(chip.dataset.filter || "all");
  });
});

if (filterChips.length > 0) {
  applyScheduleFilter("all");
}

const setFaqState = (item, isOpen) => {
  const question = item.querySelector(".faq-question");
  const answer = item.querySelector(".faq-answer");

  item.classList.toggle("active", isOpen);
  question?.setAttribute("aria-expanded", String(isOpen));

  if (answer) {
    answer.style.maxHeight = isOpen ? `${answer.scrollHeight}px` : "0px";
  }
};

faqItems.forEach((item, index) => {
  setFaqState(item, item.classList.contains("active") || index === 0);

  item.querySelector(".faq-question")?.addEventListener("click", () => {
    const willOpen = !item.classList.contains("active");

    faqItems.forEach((faqItem) => setFaqState(faqItem, false));
    setFaqState(item, willOpen);
  });
});

const openModal = (trigger) => {
  if (!modal || !modalTitle || !modalText || !modalList) {
    return;
  }

  const title = trigger.dataset.modalTitle || "BukaFit";
  const text = trigger.dataset.modalText || "Подробная информация появится здесь.";
  const listItems = (trigger.dataset.modalList || "")
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);

  modalTitle.textContent = title;
  modalText.textContent = text;
  modalList.innerHTML = listItems.map((item) => `<li>${item}</li>`).join("");

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  body.classList.add("modal-open");
};

const closeModal = () => {
  if (!modal) {
    return;
  }

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  body.classList.remove("modal-open");
};

modalTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => openModal(trigger));
});

modalCloseControls.forEach((control) => {
  control.addEventListener("click", closeModal);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (navPanel?.classList.contains("open")) {
      navPanel.classList.remove("open");
      navToggle?.setAttribute("aria-expanded", "false");
    }

    if (modal?.classList.contains("open")) {
      closeModal();
    }
  }
});

const getPrimaryValue = (formData) =>
  String(formData.get("name") || formData.get("contact-name") || "Гость").trim();

const buildTemplateParams = (form, formData) => {
  const formKind = form.dataset.formKind === "contact" ? "Обратная связь" : "Онлайн-запись";
  const message = String(formData.get("message") || formData.get("contact-message") || "").trim();

  return {
    site_name: "BukaFit",
    city: "Нукус",
    form_type: formKind,
    client_name: getPrimaryValue(formData),
    client_phone: String(formData.get("phone") || "").trim(),
    client_email: String(formData.get("contact-email") || "").trim(),
    client_goal: String(formData.get("goal") || "").trim(),
    preferred_time: String(formData.get("time") || "").trim(),
    client_message: message || "Без дополнительного комментария",
    submitted_at: new Date().toLocaleString("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    page_url: window.location.href,
    reply_to: String(formData.get("contact-email") || "").trim(),
  };
};

const loadStoredRequests = () => {
  try {
    return JSON.parse(localStorage.getItem(requestsStorageKey)) || [];
  } catch (error) {
    return [];
  }
};

const saveStoredRequests = (requests) => {
  localStorage.setItem(requestsStorageKey, JSON.stringify(requests));
};

const saveAdminRequest = (request) => {
  const requests = loadStoredRequests();
  requests.unshift(request);
  saveStoredRequests(requests);
};

const updateAdminRequest = (requestId, updates) => {
  const requests = loadStoredRequests();
  const updatedRequests = requests.map((request) =>
    request.id === requestId ? { ...request, ...updates } : request
  );

  saveStoredRequests(updatedRequests);
};

const createAdminRequest = (form, formData) => {
  const templateParams = buildTemplateParams(form, formData);
  const now = new Date();

  return {
    id: `BF-${now.getTime()}`,
    createdAt: now.toISOString(),
    status: "new",
    deliveryStatus: "pending",
    source: "site",
    ...templateParams,
  };
};

const setFormSubmitting = (form, isSubmitting) => {
  const submitButton = form.querySelector('button[type="submit"]');

  if (!submitButton) {
    return;
  }

  if (!submitButton.dataset.defaultLabel) {
    submitButton.dataset.defaultLabel = submitButton.textContent.trim();
  }

  submitButton.disabled = isSubmitting;
  submitButton.textContent = isSubmitting ? "Отправляем..." : submitButton.dataset.defaultLabel;
};

const sendViaEmailJs = async (form, formData) => {
  if (!isEmailJsReady) {
    throw new Error("EMAILJS_NOT_CONFIGURED");
  }

  const templateParams = buildTemplateParams(form, formData);

  await window.emailjs.send(emailConfig.serviceId, emailConfig.templateId, templateParams);
};

forms.forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const primaryValue = getPrimaryValue(formData);
    const adminRequest = createAdminRequest(form, formData);

    try {
      setFormSubmitting(form, true);
      saveAdminRequest(adminRequest);
      await sendViaEmailJs(form, formData);
      updateAdminRequest(adminRequest.id, {
        deliveryStatus: "sent",
        deliveredAt: new Date().toISOString(),
      });
      form.reset();
      showToast(`${primaryValue}, заявка отправлена. Мы скоро свяжемся с вами.`);
    } catch (error) {
      if (error instanceof Error && error.message === "EMAILJS_NOT_CONFIGURED") {
        updateAdminRequest(adminRequest.id, { deliveryStatus: "emailjs_not_configured" });
        form.reset();
        showToast("Заявка сохранена в админ-панели. EmailJS еще не настроен.");
      } else {
        updateAdminRequest(adminRequest.id, { deliveryStatus: "email_error" });
        form.reset();
        showToast("Заявка сохранена в админ-панели, но email не отправился.");
      }
    } finally {
      setFormSubmitting(form, false);
    }
  });
});
