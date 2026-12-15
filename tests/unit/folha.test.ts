import type { MedicoesOS, OSDoTurno } from 'kit-campo/turno';
import { describe, expect, it } from 'vitest';
import { osComMedicao, usarMedicoes } from '../../src/folha';
import { medicoesVazias } from '../../src/medicoes';

const vazio: MedicoesOS = { correntes: { A: '', B: '', C: '' }, neutro: '', tensoes: { A: '', B: '', C: '' }, tensoesFF: { AB: '', BC: '', CA: '' } };
const cheio: MedicoesOS = { correntes: { A: '10', B: '11', C: '12' }, neutro: '1', tensoes: { A: '127', B: '128', C: '126' }, tensoesFF: { AB: '220', BC: '221', CA: '219' } };
const os = (numero: string, tipo: OSDoTurno['tipo'], medicoes: MedicoesOS): OSDoTurno => ({ numero, tipo, utm: '', medicoes });

describe('medições da Folha no Trafo', () => {
  it('a OS comercial mais recente com medida; fora do hub (null) nenhuma', () => {
    const turno = { equipe: '', oss: [os('1', 'COMERCIAL', vazio), os('2', 'OCORRENCIA', cheio), os('3', 'COMERCIAL', cheio), os('4', 'COMERCIAL', cheio)] };
    expect(osComMedicao(turno)?.numero).toBe('3');
    expect(osComMedicao(null)).toBeUndefined();
  });

  it('trifásico: preenche os vazios e mantém o digitado', () => {
    const d = medicoesVazias('127/220');
    d.correntes.A = '50';
    const r = usarMedicoes(d, os('3', 'COMERCIAL', cheio));
    expect(r.d.correntes).toEqual({ A: '50', B: '11', C: '12' });
    expect(r.d.tensoesFF).toEqual(cheio.tensoesFF);
    expect(r).toMatchObject({ usadas: 9, fora: 0 });
    expect(d.correntes.B).toBe(''); // o original não muda
  });

  it('monofásico: o que o nível não tem fica de fora e é contado', () => {
    const r = usarMedicoes(medicoesVazias('115/230'), os('3', 'COMERCIAL', cheio));
    expect(r.d.correntes.C).toBe('');
    expect(r.fora).toBeGreaterThan(0);
    expect(r.usadas + r.fora).toBe(10);
  });
});
