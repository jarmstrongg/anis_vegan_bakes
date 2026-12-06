// Newsletter sign-up form (newsletter.html).
// Sends { email, source, company } as JSON to the n8n AVB_Newsletter workflow,
// which adds the email to the "Newsletter Recipients" tab.
// "source" comes from ?src= in the URL (the market QR code uses ?src=market).

document.addEventListener("DOMContentLoaded", () => {
  const WEBHOOK_URL = "https://ianarmstrong.app.n8n.cloud/webhook/newsletter-signup";

  const form = document.getElementById("newsletter-form");

  if (!form) {
    return;
  }

  const emailInput = document.getElementById("newsletter-email");
  const honeypot = document.getElementById("newsletter-company");
  const submitButton = document.getElementById("newsletter-submit");
  const successPanel = document.getElementById("newsletter-success");
  const errorMessage = document.getElementById("newsletter-error");
  const submitLabel = submitButton.textContent;

  const source =
    (new URLSearchParams(window.location.search).get("src") || "website")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 40) || "website";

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
    if (honeypot.value.trim()) {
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
