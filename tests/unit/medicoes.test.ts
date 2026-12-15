import { describe, expect, it } from 'vitest';
import { cabecalhoTexto, camposDe, estaVazio, identificacao, semLeitura, invalidos, medicao, medicoesVazias, temMedida, trocarClasse } from '../../src/medicoes';
import { registros, STORAGE_KEY } from '../../src/storage';

const tri = () => ({ ...medicoesVazias('127/220'), kva: 75, correntes: { A: '90', B: '80', C: '70' }, tensoesFF: { AB: '220', BC: '221', CA: '' } });

describe('formulário do diagnóstico', () => {
  it('em branco nada entra como medida (a tensão nominal é só exemplo)', () => {
    const d = medicoesVazias('127/220');
    expect(estaVazio(d)).toBe(true);
    expect(temMedida(d)).toBe(false);
    expect(medicao(d).tensoes).toEqual({ A: null, B: null, C: null });
    expect(camposDe('127/220').find((c) => c.id === 'trafo-van')?.exemplo).toBe('127');
  });

  it('trocar para o monofásico apaga o que ele não tem e volta a um trafo que existe nele', () => {
    const d = trocarClasse(tri(), '115/230');
    expect(d).toEqual({ ...medicoesVazias('115/230'), kva: 5, correntes: { A: '90', B: '80', C: '' }, tensoesFF: { AB: '220', BC: '', CA: '' } });
    expect(trocarClasse(tri(), '220/380').kva).toBe(75);
  });

  it('trocar a classe mantém a marca da equipe que veio da Folha (e não a cria)', () => {
    expect(trocarClasse({ ...tri(), equipe: 'EQ', equipeDaFolha: 'EQ' }, '115/230').equipeDaFolha).toBe('EQ');
    expect('equipeDaFolha' in trocarClasse(tri(), '115/230')).toBe(false);
  });

  it('texto que não é número: aponta o campo; só o neutro ou só zeros não é medida', () => {
    expect(invalidos({ ...tri(), neutro: '12A' }).map((c) => c.rotulo)).toEqual(['Neutro (A)']);
    expect(temMedida({ ...medicoesVazias(), neutro: '5' })).toBe(false);
    expect(temMedida({ ...medicoesVazias(), correntes: { A: '0', B: '', C: '' } })).toBe(false);
  });

  it('gravado e lido sem perder nada; classe que não existe mais não vira outra calada', () => {
    const mapa = new Map<string, string>();
    const store = { getItem: (k: string) => mapa.get(k) ?? null, setItem: (k: string, v: string) => void mapa.set(k, v) };
    const d = { ...registros.emptyData(), rascunho: tri() };
    registros.finalizarDados(d, 'r1', '2026-12-12T10:00:00.000Z', 0);
    d.rascunho = tri();
    registros.saveData(store, d);
    expect(registros.loadData(store)).toEqual(d);
    mapa.set(STORAGE_KEY, mapa.get(STORAGE_KEY)!.replaceAll('127/220', '120/240'));
    const lido = registros.loadData(store);
    expect(lido.historico).toEqual([]);
    expect(lido.rascunho).toEqual(medicoesVazias());
  });
});

describe('identificação do serviço', () => {
  it('identificação conta como preenchido; semLeitura olha só as medidas', () => {
    expect(estaVazio({ ...medicoesVazias(), equipe: 'CACPL84' })).toBe(false);
    expect(semLeitura({ ...medicoesVazias(), equipe: 'CACPL84', ocorrencia: '1' })).toBe(true);
    expect(estaVazio({ ...medicoesVazias(), ocorrencia: '1' })).toBe(false);
    expect(estaVazio({ ...medicoesVazias(), endereco: '20L 1 2' })).toBe(false);
  });

  it('trocar o nível de tensão mantém a identificação', () => {
    const d = { ...medicoesVazias('127/220'), ocorrencia: '1', equipe: 'E', endereco: 'U' };
    expect(trocarClasse(d, '115/230')).toMatchObject({ ocorrencia: '1', equipe: 'E', endereco: 'U' });
  });

  it('texto copiado e histórico', () => {
    const d = { ...medicoesVazias('127/220'), ocorrencia: ' 123 ', equipe: 'E', kva: 112.5 };
    expect(cabecalhoTexto(d)).toEqual(['Número da Ocorrência: 123', 'Equipe: E', '']);
    expect(cabecalhoTexto(medicoesVazias())).toEqual([]);
    expect(identificacao(d)).toBe('Ocorrência 123 · 112,5 kVA Trifásico 127/220 V');
    expect(identificacao(medicoesVazias('127/220'))).not.toContain('Ocorrência');
  });

  it('rascunho gravado antes destes campos abre com eles vazios', () => {
    const mapa = new Map<string, string>();
    const store = { getItem: (k: string) => mapa.get(k) ?? null, setItem: (k: string, v: string) => void mapa.set(k, v) };
    const { ocorrencia: _o, equipe: _e, endereco: _n, ...antigo } = tri();
    mapa.set(STORAGE_KEY, JSON.stringify({ ...registros.emptyData(), rascunho: antigo }));
    expect(registros.loadData(store).rascunho).toEqual(tri());
  });
});
