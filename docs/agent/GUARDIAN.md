# Guardian — contrato visual oficial

## Referência-mãe

O responsável definiu o novo modelo da ficha The Last Flame (`design/guardian-source/guardian-the-last-flame-reference-v1.png`) como referência de identidade para a atualização das poses. As fichas atualizadas de Guardian em pé (`design/guardian-source/guardian-standing-rig-sheet-v2.png`) e Guardian meditando (`design/guardian-source/guardian-meditation-rig-sheet-v2.png`) preservam as respectivas posturas anteriores e foram aprovadas visualmente pelo responsável em 05/12/2026. Usam capuz pontudo assimétrico, folha larga orientada lateralmente e sombras facetadas. As fichas V1 abaixo ficam preservadas como histórico do modelo anterior. A troca das referências visuais não altera os assets nem as animações em execução no produto.

A identidade oficial para novos trabalhos é **Guardian 2D Anime & Indie Games**. Ela substitui o Guardian 3D/cinemático como referência prioritária para novos trabalhos visuais e animações. A referência histórica de anatomia, silhueta, proporções, folha, capa e articulações do modelo anterior é a ficha ortográfica aprovada `Ficha Oficial do Guardião Kindra.png`. A ficha apresenta as vistas frontal, lateral e traseira e um mapa dos pontos de articulação.

A biblioteca privada registra essa ficha em `design/guardian-source/`, diretório ignorado pelo Git. Consulte a imagem no acervo restaurado antes de avaliar consistência. Uma descrição não substitui a referência visual. O storyboard permanece como contexto histórico de cenas e expressão. Para a atualização das duas poses, a identidade segue o modelo The Last Flame fornecido pelo responsável. O master 3D é histórico.

## Referências para articulação

As worksheets oficiais da biblioteca abaixo definem a identidade atual, as poses, os pivôs e a sobreposição. A antiga Rigging Sheet V2 (`design/guardian-source/guardian-rigging-sheet-v2.png`) e a ficha ortográfica pertencem ao histórico do modelo anterior. O storyboard permanece como contexto artístico histórico. Medidas, legendas e limites sugeridos nas fichas devem ser conferidos na preparação real dos assets.

Prepare as peças localmente em camadas transparentes. Preserve os dois olhos marfim independentes, o K no torso e a folha com pivô na base. Articule braços e pernas em dois segmentos. A capa possui gola e duas abas com controles próprios. Compare a montagem em fundo claro e escuro, confira o apoio dos pés e teste as juntas antes de animar. Use respiração no tronco, piscada curta e movimento secundário defasado da capa e da folha. Exija aprovação visual antes da integração. Protótipos geométricos genéricos foram reprovados.

## Biblioteca oficial de worksheets de animação

As três fichas estão aprovadas pelo responsável. A tabela usa caminhos relativos à raiz do Kindra-app. Abra a ficha da pose no acervo privado antes de iniciar qualquer derivação.

| Worksheet oficial | Finalidade | Arquivo |
| --- | --- | --- |
| The Last Flame V1 | Identidade do novo modelo e pose das chamas | Referência oficial (`design/guardian-source/guardian-the-last-flame-reference-v1.png`) |
| Guardian em pé V2 | Pose neutra, vistas, membros inferiores e articulações completas | Ficha oficial em pé (`design/guardian-source/guardian-standing-rig-sheet-v2.png`) |
| Guardian meditando V2 | Pose sentada, pernas cruzadas, mãos apoiadas e capa contínua | Ficha oficial de meditação (`design/guardian-source/guardian-meditation-rig-sheet-v2.png`) |

The Last Flame orienta a fidelidade da identidade compartilhada. As fichas em pé e meditando orientam a anatomia e a composição de suas respectivas poses. Preserve capuz pontudo assimétrico, folha larga lateral, sombras facetadas, olhos marfim, corpo graphite e emblema K. A folha tem pivô próprio na base e a cabeça tem pivô no pescoço.

A Guardian Asset Library V1 (`design/guardian-source/guardian-asset-library-v1.png`) e o Meditation Asset Pack V1 (`design/guardian-source/guardian-meditation-asset-pack-v1.png`) estão descontinuados como referência visual para novas animações. Seus registros no inventário privado preservam o histórico e ajudam a rastrear as animações existentes.

As worksheets são pranchas rasterizadas. A extração de peças, a preparação das sobreposições e a implementação do rig exigem validação própria. Consulte `SOURCE_NOTES.md` para proveniência, hashes e registro de aprovação. Os rigs executáveis têm estado próprio no laboratório.

Preserve o corpo compacto e levemente esguio. Evite membros retangulares, mãos quadradas e volume abdominal excessivo. Use peças específicas por postura quando melhorarem a anatomia. Pernas cruzadas podem formar uma base estática única. Compartilhe capuz, rosto, olhos, folha e K conforme compatibilidade real. Preserve o acabamento ilustrado. Registre recortes e reconstruções locais.

