# Como funciona o 3D do portfólio

## Em 30 segundos

A página inicial é um universo desenhado em tempo real no navegador. Uma galáxia sou eu: um sistema solar em que cada
planeta conta uma parte da minha história. Cada projeto tem a própria galáxia: um planeta no centro e uma constelação
em volta, em que cada estrela conta uma parte do projeto. Usei **Three.js**, a biblioteca de 3D para a web, com
**React Three Fiber**, que permite montar a cena com componentes React. Nenhum planeta é imagem: a superfície é
calculada pela placa de vídeo.

## O caminho de um clique

1. A pessoa clica na estrela "O desafio técnico" do PhysioFlow.
2. O endereço muda para `#physioflow/challenge`.
3. `hero.tsx` percebe a mudança e procura o lugar com `findPlace`.
4. O texto da esquerda troca, e a cena recebe o novo lugar.
5. `CameraRig` leva a câmera de onde ela está até a estrela em 1,9 segundo.

Guardar o lugar no endereço traz duas vantagens: dá para enviar o link de um ponto exato, e o botão voltar do
navegador funciona sem código extra.

## Onde fica cada coisa

| Arquivo | O que faz |
| --- | --- |
| `src/content/universe.ts` | Lista das galáxias: posição, cor, planetas e tecnologias. Também define a ordem da visita |
| `src/content/skills.ts` | Skills e os projetos em que cada uma foi usada |
| `messages/pt.json` e `messages/en.json` | Todos os textos |
| `src/components/hero.tsx` | Abertura: teclado, tema e decisão de ligar o 3D |
| `src/components/panels.tsx` | Texto de cada lugar, caminho, mapa e a barra de voltar, anterior e próximo |
| `src/components/me.tsx` | Conteúdo sobre mim |
| `src/components/cases.tsx` | Explicação completa de cada projeto |
| `src/components/universe/scene.tsx` | Monta a cena e os nomes na tela |
| `src/components/universe/galaxy.tsx` | Espiral de estrelas e a entrada na galáxia |
| `src/components/universe/solar-system.tsx` | Minha galáxia: Sol, órbitas e planetas |
| `src/components/universe/constellation.tsx` | Galáxia de projeto: planeta, estrelas e linhas |
| `src/components/universe/planet.tsx` | Desenho de um planeta, com anel e lua |
| `src/components/universe/camera-rig.tsx` | Viagem da câmera e giro ao arrastar |
| `src/components/universe/geometry.ts` | Contas de posição |
| `src/components/universe/shaders.ts` | Cores e texturas calculadas na placa de vídeo |

## As ideias principais

**Planeta em órbita.** A posição sai de um ângulo que cresce com o tempo: `x = cos(ângulo) × raio` e
`z = sen(ângulo) × raio`. É a conta de um ponto andando em um círculo.

**Superfície do planeta.** Um *shader* é um programa pequeno que roda na placa de vídeo e decide a cor de cada ponto.
Ele soma camadas de ruído, uma aleatoriedade suave, e transforma o resultado em mar, terra e nuvens. O lado virado
para a estrela fica claro, e o outro fica escuro.

**Galáxia.** São 16 mil pontos na minha e 8 mil em cada projeto. Cada um guarda só a distância do centro, um desvio, a altura e um número aleatório. A
placa de vídeo calcula o braço em espiral e o giro, por isso o processador quase não trabalha.

**Constelação.** As seis estrelas ficam em volta do planeta, ligadas na ordem em que a história é contada. A posição
vem de um sorteio com semente: cada projeto tem um desenho diferente, mas igual em toda visita.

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

1. Acrescente o projeto na lista `projects` de `src/content/universe.ts`, com uma posição livre no universo.
2. Escreva os textos com o mesmo `id` em `messages/pt.json` e `messages/en.json`, dentro de `Projects`.
3. Se for o caso, cite o projeto em `src/content/skills.ts`.
4. Rode `npm run typecheck`.

## Perguntas prováveis em entrevista

**Por que não usar um vídeo ou imagens?** Porque a pessoa navega pela cena. Além disso, adicionar um projeto é editar
um arquivo, sem produzir imagem nova.

**O 3D não deixa o site lento?** Ele carrega depois do texto e só liga quando há placa de vídeo. As contas pesadas
ficam na placa, não no processador.

**E quem não consegue usar o 3D?** Todo o conteúdo existe em HTML. A cena é um caminho a mais, não o único.

**Qual foi a parte mais difícil?** Responda com a sua experiência. Um bom tema é a entrada na galáxia: conforme a câmera
chega, o miolo de estrelas se abre e os planetas crescem no lugar dele.
