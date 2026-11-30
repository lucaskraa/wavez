# WAVEZ 2.0.2 / Character Lab

Laboratório isolado. O jogo da branch main não foi substituído.

## Abrir no Windows
1. Baixe a branch wavez-rebuild como ZIP e extraia.
2. Tenha Python 3.10+ instalado.
3. Dentro da pasta rebuild, execute `python prepare.py`.
4. A primeira execução requer internet para obter os modelos CC0 e Three.js r170. A página será aberta em localhost; nas próximas execuções os arquivos válidos são reaproveitados, sem CDN.

O instalador verifica o hash Git dos 11 recursos de CharacterCreator e o cabeçalho/tamanho dos GLBs. Não baixa executáveis. A versão online continua disponível no index.html, mas a instalação local é recomendada.

## Alterações
- Fonte GLB fixada na revisão 852e48f316b90a0937234886630e4fb4cdfd1f78.
- Render sem sobreposição do painel à área de inspeção; luz natural, neutra e fim de tarde.
- Três estampas WAVEZ próprias (Pacific, Roots, Sunset) aplicadas na superfície da camiseta e da bermuda; quatro paletas.
- Malhas independentes de camiseta, moletom, jeans, bermuda e quatro cabelos.
- Validação de GLB, pesos e catálogo, progresso e mensagens de falha.

## Teste de navegador
`python rebuild/prepare.py --prepare-only`, `npm install --no-save playwright`, `npx playwright install chromium`, `node rebuild/smoke.mjs` a partir da raiz. O teste usa Chromium real e grava imagens da frente, lado, rosto e caminhada; exige revisão humana das capturas. Não foi executado aqui: a rede bloqueia os recursos externos e o GLB de 8 MB não veio pelo conector.

## Fontes
- Modelos, roupas, cabelo e animações exportados CC0: https://github.com/kblood/CharacterCreator/blob/852e48f316b90a0937234886630e4fb4cdfd1f78/LICENSE-NOTES.md
- Three.js MIT: https://github.com/mrdoob/three.js/tree/r170
- Estampas e código do laboratório: originais WAVEZ.

## Pendências
A aparência ainda não foi validada. Animações específicas de prancha, chinelo, remada e take-off, acessórios e pranchas próprias, casa, praia, física e música ainda não foram reconstruídos nesta branch. Não declarar qualidade PS2 alcançada sem capturas reais.
