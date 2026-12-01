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

    const originalBtnText = submitBtn ? submitBtn.textContent : "Dispatch Project Brief →";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Transmitting Brief...";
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
          `<strong>Recorded Locally (Ref: ${data.id}).</strong> Your inquiry has been logged and Vivek Khanal will respond shortly.`,
          "var(--accent-emerald)"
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
          _subject: `[khanalvivek.com.np] ${payload.discipline} — ${payload.name}`,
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
        `<strong>Dispatch Confirmed.</strong> Thank you, ${payload.name}—your project brief has been delivered directly to ${recipientEmail}.`,
        "var(--accent-emerald)"
      );
      form.reset();
    } catch {
      const subject = encodeURIComponent(`[${payload.discipline}] Project Brief from ${payload.name}`);
      const body = encodeURIComponent(
        `Name: ${payload.name}\nEmail: ${payload.email}\nCompany/Location: ${payload.organization}\nDiscipline: ${payload.discipline}\n\nProject Brief:\n${payload.message}`
      );
      const mailto = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;

      showFeedback(
        `Direct transmission was blocked by your network/browser. <a href="${mailto}" style="color:var(--accent-cyan-bright); text-decoration:underline; font-weight:600;">Open pre-filled brief in your email client →</a>`,
        "var(--accent-brass)"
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
    feedback.style.background = "var(--bg-elevated)";
    feedback.style.fontSize = "0.9rem";
    feedback.innerHTML = html;
  }
});