O Guardian Base Idle permanece como fundação técnica reutilizável. A animação Meditation V4 foi aprovada e recebeu refinamentos na V4.1, disponível como captura na landing local. Essas versões foram produzidas com o modelo anterior. A aprovação das novas worksheets orienta trabalhos futuros; a migração das animações existentes depende de tarefa própria. A preparação utiliza base sentada estável, expressão marfim fechada e controles independentes da folha e extremidades da capa. Ambiente e personagem têm camadas próprias. A aprovação visual humana antecede a integração na landing. Após esse gate, carregue o runtime sob demanda, sirva WASM localmente, pause fora da viewport e apresente a pose estática com movimento reduzido ou falha.

### Materiais para a migração

- **Aplicação e documentação.** Os derivados consumidos pelo aplicativo ficam em [public/assets/brand](../../public/assets/brand/) e [public/assets/guardian](../../public/assets/guardian/). Para recuperá-los em outro computador via Git, inclua os arquivos usados pelo código no versionamento correspondente.
- **Biblioteca privada.** Faça backup de `design/guardian-source/` com as três fichas atuais, os candidatos, as fontes editáveis e `SOURCE_NOTES.md`, que guarda os hashes e a proveniência.
- **Laboratório de animações.** Preserve separadamente o diretório `kindra-animation-lab/`, que fica fora do Kindra-app, com os projetos, timelines, worksheets e assets de origem. Os caminhos `artwork/...` nesta documentação são relativos à raiz do laboratório.
- **Fichas históricas.** A ficha ortográfica, a Rigging Sheet V2 antiga, a Guardian Asset Library V1 e o Meditation Asset Pack V1 constam do inventário histórico. Os quatro arquivos estão ausentes na cópia local auditada. Caso existam em um backup anterior, preserve-os pelos nomes registrados.

## Identidade, anatomia e paleta

O Guardian é um companheiro silencioso, amigável e acolhedor, ligado a disciplina, constância, coragem, crescimento e evolução pessoal. O Kindra continua sendo um software profissional. A linguagem visual combina anime, cartoon e jogos indie, com desenho 2D clean, contornos legíveis, cel shading controlado e highlights claros.

- Cabeça maior que o corpo, com capuz pontudo assimétrico, pernas curtas e braços simples e arredondados. O corpo é compacto; mãos e pés são simplificados. Preserve a silhueta clara em tamanhos pequenos.
- Capuz graphite/mint com uma única folha no topo, rosto preto liso, dois olhos ovais claros sem pupilas, capa mint e emblema K no peito. Use graphite/preto profundo, mint/verde neon suave e highlights claros, sem poluição cromática.
- A ficha aprovada define as vistas frontal, lateral e traseira. Seus pontos de articulação identificados são folha, cabeça/pescoço, conexão da capa, ombros, cotovelos, punhos/mãos, peito/tronco, quadril, joelhos e tornozelos/pés. Antebraços podem ser separados quando necessário ao rig, sem inventar juntas visíveis.
- Sem boca, nariz, dedos ou mãos humanas realistas, unhas, pupilas, sobrancelhas humanas, musculatura realista, juntas mecânicas ou membros adicionais. Não converter a identidade em realismo 3D.

## Movimento e aprovação

Expresse emoção com os olhos, a postura, a inclinação da cabeça, os gestos e o ritmo. Use movimentos leves, cute, legíveis e premium; articulação natural, easing, follow-through e ação secundária sutil da capa e da folha. Evite jitter, deformações, elasticidade infantil exagerada, acting excessivo, movimentos de câmera desnecessários e distrações na interface. Preserve a simplicidade do personagem e não use realismo 3D.

Compare cada variação com The Last Flame e a worksheet oficial da pose e registre finalidade, nome e aprovação. Avalie legibilidade da silhueta, consistência da folha e da capa, aparência amigável, coerência com o produto Kindra e facilidade de animação em Rive. Variações de treino, nutrição, verificação e boas-vindas requerem escopo próprio. Use nomes previsíveis como `guardian-hero` e `guardian-success`.

Os materiais 3D existentes são legados funcionais. O master antigo `guardian-master.png` é referência histórica. A substituição dos assets da landing será progressiva e dependerá de aprovação visual e técnica por tarefa. A fase de fundação valida RML, rigging futuro e máquinas de estados por meio de um laboratório separado. Character sheet, separação das partes, rig oficial, cena piloto e integração no aplicativo têm aprovações próprias.

