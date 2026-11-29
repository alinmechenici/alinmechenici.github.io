// Regnu.Blog's travel kit: the maps (Leaflet with OpenStreetMap's tiles) and the galleries' captions.
(function () {
  function captions() {
    document.querySelectorAll(".regnu-gallery img[title]").forEach(function (img) {
      if (img.closest("figure")) return;
      var figure = document.createElement("figure");
      img.parentNode.insertBefore(figure, img);
      figure.appendChild(img);
      var caption = document.createElement("figcaption");
      caption.textContent = img.getAttribute("title");
      figure.appendChild(caption);
      img.removeAttribute("title");
    });
  }

  function maps(tries) {
    if (!window.L) { if (tries < 100) setTimeout(function () { maps(tries + 1); }, 100); return; }
    var accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#c4123f";
    document.querySelectorAll(".regnu-map").forEach(function (el) {
      if (el.dataset.done) return;
      el.dataset.done = "1";
      var places = [];
      try { places = JSON.parse(el.querySelector("script").textContent || "[]"); } catch (e) { return; }
      if (!places.length) return;
      var map = L.map(el, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);
      var points = places.map(function (p) {
        var box = document.createElement("div");
        var link = document.createElement("a");
        link.href = p.url; link.textContent = p.title;
        box.appendChild(link);
        if (p.place || p.date) {
          var line = document.createElement("div");
          line.textContent = [p.place, p.date].filter(Boolean).join(" · ");
          box.appendChild(line);
        }
        L.circleMarker([p.lat, p.lng], { radius: 7, color: "#fff", weight: 2, fillColor: accent, fillOpacity: 1 })
          .addTo(map).bindPopup(box);
        return [p.lat, p.lng];
      });
      if (el.dataset.line === "true" && points.length > 1) L.polyline(points, { color: accent, weight: 3, opacity: 0.7 }).addTo(map);
      if (points.length === 1) map.setView(points[0], 11); else map.fitBounds(points, { padding: [30, 30] });
    });
  }

  document.addEventListener("DOMContentLoaded", function () { captions(); maps(0); });
})();
