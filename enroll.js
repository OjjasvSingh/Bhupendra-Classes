document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('enrollForm');
  if (!form) return;

  // When the frontend is served BY this backend (the normal setup here), a relative
  // path works as-is. If you ever host the frontend separately, set this to your
  // server's full URL, e.g. const API_BASE = "https://api.bhupendraclasses.com";
  const API_BASE = "";

  form.addEventListener('submit', async function(e){
    e.preventDefault();
    const note = document.getElementById('formNote');
    const btn = document.getElementById('submitBtn');
    const payload = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      course: form.course.value
    };

    btn.disabled = true;
    btn.textContent = "Sending...";
    note.style.color = "rgba(246,242,233,0.45)";
    note.textContent = "Submitting your request...";

    try {
      const res = await fetch(`${API_BASE}/api/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      note.textContent = "Thanks! We've received your request and will call you back within a day.";
      note.style.color = "var(--mint)";
      form.reset();
    } catch (err) {
      note.textContent = err.message.includes("fetch")
        ? "Couldn't reach the server. Make sure the backend is running, then try again."
        : err.message;
      note.style.color = "#ED6A5E";
    } finally {
      btn.disabled = false;
      btn.textContent = "Request a demo slot";
    }
  });
});
