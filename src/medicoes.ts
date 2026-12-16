import { type Classe, CLASSES, diagnosticar, type Fase, fasesDe, kvaTexto, lerNumero, type Medicao, type ParFF, paresDe, rotuloClasse, textoDiagnostico } from './calculo';

/** O formulário do diagnóstico: cada medida guarda o texto como foi digitado ('' = não medido). Sem DOM. */
export interface Medicoes {
  /** Identificação do serviço, como no Acionamento: vai no topo do PDF e do texto copiado. */
  ocorrencia: string;
  equipe: string;
  endereco: string;
  classe: Classe;
  kva: number;
  correntes: Record<Fase, string>;
  neutro: string;
  tensoes: Record<Fase, string>;
  tensoesFF: Record<ParFF, string>;
  /** A equipe que veio sozinha da Folha, no hub (kit-campo/turno); fica de fora se não veio. */
  equipeDaFolha?: string;
}

export function medicoesVazias(classe: Classe = '127/220'): Medicoes {
  return { ocorrencia: '', equipe: '', endereco: '', classe, kva: CLASSES[classe].kvas[0]!, correntes: { A: '', B: '', C: '' }, neutro: '', tensoes: { A: '', B: '', C: '' }, tensoesFF: { AB: '', BC: '', CA: '' } };
}

/** Um campo de medida visível na classe escolhida. */
export interface Campo {
  id: string;
  rotulo: string;
  grupo: 'corrente' | 'tensao' | 'tensaoFF';
  /** Valor nominal, mostrado apagado no campo ("Nominal 127 V"): referência, nunca entra como medida. */
  exemplo: string;
  ler: (d: Medicoes) => string;
  gravar: (d: Medicoes, v: string) => void;
}

export function camposDe(classe: Classe): Campo[] {
  const c = CLASSES[classe];
  return [
    ...fasesDe(classe).map((f): Campo => ({ id: `trafo-i${f.toLowerCase()}`, rotulo: `Fase ${f} (A)`, grupo: 'corrente', exemplo: '', ler: (d) => d.correntes[f], gravar: (d, v) => (d.correntes[f] = v) })),
    { id: 'trafo-in', rotulo: 'Neutro (A)', grupo: 'corrente', exemplo: '', ler: (d) => d.neutro, gravar: (d, v) => (d.neutro = v) },
    ...fasesDe(classe).map((f): Campo => ({ id: `trafo-v${f.toLowerCase()}n`, rotulo: `Tensão ${f}N (V)`, grupo: 'tensao', exemplo: String(c.vFase), ler: (d) => d.tensoes[f], gravar: (d, v) => (d.tensoes[f] = v) })),
    ...paresDe(classe).map((p): Campo => ({ id: `trafo-v${p.toLowerCase()}`, rotulo: `Tensão ${p} (V)`, grupo: 'tensaoFF', exemplo: String(c.vLinha), ler: (d) => d.tensoesFF[p], gravar: (d, v) => (d.tensoesFF[p] = v) })),
  ];
}

/** Classe nova: a medida de fase que ela não tem é apagada, e o trafo volta a um que exista nela. */
export function trocarClasse(d: Medicoes, classe: Classe): Medicoes {
  const nova = { ...medicoesVazias(classe), ocorrencia: d.ocorrencia, equipe: d.equipe, endereco: d.endereco };
  for (const c of camposDe(classe)) c.gravar(nova, c.ler(d));
  if (CLASSES[classe].kvas.includes(d.kva)) nova.kva = d.kva;
  return d.equipeDaFolha === undefined ? nova : { ...nova, equipeDaFolha: d.equipeDaFolha };
}

/** Nenhuma medida digitada. */
export const semLeitura = (d: Medicoes): boolean => camposDe(d.classe).every((c) => !c.ler(d).trim());

/** Nada digitado. */
export const estaVazio = (d: Medicoes): boolean => !d.ocorrencia.trim() && !d.equipe.trim() && !d.endereco.trim() && semLeitura(d);

/** Campos com texto que não é número ("12A"). */
export const invalidos = (d: Medicoes): Campo[] => camposDe(d.classe).filter((c) => Number.isNaN(lerNumero(c.ler(d))));

/** Há o que diagnosticar: alguma corrente de fase ou tensão acima de zero (só o neutro não diz nada). */
export const temMedida = (d: Medicoes): boolean => camposDe(d.classe).some((c) => c.id !== 'trafo-in' && (lerNumero(c.ler(d)) ?? 0) > 0);

/** Números para o cálculo; o que não é número fica como "sem leitura" (a tela marca o campo e não deixa finalizar). */
export function medicao(d: Medicoes): Medicao {
  const n = (t: string) => {
    const x = lerNumero(t);
    return x === null || Number.isNaN(x) ? null : x;
  };
  const { correntes: i, tensoes: v, tensoesFF: ff } = d;
  return {
    classe: d.classe,
    kva: d.kva,
    correntes: { A: n(i.A), B: n(i.B), C: n(i.C) },
    neutro: n(d.neutro),
    tensoes: { A: n(v.A), B: n(v.B), C: n(v.C) },
    tensoesFF: { AB: n(ff.AB), BC: n(ff.BC), CA: n(ff.CA) },
  };
}

/** "Ocorrência 123 · 75 kVA Trifásico 127/220 V" (sem número, só o transformador). */
export function identificacao(d: Medicoes): string {
  const oc = d.ocorrencia.trim();
  return `${oc ? `Ocorrência ${oc} · ` : ''}${kvaTexto(d.kva)} ${rotuloClasse(d.classe)}`;
}

/** Linhas da identificação do serviço, no topo do texto copiado (só o que foi preenchido). */
export function cabecalhoTexto(d: Medicoes): string[] {
  const linhas = ([
    ['Número da Ocorrência', d.ocorrencia],
    ['Equipe', d.equipe],
    ['Endereço/UTM', d.endereco],
  ] as const).flatMap(([rotulo, v]) => (v.trim() ? [`${rotulo}: ${v.trim()}`] : []));
  return linhas.length ? [...linhas, ''] : [];
}

/** O texto do Copiar e do "Diagnóstico consolidado": a identificação e o diagnóstico. */
export function textoCompleto(d: Medicoes): string {
  const m = medicao(d);
  return [...cabecalhoTexto(d), textoDiagnostico(m, diagnosticar(m))].join('\n');
}
