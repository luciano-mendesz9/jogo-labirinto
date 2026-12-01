# Labirinto Maker

Competição de robótica do estande da FLIM. A aplicação usa Next.js 16, Prisma 7 e SQLite local. O notebook executa o servidor e guarda a partida; os celulares acessam esse mesmo servidor pela rede do hotspot.

## Como usar

1. Use Node.js 22.23.4 (versão indicada em `.node-version`). Uma vez, com internet para instalar pacotes, execute `npm install`. Crie `.env.local` na raiz do projeto com `LABIRINTO_ADMIN_PASSWORD=sua_senha_forte` e mantenha esse arquivo apenas no notebook. Sem essa variável, o acesso administrativo fica desativado.
2. Conecte o notebook e os celulares ao mesmo hotspot. No notebook, descubra o IP da conexão com `hostname -I` (na configuração atual, `10.254.34.15`).
3. Execute `npm run dev`. O comando prepara automaticamente o SQLite e abre o servidor na porta 3000 para a rede local. Não é preciso configurar `DATABASE_URL` ou acessar o Neon.
4. No notebook, abra `http://localhost:3000/admin`. Nos outros aparelhos, abra `http://IP_DO_NOTEBOOK:3000`, por exemplo `http://10.254.34.15:3000`. Use **http**, não https, e não use `localhost` nos celulares.
5. Entre no admin, escolha de um a cinco labirintos, use o ícone de olho para visualizar cada mapa, crie a partida e coloque o painel em tela cheia.
6. Os jogadores escolhem nome e avatar, digitam o código de seis dígitos e aguardam aprovação. O admin aprova pelo menos dois e inicia a partida.

Para usar no estande sem o compilador de desenvolvimento, pare o servidor de desenvolvimento, execute `npm run build` e depois `npm run start`. O comando `start` aplica as migrações SQLite pendentes antes de abrir o servidor. O servidor continua local, na porta 3000. Depois que os pacotes foram instalados, o jogo e o banco não precisam de internet. Se o IP do notebook mudar ao reconectar o hotspot, reinicie o servidor e use o novo IP nos celulares. Se o site não abrir, confira se o hotspot permite comunicação entre seus aparelhos e se o firewall do notebook permite conexões de entrada na porta 3000.

O banco fica em `data/labirinto-maker.db` no notebook. Esse arquivo não é enviado ao Git. As migrações SQLite ativas ficam em `prisma/migrations-sqlite`; as migrações PostgreSQL antigas ficam apenas como histórico. Partidas antigas do Neon não são transferidas para o arquivo local.

O site usa o SQLite incluído no Node 22; ele não carrega o módulo nativo `better-sqlite3` durante as partidas. Se trocar a versão do Node ou reinstalar pacotes, pare o servidor antes e inicie novamente `npm run dev`. O banco existente permanece no mesmo arquivo.

`/tutoria` pode ser aberta em qualquer momento. O painel atualiza a cada segundo e os jogadores consultam o estado da partida a cada 1,2 segundo. Essa escolha evita uma infraestrutura adicional de WebSocket para o estande.

## Regras

- Uma partida por vez; o admin pode encerrá-la, excluir a partida ou remover jogadores.
- Um código numérico de seis dígitos identifica a partida. Jogadores podem pedir entrada antes ou depois do início, enquanto ela estiver em andamento. O admin recebe um pop-up para aceitar ou recusar cada pedido feito durante a partida. Quem é aceito depois do início começa no primeiro labirinto selecionado.
- O admin escolhe de um a cinco labirintos originais. Os labirintos 4 e 5 são mais difíceis. Os selecionados são disputados sempre em ordem crescente, mesmo que tenham sido marcados em outra ordem.
- O botão **Histórico** mostra as partidas encerradas, os labirintos disputados, a classificação e o tempo total em minutos de cada jogador. O tempo começa quando o jogador pode jogar (início da rodada ou aprovação tardia) e termina quando ele conclui o último labirinto ou quando a rodada é encerrada. O histórico permanece após excluir a partida do painel.
- Cada pessoa passa somente pelos labirintos da rodada, com até 150 comandos na sequência e dez testes por fase.
- O servidor valida a sequência de comandos antes de registrar a conclusão da fase.
- O ranking prioriza fases concluídas; entre jogadores na mesma fase, vence quem usou menos comandos somando fases concluídas e a sequência atual. Empates mantêm a ordem de entrada.
- Ao terminar o último labirinto da rodada, o painel do admin mostra avatar, nome e posição com confetes e som por cinco segundos, depois volta automaticamente ao ranking. Conclusões simultâneas são exibidas em sequência. O botão **Testar comemoração** permite pré-visualizar o efeito sem mudar os dados da partida.
- Comandos e testes são persistidos no banco. O navegador também guarda um backup da sequência e o token do jogador para retomada após recarregar.
- Ações de controle emitirão um som gerado pelo navegador após a primeira interação do usuário.

## Estrutura

- `src/app/admin`: painel do público e moderação.
- `src/app/game`: labirintos da competição.
- `src/app/tutoria`: labirinto de treinamento.
- `src/app/api`: endpoints de competição, jogador e sessão administrativa.
- `src/lib/game`: mapas e simulação originais.
- `prisma`: modelos e migração SQLite.
- `data`: banco local do evento.
