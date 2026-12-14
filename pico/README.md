# WAVEZ • Pico de Matinhos
Primeira entrega da reconstrução. Abra [Pico](https://lucaskraa.github.io/wavez/pico/) com WebGL 2 e teclado. A raiz segue na 0.35. Backup em backup/pre-rebuild-20261214.

## Sessões
Kauê, shortboard e longboard. Segure W e pressione espaço ao ganhar velocidade. W sobe e S desce. X faz bottom turn na base, carve no meio e snap no alto. Espaço no alto inicia o aéreo, com A ou D para girar. Solte a direção para estabilizar o pouso. C abaixa no tubo. L no longboard inicia hang five em equilíbrio. M alterna faixas, V muda a câmera, G ajusta resolução, Esc pausa, Q sai em pausa e R reinicia. O recorde dos 90 segundos usa localStorage. O treino já começa em pé.

## Produção e testes
Execute blender -b --factory-startup -P blender/shape.py a partir de pico. Copie blender/parts.js para pico/parts.js. O arquivo kit.glb guarda as peças para edição, sem rig. O navegador usa os mesmos vértices e índices em parts.js e monta articulações e poses procedurais em rider.js. sea.js contém geometria e shaders. game.js controla simulação, entrada, som e pontuação. O tubo é uma deformação paramétrica, com janela lógica de passagem. A linha da prancha aproxima a face da onda. A costa se repete e ainda não tem terreno GIS.

Sirva a raiz por HTTP e abra pico/?teste. Os 11 indicadores verificam remada, take-off, tubo, curva, aéreo, pouso, queda, retorno, fim, longboard e treino. São verificações básicas de estado. Conferir também visualmente. O teste usa o recorde local. Sem medição de FPS, validação de áudio, dispositivos móveis ou testes extensivos de colisão.

## Fontes
- [Relato sobre o Pico](https://www.tribunapr.com.br/arquivo/feras-do-parana/para-peterson-matinhos-tem-a-melhor-direita-do-brasil/) orientou a direita e as pedras. Referência textual, sem imagens incorporadas. A orla é ilustrativa.
- [TSBW](https://www.youtube.com/watch?v=5s87NFyy4-s) descreve transferência de peso na base. Sem vídeo incorporado.
- Three.js r170 sob [MIT](../assets/vendor/LICENSE.three). Modelos e código novos para WAVEZ.
- Tea Roots, Easy Jam e Dub Eastern de [Kevin MacLeod](https://incompetech.com/music/royalty-free/music.html), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), conversão Opus já presente no projeto. A playlist pessoal usa URLs locais.

## Próximo ciclo
Priorizar rig e animações Blender, revisão da malha e do contato com a água, terreno documentado de Matinhos em 2005, casa e exploração. Depois avançar em elenco, campanha, cinematográficas, skimboard, IA de baterias, praias, rádio e testes de desempenho. A substituição da raiz depende da maturidade dessas etapas.