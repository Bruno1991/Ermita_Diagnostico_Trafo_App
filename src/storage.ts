import { type Esquema, INVALIDO, texto } from 'kit-campo/esquema';
import { criarRegistros, type Formulario } from 'kit-campo/registros';
import { lerEquipeDaFolha, semEquipeDaFolha } from 'kit-campo/turno';
import { type Classe, CLASSES, type Fase, ORDEM_CLASSES, type ParFF } from './calculo';
import { estaVazio, type Medicoes, medicoesVazias } from './medicoes';

export const STORAGE_KEY = 'ferramentas:trafo:v1';

function textos<K extends string>(chaves: readonly K[], v: unknown): Record<K, string> {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return Object.fromEntries(chaves.map((k) => [k, texto(o[k])])) as Record<K, string>;
}
const FASES: readonly Fase[] = ['A', 'B', 'C'];
const PARES: readonly ParFF[] = ['AB', 'BC', 'CA'];
const KVAS = new Set(Object.values(CLASSES).flatMap((c) => [...c.kvas]));

/** Classe ou trafo desconhecido invalida (trocar em silêncio mudaria o resultado); medida ilegível volta vazia. */
const MEDICOES: Esquema<Medicoes> = {
  ocorrencia: texto,
  equipe: texto,
  endereco: texto,
  classe: (v) => (ORDEM_CLASSES.includes(v as Classe) ? (v as Classe) : INVALIDO),
  kva: (v) => (KVAS.has(v as number) ? (v as number) : INVALIDO),
  correntes: (v) => textos(FASES, v),
  neutro: texto,
  tensoes: (v) => textos(FASES, v),
  tensoesFF: (v) => textos(PARES, v),
  equipeDaFolha: lerEquipeDaFolha,
};

/** "Limpar" mantém o nível de tensão. */
// Em uso (Editar do histórico, Finalizar): a equipe que veio sozinha da Folha não conta.
export const FORMULARIO: Formulario<Medicoes> = {
  esquema: MEDICOES,
  vazio: (anterior) => medicoesVazias(anterior?.classe),
  estaVazio: (d) => estaVazio(semEquipeDaFolha(d)),
};
export const registros = criarRegistros(STORAGE_KEY, FORMULARIO);