Mantenha fontes privadas fora do Git e do bundle. Incorpore apenas versões otimizadas para uso autorizado. Avalie transparência, carregamento sob demanda, movimento reduzido, peso e qualidade no tamanho de exibição. Metas iniciais para ilustração estática são até 300 KB para hero e 150 KB para uso contextual, ajustáveis após medição.

## App Icon — Candidate V1

A primeira candidata explora a direção **A1**, com o rosto frontal do Kindra como assinatura do app. A referência de pose é a vista frontal da ficha em pé V2. A ficha The Last Flame orienta o capuz mint assimétrico, a folha larga lateral e as sombras facetadas. Os olhos ovais marfim quase nivelados e o rosto graphite sem traços humanos definem a expressão serena. O enquadramento privilegia a cabeça e a folha.

O pacote fica na biblioteca privada de candidatos, em `design/guardian-source/candidatos/app-icon-v1/`. A prancha de revisão (`design/guardian-source/candidatos/app-icon-v1/prancha-review.png`) reúne o master graphite de 1024 px (`design/guardian-source/candidatos/app-icon-v1/kindra-app-icon-v1-1024.png`), os previews arredondados em graphite (`design/guardian-source/candidatos/app-icon-v1/preview-rounded-graphite.png`) e em fundo claro (`design/guardian-source/candidatos/app-icon-v1/preview-rounded-claro.png`) e as reduções. O rosto transparente (`design/guardian-source/candidatos/app-icon-v1/kindra-rosto-transparente-1024.png`) e a fonte SVG editável (`design/guardian-source/candidatos/app-icon-v1/kindra-rosto-a1.svg`) ficam separados da composição final.

As amostras de 1024, 512, 256, 128, 64, 32, 24 e 16 px estão em `escalas/`. A 16 px, a folha, o capuz e os dois olhos ainda definem a silhueta, enquanto os veios e as facetas mais finas perdem definição. Os previews arredondados simulam o enquadramento e ainda precisam de validação com máscaras de sistema, área segura para PWA e uso real em favicon.

**Status:** candidata reprovada visualmente e preservada para comparação.

## App Icon — Candidate V2

A V2 mantém a direção **A1** e utiliza diretamente as camadas em registro de capuz, folha e olhos da pintura aprovada de Recharge (`design/guardian-source/candidatos/recharge-v1/recharge-v1.editavel.ora`). A cabeça de 740 × 714 px é utilizada em escala nativa no canvas de 1024 × 1024 px. O recorte preserva as cores e o sombreamento originais e remove resíduos de transparência desconectados do contorno. A composição concentra os ajustes no fundo graphite, nas margens e na centralização óptica. A assimetria original da pose permanece visível.

O master quadrado (`design/guardian-source/candidatos/app-icon-v2/kindra-app-icon-v2-1024.png`), a cabeça transparente (`design/guardian-source/candidatos/app-icon-v2/kindra-recharge-rosto.png`), a prancha V1 × V2 (`design/guardian-source/candidatos/app-icon-v2/prancha-v1-v2.png`) e a prévia isolada (`design/guardian-source/candidatos/app-icon-v2/preview.html`) ficam na biblioteca privada. A prévia usa o favicon candidato na própria página e contém uma captura da landing e simulações de aplicativo instalado e tela inicial. A simplificação perceptiva a 16 px decorre da redução. As máscaras nativas e a instalação do PWA têm validação própria.

**Status:** V2 aprovada visualmente pelo responsável em 10/12/2026. A primeira integração local usa as reduções aprovadas de 16 e 32 px no favicon e um recorte transparente no header da landing. Os derivados públicos estão em [`public/assets/brand/`](../../public/assets/brand/). Os nomes com `v2` têm URLs próprias para distinguir o favicon novo do cache legado. Para rollback, os arquivos antigos permanecem em `public/` e o header pode voltar à variante padrão de `Brand`, compartilhada com as demais páginas.

O rodapé da landing usa a App Icon V2, assim como o cabeçalho. Os ícones de instalação, o manifesto PWA e a navegação interna usam os assets existentes.

## Prompt Master

