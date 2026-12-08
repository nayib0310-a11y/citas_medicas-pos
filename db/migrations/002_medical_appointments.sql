CREATE TABLE specialties (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(80) NOT NULL UNIQUE CHECK (char_length(trim(name)) > 0)
);
CREATE TABLE offices (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(120) NOT NULL,
  zone varchar(80) NOT NULL,
  address varchar(200) NOT NULL
);
CREATE TABLE doctors (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug varchar(100) NOT NULL UNIQUE,
  full_name varchar(120) NOT NULL,
  license varchar(40) NOT NULL UNIQUE,
  office_id integer NOT NULL REFERENCES offices(id),
  years_experience smallint NOT NULL DEFAULT 0 CHECK (years_experience >= 0),
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE doctor_specialties (
  doctor_id integer NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  specialty_id integer NOT NULL REFERENCES specialties(id) ON DELETE CASCADE,
  PRIMARY KEY (doctor_id, specialty_id)
);
CREATE TABLE patients (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name varchar(120) NOT NULL CHECK (char_length(trim(full_name)) > 0),
  email varchar(254) NOT NULL UNIQUE,
  phone varchar(30) NOT NULL
);
CREATE TABLE schedule_blocks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  doctor_id integer NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  UNIQUE (doctor_id, starts_at),
  CHECK (ends_at > starts_at)
);
CREATE TABLE appointments (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  confirmation_code varchar(20) NOT NULL UNIQUE,
  patient_id integer NOT NULL REFERENCES patients(id),
  block_id integer NOT NULL REFERENCES schedule_blocks(id),
  status varchar(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_confirmed_appointment_block ON appointments (block_id) WHERE status = 'confirmed';
