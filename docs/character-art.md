# WAVEZ — personagem / especificação de arte e animação

## Direção artística
Surfista brasileiro, 2002–2005. Silhueta humana, cabelo com mechas, roupas surfwear largas, sombreamento difuso e texturas pequenas com detalhes legíveis. Referência de qualidade: jogos comerciais de surfe de PS2. Não confundir resolução reduzida com qualidade de modelagem.

## Materiais
Build 0.20: atlas RGBA 512 × 512, 16 áreas de 128 × 128, gerado em memória e enviado à GPU; filtragem nearest. Coordenadas UV fixas nas superfícies do avatar, incluindo cabeça, cabelo e roupas.
| Tile | Material |
|---|---|
| 0 | Rosto: maçãs, olheiras suaves, mandíbula |
| 1 | Cabelo: mechas e brilho |
| 2 | Pele |
| 3 | Camiseta |
| 4 | Boardshort listrado |
| 5 | Denim |
| 6 | Cargo e bolsos |
| 7 | Tribal |
| 8 | Xadrez |
| 9 | Faixas surfwear |
| 10 | Hibisco |
| 11 | Roots |
| 12 | Tecido do boné (previsto; ainda sem UV nessa peça) |
| 13 | Tecido alternativo |
| 14–15 | Reservados |

O atlas é gerado por código, não pintado manualmente. Mãos, pés e acessórios ainda usam os materiais anteriores. Uma futura versão poderá substituí-lo por PNG pintado, com UVs específicas para cada peça.

## Animações — alvo de produção
Os tempos abaixo são metas de design, não medições da versão atual.
| Clip | Duração alvo | Tipo |
|---|---:|---|
| Idle com prancha | 3.2 s | loop |
| Girar preview | 0.7 s | transição |
| Pegar prancha | 1.8 s | único |
| Caminhada | 0.9 s | loop |
| Descer degrau | 0.6 s | loop adaptado |
| Retirar cada chinelo | 1.4 s | único |
| Entrar na água | 1.2 s | único |
| Deitar na prancha | 0.9 s | único |
| Remada alternada | 1.3 s | loop |
| Take-off | 0.8 s | único |
| Equilíbrio em pé | 2 s | loop |
| Carve | 0.65 s | blend |
| Agachar | 0.35 s | blend |
| Wipeout | 1.7 s | único |

Na versão 0.20 a remada usa seis poses interpoladas por braço, alternadas em meia fase. O take-off acrescenta apoio das mãos, elevação do peito e recolhimento dos joelhos. A casa e a caminhada compartilham o grafo de poses da 0.18. Não há ainda IK completo, clips externos ou skinning esquelético padrão.

## Estrutura desejada para a futura substituição profissional
- assets/character/player.glb — corpo, rig e UV.
- assets/character/clothes/*.glb — peças intercambiáveis.
- assets/character/textures/player-atlas.png — atlas pintado.
- assets/character/animations/*.glb — clips.
- assets/character/manifest.json — slots, âncoras e licença.
Esta estrutura é proposta: não são arquivos entregues nesta build. O código atual permanece autocontido em index.html, beach-house.html e summer-2004.html.

## Critérios de aceitação
- Verificar personagem de frente, costas e perfil, com e sem óculos.
- Rosto reconhecível, cabelo sem aparência de capacete e proporções coerentes.
- Texturas estáveis ao mover braços e pernas; sem lacunas ou interseções evidentes.
- Mão em contato com prancha, pés em contato com areia e deck.
- Revisar em vídeo a retirada dos chinelos, remada, take-off e quedas.
- Preservar todas as escolhas de roupa, prancha e acessórios.
- Testar em navegador real, com shaders compilados e comparar capturas com as referências.

## Validação desta build
Atlas de 1.048.576 bytes, 22 buffers UV criados durante o teste, todas as 13 opções de parte de baixo percorridas e 18 combinações de pose verificadas em ambiente simulado. A renderização real e a equivalência a PS2 não foram confirmadas. Não considerar o personagem finalizado.
