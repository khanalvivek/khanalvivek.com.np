document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("contact-feedback");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById("c-name").value.trim(),
      email: document.getElementById("c-email").value.trim(),
      organization: document.getElementById("c-org").value.trim(),
      discipline: document.getElementById("c-discipline").value,
      message: document.getElementById("c-message").value.trim(),
      submittedAt: new Date().toISOString()
    };

    try {
      if (window.location.protocol !== "file:") {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          feedback.style.display = "block";
          feedback.textContent = `Inquiry received on server (Ref: ${data.id}). Vivek Khanal will respond shortly!`;
          form.reset();
          return;
        }
      }
      throw new Error("Static host");
    } catch {
      const mailto = `mailto:khanalvivek91@gmail.com?subject=${encodeURIComponent(`[${payload.discipline}] Inquiry from ${payload.name}`)}&body=${encodeURIComponent(payload.message)}`;
      feedback.style.display = "block";
      feedback.innerHTML = `Saved locally! <a href="${mailto}" style="color:var(--cyan-bright);">Click here to open directly in your email client</a>.`;
      form.reset();
    }
  });
});
