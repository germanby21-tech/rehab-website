// Указываются только публичные сведения. Секреты и ключи остаются на сервере.
const site = {
  operator: "",
  registration: "",
  address: "",
  hours: "",
  contact: "",
  contract: "",
  priceList: "",
  license: "",
  price: "",
  priceCaption: "",
  privacyUrl: "",
  consentUrl: "",
  consentVersion: "",
  bookingEndpoint: ""
};

function secureUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value, location.href);
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

const documentFields = new Set(["contract", "priceList", "license"]);
document.querySelectorAll("[data-legal]").forEach((field) => {
  const key = field.dataset.legal;
  const value = site[key];
  if (!value) return;
  const linkUrl = documentFields.has(key) && value.startsWith("https://") ? secureUrl(value) : null;
  if (!linkUrl) {
    field.textContent = value;
    return;
  }
  const link = document.createElement("a");
  link.href = linkUrl.href;
  link.textContent = "Открыть документ";
  field.replaceChildren(link);
});
if (site.price && site.priceCaption) {
  document.querySelector("[data-price]").textContent = site.price;
  document.querySelector("[data-price-caption]").textContent = site.priceCaption;
}

const privacyUrl = secureUrl(site.privacyUrl);
const consentUrl = secureUrl(site.consentUrl);
const legalDialog = document.querySelector("#legal-dialog");
const legalDocuments = {
  privacy: {
    title: "Политика обработки персональных данных",
    url: privacyUrl,
    demo: "Демонстрационная форма не передаёт и не сохраняет введённые данные. Для приёма реальных заявок требуется опубликовать политику с данными оператора, целями обработки, сроками хранения и порядком обращения."
  },
  consent: {
    title: "Согласие на обработку контактных данных",
    url: consentUrl,
    demo: "Это образец элемента формы. Отметка подтверждает проверку интерфейса. Для реальной записи оператор публикует отдельный текст согласия на обработку имени и телефона с целью ответа на обращение."
  }
};

document.querySelectorAll("[data-document]").forEach((button) => {
  const info = legalDocuments[button.dataset.document];
  if (info.url) {
    const link = document.createElement("a");
    link.className = button.className;
    link.textContent = button.textContent;
    link.href = info.url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    button.replaceWith(link);
    return;
  }
  button.addEventListener("click", () => {
    document.querySelector("#legal-title").textContent = info.title;
    document.querySelector("#legal-content").textContent = info.demo;
    legalDialog.showModal();
  });
});

const endpoint = secureUrl(site.bookingEndpoint);
const canAcceptBookings = Boolean(
  endpoint && site.operator && site.registration && site.address && site.contact &&
  privacyUrl && consentUrl && privacyUrl.href !== consentUrl.href && site.consentVersion
);
const bookingForm = document.querySelector("#booking-form");
const submitButton = document.querySelector("#booking-submit");
const bookingStatus = document.querySelector("#booking-status");
const nameInput = document.querySelector("#booking-name");
const phoneInput = document.querySelector("#booking-phone");
const submitLabel = canAcceptBookings ? "Отправить заявку" : "Проверить форму";

if (canAcceptBookings) {
  document.querySelector("#booking-mode").textContent =
    "Укажите только свои контактные данные. Вопросы о здоровье можно обсудить на консультации.";
}
submitButton.textContent = submitLabel;
submitButton.disabled = false;
[nameInput, phoneInput].forEach((input) => input.addEventListener("input", () => input.setCustomValidity("")));

function reportBooking(message, error = false) {
  bookingStatus.textContent = message;
  bookingStatus.toggleAttribute("data-error", error);
}

bookingForm.addEventListener("input", () => reportBooking(""));

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  const name = nameInput.value.trim();
  const phone = phoneInput.value.replace(/[\s()-]/g, "");
  nameInput.setCustomValidity(name.length >= 2 ? "" : "Укажите имя.");
  phoneInput.setCustomValidity(/^\+?\d{10,15}$/.test(phone) ? "" : "Введите номер из 10–15 цифр.");
  if (!bookingForm.reportValidity()) return;

  if (!canAcceptBookings) {
    bookingForm.reset();
    reportBooking("Форма проверена. Данные не отправлены.");
    return;
  }

  const { topic } = Object.fromEntries(new FormData(bookingForm));
  submitButton.disabled = true;
  submitButton.textContent = "Отправляем заявку…";
  reportBooking("");
  try {
    const response = await fetch(endpoint.href, {
      method: "POST",
      credentials: "omit",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, topic, consent: true, consentVersion: site.consentVersion }),
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok || (await response.json()).accepted !== true) throw new Error("Unconfirmed submission");
    bookingForm.reset();
    reportBooking("Заявка принята. Мы свяжемся с вами по указанному номеру.");
  } catch {
    reportBooking("Подтверждение заявки не получено. Проверьте соединение и попробуйте ещё раз.", true);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = submitLabel;
  }
});
