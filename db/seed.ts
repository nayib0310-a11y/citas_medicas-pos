// Datos de prueba (historia H10.3). Ejecuta: npm run seed
// Agrega registros de forma idempotente; conserva las tareas y los datos ya existentes.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL = 10_000;
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');
  await client.query(
    `WITH current AS (SELECT count(*)::int AS total FROM tasks)
     INSERT INTO tasks (title, done, created_at)
     SELECT 'Tarea de prueba ' || (current.total + n), n % 3 = 0, now() - (n || ' minutes')::interval
     FROM current CROSS JOIN generate_series(1, GREATEST($1 - current.total, 0)) AS n`,
    [TOTAL],
  );
  await client.query(`INSERT INTO specialties (name) VALUES
    ('Cardiología'), ('Dermatología'), ('Pediatría'), ('Psicología'), ('Traumatología'), ('Medicina General')
    ON CONFLICT (name) DO NOTHING`);
  await client.query(`INSERT INTO offices (name, zone, address)
    SELECT seed.name, seed.zone, seed.address
    FROM (VALUES
      ('Torre Médica Altamira', 'Altamira', 'Av. Principal de Altamira, Consultorio 402'),
      ('Centro Clínico Chacao', 'Chacao', 'Calle Sucre, Edificio Salud Chacao, Local 2B'),
      ('Espacio Bienestar Las Mercedes', 'Las Mercedes', 'Calle París, Torre Bienestar, Piso 5'),
      ('Clínica Integral El Rosal', 'El Rosal', 'Av. Venezuela, Centro Integral El Rosal'),
      ('Unidad Pediátrica La Candelaria', 'La Candelaria', 'Av. Urdaneta, Centro Profesional Candelaria, Piso 3'),
      ('Consultorio Médico Norte', 'Chacao', 'Av. Francisco de Miranda, Torre Norte, Oficina 104'),
      ('Consultorio 7', 'Chacao', 'Avenida 7'), ('Consultorio 8', 'Altamira', 'Avenida 8'),
      ('Consultorio 9', 'Las Mercedes', 'Avenida 9'), ('Consultorio 10', 'El Rosal', 'Avenida 10')
    ) AS seed(name, zone, address)
    WHERE NOT EXISTS (SELECT 1 FROM offices existing WHERE existing.name = seed.name)`);
  await client.query(`WITH generated AS (
      SELECT n,
        CASE n WHEN 1 THEN 'elena-vargas' WHEN 2 THEN 'mateo-rios' WHEN 3 THEN 'lucia-mendez' WHEN 4 THEN 'diego-salazar' WHEN 5 THEN 'camila-torres' WHEN 6 THEN 'javier-navarro' ELSE 'doctor-' || n END AS slug,
        CASE n WHEN 1 THEN 'Dra. Elena Vargas' WHEN 2 THEN 'Dr. Mateo Ríos' WHEN 3 THEN 'Lic. Lucía Méndez' WHEN 4 THEN 'Dr. Diego Salazar' WHEN 5 THEN 'Dra. Camila Torres' WHEN 6 THEN 'Dr. Javier Navarro' ELSE 'Médico de prueba ' || n END AS full_name,
        CASE n WHEN 1 THEN 'MPPS 48.210' WHEN 2 THEN 'MPPS 51.904' WHEN 3 THEN 'FPV 14.320' WHEN 4 THEN 'MPPS 44.815' WHEN 5 THEN 'MPPS 53.102' WHEN 6 THEN 'MPPS 49.650' ELSE 'MP-' || n END AS license,
        CASE ((n - 1) % 10) + 1 WHEN 1 THEN 'Torre Médica Altamira' WHEN 2 THEN 'Centro Clínico Chacao' WHEN 3 THEN 'Espacio Bienestar Las Mercedes' WHEN 4 THEN 'Clínica Integral El Rosal' WHEN 5 THEN 'Unidad Pediátrica La Candelaria' WHEN 6 THEN 'Consultorio Médico Norte' ELSE 'Consultorio ' || (((n - 1) % 10) + 1) END AS office_name,
        CASE n WHEN 1 THEN 12 WHEN 2 THEN 9 WHEN 3 THEN 10 WHEN 4 THEN 14 WHEN 5 THEN 11 WHEN 6 THEN 8 ELSE n % 35 END AS experience
      FROM generate_series(1, 100) AS n
    )
    INSERT INTO doctors (slug, full_name, license, office_id, years_experience)
    SELECT generated.slug, generated.full_name, generated.license, offices.id, generated.experience
    FROM generated JOIN offices ON offices.name = generated.office_name
    ON CONFLICT (slug) DO NOTHING`);
  await client.query(`WITH generated AS (
      SELECT n,
        CASE n WHEN 1 THEN 'elena-vargas' WHEN 2 THEN 'mateo-rios' WHEN 3 THEN 'lucia-mendez' WHEN 4 THEN 'diego-salazar' WHEN 5 THEN 'camila-torres' WHEN 6 THEN 'javier-navarro' ELSE 'doctor-' || n END AS slug,
        CASE n WHEN 1 THEN 'Cardiología' WHEN 2 THEN 'Dermatología' WHEN 3 THEN 'Psicología' WHEN 4 THEN 'Traumatología' WHEN 5 THEN 'Pediatría' WHEN 6 THEN 'Medicina General' ELSE (ARRAY['Cardiología', 'Dermatología', 'Pediatría', 'Psicología', 'Traumatología', 'Medicina General'])[((n - 7) % 6) + 1] END AS specialty_name
      FROM generate_series(1, 100) AS n
    )
    INSERT INTO doctor_specialties (doctor_id, specialty_id)
    SELECT doctors.id, specialties.id FROM generated
    JOIN doctors ON doctors.slug = generated.slug
    JOIN specialties ON specialties.name = generated.specialty_name
    ON CONFLICT (doctor_id, specialty_id) DO NOTHING`);
  await client.query(`INSERT INTO patients (full_name, email, phone)
    SELECT 'Paciente de prueba ' || n, 'paciente' || n || '@example.test', '+58000' || n
    FROM generate_series(1, $1::int) AS n
    ON CONFLICT (email) DO NOTHING`, [TOTAL]);
  await client.query(`INSERT INTO schedule_blocks (doctor_id, starts_at, ends_at)
    SELECT doctors.id,
      date_trunc('day', now()) + slot.day_number * interval '1 day' + (doctors.id % 16) * interval '30 minutes',
      date_trunc('day', now()) + slot.day_number * interval '1 day' + ((doctors.id % 16) + 1) * interval '30 minutes'
    FROM doctors CROSS JOIN generate_series(1, 100) AS slot(day_number)
    WHERE doctors.slug LIKE 'doctor-%' OR doctors.slug IN ('elena-vargas', 'mateo-rios', 'lucia-mendez', 'diego-salazar', 'camila-torres', 'javier-navarro')
    ON CONFLICT (doctor_id, starts_at) DO NOTHING`);
  await client.query('COMMIT');
  const { rows } = await client.query<{ tasks: number; doctors: number; patients: number; blocks: number }>(
    `SELECT (SELECT count(*)::int FROM tasks) AS tasks,
            (SELECT count(*)::int FROM doctors) AS doctors,
            (SELECT count(*)::int FROM patients) AS patients,
            (SELECT count(*)::int FROM schedule_blocks) AS blocks`,
  );
  console.log(`Datos listos: ${rows[0]!.tasks} tareas, ${rows[0]!.doctors} médicos, ${rows[0]!.patients} pacientes y ${rows[0]!.blocks} bloques.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
