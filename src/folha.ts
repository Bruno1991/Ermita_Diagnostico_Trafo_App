import { type OSDoTurno, temMedicao, type TurnoCompartilhado } from 'kit-campo/turno';
import { camposDe, type Medicoes } from './medicoes';

/** A OS comercial mais recente da Folha com alguma medida (a que está sendo preenchida, se for o caso). */
export function osComMedicao(turno: TurnoCompartilhado | null): OSDoTurno | undefined {
  return turno?.oss.find((o) => o.tipo === 'COMERCIAL' && temMedicao(o.medicoes));
}

export interface DaFolha {
  d: Medicoes;
  /** Medidas trazidas. */
  usadas: number;
  /** Medidas da OS que este nível de tensão não tem (ex.: fase C num monofásico). */
  fora: number;
}

/** Copia as medidas da OS só para os campos vazios deste nível de tensão; o que já foi digitado fica. Sem DOM. */
export function usarMedicoes(atual: Medicoes, os: OSDoTurno): DaFolha {
  const d = structuredClone(atual);
  const daOS: Medicoes = { ...d, ...structuredClone(os.medicoes) };
  const visiveis = camposDe(d.classe);
  let usadas = 0;
  for (const c of visiveis) {
    const v = c.ler(daOS).trim();
    if (!v || c.ler(d).trim()) continue;
    c.gravar(d, v);
    usadas++;
  }
  const todas = [...Object.values(os.medicoes.correntes), os.medicoes.neutro, ...Object.values(os.medicoes.tensoes), ...Object.values(os.medicoes.tensoesFF)];
  const fora = todas.filter((v) => v.trim()).length - visiveis.filter((c) => c.ler(daOS).trim()).length;
  return { d, usadas, fora };
}
