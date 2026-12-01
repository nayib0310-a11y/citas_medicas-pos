(function () {
  "use strict";

  const DATA = window.MEDNOVA_DATA;
  const STORAGE_KEY = "mednova_reservas_v1";

  function getReservas() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveReservas(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }

  function isSlotBooked(medicoId, diaId, hora) {
    return getReservas().some(
      (r) => r.medicoId === medicoId && r.diaId === diaId && r.hora === hora
    );
  }

  function getSlotsForDay(medico, diaId) {
    const base = (medico.horarios && medico.horarios[diaId]) || [];
    return base.map((slot) => ({
      hora: slot.hora,
      disponible: slot.disponible && !isSlotBooked(medico.id, diaId, slot.hora)
    }));
  }

  function hasAvailabilityToday(medico) {
    const hoyId = DATA.dias[0].id;
    return getSlotsForDay(medico, hoyId).some((s) => s.disponible);
  }

  function fillSelect(selectEl, items, defaultLabel) {
    if (!selectEl) return;
    selectEl.innerHTML = `<option value="">${defaultLabel}</option>`;
    items.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item;
      opt.textContent = item;
      selectEl.appendChild(opt);
    });
  }

  function renderRatingMarkup(rating, opiniones) {
    return `
      <p class="rating-line">
        <span class="stars-visual" aria-hidden="true">★★★★★</span>
        <span class="sr-only">Valoración de ${rating} sobre 5 estrellas basada en ${opiniones} opiniones.</span>
        <span aria-hidden="true"><strong>${rating}</strong> (${opiniones} opiniones)</span>
      </p>
    `;
  }

  function renderModalityBadges(modalidades) {
    return modalidades
      .map((m) =>
        m === "online"
          ? '<span class="badge badge-accent">Consulta online</span>'
          : '<span class="badge">Presencial</span>'
      )
      .join("");
  }

  /* ================= PANTALLA 1: INICIO ================= */
  function initHome() {
    const specSelect = document.getElementById("home-especialidad");
    const zoneSelect = document.getElementById("home-zona");
    const form = document.getElementById("home-search-form");
    const modeButtons = document.querySelectorAll(".mode-btn");
    const specialtiesContainer = document.getElementById("specialties-grid");
    const featuredContainer = document.getElementById("featured-doctors");

    fillSelect(specSelect, DATA.especialidades, "Todas las especialidades");
    fillSelect(zoneSelect, DATA.zonas, "Todas las zonas");

    let modalidadActiva = "presencial";

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        modalidadActiva = btn.dataset.mode;
        modeButtons.forEach((b) =>
          b.setAttribute("aria-pressed", String(b === btn))
        );
      });
    });

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (specSelect.value) params.set("especialidad", specSelect.value);
        if (zoneSelect.value) params.set("zona", zoneSelect.value);
        if (modalidadActiva) params.set("modalidad", modalidadActiva);
        window.location.href = `resultados.html?${params.toString()}`;
      });
    }

    if (specialtiesContainer) {
      specialtiesContainer.innerHTML = DATA.especialidades
        .map((esp) => {
          const count = DATA.medicos.filter((m) => m.especialidad === esp).length;
          const url = `resultados.html?especialidad=${encodeURIComponent(esp)}`;
          return `
            <a class="specialty-card" href="${url}">
              <span class="specialty-name">${esp}</span>
              <span class="specialty-count">${count} especialista${count === 1 ? "" : "s"} disponible${count === 1 ? "" : "s"}</span>
            </a>
          `;
        })
        .join("");
    }

    if (featuredContainer) {
      const destacados = DATA.medicos.slice(0, 3);
      featuredContainer.innerHTML = destacados
        .map((m) => {
          const primerLibre = getSlotsForDay(m, DATA.dias[0].id).find((s) => s.disponible);
          const proxTexto = primerLibre
            ? `Hoy a las ${primerLibre.hora}`
            : `Mañana disponible`;
          return `
            <article class="card">
              <div class="doctor-head">
                <div class="avatar" aria-hidden="true">${m.iniciales}</div>
                <div>
                  <h3 class="doctor-name"><a href="medico.html?id=${m.id}">${m.nombre}</a></h3>
                  <p class="doctor-spec">${m.especialidad}</p>
                  ${renderRatingMarkup(m.rating, m.opiniones)}
                </div>
              </div>
              <ul class="meta-list">
                <li><strong>Consultorio:</strong> ${m.consultorio}</li>
                <li><strong>Zona:</strong> ${m.zona}</li>
                <li><strong>Próximo bloque:</strong> ${proxTexto}</li>
              </ul>
              <div class="badges">${renderModalityBadges(m.modalidades)}</div>
              <a class="btn btn-primary btn-full" href="medico.html?id=${m.id}">Ver agenda y reservar</a>
            </article>
          `;
        })
        .join("");
    }
  }

  /* ================= PANTALLA 2: RESULTADOS ================= */
  function initResultados() {
    const specSelect = document.getElementById("filter-especialidad");
    const zoneSelect = document.getElementById("filter-zona");
    const modSelect = document.getElementById("filter-modalidad");
    const todayCheck = document.getElementById("filter-hoy");
    const countHeading = document.getElementById("results-title");
    const listContainer = document.getElementById("results-list");
    const resetBtn = document.getElementById("reset-filters");

    fillSelect(specSelect, DATA.especialidades, "Todas las especialidades");
    fillSelect(zoneSelect, DATA.zonas, "Todas las zonas");

    const params = new URLSearchParams(window.location.search);
    specSelect.value = params.get("especialidad") || "";
    zoneSelect.value = params.get("zona") || "";
    modSelect.value = params.get("modalidad") || "";
    todayCheck.checked = params.get("hoy") === "1";

    function syncUrl() {
      const next = new URLSearchParams();
      if (specSelect.value) next.set("especialidad", specSelect.value);
      if (zoneSelect.value) next.set("zona", zoneSelect.value);
      if (modSelect.value) next.set("modalidad", modSelect.value);
      if (todayCheck.checked) next.set("hoy", "1");
      const query = next.toString();
      const newUrl = query ? `resultados.html?${query}` : "resultados.html";
      window.history.replaceState(null, "", newUrl);
    }

    function render() {
      syncUrl();
      const filtrados = DATA.medicos.filter((m) => {
        if (specSelect.value && m.especialidad !== specSelect.value) return false;
        if (zoneSelect.value && m.zona !== zoneSelect.value) return false;
        if (modSelect.value && !m.modalidades.includes(modSelect.value)) return false;
        if (todayCheck.checked && !hasAvailabilityToday(m)) return false;
        return true;
      });

      const tituloEsp = specSelect.value ? specSelect.value : "Especialistas";
      const tituloZona = zoneSelect.value ? ` en ${zoneSelect.value}` : "";
      countHeading.textContent = `${tituloEsp}${tituloZona} (${filtrados.length})`;

      if (filtrados.length === 0) {
        listContainer.innerHTML = `
          <div class="card empty-state">
            <h2>No encontramos especialistas con esos filtros</h2>
            <p class="section-subtitle">Prueba cambiar la zona, la modalidad o limpiar los filtros para ver toda la agenda.</p>
          </div>
        `;
        return;
      }

      const diasPreview = DATA.dias.slice(0, 3);

      listContainer.innerHTML = filtrados
        .map((m) => {
          const colsHtml = diasPreview
            .map((dia) => {
              const slots = getSlotsForDay(m, dia.id).slice(0, 3);
              const slotsHtml = slots
                .map((s) => {
                  if (!s.disponible) {
                    return `<span class="slot-btn slot-occupied" aria-label="Bloque de las ${s.hora} ocupado">${s.hora}</span>`;
                  }
                  const href = `medico.html?id=${m.id}&dia=${dia.id}&hora=${encodeURIComponent(s.hora)}`;
                  return `<a class="slot-btn" href="${href}" aria-label="Reservar con ${m.nombre} el ${dia.corto} ${dia.fecha} a las ${s.hora}">${s.hora}</a>`;
                })
                .join("");

              return `
                <div>
                  <div class="day-col-header">${dia.corto}<span class="day-col-sub">${dia.fecha}</span></div>
                  <div class="slots-stack">${slotsHtml}</div>
                </div>
              `;
            })
            .join("");

          return `
            <article class="card result-card">
              <div>
                <div class="doctor-head">
                  <div class="avatar" aria-hidden="true">${m.iniciales}</div>
                  <div>
                    <h2 class="doctor-name"><a href="medico.html?id=${m.id}">${m.nombre}</a></h2>
                    <p class="doctor-spec">${m.especialidad} · ${m.experiencia}</p>
                    ${renderRatingMarkup(m.rating, m.opiniones)}
                  </div>
                </div>
                <ul class="meta-list">
                  <li><strong>Consultorio:</strong> ${m.consultorio}</li>
                  <li><strong>Zona:</strong> ${m.zona} — ${m.direccion}</li>
                </ul>
                <div class="badges">${renderModalityBadges(m.modalidades)}</div>
                <div class="result-actions">
                  <a class="btn btn-secondary" href="medico.html?id=${m.id}">Ver perfil y más horas</a>
                </div>
              </div>
              <div class="mini-schedule">
                <p class="mini-schedule-title">Bloques horarios próximos (elige una hora)</p>
                <div class="days-columns">${colsHtml}</div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    [specSelect, zoneSelect, modSelect, todayCheck].forEach((el) => {
      el.addEventListener("change", render);
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        specSelect.value = "";
        zoneSelect.value = "";
        modSelect.value = "";
        todayCheck.checked = false;
        render();
      });
    }

    render();
  }

  /* ================= PANTALLA 3: PERFIL MÉDICO ================= */
  function initMedico() {
    const params = new URLSearchParams(window.location.search);
    const medicoId = params.get("id");
    const medico = DATA.medicos.find((m) => m.id === medicoId) || DATA.medicos[0];

    document.title = `${medico.nombre} · ${medico.especialidad} | MedNova`;

    const crumbName = document.getElementById("crumb-doctor");
    const profileHeader = document.getElementById("doctor-profile-card");
    const servicesList = document.getElementById("doctor-services");
    const reviewsList = document.getElementById("doctor-reviews");
    const dayTabsEl = document.getElementById("day-tabs");
    const slotsGridEl = document.getElementById("slots-grid");
    const selectedBanner = document.getElementById("selected-slot-banner");
    const form = document.getElementById("booking-form");
    const submitBtn = document.getElementById("confirm-booking-btn");
    const confirmationArea = document.getElementById("confirmation-area");
    const bookingModSelect = document.getElementById("booking-modalidad");

    if (crumbName) crumbName.textContent = medico.nombre;

    if (profileHeader) {
      profileHeader.innerHTML = `
        <div class="doctor-head">
          <div class="avatar avatar-lg" aria-hidden="true">${medico.iniciales}</div>
          <div>
            <h1>${medico.nombre}</h1>
            <p class="doctor-spec">${medico.especialidad} · ${medico.colegiatura}</p>
            ${renderRatingMarkup(medico.rating, medico.opiniones)}
          </div>
        </div>
        <ul class="meta-list">
          <li><strong>Consultorio:</strong> ${medico.consultorio}</li>
          <li><strong>Dirección:</strong> ${medico.direccion} (${medico.zona})</li>
          <li><strong>Trayectoria:</strong> ${medico.experiencia}</li>
        </ul>
        <div class="badges">${renderModalityBadges(medico.modalidades)}</div>
        <p>${medico.bio}</p>
      `;
    }

    if (servicesList) {
      servicesList.innerHTML = medico.servicios
        .map(
          (s) => `
            <li class="service-item">
              <span>${s.nombre}</span>
              <span class="service-duration">${s.duracion}</span>
            </li>
          `
        )
        .join("");
    }

    if (reviewsList) {
      reviewsList.innerHTML = medico.resenas
        .map(
          (r) => `
            <article class="review-item">
              <div class="review-head">
                <strong>${r.autor}</strong>
                <span>${r.fecha}</span>
              </div>
              <p class="review-text">${r.texto}</p>
            </article>
          `
        )
        .join("");
    }

    if (bookingModSelect) {
      bookingModSelect.innerHTML = medico.modalidades
        .map(
          (mod) =>
            `<option value="${mod}">${mod === "online" ? "Consulta online (videollamada)" : "Consulta presencial en consultorio"}</option>`
        )
        .join("");
    }

    let selectedDiaId = DATA.dias.some((d) => d.id === params.get("dia"))
      ? params.get("dia")
      : DATA.dias[0].id;
    let selectedHora = params.get("hora") || "";

    function updateSelectedBanner() {
      const diaObj = DATA.dias.find((d) => d.id === selectedDiaId);
      if (selectedHora) {
        selectedBanner.textContent = `Bloque elegido: ${diaObj.corto} ${diaObj.fecha} a las ${selectedHora}. Completa tus datos para confirmar sin registro.`;
        submitBtn.disabled = false;
      } else {
        selectedBanner.textContent = "Selecciona un bloque horario disponible para habilitar la reserva.";
        submitBtn.disabled = true;
      }
    }

    function renderDayTabs() {
      dayTabsEl.innerHTML = DATA.dias
        .map(
          (d) => `
            <button
              type="button"
              class="day-tab"
              data-dia="${d.id}"
              aria-pressed="${String(d.id === selectedDiaId)}"
            >
              ${d.corto}<br><span>${d.fecha}</span>
            </button>
          `
        )
        .join("");

      dayTabsEl.querySelectorAll(".day-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedDiaId = btn.dataset.dia;
          selectedHora = "";
          renderDayTabs();
          renderSlots();
        });
      });
    }

    function renderSlots() {
      const slots = getSlotsForDay(medico, selectedDiaId);
      const diaObj = DATA.dias.find((d) => d.id === selectedDiaId);

      // Si el horario de la URL ya estaba ocupado, limpiarlo
      if (selectedHora && !slots.some((s) => s.hora === selectedHora && s.disponible)) {
        selectedHora = "";
      }

      slotsGridEl.innerHTML = slots
        .map((s) => {
          if (!s.disponible) {
            return `<button type="button" class="slot-btn slot-occupied" disabled aria-label="Horario ${s.hora} ocupado">${s.hora}</button>`;
          }
          const isSelected = s.hora === selectedHora;
          return `
            <button
              type="button"
              class="slot-btn"
              data-hora="${s.hora}"
              aria-pressed="${String(isSelected)}"
              aria-label="Seleccionar cita el ${diaObj.corto} ${diaObj.fecha} a las ${s.hora}"
            >
              ${s.hora}
            </button>
          `;
        })
        .join("");

      slotsGridEl.querySelectorAll(".slot-btn:not(:disabled)").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedHora = btn.dataset.hora;
          renderSlots();
        });
      });

      updateSelectedBanner();
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!selectedHora) return;

        const paciente = document.getElementById("paciente-nombre").value.trim();
        const motivo = document.getElementById("paciente-motivo").value.trim();
        const modalidad = bookingModSelect.value;
        if (!paciente) return;

        const reservas = getReservas();
        const codigo = `MN-${Math.floor(1000 + Math.random() * 9000)}`;
        const nuevaReserva = {
          codigo,
          medicoId: medico.id,
          diaId: selectedDiaId,
          hora: selectedHora,
          paciente,
          modalidad
        };
        reservas.push(nuevaReserva);
        saveReservas(reservas);

        const diaObj = DATA.dias.find((d) => d.id === selectedDiaId);
        confirmationArea.innerHTML = `
          <div class="confirmation-box" role="status">
            <h3>Cita confirmada (${codigo})</h3>
            <p><strong>Paciente:</strong> ${paciente}</p>
            <p><strong>Especialista:</strong> ${medico.nombre} (${medico.especialidad})</p>
            <p><strong>Fecha y bloque:</strong> ${diaObj.corto} ${diaObj.fecha} · ${selectedHora} (${modalidad})</p>
            ${motivo ? `<p><strong>Motivo:</strong> ${motivo}</p>` : ""}
            <p>El bloque quedó marcado como ocupado en tu navegador para evitar doble reserva.</p>
            <button type="button" class="btn btn-secondary" id="cancel-demo-btn">Liberar bloque de prueba</button>
          </div>
        `;

        const cancelBtn = document.getElementById("cancel-demo-btn");
        if (cancelBtn) {
          cancelBtn.addEventListener("click", () => {
            const actualizadas = getReservas().filter((r) => r.codigo !== codigo);
            saveReservas(actualizadas);
            confirmationArea.innerHTML = "";
            renderSlots();
          });
        }

        form.reset();
        selectedHora = "";
        renderSlots();
      });
    }

    renderDayTabs();
    renderSlots();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (page === "home") initHome();
    if (page === "resultados") initResultados();
    if (page === "medico") initMedico();
  });
})();