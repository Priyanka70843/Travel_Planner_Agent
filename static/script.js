(() => {
  "use strict";

  /* ── DOM refs ──────────────────────────────────────────────────────────── */
  const form          = document.getElementById("plannerForm");
  const generateBtn   = document.getElementById("generateBtn");
  const btnText       = generateBtn.querySelector(".btn-text");
  const btnLoader     = generateBtn.querySelector(".btn-loader");
  const resultSection = document.getElementById("resultSection");
  const placeholder   = document.getElementById("placeholder");
  const itineraryOut  = document.getElementById("itineraryOutput");
  const errorMsg      = document.getElementById("errorMsg");

  /* ── Helpers ───────────────────────────────────────────────────────────── */
  function show(el)  { el.classList.remove("hidden"); }
  function hide(el)  { el.classList.add("hidden"); }

  function setLoading(loading) {
    generateBtn.disabled = loading;
    loading ? show(btnLoader) : hide(btnLoader);
    btnText.textContent = loading ? "Generating…" : "✈ Generate Itinerary";
  }

  function showError(msg) {
    hide(placeholder);
    hide(itineraryOut);
    removeExistingHeader();
    removeSkeleton();
    errorMsg.textContent = msg;
    show(errorMsg);
  }

  function clearError() { hide(errorMsg); errorMsg.textContent = ""; }

  function removeExistingHeader() {
    const existing = resultSection.querySelector(".itinerary-header");
    if (existing) existing.remove();
  }

  function removeSkeleton() {
    const sk = resultSection.querySelector(".skeleton");
    if (sk) sk.remove();
  }

  /* ── Skeleton loader ───────────────────────────────────────────────────── */
  function showSkeleton() {
    hide(placeholder);
    hide(itineraryOut);
    clearError();
    removeExistingHeader();

    const sk = document.createElement("div");
    sk.className = "skeleton";
    const widths = [90, 75, 82, 60, 88, 70, 65, 80, 55, 78];
    widths.forEach(w => {
      const ln = document.createElement("div");
      ln.className = "sk-line";
      ln.style.width = `${w}%`;
      sk.appendChild(ln);
    });
    resultSection.appendChild(sk);
  }

  /* ── Render result ─────────────────────────────────────────────────────── */
  function renderItinerary(text, destination) {
    removeSkeleton();
    clearError();
    removeExistingHeader();

    // Header strip
    const header = document.createElement("div");
    header.className = "itinerary-header";
    header.innerHTML = `
      <h2>Your Itinerary for ${escapeHtml(destination)}</h2>
      <span class="tag">AI Generated</span>
    `;
    resultSection.insertBefore(header, itineraryOut);

    itineraryOut.textContent = text;
    show(itineraryOut);
    hide(placeholder);

    // Scroll result into view on small screens
    if (window.innerWidth < 860) {
      resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ── Validation ────────────────────────────────────────────────────────── */
  function validate(fields) {
    let ok = true;
    Object.entries(fields).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (!val.trim()) {
        el.classList.add("invalid");
        ok = false;
      } else {
        el.classList.remove("invalid");
      }
    });

    // Date logic
    const sd = fields.startDate, ed = fields.endDate;
    if (sd && ed && new Date(ed) < new Date(sd)) {
      document.getElementById("endDate").classList.add("invalid");
      ok = false;
    }

    return ok;
  }

  /* ── Security helper ───────────────────────────────────────────────────── */
  function escapeHtml(str) {
    return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  }

  /* ── Remove invalid state on input ─────────────────────────────────────── */
  ["destination","startDate","endDate","budget","travelers","interests"].forEach(id => {
    document.getElementById(id).addEventListener("input", () => {
      document.getElementById(id).classList.remove("invalid");
    });
  });

  /* ── Form submit ───────────────────────────────────────────────────────── */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      destination : document.getElementById("destination").value,
      startDate   : document.getElementById("startDate").value,
      endDate     : document.getElementById("endDate").value,
      budget      : document.getElementById("budget").value,
      travelers   : document.getElementById("travelers").value,
      interests   : document.getElementById("interests").value,
    };

    if (!validate(payload)) {
      showError("Please fill in all required fields correctly.");
      return;
    }

    setLoading(true);
    showSkeleton();

    try {
      const res  = await fetch("/generate", {
        method  : "POST",
        headers : { "Content-Type": "application/json" },
        body    : JSON.stringify(payload),
      });

      /* ── Smooth internal anchor scrolling and focus ────────────────────────── */
      document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (ev) => {
          const target = document.querySelector(a.getAttribute('href'));
          if (target) {
            ev.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const firstInput = target.querySelector('input, textarea, select');
            if (firstInput) setTimeout(() => firstInput.focus(), 420);
          }
        });
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || `Server error (${res.status})`);
      }

      renderItinerary(data.itinerary, payload.destination);

    } catch (err) {
      showError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  });
})();
