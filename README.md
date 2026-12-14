# WAVEZ 0.35 — Verão 2005

[Jogar no navegador](https://lucaskraa.github.io/wavez/) · [Créditos](LICENSES.md)

A campanha **Em busca da onda perfeita** reaproveita os seis capítulos da 0.34. O salvamento mantém os índices dos três GLB existentes. Dante, Kauê e Niko usam os corpos e clipes anteriores, respectivamente mare, reef e sol. O novo visual dos personagens ainda precisa de modelagem.

Em Opções, escolha um cenário e uma luz antes de iniciar uma sessão livre. Matinhos, Brava de Caiobá, Central de Guaratuba, Praia de Leste, Pontal do Sul e Ilha do Mel compartilham a mesma base costeira e recebem conjuntos de elementos locais. Guaratuba está no surfe livre. A campanha mantém Pontal no terceiro capítulo. O treino de tubo usa sempre Matinhos.

- Durante o jogo, pressione **P** para pausar a ação e fotografar. Gire com **A/D**, aproxime com **W**, afaste com **S**, salve um JPEG com **Enter** e volte com **P**.
- Escolha **Longboard** e vá à praia. Após o take-off, segure **L** na parede, com velocidade acima de 4 m/s e pouca inclinação. Mantenha a posição no bico por 0,55 s para pontuar Hang Five uma vez por onda. Solte para recuar. Observe a barra de equilíbrio.
- O tubo usa a mesma curva de quarta potência para o teto renderizado e o espaço livre na física. A nota considera profundidade, tempo, curvatura e equilíbrio.

### Cenários e limites

O [Guia do Litoral do Paraná](https://www.turismo.pr.gov.br/sites/default/arquivos_restritos/files/documento/2023-12/guia_do_litoral_2021_atualizado_0.pdf) orientou a escolha do costão e dos mirantes de madeira do Pico, das bancas inspiradas no mercado de pescados e do Morro do Cristo em Guaratuba. A [Agepar](https://www.agepar.pr.gov.br/Pagina/Travessias-maritimas-Ilha-do-Mel) contextualiza o embarque de Pontal do Sul. A posição dos elementos, a avenida, a largura da areia e as elevações são artísticas. A orla mistura épocas. A batimetria é calculada por fórmula, sem levantamentos reais. Os mirantes são cenográficos. As colisões na areia cobrem apenas parte dos obstáculos.

### Verificação

Execute `node tools/check-coast.mjs` para verificar malhas, folga do tubo, bloqueio do costão e passos no longboard. Para o jogo local, execute `python3 -m http.server 3000` na raiz e acesse http://localhost:3000/ em um navegador com WebGL 2.

## Controles

- **WASD ou setas** para caminhar, remar e dirigir. **Shift** para correr, remar forte ou acelerar na onda.
- **Espaço** para entrar na água, pegar onda, fazer aéreo ou lançar o skimboard.
- **C** para duck dive ou agachar, **B** para sentar, **X** para cutback ou shuvit, **Z** para sair da onda.
- **Mouse** para girar a câmera e **roda** para aproximar. **V** alterna o enquadramento.
- **E** liga ou desliga o aparelho de som na casa. **Esc** pausa e **R** reinicia a sessão.

## Campanha 0.32

Novo Jogo abre o circuito de seis capítulos no litoral paranaense. Complete o treino indicado na casa para liberar a bateria. As duas melhores ondas somam a nota da bateria. A última etapa tem semifinal e final. Classificações rendem reputação, dinheiro fictício e acesso a novas pranchas. Continuar retoma o capítulo salvo neste navegador. Surfe livre, skimboard livre e sessão de 90 segundos ficam em Opções.

## Clássico 0.34

**Opções → Treino de tubo** posiciona o jogador no ombro da onda. Use **Espaço** para entrar, **C** para baixar o corpo e **W/S** para ajustar a linha. **R** repete o treino. A Farol FM segue tocando entre cenas. O menu Opções permite ajustar música, ambiente, efeitos, voz e volume geral.

Na onda, complete uma mudança de direção para pontuar o cutback. Combine manobras diferentes e termine a sequência com uma saída controlada para guardar o bônus. Depois de uma queda, nade até a prancha e use **E** para remontar.
