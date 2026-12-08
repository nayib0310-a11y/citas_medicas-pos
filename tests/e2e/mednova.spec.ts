import { expect, test } from '@playwright/test';

test('busca especialistas desde la portada de MedNova', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/MedNova/);
  await expect(page.getByRole('heading', { level: 1, name: 'Encuentra tu especialista y reserva tu bloque horario' })).toBeVisible();

  await page.getByLabel('Especialidad médica').selectOption({ label: 'Cardiología' });
  await page.getByLabel('Zona o consultorio').selectOption({ label: 'Chacao' });
  await page.getByRole('button', { name: 'Buscar especialistas' }).click();

  await expect(page).toHaveURL(/resultados\.html\?especialidad=Cardiolog%C3%ADa&zona=Chacao/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Cardiología');
  await expect(page.getByRole('link', { name: 'Ver perfil y más horas' }).first()).toBeVisible();
});

test('abre el perfil y muestra modalidad y agenda', async ({ page }) => {
  await page.goto('/resultados.html?especialidad=Cardiolog%C3%ADa&zona=Chacao&modalidad=presencial');
  await page.getByRole('link', { name: /Ver perfil y más horas/ }).first().click();

  await expect(page).toHaveURL(/medico\.html\?id=/);
  await expect(page.getByRole('heading', { level: 2, name: 'Agenda tu bloque horario' })).toBeVisible();
  await expect(page.getByLabel('Modalidad')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirmar cita' })).toBeDisabled();
});
