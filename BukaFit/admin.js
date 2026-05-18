const STORAGE_KEY = "bukafit_requests";
const SESSION_KEY = "bukafit_admin_session";
const DEMO_PIN = "2026";

const loginView = document.getElementById("loginView");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const adminPin = document.getElementById("adminPin");
const loginError = document.getElementById("loginError");
const logoutBtn = document.getElementById("logoutBtn");
const demoRequestBtn = document.getElementById("demoRequestBtn");
const exportBtn = document.getElementById("exportBtn");
const clearBtn = document.getElementById("clearBtn");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const statusFilter = document.getElementById("statusFilter");
const requestsBody = document.getElementById("requestsBody");
const emptyState = document.getElementById("emptyState");
const visibleCount = document.getElementById("visibleCount");
const adminToast = document.getElementById("adminToast");

const totalCount = document.getElementById("totalCount");
const newCount = document.getElementById("newCount");
const contactedCount = document.getElementById("contactedCount");
const todayCount = document.getElementById("todayCount");

const detailsEmpty = document.getElementById("detailsEmpty");
const detailsContent = document.getElementById("detailsContent");
const detailsStatus = document.getElementById("detailsStatus");
const detailsDelivery = document.getElementById("detailsDelivery");
const detailsName = document.getElementById("detailsName");
const detailsMeta = document.getElementById("detailsMeta");
const detailsPhone = document.getElementById("detailsPhone");
const detailsEmail = document.getElementById("detailsEmail");
const detailsGoal = document.getElementById("detailsGoal");
const detailsTime = document.getElementById("detailsTime");
const detailsMessage = document.getElementById("detailsMessage");
const detailsStatusSelect = document.getElementById("detailsStatusSelect");
const callLink = document.getElementById("callLink");
const emailLink = document.getElementById("emailLink");
const deleteRequestBtn = document.getElementById("deleteRequestBtn");

let selectedRequestId = null;

const statusLabels = {
  new: "Новая",
  contacted: "Связались",
  trial: "Записан",
  closed: "Закрыта",
  archived: "Архив",
};

const deliveryLabels = {
  pending: "Email: ожидает",
  sent: "Email: отправлен",
  emailjs_not_configured: "EmailJS не настроен",
  email_error: "Email: ошибка",
};

const showToast = (message) => {
  adminToast.textContent = message;
  adminToast.classList.add("show");

  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    adminToast.classList.remove("show");
  }, 2600);
};

const loadRequests = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
};

const saveRequests = (requests) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
};

const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const normalize = (value) => String(value || "").toLowerCase().trim();

const getFilteredRequests = () => {
  const searchValue = normalize(searchInput.value);
  const typeValue = typeFilter.value;
  const statusValue = statusFilter.value;

  return loadRequests()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter((request) => {
      const matchesSearch = [
        request.client_name,
        request.client_phone,
        request.client_email,
        request.client_goal,
        request.client_message,
      ]
        .map(normalize)
        .join(" ")
        .includes(searchValue);

      const matchesType = typeValue === "all" || request.form_type === typeValue;
      const matchesStatus = statusValue === "all" || request.status === statusValue;

      return matchesSearch && matchesType && matchesStatus;
    });
};

const renderStats = () => {
  const requests = loadRequests();
  const today = new Date().toDateString();

  totalCount.textContent = requests.length;
  newCount.textContent = requests.filter((request) => request.status === "new").length;
  contactedCount.textContent = requests.filter((request) =>
    ["contacted", "trial"].includes(request.status)
  ).length;
  todayCount.textContent = requests.filter((request) =>
    new Date(request.createdAt).toDateString() === today
  ).length;
};

