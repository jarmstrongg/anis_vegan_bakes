// Newsletter sign-up forms (newsletter.html and the index.html homepage band).
// Each sign-up block is a [data-newsletter] container holding a form plus
// success and error elements. Sends { email, source, company } as JSON to the
// n8n AVB_Newsletter workflow, which adds the email to "Newsletter Recipients".
// source: ?src= in the URL (the market QR code uses ?src=market), otherwise
// the container's data-source, otherwise "website".

document.addEventListener("DOMContentLoaded", () => {
  const WEBHOOK_URL = "https://ianarmstrong.app.n8n.cloud/webhook/newsletter-signup";

  const cleanSource = (value) =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 40);

  const urlSource = cleanSource(new URLSearchParams(window.location.search).get("src"));

  document.querySelectorAll("[data-newsletter]").forEach((container) => {
    const form = container.querySelector("[data-newsletter-form]");
    const emailInput = container.querySelector("[data-newsletter-email]");
    const honeypot = container.querySelector("[data-newsletter-honeypot]");
    const submitButton = container.querySelector("[data-newsletter-submit]");
    const successPanel = container.querySelector("[data-newsletter-success]");
    const errorMessage = container.querySelector("[data-newsletter-error]");

    if (!form || !emailInput || !submitButton || !successPanel || !errorMessage) {
      return;
    }

    const submitLabel = submitButton.textContent;
    const source = urlSource || cleanSource(container.dataset.source) || "website";

    const showError = (text) => {
      errorMessage.textContent = text;
      errorMessage.hidden = false;
    };

    const showSuccess = () => {
      form.hidden = true;
      errorMessage.hidden = true;
      successPanel.hidden = false;
      successPanel.setAttribute("tabindex", "-1");
      successPanel.focus();
    };

    emailInput.addEventListener("input", () => {
      emailInput.classList.remove("is-invalid");
      errorMessage.hidden = true;
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const email = emailInput.value.trim();
      emailInput.value = email;

      if (!emailInput.checkValidity() || !email.includes(".")) {
        emailInput.classList.add("is-invalid");
        emailInput.focus();
        return;
      }

      // Bots fill hidden fields; quietly show success without sending.
      if (honeypot && honeypot.value.trim()) {
        showSuccess();
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Signing you up...";
      errorMessage.hidden = true;

      try {
        const response = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, source, company: "" })
        });

        if (response.status === 400) {
          emailInput.classList.add("is-invalid");
          emailInput.focus();
          return;
        }

        if (!response.ok) {
          throw new Error(`Sign-up failed with status ${response.status}`);
        }

        showSuccess();
      } catch (error) {
        console.error("Newsletter sign-up error:", error);
        showError(
          "Sorry, something went wrong. Please try again, or email anisveganbakeshop@gmail.com and we'll add you."
        );
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = submitLabel;
      }
    });
  });
});
