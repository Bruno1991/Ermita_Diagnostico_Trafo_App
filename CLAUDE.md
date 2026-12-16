# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

App Android "Diagnóstico de Trafo" (dono: Ermita App). **Este repositório é a origem do app**: daqui sai o APK separado e também o módulo
que aparece no hub Ferramentas de Campo (`../s_HFC_App`). Textos, docs e commits em pt-BR. **Publicar (push, Release) só com
OK do usuário**: uma Release chega a todos os celulares, pelo app separado e pelo hub.

## Comandos

```
pnpm dev
pnpm check                            # tipos, testes, build e telas
pnpm test storage                     # um arquivo de teste
pnpm exec playwright test -g "..."    # telas: rodam contra o dist/, faça o build antes
pnpm apk                              # release/Diagnostico_de_Trafo-X.Y.Z.apk
pnpm exec kit publicacao              # depois do apk: o módulo para o hub e o publicacao.json assinado
pnpm release "o que mudou"            # sobe a versão, confere, commit, push e Release com os três arquivos
```

## Estrutura

- `src/`: só o que é deste app. Tela, botões, temas, PDF, histórico, atualizador e o projeto Android vêm do `kit-campo`
  (`vendor/`), cuja origem é `../s_HFC_App/kit`: mude lá e rode `pnpm kit:enviar` no hub, nunca em `vendor/` ou `node_modules/`.
- `app.json`: nome, dono, repositório, pacote Android e `cascaMin` (a versão mínima do hub). A versão é a do `package.json`.
- O mesmo build roda no hub e no APK separado: `noHub` (`kit-campo/platform`) diz onde está.
- `android/` é gerado a cada `pnpm apk`: não edite.

## Regras

- O hub pode voltar sozinho à versão anterior deste módulo: formato gravado novo tem de ser legível pela anterior.
- Corrente nominal pela fórmula, não pela tabela 115/230 de `design/Diagnostico_Transformador_Atualizado.html`, que
  superestima a nominal e esconde sobrecarga. Tensão nominal aparece apagada no campo como referência ("Nominal 127 V"), nunca como valor preenchido.
- Identificação do serviço como no Acionamento (`ocorrencia`, `equipe`, `endereco` em `Medicoes`, opcionais): vai no topo do PDF,
  no texto copiado e no rótulo do histórico. As medições não têm relação com as da Folha (são do barramento do trafo).
- No hub (`kit-campo/turno`), a equipe vem do cabeçalho da Folha e o número da ocorrência é escolhido numa lista só
  (`campoOcorrencia`, do kit): as ocorrências da Folha (preenchem o número e a UTM) e "Outro (digitar)", que mostra o campo do
  número (como a OS sem número, que traz só a UTM). Fora do hub não há lista.

Assinatura: variáveis `ERMITA_TRAFO_*` em `C:\dev\.env`, chave em `C:\dev\.secrets`; as publicações usam a chave do hub. **Perder
a chave impede atualizar os celulares.**
