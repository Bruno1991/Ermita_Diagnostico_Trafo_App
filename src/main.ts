import { startRegistros } from 'kit-campo/app-registros';
import { sobDemanda } from 'kit-campo/carregar';
import { byId } from 'kit-campo/dom';
import { lerEspelho } from 'kit-campo/espelho';
import { iniciar } from 'kit-campo/iniciar';
import { dataHoraBR } from 'kit-campo/texto';
import { identificacao } from './medicoes';
import { FORMULARIO, registros, STORAGE_KEY } from './storage';
import { trafoScreen } from './trafo-screen';

const pdf = sobDemanda(() => import('./pdf'));

iniciar(async () =>
  startRegistros({
    root: byId('app'),
    store: window.localStorage,
    espelho: await lerEspelho(STORAGE_KEY),
    registros,
    formulario: FORMULARIO,
    textos: {
      nome: 'diagnóstico',
      botaoFinalizar: 'Finalizar diagnóstico',
      titulo: 'Últimos diagnósticos',
      identificacao,
      rotulo: (r) => `${identificacao(r.dados)} · ${dataHoraBR(new Date(r.finalizadoEm))}`,
    },
    tela: trafoScreen,
    carregarPdf: pdf.carregar,
  }),
);
