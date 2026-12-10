(function () {
  function collect(form) {
    var fields = {};
    var fd = new FormData(form);
    fd.forEach(function (value, key) {
      fields[key] = value;
    });
    // also native inputs not in FormData name edge cases
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      if (!el.name) return;
      if (el.type === "checkbox" || el.type === "radio") {
        if (el.checked) fields[el.name] = el.value || true;
      } else if (!(el.name in fields)) {
        fields[el.name] = el.value;
      }
    });
    return {
      form: form.getAttribute("data-name") || form.id || form.getAttribute("name") || "form",
      page: location.pathname,
      fields: fields,
    };
  }

  function setStatus(form, ok, message) {
    var box = form.querySelector("[data-local-form-status]");
    if (!box) {
      box = document.createElement("div");
      box.setAttribute("data-local-form-status", "1");
      box.style.marginTop = "1rem";
      box.style.padding = "0.75rem 1rem";
      box.style.borderRadius = "0.5rem";
      box.style.fontWeight = "600";
      form.appendChild(box);
    }
    box.style.background = ok ? "rgba(16,185,129,.15)" : "rgba(239,68,68,.15)";
    box.style.color = ok ? "#065f46" : "#991b1b";
    box.textContent = message || (ok ? "Submitted successfully." : "Submission failed.");
  }

  document.addEventListener(
    "submit",
    function (event) {
      var form = event.target;
      if (!form || form.tagName !== "FORM") return;
      event.preventDefault();
      event.stopPropagation();

      fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(collect(form)),
      })
        .then(function (res) {
          if (!res.ok) throw new Error("bad status");
          return res.json();
        })
        .then(function () {
          setStatus(form, true, "Thanks! Your request was saved locally.");
          form.reset();
        })
        .catch(function () {
          setStatus(form, false, "Could not submit. Please try again.");
        });
    },
    true
  );
})();
