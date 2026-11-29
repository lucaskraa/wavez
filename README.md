# WAVEZ — Breakwater

Build 0.10 — jogo de surfe 3D para navegador, inspirado nos jogos de esportes de 2002–2005. Praia do Farol é fictícia.

## Jogar
Abra `index.html` em um navegador com WebGL 2 e aceleração gráfica. O motor é autônomo, sem CDN ou outras bibliotecas externas. Se usar GitHub Pages, configure a publicação a partir de `main` e da raiz do repositório.

## Controles
- Setas: remada, direção e linha da onda.
- Shift: impulso.
- Espaço: take off / aéreo.
- A / D: giro no ar.
- X: cutback.
- C: mergulho / agachar.
- Z: sair da onda.
- V: alternar entre três câmeras.
- R: reiniciar; Esc: pausa.

Surfe livre e sessão de 90 segundos. O menu permite alternar áudio e resolução. Controles de toque disponíveis.

## Validação
A lógica de jogo passou em 16 verificações automatizadas com o ambiente WebGL simulado. Os shaders GLSL ES foram compilados e quadros reais foram renderizados por OpenGL ES 3.2 (Mesa llvmpipe). A execução WebGL 2 no navegador de teste estava indisponível; desempenho no navegador real e equivalência visual a um jogo comercial de PS2 ainda não foram confirmados.
