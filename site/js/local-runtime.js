(function () {
  // Stub WordPress admin-ajax used by theme scripts so local mirror stays quiet.
  if (typeof window.ajaxurl === "undefined") {
    window.ajaxurl = "/api/forms";
  }

  // Decode Cloudflare email-protection links when cf script is omitted.
  document.querySelectorAll("a[href*='/cdn-cgi/l/email-protection']").forEach(function (a) {
    var href = a.getAttribute("href") || "";
    var data = a.getAttribute("data-cfemail");
    if (!data) {
      var m = href.match(/#([a-f0-9]+)$/i);
      data = m && m[1];
    }
    if (!data) return;
    try {
      var r = parseInt(data.substr(0, 2), 16);
      var email = "";
      for (var n = 2; n < data.length; n += 2) {
        email += String.fromCharCode(parseInt(data.substr(n, 2), 16) ^ r);
      }
      a.setAttribute("href", "mailto:" + email);
      if (!a.textContent.trim() || a.textContent.indexOf("[email") !== -1) {
        a.textContent = email;
      }
    } catch (e) {}
  });
})();
