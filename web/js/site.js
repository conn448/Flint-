/* Kilbride Systems — site detail page logic. */

(async function () {
  const { loadSite, escapeHtml, badgeRowHtml, factItemHtml } = Kilbride;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const root = document.getElementById("detail-root");

  if (!id) {
    root.innerHTML = `<div class="not-found"><h1>No site specified</h1><p><a href="index.html">Return to the map</a></p></div>`;
    document.title = "Kilbride Systems — not found";
    return;
  }

  let site;
  try {
    site = await loadSite(id);
  } catch (err) {
    console.error(err);
    root.innerHTML = `<div class="not-found">
      <h1>${escapeHtml(id)} not found</h1>
      <p>No record exists at <code>data/sites/${escapeHtml(id)}.json</code>, or the file could not be loaded.</p>
      <p><a href="index.html">Return to the map</a></p>
    </div>`;
    document.title = `Kilbride Systems — ${id} not found`;
    return;
  }

  document.title = `${site.id} — ${site.name} · Kilbride Systems`;
  render(site);

  function render(site) {
    root.innerHTML = `
      ${renderBreadcrumb(site)}
      ${renderHeader(site)}
      <div class="detail-body">
        ${renderWhyItMatters(site)}
        ${renderOverview(site)}
        ${renderSection("Land", site.sections?.land, "facts")}
        ${renderGrid(site.sections?.grid)}
        ${renderPowerGeneration(site.sections?.power_generation)}
        ${renderPlanningSection(site.sections?.planning)}
        ${renderConnectivity(site.sections?.connectivity)}
        ${renderWater(site.sections?.water)}
        ${renderCommunity(site.sections?.community)}
        ${renderOtherInfra(site.sections?.other_infrastructure)}
        ${renderTimeline(site.timeline)}
        ${renderDerivedData(site.derived_data)}
        ${renderOpportunities(site.opportunities)}
        ${renderConstraints(site.constraints)}
        ${renderIntelligenceSummary(site.intelligence_summary)}
        ${renderSources(site.sources)}
      </div>
    `;
  }

  function renderBreadcrumb(site) {
    return `<div class="breadcrumb"><a href="index.html">← All sites</a></div>`;
  }

  function renderHeader(site) {
    const alt = (site.alternative_names || []).length
      ? `<div class="alt-names">Also known as: ${site.alternative_names.map(escapeHtml).join("; ")}</div>`
      : "";
    return `
      <div class="detail-header">
        <div class="kib-id">${escapeHtml(site.id)}</div>
        <h1>${escapeHtml(site.name)}</h1>
        <div class="official-name">${escapeHtml(site.official_name || "")}</div>
        ${alt}
      </div>
    `;
  }

  function renderWhyItMatters(site) {
    if (!site.why_it_matters) return "";
    return `
      <section>
        <div class="section-title">Why it matters</div>
        <div class="why-matters">${escapeHtml(site.why_it_matters)}</div>
      </section>
    `;
  }

  function renderOverview(site) {
    const loc = site.location || {};
    const coords = site.coordinates?.primary;
    const coordText = coords && coords.lat != null ? `${coords.lat}, ${coords.lng} (${escapeHtml(coords.label || "")})` : "UNKNOWN — not yet researched";
    const area = site.site_area || {};
    const idc = site.identification_confidence || {};

    const items = [
      ["Site type", site.site_type],
      ["Location", loc.description],
      ["Local authority", loc.local_authority],
      ["Coordinates", coordText],
      ["Site area", area.text],
      ["Current status", site.current_status],
      ["Owner", site.owner],
      ["Developer / operator", site.developer_operator],
      ["Identification confidence", idc.level],
    ];

    return `
      <section>
        <div class="section-title">Overview</div>
        <div class="overview-grid">
          ${items
            .filter(([, v]) => v)
            .map(
              ([label, value]) => `
            <div class="overview-item">
              <div class="oi-label">${escapeHtml(label)}</div>
              <div class="oi-value">${escapeHtml(value)}</div>
            </div>`
            )
            .join("")}
        </div>
        ${idc.notes ? `<div class="fact-item" style="margin-top:14px;"><div class="fact-text">${escapeHtml(idc.notes)}</div></div>` : ""}
        ${renderCoordPoints(site.coordinates?.points)}
      </section>
    `;
  }

  function renderCoordPoints(points) {
    if (!points || !points.length) return "";
    return `
      <div class="subhead">Named coordinates on this site</div>
      <div class="fact-list">
        ${points
          .map((p) => {
            const coordStr = p.lat != null && p.lng != null ? `${p.lat}, ${p.lng}` : "UNKNOWN — not yet researched";
            return factItemHtml(`${p.label}: ${coordStr}${p.note ? " — " + p.note : ""}`, p.status, null);
          })
          .join("")}
      </div>
    `;
  }

  function renderSection(title, facts, kind) {
    if (!facts || !facts.length) return "";
    return `
      <section>
        <div class="section-title">${escapeHtml(title)}</div>
        <div class="fact-list">
          ${facts.map((f) => factItemHtml(f.fact, f.status, f.source)).join("")}
        </div>
      </section>
    `;
  }

  function renderGrid(grid) {
    if (!grid) return "";
    const narrative = grid.narrative ? `<div class="why-matters" style="margin-bottom:16px;">${escapeHtml(grid.narrative)}</div>` : "";
    const facts = (grid.facts || []).map((f) => factItemHtml(f.fact, f.status, f.source)).join("");
    if (!narrative && !facts) return "";
    return `
      <section>
        <div class="section-title">Grid</div>
        ${narrative}
        <div class="fact-list">${facts}</div>
      </section>
    `;
  }

  function renderPowerGeneration(pg) {
    if (!pg || (!pg.assets?.length && !pg.notes)) return "";
    const rows = (pg.assets || [])
      .map(
        (a) => `
      <tr>
        <td>${escapeHtml(a.asset)}</td>
        <td>${escapeHtml(a.technology)}</td>
        <td>${escapeHtml(a.capacity)}</td>
        <td>${escapeHtml(a.status)}</td>
        <td>${escapeHtml(a.distance || "")}</td>
        <td style="font-size:11.5px; color:var(--text-faint);">${escapeHtml(a.source || "")}</td>
      </tr>`
      )
      .join("");

    return `
      <section>
        <div class="section-title">Power / Generation</div>
        ${
          rows
            ? `<div class="asset-table-wrap"><table class="asset-table">
          <thead><tr><th>Asset</th><th>Technology</th><th>Capacity</th><th>Status</th><th>Distance</th><th>Source</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>`
            : ""
        }
        ${pg.notes ? `<div class="fact-item" style="margin-top:14px;"><div class="fact-text">${escapeHtml(pg.notes)}</div></div>` : ""}
      </section>
    `;
  }

  function renderPlanningSection(planning) {
    if (!planning || !planning.length) return "";
    return `
      <section>
        <div class="section-title">Planning</div>
        <div class="fact-list">
          ${planning
            .map((p) => factItemHtml(`${p.item}${p.detail ? " — " + p.detail : ""}`, p.status, p.source))
            .join("")}
        </div>
      </section>
    `;
  }

  function renderConnectivity(conn) {
    if (!conn) return "";
    const keys = ["fibre", "road", "rail", "port"];
    const items = keys
      .filter((k) => conn[k])
      .map((k) => factItemHtml(`${k[0].toUpperCase() + k.slice(1)}: ${conn[k].text}`, conn[k].status, conn[k].source));
    if (!items.length) return "";
    return `
      <section>
        <div class="section-title">Connectivity</div>
        <div class="fact-list">${items.join("")}</div>
      </section>
    `;
  }

  function renderWater(water) {
    if (!water) return "";
    const labels = {
      cooling_process_water: "Cooling / process water",
      usable_permitted_supply: "Usable permitted water supply",
      geographic_proximity: "Geographic proximity",
      flood_risk: "Flood risk",
      independent_flag: "Independent flag",
    };
    const items = Object.keys(labels)
      .filter((k) => water[k])
      .map((k) => factItemHtml(`${labels[k]}: ${water[k].text}`, water[k].status, water[k].source));
    if (!items.length) return "";
    return `
      <section>
        <div class="section-title">Water</div>
        <div class="fact-list">${items.join("")}</div>
      </section>
    `;
  }

  function renderCommunity(community) {
    if (!community) return "";
    const indep = community.independent_evidence || [];
    const dev = community.developer_claims || [];
    if (!indep.length && !dev.length && !community.notes) return "";
    return `
      <section>
        <div class="section-title">Community / Social Licence</div>
        ${
          indep.length
            ? `<div class="subhead">Independent / community evidence</div>
          <div class="chip-list">${indep.map((t) => `<div class="chip-item">${escapeHtml(t)}</div>`).join("")}</div>`
            : ""
        }
        ${
          dev.length
            ? `<div class="subhead">Developer claims (unverified unless stated otherwise)</div>
          <div class="chip-list">${dev.map((t) => `<div class="chip-item">${escapeHtml(t)}</div>`).join("")}</div>`
            : ""
        }
        ${community.notes ? `<div class="subhead">Notes</div><div class="fact-item"><div class="fact-text">${escapeHtml(community.notes)}</div></div>` : ""}
      </section>
    `;
  }

  function renderOtherInfra(list) {
    if (!list || !list.length) return "";
    return `
      <section>
        <div class="section-title">Other Infrastructure</div>
        <div class="chip-list">${list.map((t) => `<div class="chip-item">${escapeHtml(t)}</div>`).join("")}</div>
      </section>
    `;
  }

  function renderTimeline(timeline) {
    if (!timeline || !timeline.length) return "";
    return `
      <section>
        <div class="section-title">Development Activity Timeline</div>
        <div class="timeline">
          ${timeline
            .map(
              (t) => `
            <div class="timeline-item">
              <div class="timeline-date">${escapeHtml(t.date)}</div>
              <div class="timeline-event">${escapeHtml(t.event)}</div>
              ${t.source ? `<div class="timeline-source">Source: ${escapeHtml(t.source)}</div>` : ""}
            </div>`
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderDerivedData(derived) {
    if (!derived || !derived.length) return "";
    return `
      <section>
        <div class="section-title">Kilbride Derived Data</div>
        <div class="fact-list">
          ${derived.map((d) => factItemHtml(d.claim, d.status, null)).join("")}
        </div>
      </section>
    `;
  }

  function renderOpportunities(list) {
    if (!list || !list.length) return "";
    return `
      <section>
        <div class="section-title">Opportunities</div>
        <div class="chip-list">${list.map((t) => `<div class="chip-item">${escapeHtml(t)}</div>`).join("")}</div>
      </section>
    `;
  }

  function renderConstraints(list) {
    if (!list || !list.length) return "";
    return `
      <section>
        <div class="section-title">Constraints / Risks</div>
        ${list
          .map(
            (c) => `
          <div class="constraint-item">
            <div class="constraint-name">${escapeHtml(c.constraint)}</div>
            <div class="constraint-type">${escapeHtml(c.type)}</div>
            <div class="constraint-basis">Basis: ${escapeHtml(c.basis)}</div>
          </div>`
          )
          .join("")}
      </section>
    `;
  }

  function renderIntelligenceSummary(summary) {
    if (!summary) return "";
    return `
      <section>
        <div class="section-title">Kilbride Intelligence Summary</div>
        ${
          summary.overall_confidence
            ? `<div class="confidence-banner"><strong>Overall record confidence:</strong> ${escapeHtml(summary.overall_confidence)}</div>`
            : ""
        }
        <div class="summary-grid">
          <div class="summary-col">
            <h3>What we know</h3>
            <ol>${(summary.what_we_know || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ol>
          </div>
          <div class="summary-col">
            <h3>What we don't know</h3>
            <ul>${(summary.what_we_dont_know || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
          </div>
        </div>
        ${
          summary.what_changed_recently
            ? `<div class="subhead">What changed recently</div><div class="fact-item"><div class="fact-text">${escapeHtml(summary.what_changed_recently)}</div></div>`
            : ""
        }
        ${
          summary.further_investigation?.length
            ? `<div class="subhead">Deserves further investigation</div>
          <div class="summary-col"><ol>${summary.further_investigation.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ol></div>`
            : ""
        }
      </section>
    `;
  }

  function renderSources(sources) {
    if (!sources || !sources.length) return "";
    const items = sources
      .map((s) => {
        const dateBadge = s.date ? `<span class="source-date">${escapeHtml(s.date)}</span>` : "";
        const titleEl = s.url
          ? `<a class="source-title-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.title)} ↗</a>`
          : `<span class="source-title-plain">${escapeHtml(s.title)}</span>`;
        const noLink = s.url ? "" : `<span class="source-nolink">no URL on record</span>`;
        return `
      <div class="source-item">
        ${titleEl}
        ${dateBadge}
        ${noLink}
        <div class="source-meta"><span class="src-id">${escapeHtml(s.source_id)}</span>${escapeHtml(s.organisation)} · ${escapeHtml(s.classification)}</div>
        ${s.claims_supported ? `<div class="source-claims">Supports: ${escapeHtml(s.claims_supported)}</div>` : ""}
        ${s.url_confidence_note ? `<div class="source-claims">⚠ ${escapeHtml(s.url_confidence_note)}</div>` : ""}
      </div>`;
      })
      .join("");
    return `
      <section>
        <div class="section-title">Sources</div>
        <div class="source-list">${items}</div>
      </section>
    `;
  }
})();
