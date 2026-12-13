# Fluxo de trabalho do agente

## A. Preparação

Entenda objetivo e critérios de aceite, confira Git e preserve alterações anteriores. Identifique domínio, arquivos, dependências, riscos e autorização. Use o [CodeMap](CODEMAP.md) apenas quando ajudar a localizar o código: índice → um mapa → símbolos → implementação. Para trabalho trivial já localizado, pule os mapas. Expanda para outros módulos só quando o código mostrar dependência. Não liste o repositório todo nem releia arquivos inalterados sem motivo.

## B. Implementação

Construa um lote funcional coerente dentro do escopo aprovado. Reutilize padrões existentes quando adequados. Não intercale suítes completas com ajustes cosméticos isolados. Confira a [política de aprovação](APPROVAL_POLICY.md) antes de mudar uma área sensível não prevista.

## C. Validação integrada

Para alterações funcionais, execute typecheck (`npm run lint`), build (`npm run build`) e testes pertinentes ao fluxo, salvo restrição expressa ou inviabilidade relatada. Use Playwright para comportamento de navegador quando disponível e relevante. Confira navegação, responsividade, estados de interface, regressões e segurança relacionada ao escopo. Agrupe testes por fluxo; capture screenshots só em checkpoints úteis.

## D. Cenários de falha

Em ambientes autorizados, teste entradas inválidas, estados vazios, falhas de carregamento, navegação inesperada, estados de autenticação e acessibilidade conforme a mudança. Antes de testes que criam dados, confira o banco de destino e o impacto. Não reduza testes obrigatórios de segurança para economizar contexto.

## E. Correção e entrega

Corrija defeitos relevantes, reexecute testes afetados e faça uma verificação integrada final. Duas rodadas de correção são o limite operacional padrão; falhas críticas exigem correção dentro do escopo ou relato como bloqueio. Entregue diff, evidências, pendências e limites para revisão humana. Publicação segue autorização própria.

## Ferramentas opcionais

- A navegação nativa por `rg` e [CodeMap](CODEMAP.md) atende ao mapeamento atual. [Serena](https://github.com/oraios/serena) pode ser avaliada se tarefas futuras exigirem busca semântica ou referências entre símbolos; não foi instalada nesta tarefa.
- [Repomix](https://github.com/yamadashy/repomix) pode medir/empacotar contexto em caso específico. Antes de usar, avalie necessidade, versão e risco de expor dados. Não gere dump integral automaticamente; nunca inclua segredos ou `.env` em pacote ou relatório.
- Não configure hooks automáticos de inspeção ou regeneração dos mapas a cada edição. A checagem local dos links do CodeMap é manual: `node scripts/check-agent-docs.mjs`.