> Use the official Kindra Guardian model from `design/guardian-source/guardian-the-last-flame-reference-v1.png`. Use `guardian-standing-rig-sheet-v2.png` for neutral standing and `guardian-meditation-rig-sheet-v2.png` for seated meditation.
>
> Kindra is a premium fitness, nutrition and personal progress software application with an original anime-inspired artistic universe.
>
> Preserve the Guardian's recognizable 2D silhouette and proportions from the sheet: large asymmetrical pointed mint hood with faceted emerald shadows, compact body, short legs, rounded simple arms, graphite/black smooth face, two independent ivory oval eyes without pupils, mint hood and cape, one broad leaf sweeping sideways from the top of the hood, and original K emblem.
>
> The Guardian has simplified rounded limbs, fingerless hands and no mouth.
>
> Use clean, friendly 2D anime/cartoon and indie-game aesthetics with restrained cel shading, light highlights and animation that is cute, readable and premium.
>
> Do not redesign the character, invent human anatomy, introduce realistic 3D materials or change its visual identity between scenes.
>
> Character consistency takes priority over creative freedom.
>
> For interactive animation, preserve the character's proportions, use natural joint movement, smooth easing, stable grounded feet and delayed secondary motion. Follow the official worksheet for the pose. Preserve shoulder/elbow and hip/knee relationships where applicable, a continuous cape with deformation zones, a neck pivot for the head and an independent pivot at the leaf base.
>
> For seated meditation, follow the approved Guardian Meditation Rig Sheet V2. Preserve rounded supported hands, organic crossed legs and feet, a slender compact torso and a cape resting behind the pelvis. Keep closed ivory eyes independent. Use pose-specific artwork and shared core parts according to their actual compatibility.
>
> All new assets must feel like they belong to the same official Kindra universe.

## First Encounter V1 — O Primeiro Encontro

Candidata à aprovação visual na recepção local de `/register`. A pose em pé reaproveita a pintura contínua de Trophy V1, sem seus adereços ou efeitos. A malha articula o braço da saudação entre ombro e cotovelo e deforma discretamente a capa com atraso. O olhar neutro provém da pintura de Trophy. Os arcos marfim temporários da saudação seguem a expressão **Alívio** de The Last Flame. A pose, o acabamento da roupa e o emblema K permanecem em registro.

A fonte editável e a prancha técnica ficam no laboratório, em `artwork/first-encounter-v1/`. A rota recebe somente o WebM de 540 × 720 e seu poster WebP em `public/assets/guardian/`. A saudação dura 4 segundos. Em seguida, apenas o trecho de repouso de 5 segundos se repete. A fala e os controles são HTML, e o CTA utiliza o callback existente de apresentação do formulário.

### Recepção V2 · Primeiro encontro imersivo

A recepção de `/register` usa a pintura diagonal raster aprovada com o ajuste de rotação no ombro. A fonte permanece no laboratório, em `artwork/first-encounter-v1-aceno/`. A captura local de um ciclo de 5 s usa WebM VP9 com alfa, acompanhada do quadro inicial em WebP. As mídias estão em `public/assets/guardian/first-encounter-wave.*` e `first-encounter-wave-poster.webp`. Os arquivos da integração anterior continuam disponíveis.

O navegador repete o ciclo completo enquanto a cena está visível. A pausa explícita prevalece ao sair e retornar à aba. Movimento reduzido ou falha de reprodução com transparência mantêm a pose estática. A fala e o CTA continuam em HTML e o avanço usa o callback existente do cadastro. O header da recepção usa a App Icon V2.

## Message Delivered — PNG aprovado para o e-mail

A correção anatômica do Kindra Mensageiro foi aprovada em 11/12/2026 para uso exclusivo no e-mail de confirmação de cadastro. O PNG transparente de 240 × 383 px é exibido no template V2 a 112 × 179 px. A referência é construída a partir da origem HTTPS do link de confirmação e usa o caminho estático `/assets/guardian/email-messenger-delivery-refined.png`.

Para rollback, a imagem `/assets/guardian/email-messenger-delivery.png` segue disponível. A comparação, a arte em alta resolução e a prévia gerada pela função `verificationEmail` ficam no laboratório em `artwork/messenger-delivery-anatomy/`. A disponibilidade pública do PNG e a renderização em clientes de e-mail ficam pendentes de um teste autorizado.

## Onboarding — quatro cenas V1

A fonte editável aprovada permanece em `kindra-animation-lab/artwork/onboarding-animation-v1/`, com os quatro artboards em `scene.rml` e a timeline em `onboarding.luau`. O aplicativo utiliza capturas locais em WebM VP9 com alfa, de 500 × 700 px, seis segundos e 30 fps. Os PNGs transparentes correspondem ao quadro inicial de cada cena. As capturas usam as mesmas pinturas e movimentos aprovados.

| Etapa | Cena | Arquivos em `public/assets/guardian/onboarding/` |
| --- | --- | --- |
| Sobre você | The Note Taker | `note-taker.webm` e `note-taker.png` |
| Seu corpo | Starting Point | `starting-point.webm` e `starting-point.png` |
| Sua rotina | The Strategist | `strategist.webm` e `strategist.png` |
| Seus cuidados | The Protector | `protector.webm` e `protector.png` |

A integração local utiliza a captura de quadros da CLI. O projeto RML, o rig e a timeline continuam na fonte original. O navegador mantém somente o vídeo da etapa ativa. Em movimento reduzido ou quando não consegue apresentar a transparência, exibe o PNG.
