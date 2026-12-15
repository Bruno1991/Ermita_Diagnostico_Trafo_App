import { expect, test, type Page } from '@playwright/test';
import { ponte } from 'kit-campo/e2e';

const TURNO = {
  equipe: 'CACPL84',
  oss: [
    { numero: '2026123', tipo: 'OCORRENCIA', utm: '20L 621329 8702724' },
    { numero: '', tipo: 'OCORRENCIA', utm: '20L 667392 8737664' },
  ],
};
const comTurno = (page: Page) => page.addInitScript((t) => localStorage.setItem('ferramentas:turno', t), JSON.stringify(TURNO));

test('no hub: equipe da Folha, a ocorrência da lista traz a UTM e tudo vai para o texto do diagnóstico', async ({ page }) => {
  await ponte(page);
  await comTurno(page);
  await page.goto('/');
  await expect(page.locator('#trafo-equipe')).toHaveValue('CACPL84');
  // Uma lista só: o campo do número abre com "Outro (digitar)" ou numa OS sem número.
  await expect(page.locator('#ocorrencia-folha option')).toHaveText(['Escolher da Folha de Produção…', '2026123', 'S/N · 20L 667392 8737664', 'Outro (digitar)']);
  await expect(page.locator('#trafo-ocorrencia')).toBeHidden();
  await page.locator('#ocorrencia-folha').selectOption({ label: 'Outro (digitar)' });
  await expect(page.locator('#trafo-ocorrencia')).toBeFocused();
  await page.locator('#ocorrencia-folha').selectOption({ label: '2026123' });
  await expect(page.locator('#trafo-ocorrencia')).toBeHidden();
  await expect(page.locator('#trafo-ocorrencia')).toHaveValue('2026123');
  await page.locator('#ocorrencia-folha').selectOption({ label: 'S/N · 20L 667392 8737664' });
  await expect(page.locator('#trafo-ocorrencia')).toHaveValue('');
  await expect(page.locator('#trafo-endereco')).toHaveValue('20L 667392 8737664');
  await expect(page.locator('#trafo-ocorrencia')).toBeFocused();
  await page.locator('#trafo-ocorrencia').fill('2026777');
  await page.locator('#trafo-classe').selectOption('127/220');
  await page.locator('#trafo-ia').fill('90');
  await page.locator('#btn-calcular-trafo').click();
  await expect(page.locator('#trafo-consolidado')).toContainText('Número da Ocorrência: 2026777');
  await expect(page.locator('#trafo-consolidado')).toContainText('Endereço/UTM: 20L 667392 8737664');
  await page.locator('#trafo-classe').selectOption('115/230');
  await expect(page.locator('#trafo-ocorrencia')).toHaveValue('2026777'); // trocar o nível não apaga a identificação
  await page.reload();
  await expect(page.locator('#trafo-ocorrencia')).toHaveValue('2026777');
  await expect(page.locator('#ocorrencia-folha')).toHaveValue('1'); // a S/N volta escolhida pela UTM no endereço
  await expect(page.locator('#trafo-equipe')).toHaveValue('CACPL84');
});

test('fora do hub: os campos ficam, sem lista nem equipe da Folha', async ({ page }) => {
  await comTurno(page);
  await page.goto('/');
  await expect(page.locator('#trafo-ocorrencia')).toBeVisible();
  await expect(page.locator('#ocorrencia-folha')).toHaveCount(0);
  await expect(page.locator('#trafo-equipe')).toHaveValue('');
});
