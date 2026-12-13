# Política de aprovação

Use a tarefa atual e as autorizações anteriores da sessão para determinar o escopo. Esta política orienta o agente; instruções explícitas do usuário prevalecem. Uma aprovação já concedida para a mesma operação e destino não precisa ser repetida.

| Nível | Escopo | Conduta |
| --- | --- | --- |
| 0 — Investigação | Leitura, análise, diagnóstico e proposta | Não modificar arquivos, dados ou serviços quando a tarefa for apenas investigativa. |
| 1 — Implementação aprovada | Trabalho funcional ou documental autorizado, inclusive correções internas necessárias ao resultado | Implementar e testar dentro do escopo, sem solicitar aprovação a cada edição. |
| 2 — Mudança sensível fora do escopo | Autenticação, banco, migrations, seeds, contratos, arquitetura, dependências e integrações externas não previstas na autorização | Preparar diagnóstico e alternativa concreta; obter autorização específica antes da operação dependente. Confirmar destino de operações de banco. |
| 3 — Publicação | Commit, push, merge, alterações remotas e deploy | Exigir autorização explícita para a ação de publicação. Implementação aprovada não a inclui. |

Classifique pelo **ato pretendido**, não apenas pelo arquivo: testes locais podem criar dados; confira seu destino e efeitos. Falhas críticas dentro do escopo aprovado devem ser corrigidas ou relatadas, nunca ocultadas para cumprir prazo ou reduzir testes.
