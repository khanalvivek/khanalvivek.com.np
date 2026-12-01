document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("contact-feedback");
  if (!form || !feedback) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const recipientEmail = window.SITE_CONFIG?.profile?.email || "khanalvivek91@gmail.com";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      name: document.getElementById("c-name").value.trim(),
      email: document.getElementById("c-email").value.trim(),
      organization: document.getElementById("c-org").value.trim() || "Not specified",
      discipline: document.getElementById("c-discipline").value,
      message: document.getElementById("c-message").value.trim(),
      submittedAt: new Date().toISOString()
    };

    const originalBtnText = submitBtn ? submitBtn.textContent : "Send Project Inquiry →";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending Inquiry...";
    }

    try {
      const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";

      if (isLocal) {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error("Local server error");
        const data = await res.json();
        showFeedback(
          `Inquiry saved locally (Ref: ${data.id}). Vivek Khanal will respond shortly!`,
          "var(--emerald)"
        );
        form.reset();
        return;
      }

      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          _subject: `[Portfolio Inquiry] ${payload.discipline} — ${payload.name}`,
          _template: "table",
          _captcha: "false",
          Name: payload.name,
          Email: payload.email,
          Organization: payload.organization,
          Discipline: payload.discipline,
          Message: payload.message
        })
      });

      if (!res.ok) throw new Error("Submission failed");

      showFeedback(
        `Thank you, ${payload.name}! Your project brief has been sent directly to ${recipientEmail}.`,
        "var(--emerald)"
      );
      form.reset();
    } catch {
      const subject = encodeURIComponent(`[${payload.discipline}] Project Inquiry from ${payload.name}`);
      const body = encodeURIComponent(
        `Name: ${payload.name}\nEmail: ${payload.email}\nCompany/Location: ${payload.organization}\nDiscipline: ${payload.discipline}\n\nProject Details:\n${payload.message}`
      );
      const mailto = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;

      showFeedback(
        `Direct send was blocked by your browser/network. <a href="${mailto}" style="color:var(--cyan-bright); text-decoration:underline; font-weight:600;">Click here to send via your email app →</a>`,
        "var(--amber)"
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });

  function showFeedback(html, borderColor) {
    feedback.style.display = "block";
    feedback.style.borderColor = borderColor;
    feedback.style.background = "rgba(9, 13, 22, 0.9)";
    feedback.innerHTML = html;
  }
});