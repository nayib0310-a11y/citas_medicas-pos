// Interacciones de tu recreación (JavaScript puro)
window.MEDNOVA_DATA = {
  especialidades: [
    "Cardiología",
    "Dermatología",
    "Pediatría",
    "Psicología",
    "Traumatología",
    "Medicina General"
  ],
  zonas: [
    "Chacao",
    "Altamira",
    "Las Mercedes",
    "El Rosal",
    "La Candelaria"
  ],
  dias: [
    { id: "2026-12-01", corto: "Hoy", fecha: "1 dic" },
    { id: "2026-12-02", corto: "Mañana", fecha: "2 dic" },
    { id: "2026-12-03", corto: "Jue", fecha: "3 dic" },
    { id: "2026-12-04", corto: "Vie", fecha: "4 dic" }
  ],
  medicos: [
    {
      id: "elena-vargas",
      nombre: "Dra. Elena Vargas",
      iniciales: "EV",
      especialidad: "Cardiología",
      zona: "Altamira",
      consultorio: "Torre Médica Altamira, Piso 4",
      direccion: "Av. Principal de Altamira, Consultorio 402",
      colegiatura: "MPPS 48.210",
      modalidades: ["presencial", "online"],
      rating: "4.9",
      opiniones: 142,
      experiencia: "12 años de experiencia",
      bio: "Especialista en prevención cardiovascular, control de hipertensión y evaluación preoperatoria con enfoque claro y seguimiento continuo.",
      servicios: [
        { nombre: "Primera consulta de cardiología", duracion: "30 min" },
        { nombre: "Electrocardiograma y evaluación", duracion: "30 min" },
        { nombre: "Control de tensión arterial (Online)", duracion: "20 min" }
      ],
      horarios: {
        "2026-12-01": [
          { hora: "09:00", disponible: true },
          { hora: "10:00", disponible: false },
          { hora: "11:30", disponible: true },
          { hora: "15:00", disponible: true }
        ],
        "2026-12-02": [
          { hora: "08:30", disponible: true },
          { hora: "10:00", disponible: true },
          { hora: "14:00", disponible: false },
          { hora: "16:00", disponible: true }
        ],
        "2026-12-03": [
          { hora: "09:30", disponible: true },
          { hora: "11:00", disponible: true },
          { hora: "15:30", disponible: true }
        ],
        "2026-12-04": [
          { hora: "09:00", disponible: false },
          { hora: "10:30", disponible: true },
          { hora: "14:30", disponible: true }
        ]
      },
      resenas: [
        { autor: "Carlos M.", fecha: "Hace 4 días", texto: "Excelente atención, explicó cada resultado con mucha paciencia y puntualidad." },
        { autor: "Valeria R.", fecha: "Hace 2 semanas", texto: "Elegí mi bloque por la web y me atendieron justo a la hora reservada." }
      ]
    },
    {
      id: "mateo-rios",
      nombre: "Dr. Mateo Ríos",
      iniciales: "MR",
      especialidad: "Dermatología",
      zona: "Chacao",
      consultorio: "Centro Clínico Chacao, Piso 2",
      direccion: "Calle Sucre, Edificio Salud Chacao, Local 2B",
      colegiatura: "MPPS 51.904",
      modalidades: ["presencial", "online"],
      rating: "4.8",
      opiniones: 98,
      experiencia: "9 años de experiencia",
      bio: "Dermatólogo clínico dedicado al tratamiento del acné, dermatitis, cuidado diario de la piel y revisión preventiva de lunares.",
      servicios: [
        { nombre: "Consulta dermatológica general", duracion: "30 min" },
        { nombre: "Seguimiento de tratamiento facial", duracion: "20 min" },
        { nombre: "Orientación dermatológica online", duracion: "20 min" }
      ],
      horarios: {
        "2026-12-01": [
          { hora: "10:00", disponible: false },
          { hora: "11:00", disponible: true },
          { hora: "14:30", disponible: true },
          { hora: "16:30", disponible: true }
        ],
        "2026-12-02": [
          { hora: "09:00", disponible: true },
          { hora: "10:30", disponible: true },
          { hora: "15:00", disponible: true }
        ],
        "2026-12-03": [
          { hora: "09:30", disponible: false },
          { hora: "11:30", disponible: true },
          { hora: "16:00", disponible: true }
        ],
        "2026-12-04": [
          { hora: "08:30", disponible: true },
          { hora: "10:00", disponible: true },
          { hora: "13:30", disponible: true }
        ]
      },
      resenas: [
        { autor: "Sofía P.", fecha: "Hace 1 semana", texto: "Rutina sencilla y efectiva desde el primer mes. Muy recomendable." }
      ]
    },
    {
      id: "lucia-mendez",
      nombre: "Lic. Lucía Méndez",
      iniciales: "LM",
      especialidad: "Psicología",
      zona: "Las Mercedes",
      consultorio: "Espacio Bienestar Las Mercedes",
      direccion: "Calle París, Torre Bienestar, Piso 5",
      colegiatura: "FPV 14.320",
      modalidades: ["presencial", "online"],
      rating: "5.0",
      opiniones: 176,
      experiencia: "10 años de experiencia",
      bio: "Psicóloga clínica con enfoque cognitivo-conductual para manejo del estrés laboral, ansiedad, hábitos saludables y orientación personal.",
      servicios: [
        { nombre: "Sesión individual presencial", duracion: "45 min" },
        { nombre: "Sesión individual por videollamada", duracion: "45 min" },
        { nombre: "Primera entrevista de orientación", duracion: "30 min" }
      ],
      horarios: {
        "2026-12-01": [
          { hora: "08:30", disponible: true },
          { hora: "10:00", disponible: true },
          { hora: "15:00", disponible: false },
          { hora: "17:00", disponible: true }
        ],
        "2026-12-02": [
          { hora: "09:00", disponible: true },
          { hora: "11:00", disponible: false },
          { hora: "16:00", disponible: true }
        ],
        "2026-12-03": [
          { hora: "10:00", disponible: true },
          { hora: "14:00", disponible: true },
          { hora: "17:00", disponible: true }
        ],
        "2026-12-04": [
          { hora: "09:30", disponible: true },
          { hora: "11:30", disponible: true }
        ]
      },
      resenas: [
        { autor: "Andrés G.", fecha: "Hace 3 días", texto: "Muy empática y práctica, las sesiones online funcionan sin ningún contratiempo." }
      ]
    },
    {
      id: "diego-salazar",
      nombre: "Dr. Diego Salazar",
      iniciales: "DS",
      especialidad: "Traumatología",
      zona: "El Rosal",
      consultorio: "Clínica Integral El Rosal, PB",
      direccion: "Av. Venezuela, Centro Integral El Rosal",
      colegiatura: "MPPS 44.815",
      modalidades: ["presencial"],
      rating: "4.8",
      opiniones: 84,
      experiencia: "14 años de experiencia",
      bio: "Traumatólogo y ortopedista especializado en lesiones deportivas, dolor de rodilla y rehabilitación musculoesquelética.",
      servicios: [
        { nombre: "Evaluación traumatológica", duracion: "30 min" },
        { nombre: "Revisión de resonancia y seguimiento", duracion: "20 min" }
      ],
      horarios: {
        "2026-12-01": [
          { hora: "09:00", disponible: false },
          { hora: "10:30", disponible: false },
          { hora: "15:00", disponible: false }
        ],
        "2026-12-02": [
          { hora: "09:00", disponible: true },
          { hora: "11:00", disponible: true },
          { hora: "14:30", disponible: true }
        ],
        "2026-12-03": [
          { hora: "08:30", disponible: true },
          { hora: "10:30", disponible: true },
          { hora: "15:00", disponible: true }
        ],
        "2026-12-04": [
          { hora: "09:00", disponible: true },
          { hora: "11:00", disponible: true }
        ]
      },
      resenas: [
        { autor: "Luis F.", fecha: "Hace 1 semana", texto: "Diagnóstico certero con mi lesión de rodilla y plan de recuperación muy claro." }
      ]
    },
    {
      id: "camila-torres",
      nombre: "Dra. Camila Torres",
      iniciales: "CT",
      especialidad: "Pediatría",
      zona: "La Candelaria",
      consultorio: "Unidad Pediátrica La Candelaria",
      direccion: "Av. Urdaneta, Centro Profesional Candelaria, Piso 3",
      colegiatura: "MPPS 53.102",
      modalidades: ["presencial", "online"],
      rating: "4.9",
      opiniones: 131,
      experiencia: "11 años de experiencia",
      bio: "Pediatra puericultora enfocada en control de niño sano, esquemas de vacunación y orientación nutricional infantil.",
      servicios: [
        { nombre: "Control de niño sano", duracion: "30 min" },
        { nombre: "Consulta pediátrica por síntomas", duracion: "30 min" },
        { nombre: "Orientación pediátrica online", duracion: "20 min" }
      ],
      horarios: {
        "2026-12-01": [
          { hora: "08:30", disponible: true },
          { hora: "09:30", disponible: true },
          { hora: "11:00", disponible: false },
          { hora: "14:00", disponible: true }
        ],
        "2026-12-02": [
          { hora: "09:00", disponible: true },
          { hora: "10:30", disponible: true },
          { hora: "15:00", disponible: true }
        ],
        "2026-12-03": [
          { hora: "08:30", disponible: true },
          { hora: "10:00", disponible: true }
        ],
        "2026-12-04": [
          { hora: "09:30", disponible: true },
          { hora: "11:00", disponible: true },
          { hora: "14:30", disponible: true }
        ]
      },
      resenas: [
        { autor: "Mariana D.", fecha: "Hace 5 días", texto: "Trato increíble con los niños y responde todas las dudas sin apuros." }
      ]
    },
    {
      id: "javier-navarro",
      nombre: "Dr. Javier Navarro",
      iniciales: "JN",
      especialidad: "Medicina General",
      zona: "Chacao",
      consultorio: "Consultorio Médico Norte, Piso 1",
      direccion: "Av. Francisco de Miranda, Torre Norte, Oficina 104",
      colegiatura: "MPPS 49.650",
      modalidades: ["presencial", "online"],
      rating: "4.7",
      opiniones: 69,
      experiencia: "8 años de experiencia",
      bio: "Atención médica integral para adultos, chequeos preventivos anuales, lectura de laboratorios y derivación oportuna a especialistas.",
      servicios: [
        { nombre: "Consulta de medicina general", duracion: "30 min" },
        { nombre: "Revisión de exámenes de laboratorio", duracion: "20 min" }
      ],
      horarios: {
        "2026-12-01": [
          { hora: "09:30", disponible: true },
          { hora: "11:00", disponible: true },
          { hora: "15:30", disponible: true }
        ],
        "2026-12-02": [
          { hora: "08:30", disponible: true },
          { hora: "10:00", disponible: true },
          { hora: "14:00", disponible: true }
        ],
        "2026-12-03": [
          { hora: "09:00", disponible: true },
          { hora: "11:30", disponible: true }
        ],
        "2026-12-04": [
          { hora: "10:00", disponible: true },
          { hora: "15:00", disponible: true }
        ]
      },
      resenas: [
        { autor: "Pedro A.", fecha: "Hace 2 semanas", texto: "Rápido para conseguir turno el mismo día y muy claro con las indicaciones." }
      ]
    }
  ]
};