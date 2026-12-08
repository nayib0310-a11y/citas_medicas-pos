ALTER TABLE appointments
  ADD COLUMN modality varchar(20) NOT NULL DEFAULT 'presencial'
  CHECK (modality IN ('presencial', 'online'));
