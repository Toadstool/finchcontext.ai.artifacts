// Feedback widget behaviour for the static skill/agent library. Progressive
// enhancement over the markup emitted by feedbackWidget() in build.mjs: opens
// the popup, and submits the message through the EmailJS REST API using the same
// public service/template/key the web app uses (read from data- attributes). The
// URL of the current page is captured and sent so we know where feedback came
// from.
(function () {
  var root = document.querySelector(".feedback-widget");
  if (!root) return;

  var cfg = {
    service: root.getAttribute("data-service"),
    template: root.getAttribute("data-template"),
    user: root.getAttribute("data-user"),
    to: root.getAttribute("data-to"),
  };

  var fab = root.querySelector(".feedback-widget__fab");
  var panel = root.querySelector(".feedback-widget__panel");
  var closeBtn = root.querySelector(".feedback-widget__close");
  var form = root.querySelector(".feedback-widget__form");
  var body = root.querySelector(".feedback-widget__body");
  var success = root.querySelector(".feedback-widget__success");
  var textarea = root.querySelector("#feedback-message");
  var emailInput = root.querySelector("#feedback-email");
  var submitBtn = root.querySelector(".feedback-widget__submit");
  var errorEl = root.querySelector(".feedback-widget__error");

  function open() {
    panel.hidden = false;
    fab.hidden = true;
    textarea.focus();
  }

  function close() {
    panel.hidden = true;
    fab.hidden = false;
  }

  fab.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) close();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var message = textarea.value.trim();
    if (!message) return;

    var original = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    errorEl.hidden = true;

    var pageUrl = window.location.href;
    var email = emailInput.value.trim();

    fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: cfg.service,
        template_id: cfg.template,
        user_id: cfg.user,
        template_params: {
          to_email: cfg.to,
          company: "Site Feedback",
          industry: "Feedback widget",
          size: "",
          // Lead the message body with the page URL so it always appears in the
          // email description, regardless of which fields the template renders;
          // also pass it as page_url for templates that reference it directly.
          needs: "Page URL: " + pageUrl + "\n\n" + message,
          page_url: pageUrl,
          reply_to: email || cfg.to,
          from_email: email || "Not provided",
          phone: "Not provided",
        },
      }),
    })
      .then(function (res) {
        if (!res.ok) throw new Error("send failed");
        body.hidden = true;
        success.hidden = false;
      })
      .catch(function () {
        errorEl.hidden = false;
        submitBtn.disabled = false;
        submitBtn.textContent = original;
      });
  });
})();
