import { expect, test, type Page } from '@playwright/test';
import { ponte } from 'kit-campo/e2e';

const medicoes = { correntes: { A: '10', B: '11', C: '12' }, neutro: '1', tensoes: { A: '127', B: '128', C: '126' }, tensoesFF: { AB: '220', BC: '221', CA: '219' } };
const TURNO = { equipe: 'EQ', oss: [{ numero: '555', tipo: 'COMERCIAL', utm: '', medicoes }] };
const comTurno = (page: Page) => page.addInitScript((t) => localStorage.setItem('ferramentas:turno', t), JSON.stringify(TURNO));

test('no hub: "Usar medições da Folha" preenche os campos vazios e o diagnóstico usa', async ({ page }) => {
  await ponte(page);
  await comTurno(page);
  await page.goto('/');
  await page.locator('#trafo-classe').selectOption('127/220');
  await page.locator('#trafo-ia').fill('50');
  await page.locator('#btn-usar-folha').click();
  await expect(page.locator('#trafo-ia')).toHaveValue('50');
  await expect(page.locator('#trafo-ib')).toHaveValue('11');
  await expect(page.locator('#trafo-vcn')).toHaveValue('126');
  await expect(page.locator('#trafo-vca')).toHaveValue('219');
  await page.locator('#btn-calcular-trafo').click();
  await expect(page.locator('#trafo-consolidado')).toContainText('Tensão Média');
  await page.reload();
  await expect(page.locator('#trafo-ib')).toHaveValue('11');
});

test('fora do hub o botão não aparece', async ({ page }) => {
  await comTurno(page);
  await page.goto('/');
  await expect(page.locator('#trafo-classe')).toBeVisible();
  await expect(page.locator('#btn-usar-folha')).toHaveCount(0);
});
