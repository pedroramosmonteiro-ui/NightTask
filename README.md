# NightTask

**[Abrir o NightTask no navegador](https://pedroramosmonteiro-ui.github.io/NightTask/)**

Organize o dia por projeto, prazo e prioridade. O NightTask funciona offline no navegador e guarda as tarefas no próprio dispositivo.

![NightTask com o progresso do dia, projetos e lista de tarefas](./preview.png)

## Como começar

1. Acesse [a versão online](https://pedroramosmonteiro-ui.github.io/NightTask/). Não é preciso criar conta.
2. Use **Nova tarefa** para registrar uma atividade. Se quiser começar com a lista vazia, selecione **Remover exemplos** no fim do menu.

Para usar sem internet, baixe o repositório em **Code → Download ZIP**, extraia a pasta e abra `index.html`. A cópia local e o site mantêm listas separadas.

O app começa com 14 tarefas de demonstração. Ao remover os exemplos, ele preserva as tarefas que você criou ou editou e os projetos que elas usam.

## No dia a dia

- **Hoje** mostra as tarefas com prazo na data atual. Um atalho para **Atrasadas** aparece quando há pendências de dias anteriores.
- **Próximos 7 dias** começa amanhã. **Todas as tarefas** inclui itens sem prazo.
- **Projetos** agrupa atividades por nome e cor. Use o botão de três pontos para editar ou excluir um projeto. As tarefas permanecem na lista geral.
- **Busca** encontra termos no título, na descrição e no nome do projeto, mesmo sem acentos. No celular, pressione Enter para ver os resultados.
- **Filtros** permite selecionar a prioridade. **Ordenar** organiza a lista por prazo, prioridade ou título.
- Para editar uma tarefa, abra seu título. Para concluir ou reabrir, marque ou desmarque a caixa ao lado dele.

## Atalhos

| Tecla | Ação |
| --- | --- |
| `N` | Criar tarefa |
| `/` | Buscar em todas as tarefas |
| `Esc` | Fechar o diálogo ou sair da busca |

## Armazenamento

O app usa `localStorage` e dispensa conta, servidor e instalação de dependências. Os dados ficam restritos ao navegador e ao endereço usado para abrir a página. Mover a pasta, trocar de perfil ou limpar os dados do navegador pode deixar suas tarefas inacessíveis. A navegação privada pode apagar os dados ao fechar a janela.

## Código

- `index.html` contém as listas e os formulários.
- `night.css` define o tema e a navegação em telas menores.
- `night.js` gerencia as tarefas, os projetos, a busca e o armazenamento.
- `camp.png` e `moon.svg` são os recursos visuais locais.
