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
      const [doctors, specialties, specialtyView, doctorView, availabilityView] = await Promise.all([
        getDoctors(),
        getSpecialties(),
        import("../../src/specialties/specialty.view.ts"),
        import("../../src/doctors/doctor.view.ts"),
        import("../../src/availability/availability.view.ts"),
      ]);
      const zones = [...new Set(doctors.map((doctor) => doctor.zone))].sort();
      specialtyView.fillSpecialtySelect(specSelect, specialties, "Todas las especialidades");
      zoneSelect.innerHTML = '<option value="">Todas las zonas</option>' + zones.map((zone) => `<option value="${escapeHtml(zone)}">${escapeHtml(zone)}</option>`).join("");
      const params = new URLSearchParams(window.location.search);
      specSelect.value = params.get("especialidad") || "";
      zoneSelect.value = params.get("zona") || "";
      modSelect.value = params.get("modalidad") || "";
      todayCheck.checked = params.get("hoy") === "1";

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
      [specSelect, zoneSelect, modSelect, todayCheck].forEach((element) => element.addEventListener("change", () => { void render().catch((error) => { listContainer.innerHTML = errorCard(error); }); }));
      byId("reset-filters").addEventListener("click", () => { specSelect.value = ""; zoneSelect.value = ""; modSelect.value = ""; todayCheck.checked = false; void render(); });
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
      const [doctorView, availabilityView, scheduleView] = await Promise.all([
        import("../../src/doctors/doctor.view.ts"),
        import("../../src/availability/availability.view.ts"),
        import("../../src/schedules/schedule.view.ts"),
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

      let blocks = await getAvailability(doctor);
      let selectedBlockId = Number(params.get("bloque")) || 0;
      const dayTabs = byId("day-tabs");
      const slotsGrid = byId("slots-grid");
      const banner = byId("selected-slot-banner");
      const submitButton = byId("confirm-booking-btn");
      const grouped = () => availabilityView.groupBlocksByDay(blocks);
      const days = grouped();
      let selectedDay = params.get("dia") || days.keys().next().value || "";
      const updateSelection = () => {
        const dayMap = grouped();
        dayTabs.innerHTML = [...dayMap.keys()].slice(0, 7).map((day) => scheduleView.scheduleDayButton(day, day === selectedDay)).join("");
        dayTabs.querySelectorAll(".day-tab").forEach((button) => button.addEventListener("click", () => { selectedDay = button.dataset.day; selectedBlockId = 0; updateSelection(); }));
        const dayBlocks = dayMap.get(selectedDay) || [];
        slotsGrid.innerHTML = dayBlocks.length ? dayBlocks.map((block) => scheduleView.scheduleBlockButton(block, block.id === selectedBlockId)).join("") : "<p>No hay bloques disponibles para esta fecha.</p>";
        slotsGrid.querySelectorAll("[data-block]").forEach((button) => button.addEventListener("click", () => { selectedBlockId = Number(button.dataset.block); updateSelection(); }));
        const selected = dayBlocks.find((block) => block.id === selectedBlockId);
        banner.textContent = selected ? `Bloque elegido: ${formatDay(new Date(selected.startsAt))} a las ${formatTime(new Date(selected.startsAt))}. Completa tus datos para confirmar.` : "Selecciona un bloque horario disponible para habilitar la reserva.";
        submitButton.disabled = !selected;
      };
      updateSelection();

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
