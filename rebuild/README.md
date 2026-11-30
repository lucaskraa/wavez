# WAVEZ 2.0 / Character Lab

Primeira etapa isolada. A branch main (jogo 0.22) não foi alterada.

## Executar
Abra rebuild/index.html por um servidor HTTP (por exemplo, a partir da raiz do repositório: python -m http.server 8000 e http://localhost:8000/rebuild/). O arquivo também pode ser aberto diretamente em navegadores que aceitam imports de CDN a partir de file://. Requer conexão: Three.js r170 via jsDelivr e GLB/catálogos de CharacterCreator. Não há publicação própria no Pages nesta branch.

## Implementado
- Three.js, GLTFLoader, OrbitControls, AnimationMixer, sombras e iluminação de três pontos.
- Modelo base MakeHuman via CharacterCreator, com rig e clips presentes no GLB.
- Camiseta, moletom, shorts, jeans e quatro cabelos independentes, remapeados ao mesmo esqueleto.
- Máscara de zonas do corpo para evitar sobreposição de roupa.
- Câmera orbital, frente/lado/costas/rosto, modo malha, pausa e captura PNG.

## Fonte e licenças
GLB e catálogos: https://github.com/kblood/CharacterCreator/tree/master/output
Licença dos arquivos exportados: CC0 conforme https://github.com/kblood/CharacterCreator/blob/master/LICENSE-NOTES.md
Three.js: MIT, https://threejs.org/
Código do laboratório original; nenhum código GPL do projeto externo foi importado. Os recursos são solicitados de URLs públicas em runtime, não empacotados neste commit.

## Gate de qualidade
- [x] Branch isolada.
- [x] Sintaxe JS e IDs dos controles verificados.
- [x] Quatro combinações de roupas e quatro cabelos conferidos contra catálogos reais.
- [ ] Abrir em navegador com rede e verificar carregamento dos GLB e das animações.
- [ ] Conferir silhueta, rosto, roupa em frente/costas/perfil, interseções e contato dos pés.
- [ ] Aprovar modelo e estética antes de integrar à main.
- [ ] Criar estampas surfwear originais, pranchas, chinelos e acessórios independentes.
- [ ] Animações específicas de carregar prancha, tirar chinelos, remar, take-off e surfar.
- [ ] Casa explorável, praia de Matinhos, Rapier, música e menu de abertura.

Não é uma versão jogável do surfe; é um laboratório de inspeção. A aparência e a execução em WebGL real não foram validadas: ambiente sem acesso de rede ao CDN e GLB. Não se deve declarar o personagem aprovado.
