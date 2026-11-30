# WAVEZ — Summer 2004

Build 0.21. Jogo experimental de surfe 3D para navegador, ambientado numa representação fictícia de Matinhos (PR), inspirado na cultura surf dos anos 2000.

## Jogar
[GitHub Pages](https://lucaskraa.github.io/wavez/summer-2004.html). Se estiver vendo uma versão anterior, baixe `index.html` do branch `main` e abra o arquivo no navegador. Requer WebGL 2; a capa fotográfica usa uma imagem externa do Wikimedia Commons.

## Fluxo
Menu com capa estática → casa → escolha de roupas, calças, prancha, cabelo, chinelos e tornozeleira independente → introdução em primeira pessoa → retirar chinelos na areia → caminhada controlável → entrar no mar. A sessão de 90 segundos começa na água.

## Controles
- Setas: andar na praia, remar e controlar a prancha.
- Shift: impulso; Espaço: entrar no mar perto da água, take off ou aéreo.
- A/D: giro aéreo; X: cutback; C: mergulho/agachar; Z: sair da onda.
- V: câmera; R: reiniciar; Esc: pausa.
- Farol FM 04: reggae instrumental original sintetizado a 72 BPM. O botão da casa ativa o áudio após clique, conforme as políticas de reprodução do navegador.

## Validação e limitações
A lógica de interface, acessórios, introdução, retirada de chinelos, caminhada e entrada na água passou em testes automatizados com WebGL simulado. Também foram testadas a geração estéreo do áudio e a ativação simulada das duas fontes. A renderização real e a publicação do GitHub Pages não puderam ser verificadas neste ambiente. O modelo procedural e as animações ainda não têm qualidade comercial de PS2. A foto da capa foi feita no Havaí por Cpl. Megan L. Stiner (2004), em domínio público nos EUA, não em Matinhos. https://commons.wikimedia.org/wiki/File:Surfing_in_Hawaii.jpg

### Avatar 0.18
Novo personagem original com um grafo de articulações compartilhado entre casa, caminhada e surfe; superfícies deformáveis de mangas e pernas, cabeça esculpida por perfis anatômicos e quatro malhas de cabelo. Não utiliza um modelo externo nem animações capturadas. Testado com WebGL simulado: opções de roupa, 18 combinações de pose e geometria finita. Aparência real e qualidade comercial de PS2 ainda não validadas.

## Avatar 0.21
Substituição do personagem procedural por uma malha humana do Quaternius (CC0), com 14.318 triângulos, 65 articulações de origem, pesos e UVs originais. A textura dos olhos é incorporada. A textura de pele externa tem fallback local. Roupas, acessórios e poses do WAVEZ são adaptados ao modelo. Consulte [créditos e limites de validação](assets/avatar/CREDITS.md).
