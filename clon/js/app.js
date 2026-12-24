"use strict";

  const DEMO = window.MEDNOVA_DATA;
  const API = "/api";
  const TIME_ZONE = "America/Caracas";
  const byId = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

  async function request(path, options) {
    const response = await fetch(`${API}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `La API respondió ${response.status}.`);
    }
    return response.status === 204 ? null : response.json();
  }

  function doctorMeta(doctor) {
    return DEMO.medicos.find((item) => item.id === doctor.slug) || {};
  }

  function initials(name) {
    return name.replace(/^(Dra?\.|Lic\.)\s*/i, "").split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
  }

  function starsMarkup(meta) {
    if (!meta.rating) return "";
    return `<p class="rating-line"><span class="stars-visual" aria-hidden="true">★★★★★</span><span class="sr-only">Valoración de ${escapeHtml(meta.rating)} sobre 5 estrellas</span><span aria-hidden="true"><strong>${escapeHtml(meta.rating)}</strong> (${escapeHtml(meta.opiniones)} opiniones)</span></p>`;
  }

  function modalityMarkup(meta) {
    const modes = meta.modalidades || ["presencial"];
    return modes.map((mode) => mode === "online" ? '<span class="badge badge-accent">Consulta online</span>' : '<span class="badge">Presencial</span>').join("");
  }

  function doctorName(doctor) {
    return escapeHtml(doctor.fullName);
  }

  function errorCard(error) {
    return `<div class="card empty-state" role="alert"><h2>No pudimos cargar los datos</h2><p>${escapeHtml(error.message)} Asegúrate de iniciar la web con <code>npm run dev</code> y tener PostgreSQL disponible.</p></div>`;
  }

  async function getDoctors() {
    const { doctorApi } = await import("../../src/doctors/doctor.api.ts");
    return doctorApi.list();
  }

  async function getSpecialties() {
    const { specialtyApi } = await import("../../src/specialties/specialty.api.ts");
    return specialtyApi.list();
  }

  async function getAvailability(doctor, from = new Date()) {
    const { availabilityApi } = await import("../../src/availability/availability.api.ts");
    return availabilityApi.list({ doctorId: doctor.id, from: from.toISOString() });
  }

  function formatDay(date) {
    return new Intl.DateTimeFormat("es-VE", { timeZone: TIME_ZONE, weekday: "short", day: "numeric", month: "short" }).format(date).replace(".", "");
  }

  function formatTime(date) {
    return new Intl.DateTimeFormat("es-VE", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  }

  function dateKey(date) {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    return `${values.year}-${values.month}-${values.day}`;
  }

  function dateAtNoon(day) {
    return new Date(`${day}T16:00:00.000Z`);
  }

  function slotDay(block) {
    return dateKey(new Date(block.startsAt));
  }

  function renderSchedulePreview(doctor, blocks, availabilityView) {
    const meta = doctorMeta(doctor);
    const byDate = availabilityView.groupBlocksByDay(blocks);
    return [...byDate.entries()].slice(0, 3).map(([day, dayBlocks]) => {
      const date = dateAtNoon(day);
      const slots = dayBlocks.slice(0, 3).map((block) => `<a class="slot-btn" href="medico.html?id=${doctor.id}&dia=${encodeURIComponent(day)}&bloque=${block.id}" aria-label="Reservar con ${doctorName(doctor)} el ${escapeHtml(formatDay(date))} a las ${escapeHtml(formatTime(new Date(block.startsAt)))}">${escapeHtml(formatTime(new Date(block.startsAt)))}</a>`).join("");
      return `<div><div class="day-col-header">${escapeHtml(formatDay(date))}</div><div class="slots-stack">${slots}</div></div>`;
    }).join("");
  }

  function cardMarkup(doctor, blocks, compact, doctorView, availabilityView) {
    const meta = doctorMeta(doctor);
    const specialties = doctor.specialties.join(", ") || "Especialista";
    const next = blocks[0] ? `Próximo bloque: ${formatDay(new Date(blocks[0].startsAt))} · ${formatTime(new Date(blocks[0].startsAt))}` : "Agenda por confirmar";
    return `<article class="card ${compact ? "" : "result-card"}">
      <div>
        <div class="doctor-head"><div class="avatar" aria-hidden="true">${escapeHtml(initials(doctor.fullName))}</div><div>
          <h2 class="doctor-name"><a href="medico.html?id=${doctor.id}">${escapeHtml(doctorView.doctorHeading(doctor))}</a></h2>
          <p class="doctor-spec">${escapeHtml(specialties)}${doctor.yearsExperience ? ` · ${doctor.yearsExperience} años de experiencia` : ""}</p>${starsMarkup(meta)}
        </div></div>
        <ul class="meta-list"><li><strong>Consultorio:</strong> ${escapeHtml(doctor.officeName)}</li><li><strong>Zona:</strong> ${escapeHtml(doctor.zone)} — ${escapeHtml(doctor.address)}</li>${compact ? `<li><strong>${escapeHtml(next)}</strong></li>` : ""}</ul>
        <div class="badges">${modalityMarkup(meta)}</div>
        <div class="result-actions"><a class="btn ${compact ? "btn-primary btn-full" : "btn-secondary"}" href="medico.html?id=${doctor.id}">${compact ? "Ver agenda y reservar" : "Ver perfil y más horas"}</a></div>
      </div>
      ${compact ? "" : `<div class="mini-schedule"><p class="mini-schedule-title">Bloques horarios disponibles</p><div class="days-columns">${renderSchedulePreview(doctor, blocks, availabilityView)}</div></div>`}
    </article>`;
  }

  async function initHome() {
    const specSelect = byId("home-especialidad");
    const zoneSelect = byId("home-zona");
    const form = byId("home-search-form");
    const modeButtons = document.querySelectorAll(".mode-btn");
    const specialtiesContainer = byId("specialties-grid");
    const featuredContainer = byId("featured-doctors");
    let activeMode = "presencial";

    const fillOptions = (select, values, label) => {
      select.innerHTML = `<option value="">${label}</option>` + values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
    };
    fillOptions(specSelect, DEMO.especialidades, "Todas las especialidades");
    fillOptions(zoneSelect, DEMO.zonas, "Todas las zonas");
    modeButtons.forEach((button) => button.addEventListener("click", () => {
      activeMode = button.dataset.mode;
      modeButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    }));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const params = new URLSearchParams();
      if (specSelect.value) params.set("especialidad", specSelect.value);
      if (zoneSelect.value) params.set("zona", zoneSelect.value);
      if (activeMode) params.set("modalidad", activeMode);
      window.location.href = `resultados.html?${params}`;
    });

    try {
      const [doctors, specialties, specialtyView, doctorView, availabilityView] = await Promise.all([
        getDoctors(),
        getSpecialties(),
        import("../../src/specialties/specialty.view.ts"),
        import("../../src/doctors/doctor.view.ts"),
        import("../../src/availability/availability.view.ts"),
      ]);
      const zones = [...new Set(doctors.map((doctor) => doctor.zone))].sort();
      specialtyView.fillSpecialtySelect(specSelect, specialties, "Todas las especialidades");
      fillOptions(zoneSelect, zones, "Todas las zonas");
      specialtiesContainer.innerHTML = specialties.map((specialty) => {
        const count = doctors.filter((doctor) => doctor.specialties.includes(specialty.name)).length;
        return specialtyView.specialtyCard(specialty, count);
      }).join("");
      const featured = await Promise.all(doctors.slice(0, 3).map(async (doctor) => ({ doctor, blocks: await getAvailability(doctor) })));
      featuredContainer.innerHTML = featured.map(({ doctor, blocks }) => cardMarkup(doctor, blocks, true, doctorView, availabilityView)).join("");
    } catch (error) {
      specialtiesContainer.innerHTML = errorCard(error);
      featuredContainer.innerHTML = "";
    }
  }

  async function initResults() {
    const specSelect = byId("filter-especialidad");
    const zoneSelect = byId("filter-zona");
    const modSelect = byId("filter-modalidad");
    const todayCheck = byId("filter-hoy");
    const countHeading = byId("results-title");
    const listContainer = byId("results-list");
    const fillOptions = (select, values, label) => {
      select.innerHTML = `<option value="">${label}</option>` + values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
    };
    fillOptions(specSelect, DEMO.especialidades, "Todas las especialidades");
    fillOptions(zoneSelect, DEMO.zonas, "Todas las zonas");
    try {
      const [doctors, specialties, specialtyView, doctorView, availabilityView, historyMod, doctorHistoryMod, doctorIndexMod] = await Promise.all([
        getDoctors(),
        getSpecialties(),
        import("../../src/specialties/specialty.view.ts"),
        import("../../src/doctors/doctor.view.ts"),
        import("../../src/availability/availability.view.ts"),
        import("../../src/shared/history-manager.ts"),
        import("../../src/doctors/doctor-history.ts"),
        import("../../src/doctors/doctor-index.ts"),
      ]);
      const zones = [...new Set(doctors.map((doctor) => doctor.zone))].sort();
      specialtyView.fillSpecialtySelect(specSelect, specialties, "Todas las especialidades");
      zoneSelect.innerHTML = '<option value="">Todas las zonas</option>' + zones.map((zone) => `<option value="${escapeHtml(zone)}">${escapeHtml(zone)}</option>`).join("");
      const params = new URLSearchParams(window.location.search);
      specSelect.value = params.get("especialidad") || "";
      zoneSelect.value = params.get("zona") || "";
      modSelect.value = params.get("modalidad") || "";
      todayCheck.checked = params.get("hoy") === "1";

      const readFilterState = () => ({
        especialidad: specSelect.value,
        zona: zoneSelect.value,
        modalidad: modSelect.value,
        hoy: todayCheck.checked,
      });
      const applyFilterState = (state) => {
        specSelect.value = state.especialidad;
        zoneSelect.value = state.zona;
        modSelect.value = state.modalidad;
        todayCheck.checked = state.hoy;
      };

      const undoBtn = byId("undo-filters-btn");
      const redoBtn = byId("redo-filters-btn");
      const historyStatus = byId("filters-history-status");
      const filterHistory = new historyMod.UndoRedoManager(readFilterState());
      const syncHistoryButtons = (note = "") => {
        if (undoBtn) undoBtn.disabled = !filterHistory.canUndo;
        if (redoBtn) redoBtn.disabled = !filterHistory.canRedo;
        if (historyStatus && note) historyStatus.textContent = note;
      };
      syncHistoryButtons();

      async function render() {
        const next = new URLSearchParams();
        if (specSelect.value) next.set("especialidad", specSelect.value);
        if (zoneSelect.value) next.set("zona", zoneSelect.value);
        if (modSelect.value) next.set("modalidad", modSelect.value);
        if (todayCheck.checked) next.set("hoy", "1");
        window.history.replaceState(null, "", `resultados.html${next.size ? `?${next}` : ""}`);
        const candidates = doctors.filter((doctor) => (!specSelect.value || doctor.specialties.includes(specSelect.value)) && (!zoneSelect.value || doctor.zone === zoneSelect.value) && (!modSelect.value || (doctorMeta(doctor).modalidades || ["presencial"]).includes(modSelect.value)));
        const results = await Promise.all(candidates.map(async (doctor) => ({ doctor, blocks: await getAvailability(doctor) })));
        const filtered = results.filter(({ blocks }) => !todayCheck.checked || blocks.some((block) => slotDay(block) === dateKey(new Date())));
        countHeading.textContent = `${specSelect.value || "Especialistas"}${zoneSelect.value ? ` en ${zoneSelect.value}` : ""} (${filtered.length})`;
        listContainer.innerHTML = filtered.length ? filtered.map(({ doctor, blocks }) => cardMarkup(doctor, blocks, false, doctorView, availabilityView)).join("") : '<div class="card empty-state"><h2>No encontramos especialistas con esos filtros</h2><p class="section-subtitle">Prueba cambiar la zona, la modalidad o limpiar los filtros para ver toda la agenda.</p></div>';
      }

      const handleFilterChange = () => {
        filterHistory.record(readFilterState());
        syncHistoryButtons();
        void render().catch((error) => { listContainer.innerHTML = errorCard(error); });
      };
      const undoFilters = () => {
        const previous = filterHistory.undo();
        if (!previous) return;
        applyFilterState(previous);
        syncHistoryButtons("Se deshizo el último cambio de filtros (Ctrl+Z).");
        void render().catch((error) => { listContainer.innerHTML = errorCard(error); });
      };
      const redoFilters = () => {
        const restored = filterHistory.redo();
        if (!restored) return;
        applyFilterState(restored);
        syncHistoryButtons("Se rehizo el cambio de filtros (Ctrl+Y).");
        void render().catch((error) => { listContainer.innerHTML = errorCard(error); });
      };

      [specSelect, zoneSelect, modSelect, todayCheck].forEach((element) => element.addEventListener("change", handleFilterChange));
      byId("reset-filters").addEventListener("click", () => {
        specSelect.value = "";
        zoneSelect.value = "";
        modSelect.value = "";
        todayCheck.checked = false;
        handleFilterChange();
      });
      if (undoBtn) undoBtn.addEventListener("click", undoFilters);
      if (redoBtn) redoBtn.addEventListener("click", redoFilters);
      historyMod.bindUndoRedoShortcuts({ onUndo: undoFilters, onRedo: redoFilters });

      // H3.4 · Índice rápido O(1) con HashTable por colegiatura o slug
      const doctorIndex = doctorIndexMod.createDoctorIndex(doctors);
      const hashBadge = byId("hash-index-badge");
      const hashForm = byId("hash-lookup-form");
      const hashInput = byId("hash-lookup-input");
      const hashResult = byId("hash-lookup-result");
      if (hashBadge) {
        hashBadge.textContent = doctorIndex.ready
          ? `Tabla Hash O(1) · ${doctorIndex.size} claves`
          : "Tabla Hash pendiente (H3.4)";
      }
      if (hashForm && hashInput && hashResult) {
        hashForm.addEventListener("submit", (event) => {
          event.preventDefault();
          const query = hashInput.value.trim();
          if (!query) {
            hashResult.textContent = "Escribe una colegiatura (ej. MP-1001) o un slug para buscar.";
            return;
          }
          const lookup = doctorIndex.findByKey(query);
          if (!lookup.doctor) {
            hashResult.textContent = `No se encontró ningún especialista con clave "${query}" (${lookup.elapsedMs.toFixed(3)} ms).`;
            return;
          }
          const modeLabel = lookup.viaHashTable ? "HashTable O(1)" : "respaldo lineal (completa H3.4)";
          hashResult.innerHTML = `Encontrado vía <strong>${modeLabel}</strong> en ${lookup.elapsedMs.toFixed(3)} ms: <a href="medico.html?id=${lookup.doctor.id}">${escapeHtml(lookup.doctor.fullName)}</a> (${escapeHtml(lookup.doctor.license)} · ${escapeHtml(lookup.doctor.zone)}).`;
        });
      }

      // H3.1 · Historial reciente con DoublyLinkedList
      const visitedBar = byId("visited-history-bar");
      const visitedList = byId("visited-history-list");
      const visitedHistory = doctorHistoryMod.createDoctorHistory();
      const renderVisitedBar = () => {
        if (!visitedBar || !visitedList) return;
        const entries = visitedHistory.entries();
        if (!visitedHistory.ready || entries.length === 0) {
          visitedBar.hidden = true;
          return;
        }
        visitedBar.hidden = false;
        visitedList.innerHTML = entries.map((item, index) => `<span class="history-chip"><a href="medico.html?id=${item.id}">${escapeHtml(item.fullName)}</a><button type="button" class="history-chip-remove" data-remove-history="${index}" aria-label="Quitar ${escapeHtml(item.fullName)} del historial">×</button></span>`).join("");
        visitedList.querySelectorAll("[data-remove-history]").forEach((button) => {
          button.addEventListener("click", () => {
            visitedHistory.removeAt(Number(button.dataset.removeHistory));
            renderVisitedBar();
          });
        });
      };
      renderVisitedBar();

      await render();
    } catch (error) {
      listContainer.innerHTML = errorCard(error);
    }
  }

  async function initDoctor() {
    const params = new URLSearchParams(window.location.search);
    const doctorId = Number(params.get("id"));
    const confirmationArea = byId("confirmation-area");
    try {
      const doctors = await getDoctors();
      const doctor = doctors.find((item) => item.id === doctorId) || doctors[0];
      if (!doctor) throw new Error("No hay especialistas cargados en la base de datos.");
      const meta = doctorMeta(doctor);
      const [doctorView, availabilityView, scheduleView, historyMod, doctorHistoryMod, waitingQueueMod, scheduleApiMod] = await Promise.all([
        import("../../src/doctors/doctor.view.ts"),
        import("../../src/availability/availability.view.ts"),
        import("../../src/schedules/schedule.view.ts"),
        import("../../src/shared/history-manager.ts"),
        import("../../src/doctors/doctor-history.ts"),
        import("../../src/appointments/waiting-queue.ts"),
        import("../../src/schedules/schedule.api.ts"),
      ]);
      const name = doctorName(doctor);
      const specialties = doctor.specialties.join(", ") || "Especialista";
      const bookingModality = byId("booking-modalidad");
      const availableModalities = meta.modalidades || ["presencial"];
      bookingModality.innerHTML = availableModalities.map((modality) => `<option value="${escapeHtml(modality)}">${modality === "online" ? "Consulta online (videollamada)" : "Consulta presencial en consultorio"}</option>`).join("");
      document.title = `${doctor.fullName} · ${specialties} | MedNova`;
      byId("crumb-doctor").textContent = doctor.fullName;
      byId("doctor-profile-card").innerHTML = `<div class="doctor-head"><div class="avatar avatar-lg" aria-hidden="true">${escapeHtml(doctorView.doctorInitials(doctor.fullName))}</div><div><h1>${name}</h1><p class="doctor-spec">${escapeHtml(specialties)} · ${escapeHtml(doctor.license)}</p>${starsMarkup(meta)}</div></div><ul class="meta-list"><li><strong>Consultorio:</strong> ${escapeHtml(doctor.officeName)}</li><li><strong>Dirección:</strong> ${escapeHtml(doctor.address)} (${escapeHtml(doctor.zone)})</li><li><strong>Trayectoria:</strong> ${doctor.yearsExperience} años de experiencia</li></ul><div class="badges">${modalityMarkup(meta)}</div><p>${escapeHtml(meta.bio || "Atención médica profesional con agenda organizada por bloques horarios.")}</p>`;
      byId("doctor-services").innerHTML = (meta.servicios || [{ nombre: "Consulta médica", duracion: "30 min" }]).map((item) => `<li class="service-item"><span>${escapeHtml(item.nombre)}</span><span class="service-duration">${escapeHtml(item.duracion)}</span></li>`).join("");
      byId("doctor-reviews").innerHTML = (meta.resenas || []).map((review) => `<article class="review-item"><div class="review-head"><strong>${escapeHtml(review.autor)}</strong><span>${escapeHtml(review.fecha)}</span></div><p class="review-text">${escapeHtml(review.texto)}</p></article>`).join("") || "<p>Aún no hay opiniones publicadas.</p>";

      // H3.1 · Historial navegable de especialistas visitados (DoublyLinkedList)
      const doctorHistory = doctorHistoryMod.createDoctorHistory();
      const historyListEl = byId("doctor-history-list");
      const prevLink = byId("history-prev-link");
      const nextLink = byId("history-next-link");
      const renderDoctorHistory = () => {
        if (!historyListEl) return;
        if (!doctorHistory.ready) {
          historyListEl.innerHTML = '<p class="tool-status">Completa <code>src/shared/structures/linked-list.ts</code> (H3.1) para activar el historial doblemente enlazado.</p>';
          if (prevLink) prevLink.hidden = true;
          if (nextLink) nextLink.hidden = true;
          return;
        }
        const entries = doctorHistory.entries();
        const prev = doctorHistory.previousOf(doctor.id);
        const next = doctorHistory.nextOf(doctor.id);
        if (prevLink) {
          prevLink.hidden = !prev;
          if (prev) {
            prevLink.href = `medico.html?id=${prev.id}`;
            prevLink.textContent = `← ${prev.fullName}`;
          }
        }
        if (nextLink) {
          nextLink.hidden = !next;
          if (next) {
            nextLink.href = `medico.html?id=${next.id}`;
            nextLink.textContent = `${next.fullName} →`;
          }
        }
        historyListEl.innerHTML = entries.map((item, index) => `<span class="history-chip ${item.id === doctor.id ? "history-chip-active" : ""}"><a href="medico.html?id=${item.id}">${escapeHtml(item.fullName)}</a><button type="button" class="history-chip-remove" data-remove-doctor-history="${index}" aria-label="Quitar ${escapeHtml(item.fullName)}">×</button></span>`).join("");
        historyListEl.querySelectorAll("[data-remove-doctor-history]").forEach((button) => {
          button.addEventListener("click", () => {
            doctorHistory.removeAt(Number(button.dataset.removeDoctorHistory));
            renderDoctorHistory();
          });
        });
      };
      doctorHistory.visit({ id: doctor.id, fullName: doctor.fullName, specialty: specialties, zone: doctor.zone });
      renderDoctorHistory();

      // H3.3 · Sala de espera FIFO (Queue)
      const waitingQueue = waitingQueueMod.createWaitingQueue(doctor.id);
      const queueCountEl = byId("waiting-queue-count");
      const queueStatusEl = byId("waiting-queue-status");
      const queueListEl = byId("waiting-queue-list");
      const attendBtn = byId("attend-next-turn-btn");
      const walkinBtn = byId("enqueue-walkin-btn");
      let walkinCounter = 1;
      const renderWaitingQueue = (feedback = "") => {
        if (!queueListEl || !queueCountEl || !attendBtn) return;
        if (!waitingQueue.ready) {
          queueCountEl.textContent = "Pendiente (H3.3)";
          attendBtn.disabled = true;
          if (walkinBtn) walkinBtn.disabled = true;
          if (queueStatusEl) queueStatusEl.innerHTML = "Completa <code>src/shared/structures/queue.ts</code> (H3.3) para activar la cola FIFO de sala de espera.";
          queueListEl.innerHTML = "";
          return;
        }
        const turns = waitingQueue.list();
        const nextTurn = waitingQueue.nextUp();
        queueCountEl.textContent = `${waitingQueue.size} en espera`;
        attendBtn.disabled = waitingQueue.size === 0;
        if (queueStatusEl) {
          queueStatusEl.textContent = feedback || (nextTurn ? `Próximo en pasar (FIFO): Turno #${nextTurn.turnNumber} · ${nextTurn.patientName} (${nextTurn.confirmationCode}).` : "No hay pacientes en la sala de espera.");
        }
        queueListEl.innerHTML = turns.map((turn, idx) => `<li class="${idx === 0 ? "queue-item-next" : ""}">Turno #${turn.turnNumber} — ${escapeHtml(turn.patientName)} (${escapeHtml(turn.modality)} · ${escapeHtml(turn.confirmationCode)})</li>`).join("");
      };
      renderWaitingQueue();
      if (attendBtn) {
        attendBtn.addEventListener("click", () => {
          const attended = waitingQueue.attendNext();
          if (attended) {
            renderWaitingQueue(`Atendido en orden FIFO: Turno #${attended.turnNumber} · ${attended.patientName}.`);
          }
        });
      }
      if (walkinBtn) {
        walkinBtn.addEventListener("click", () => {
          const added = waitingQueue.enqueue({
            patientName: `Paciente presencial ${walkinCounter++}`,
            confirmationCode: `SALA-${String(Date.now()).slice(-4)}`,
            modality: "presencial",
          });
          if (added) renderWaitingQueue(`Encolado Turno #${added.turnNumber} al final de la sala de espera.`);
        });
      }

      let blocks = await getAvailability(doctor);
      let selectedBlockId = Number(params.get("bloque")) || 0;
      const dayTabs = byId("day-tabs");
      const slotsGrid = byId("slots-grid");
      const banner = byId("selected-slot-banner");
      const submitButton = byId("confirm-booking-btn");
      const undoBookingBtn = byId("undo-booking-btn");
      const redoBookingBtn = byId("redo-booking-btn");
      const bookingHistoryStatus = byId("booking-history-status");
      const grouped = () => availabilityView.groupBlocksByDay(blocks);
      const days = grouped();
      let selectedDay = params.get("dia") || days.keys().next().value || "";

      // H3.2 · Pila de deshacer/rehacer (Ctrl+Z / Ctrl+Y) para día, bloque y modalidad
      const readBookingState = () => ({
        day: selectedDay,
        blockId: selectedBlockId,
        modality: bookingModality.value,
      });
      const bookingHistory = new historyMod.UndoRedoManager(readBookingState());
      const syncBookingHistoryUi = (note = "") => {
        if (undoBookingBtn) undoBookingBtn.disabled = !bookingHistory.canUndo;
        if (redoBookingBtn) redoBookingBtn.disabled = !bookingHistory.canRedo;
        if (bookingHistoryStatus && note) bookingHistoryStatus.textContent = note;
      };
      const recordBookingState = () => {
        bookingHistory.record(readBookingState());
        syncBookingHistoryUi();
      };
      const applyBookingState = (state) => {
        selectedDay = state.day;
        selectedBlockId = state.blockId;
        bookingModality.value = state.modality;
        updateSelection();
      };

      const updateSelection = () => {
        const dayMap = grouped();
        dayTabs.innerHTML = [...dayMap.keys()].slice(0, 7).map((day) => scheduleView.scheduleDayButton(day, day === selectedDay)).join("");
        dayTabs.querySelectorAll(".day-tab").forEach((button) => button.addEventListener("click", () => {
          if (selectedDay === button.dataset.day && selectedBlockId === 0) return;
          selectedDay = button.dataset.day;
          selectedBlockId = 0;
          recordBookingState();
          updateSelection();
        }));
        const dayBlocks = dayMap.get(selectedDay) || [];
        slotsGrid.innerHTML = dayBlocks.length ? dayBlocks.map((block) => scheduleView.scheduleBlockButton(block, block.id === selectedBlockId)).join("") : "<p>No hay bloques disponibles para esta fecha.</p>";
        slotsGrid.querySelectorAll("[data-block]").forEach((button) => button.addEventListener("click", () => {
          const nextId = Number(button.dataset.block);
          if (selectedBlockId === nextId) return;
          selectedBlockId = nextId;
          recordBookingState();
          updateSelection();
        }));
        const selected = dayBlocks.find((block) => block.id === selectedBlockId);
        banner.textContent = selected ? `Bloque elegido: ${formatDay(new Date(selected.startsAt))} a las ${formatTime(new Date(selected.startsAt))}. Completa tus datos para confirmar.` : "Selecciona un bloque horario disponible para habilitar la reserva.";
        submitButton.disabled = !selected;
      };
      bookingModality.addEventListener("change", () => { recordBookingState(); });
      const undoBooking = () => {
        const prev = bookingHistory.undo();
        if (!prev) return;
        applyBookingState(prev);
        syncBookingHistoryUi("Se deshizo la última selección de agenda (Ctrl+Z).");
      };
      const redoBooking = () => {
        const restored = bookingHistory.redo();
        if (!restored) return;
        applyBookingState(restored);
        syncBookingHistoryUi("Se rehizo la selección de agenda (Ctrl+Y).");
      };
      if (undoBookingBtn) undoBookingBtn.addEventListener("click", undoBooking);
      if (redoBookingBtn) redoBookingBtn.addEventListener("click", redoBooking);
      historyMod.bindUndoRedoShortcuts({ onUndo: undoBooking, onRedo: redoBooking });
      syncBookingHistoryUi();
      updateSelection();

      // H5.3 y H5.2 · Exportar/Importar CSV de bloques horarios y respaldo JSON
      const exportCsvLink = byId("export-csv-link");
      const csvImportForm = byId("csv-import-form");
      const csvFileInput = byId("csv-file-input");
      const csvImportStatus = byId("csv-import-status");
      const backupBtn = byId("create-json-backup-btn");
      if (exportCsvLink) {
        exportCsvLink.href = scheduleApiMod.scheduleApi.exportCsvUrl(doctor.id);
      }
      if (csvImportForm && csvFileInput && csvImportStatus) {
        csvImportForm.addEventListener("submit", async (event) => {
          event.preventDefault();
          const file = csvFileInput.files?.[0];
          if (!file) {
            csvImportStatus.textContent = "Selecciona un archivo .csv con columnas doctor_id,starts_at,ends_at.";
            return;
          }
          csvImportStatus.textContent = "Importando bloques horarios…";
          try {
            const csvText = await file.text();
            const result = await scheduleApiMod.scheduleApi.importCsv(csvText);
            const errorMarkup = result.errors.length
              ? `<ul class="csv-error-list">${result.errors.slice(0, 20).map((err) => `<li>Línea ${err.line}: ${escapeHtml(err.message)}</li>`).join("")}${result.errors.length > 20 ? `<li>… y ${result.errors.length - 20} errores más.</li>` : ""}</ul>`
              : "";
            csvImportStatus.innerHTML = `Importación completada: <strong>${result.imported}</strong> de ${result.totalRows} filas guardadas (${result.errors.length} errores).${errorMarkup}`;
            blocks = await getAvailability(doctor);
            updateSelection();
          } catch (error) {
            csvImportStatus.textContent = error instanceof Error ? error.message : "No se pudo importar el CSV.";
          }
        });
      }
      if (backupBtn && csvImportStatus) {
        backupBtn.addEventListener("click", async () => {
          backupBtn.disabled = true;
          csvImportStatus.textContent = "Generando respaldo JSON…";
          try {
            const backup = await request("/backups", { method: "POST" });
            csvImportStatus.textContent = `Respaldo guardado en data/${backup.file} (${backup.bytes} bytes · ${backup.counts.scheduleBlocks} bloques, ${backup.counts.appointments} citas).`;
          } catch (error) {
            csvImportStatus.textContent = error instanceof Error ? error.message : "No se pudo crear el respaldo.";
          } finally {
            backupBtn.disabled = false;
          }
        });
      }

      const [{ startAppointmentView }, { patientApi }, { readPatientInput }] = await Promise.all([
        import("../../src/appointments/appointment.view.ts"),
        import("../../src/patients/patient.api.ts"),
        import("../../src/patients/patient.view.ts"),
      ]);
      startAppointmentView({
        createPatient: patientApi.create,
        readPatient: readPatientInput,
        getSelection: () => {
          const block = blocks.find((item) => item.id === selectedBlockId);
          return block ? { blockId: block.id, startsAt: block.startsAt, doctorName: doctor.fullName, specialty: specialties } : null;
        },
        afterBooking: async (appointment, patientName, reason) => {
          const selected = blocks.find((block) => block.id === selectedBlockId);
          const modalityLabel = appointment.modality === "online" ? "Consulta online" : "Presencial";
          confirmationArea.innerHTML = `<div class="confirmation-box" role="status"><h3>Cita confirmada (${escapeHtml(appointment.confirmationCode)})</h3><p><strong>Paciente:</strong> ${escapeHtml(patientName)}</p><p><strong>Especialista:</strong> ${name} (${escapeHtml(specialties)})</p><p><strong>Fecha y bloque:</strong> ${escapeHtml(formatDay(new Date(selected.startsAt)))} · ${escapeHtml(formatTime(new Date(selected.startsAt)))}</p><p><strong>Modalidad:</strong> ${modalityLabel}</p>${reason ? `<p><strong>Motivo:</strong> ${escapeHtml(reason)}</p>` : ""}<p>La reserva quedó guardada en la base de datos.</p></div>`;
          const queuedTurn = waitingQueue.enqueue({
            patientName,
            confirmationCode: appointment.confirmationCode,
            modality: appointment.modality,
          });
          if (queuedTurn) {
            renderWaitingQueue(`Cita ${appointment.confirmationCode} agregada como Turno #${queuedTurn.turnNumber} en la sala de espera.`);
          }
          try {
            blocks = await getAvailability(doctor);
            selectedBlockId = 0;
            updateSelection();
          } catch {
            // La confirmación se guardó; la próxima carga actualizará los bloques.
          }
        },
      });
    } catch (error) {
      confirmationArea.innerHTML = errorCard(error);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (page === "home") void initHome();
    if (page === "resultados") void initResults();
    if (page === "medico") void initDoctor();
  });
