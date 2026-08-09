/* Kilbride Systems — homepage logic: map, search, site table. */

(async function () {
  const { loadIndex, escapeHtml } = Kilbride;

  let siteIndex = { sites: [] };
  try {
    siteIndex = await loadIndex();
  } catch (err) {
    console.error(err);
    document.getElementById("map-status").textContent =
      "Could not load site data (data/index.json). If you're running this locally, serve the repo root with a static file server rather than opening index.html directly.";
    return;
  }

  const sites = siteIndex.sites || [];
  document.getElementById("record-count").textContent = sites.length;

  // The map depends on the external Leaflet library; the table and search do
  // not. If Leaflet fails to load (network hiccup, blocked CDN, offline use),
  // the rest of the homepage must still work — so the map is isolated and
  // failures there are reported inline rather than halting the page.
  try {
    renderMap(sites);
  } catch (err) {
    console.error("Map failed to initialise:", err);
    const status = document.getElementById("map-status");
    if (status) {
      status.textContent =
        "Map could not load (the Leaflet library failed to load from its CDN). The search and site table below are unaffected.";
    }
  }
  renderTable(sites);
  wireSearch(sites);

  // ---------------- Map ----------------
  function renderMap(sites) {
    if (typeof L === "undefined") {
      throw new Error("Leaflet (L) is not defined — leaflet.js did not load.");
    }
    const withCoords = sites.filter((s) => s.lat != null && s.lng != null);
    const map = L.map("map", { scrollWheelZoom: false }).setView([56.6, -4.2], 7);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    const markers = [];
    withCoords.forEach((site) => {
      const marker = L.circleMarker([site.lat, site.lng], {
        radius: 8,
        weight: 2,
        color: "#146c2e",
        fillColor: "#4ade80",
        fillOpacity: 0.85,
      }).addTo(map);

      marker.bindPopup(`
        <div class="map-popup">
          <div class="mp-id">${escapeHtml(site.id)}</div>
          <div class="mp-name">${escapeHtml(site.name)}</div>
          <div class="mp-type">${escapeHtml(site.site_type || "")}</div>
          <a class="mp-link" href="site.html?id=${encodeURIComponent(site.id)}">View full record →</a>
        </div>
      `);
      markers.push(marker);
    });

    if (withCoords.length === 0) {
      document.getElementById("map-status").textContent =
        "No loaded site currently has usable coordinates.";
    } else if (withCoords.length < sites.length) {
      document.getElementById("map-status").textContent =
        `${withCoords.length} of ${sites.length} loaded sites have coordinates and appear on the map. See each site's record for coordinate status.`;
    } else {
      document.getElementById("map-status").textContent = "";
    }

    if (withCoords.length > 1) {
      const group = L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.4));
    }
  }

  // ---------------- Table ----------------
  function renderTable(sites) {
    const tbody = document.getElementById("site-table-body");
    if (!sites.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-note">No KIB records loaded yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = sites
      .map(
        (s) => `
      <tr class="site-row" data-href="site.html?id=${encodeURIComponent(s.id)}">
        <td class="td-id">${escapeHtml(s.id)}</td>
        <td class="td-name">${escapeHtml(s.name)}</td>
        <td>${escapeHtml(s.site_type || "")}</td>
        <td>${escapeHtml(s.region || s.local_authority || "")}</td>
        <td>${escapeHtml(s.current_status || "")}</td>
        <td>${escapeHtml(s.overall_confidence || "")}</td>
      </tr>`
      )
      .join("");

    tbody.querySelectorAll("tr.site-row").forEach((row) => {
      row.addEventListener("click", () => {
        window.location.href = row.getAttribute("data-href");
      });
    });
  }

  // ---------------- Search ----------------
  function wireSearch(sites) {
    const input = document.getElementById("search-input");
    const resultsBox = document.getElementById("search-results");

    function render(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        resultsBox.classList.remove("open");
        resultsBox.innerHTML = "";
        return;
      }
      const matches = sites.filter((s) => s.search_text && s.search_text.includes(q)).slice(0, 12);

      if (!matches.length) {
        resultsBox.innerHTML = `<div class="search-empty">No sites match "${escapeHtml(query)}".</div>`;
        resultsBox.classList.add("open");
        return;
      }

      resultsBox.innerHTML = matches
        .map(
          (s) => `
        <div class="search-result-item" data-href="site.html?id=${encodeURIComponent(s.id)}">
          <span class="sr-id">${escapeHtml(s.id)}</span>
          <div class="sr-name">${escapeHtml(s.name)}</div>
          <div class="sr-meta">${escapeHtml(s.site_type || "")} · ${escapeHtml(s.region || s.local_authority || "")}</div>
        </div>`
        )
        .join("");
      resultsBox.classList.add("open");

      resultsBox.querySelectorAll(".search-result-item").forEach((el) => {
        el.addEventListener("click", () => {
          window.location.href = el.getAttribute("data-href");
        });
      });
    }

    input.addEventListener("input", (e) => render(e.target.value));
    input.addEventListener("focus", (e) => {
      if (e.target.value.trim()) render(e.target.value);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-box")) {
        resultsBox.classList.remove("open");
      }
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const first = resultsBox.querySelector(".search-result-item");
        if (first) window.location.href = first.getAttribute("data-href");
      }
    });
  }
})();
