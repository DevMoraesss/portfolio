# Como funciona o 3D do portfólio

## Em 30 segundos

A página inicial é um universo desenhado em tempo real no navegador. Cada galáxia é um tema, e cada planeta é um
projeto. Usei **Three.js**, a biblioteca de 3D para a web, com **React Three Fiber**, que permite montar a cena com
componentes React. Nenhum planeta é imagem: a superfície é calculada pela placa de vídeo.

## O caminho de um clique

1. A pessoa clica no planeta PhysioFlow.
2. O endereço muda para `#physioflow`.
3. `hero.tsx` percebe a mudança e procura o projeto com `findPlace`.
4. O texto da esquerda troca, e a cena recebe o novo lugar.
5. `CameraRig` leva a câmera de onde ela está até o planeta em 1,9 segundo.

Guardar o lugar no endereço traz duas vantagens: dá para enviar o link de um projeto, e o botão voltar do navegador
funciona sem código extra.

## Onde fica cada coisa

| Arquivo | O que faz |
| --- | --- |
| `src/content/projects.ts` | Lista de galáxias e projetos: posição, cor, tamanho e órbita |
| `messages/pt.json` e `messages/en.json` | Textos dos projetos |
| `src/components/hero.tsx` | Texto, mapa, teclado e decisão de ligar o 3D |
| `src/components/cases.tsx` | Explicação completa de cada projeto |
| `src/components/universe/scene.tsx` | Galáxias, estrelas, planetas e órbitas |
| `src/components/universe/camera-rig.tsx` | Viagem da câmera e giro ao arrastar |
| `src/components/universe/geometry.ts` | Contas de posição |
| `src/components/universe/shaders.ts` | Cores e texturas calculadas na placa de vídeo |

## As ideias principais

**Planeta em órbita.** A posição sai de um ângulo que cresce com o tempo: `x = cos(ângulo) × raio` e
`z = sen(ângulo) × raio`. É a conta de um ponto andando em um círculo.

**Superfície do planeta.** Um *shader* é um programa pequeno que roda na placa de vídeo e decide a cor de cada ponto.
Ele soma camadas de ruído, uma aleatoriedade suave, e transforma o resultado em mar, terra e nuvens. O lado virado
para a estrela fica claro, e o outro fica escuro.

**Galáxia.** São 16 mil pontos. Cada um guarda só a distância do centro, um desvio, a altura e um número aleatório. A
placa de vídeo calcula o braço em espiral e o giro, por isso o processador quase não trabalha.

**Viagem da câmera.** A cada quadro, a câmera fica em um ponto entre a saída e o destino. Uma curva de aceleração faz
o movimento começar e terminar devagar.

**Nomes na tela.** Os nomes são botões HTML comuns. A posição 3D é convertida em posição de tela a cada quadro.

## Cuidados com desempenho e acessibilidade

- O texto aparece primeiro, e o 3D é baixado depois.
- A animação para quando a abertura sai da tela.
- Sem placa de vídeo, o 3D não liga. O texto e o mapa continuam funcionando.
- Com "reduzir movimento" ligado no sistema, nada gira e a câmera troca de lugar na hora.
- O mapa oferece os mesmos destinos da cena para teclado e leitor de tela.

## Como adicionar um projeto

1. Acrescente o projeto em uma galáxia de `src/content/projects.ts`, com uma órbita maior que as existentes.
2. Escreva os textos com o mesmo `id` em `messages/pt.json` e `messages/en.json`, dentro de `Projects`.
3. Rode `npm run typecheck`.

## Perguntas prováveis em entrevista

**Por que não usar um vídeo ou imagens?** Porque a pessoa navega pela cena. Além disso, adicionar um projeto é editar
um arquivo, sem produzir imagem nova.

**O 3D não deixa o site lento?** Ele carrega depois do texto e só liga quando há placa de vídeo. As contas pesadas
ficam na placa, não no processador.

**E quem não consegue usar o 3D?** Todo o conteúdo existe em HTML. A cena é um caminho a mais, não o único.

**Qual foi a parte mais difícil?** Responda com a sua experiência. Um bom tema é a passagem de galáxia para sistema de
planetas: conforme a câmera chega, o miolo de estrelas se abre e os planetas crescem no lugar dele.