const renderTable = () => {
  const requests = getFilteredRequests();
  visibleCount.textContent = `${requests.length} показано`;
  emptyState.classList.toggle("is-hidden", requests.length > 0);

  requestsBody.innerHTML = requests
    .map((request) => {
      const phoneOrEmail = request.client_phone || request.client_email || "-";
      const goalLine = request.client_goal || request.client_message || "Без цели";

      return `
        <tr>
          <td>
            <strong>${formatDate(request.createdAt)}</strong>
            <div class="muted">${request.id}</div>
          </td>
          <td>
            <strong>${request.client_name || "Гость"}</strong>
            <div class="muted">${goalLine}</div>
          </td>
          <td>${phoneOrEmail}</td>
          <td>${request.form_type || "-"}</td>
          <td><span class="status-pill ${request.status}">${statusLabels[request.status] || request.status}</span></td>
          <td>
            <div class="row-actions">
              <button class="mini-button" type="button" data-open="${request.id}">Открыть</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
};

const renderDetails = () => {
  const request = loadRequests().find((item) => item.id === selectedRequestId);

  detailsEmpty.classList.toggle("is-hidden", Boolean(request));
  detailsContent.classList.toggle("is-hidden", !request);

  if (!request) {
    return;
  }

  detailsStatus.textContent = statusLabels[request.status] || request.status;
  detailsStatus.className = `status-pill ${request.status}`;
  detailsDelivery.textContent = deliveryLabels[request.deliveryStatus] || "Email: неизвестно";
  detailsName.textContent = request.client_name || "Гость";
  detailsMeta.textContent = `${request.form_type || "Форма"} • ${formatDate(request.createdAt)}`;
  detailsPhone.textContent = request.client_phone || "-";
  detailsEmail.textContent = request.client_email || "-";
  detailsGoal.textContent = request.client_goal || "-";
  detailsTime.textContent = request.preferred_time || "-";
  detailsMessage.textContent = request.client_message || "-";
  detailsStatusSelect.value = request.status || "new";
  callLink.href = request.client_phone ? `tel:${request.client_phone.replace(/\s+/g, "")}` : "#";
  emailLink.href = request.client_email ? `mailto:${request.client_email}` : "#";
};

const render = () => {
  renderStats();
  renderTable();
  renderDetails();
};

const updateRequest = (requestId, updates) => {
  const requests = loadRequests().map((request) =>
    request.id === requestId ? { ...request, ...updates, updatedAt: new Date().toISOString() } : request
  );

  saveRequests(requests);
  render();
};

const deleteRequest = (requestId) => {
  saveRequests(loadRequests().filter((request) => request.id !== requestId));
  selectedRequestId = null;
  render();
  showToast("Заявка удалена.");
};

const exportCsv = () => {
  const requests = getFilteredRequests();

  if (requests.length === 0) {
    showToast("Нет заявок для экспорта.");
    return;
  }

  const headers = [
    "ID",
    "Дата",
    "Статус",
    "Доставка",
    "Тип",
    "Имя",
    "Телефон",
    "Email",
    "Цель",
    "Время",
    "Сообщение",
    "Город",
    "Страница",
  ];

  const rows = requests.map((request) => [
    request.id,
    request.submitted_at || formatDate(request.createdAt),
    statusLabels[request.status] || request.status,
    deliveryLabels[request.deliveryStatus] || request.deliveryStatus,
    request.form_type,
    request.client_name,
    request.client_phone,
    request.client_email,
    request.client_goal,
    request.preferred_time,
    request.client_message,
    request.city,
    request.page_url,
  ]);

  const escapeCell = (value) => `"${String(value || "").replace(/"/g, '""')}"`;
  const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(";")).join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `bukafit-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const addDemoRequest = () => {
  const now = new Date();
  const demoRequest = {
    id: `BF-DEMO-${now.getTime()}`,
    createdAt: now.toISOString(),
    status: "new",
    deliveryStatus: "sent",
    source: "admin-demo",
    site_name: "BukaFit",
    city: "Нукус",
    form_type: "Онлайн-запись",
    client_name: "Алина Каримова",
    client_phone: "+998 90 555 44 33",
    client_email: "alina@example.com",
    client_goal: "Поддержание формы",
    preferred_time: "Вечер",
    client_message: "Хочу записаться на пробную тренировку и узнать про абонемент на 3 месяца.",
    submitted_at: now.toLocaleString("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    page_url: "admin-demo",
    reply_to: "alina@example.com",
  };

  const requests = loadRequests();
  requests.unshift(demoRequest);
  saveRequests(requests);
  selectedRequestId = demoRequest.id;
  render();
  showToast("Демо-заявка добавлена.");
};

const setAuthState = (isLoggedIn) => {
  loginView.classList.toggle("is-hidden", isLoggedIn);
  dashboard.classList.toggle("is-hidden", !isLoggedIn);

  if (isLoggedIn) {
    render();
  }
};

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (adminPin.value.trim() !== DEMO_PIN) {
    loginError.textContent = "Неверный PIN-код.";
    return;
  }

  sessionStorage.setItem(SESSION_KEY, "true");
  loginError.textContent = "";
  setAuthState(true);
});

logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  selectedRequestId = null;
  adminPin.value = "";
  setAuthState(false);
});

requestsBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-open]");

  if (!button) {
    return;
  }

  selectedRequestId = button.dataset.open;
  renderDetails();
});

detailsStatusSelect.addEventListener("change", () => {
  if (!selectedRequestId) {
    return;
  }

  updateRequest(selectedRequestId, { status: detailsStatusSelect.value });
  showToast("Статус обновлен.");
});

deleteRequestBtn.addEventListener("click", () => {
  if (selectedRequestId && confirm("Удалить эту заявку?")) {
    deleteRequest(selectedRequestId);
  }
});

[searchInput, typeFilter, statusFilter].forEach((control) => {
  control.addEventListener("input", render);
  control.addEventListener("change", render);
});

exportBtn.addEventListener("click", exportCsv);
demoRequestBtn.addEventListener("click", addDemoRequest);

clearBtn.addEventListener("click", () => {
  if (confirm("Очистить все заявки? Это действие нельзя отменить.")) {
    saveRequests([]);
    selectedRequestId = null;
    render();
    showToast("Все заявки очищены.");
  }
});

setAuthState(sessionStorage.getItem(SESSION_KEY) === "true");
