# Labirinto Maker

Competição de robótica do estande da FLIM. A aplicação usa Next.js 16 e PostgreSQL no Neon para compartilhar a partida entre o painel administrativo e os celulares, inclusive quando publicada na Vercel. É necessária conexão com a internet para acessar o banco e o site publicado.

## Configuração local

1. Use Node.js 22.23.4 (indicado em `.node-version`) e execute `npm ci`.
2. Copie `.env.example` para `.env.local`. Configure `DATABASE_URL` com a conexão **pooled** do Neon, `DATABASE_URL_UNPOOLED` com a conexão **direta** do mesmo banco e `LABIRINTO_ADMIN_PASSWORD` com uma senha forte. Não envie `.env.local` ao Git.
3. Execute `npm run db:migrate` uma vez para aplicar as migrações PostgreSQL. Migrações posteriores também devem ser aplicadas explicitamente antes de publicar uma versão que dependa delas.
4. Execute `npm run dev`. Abra `http://localhost:3000/admin` para administrar e `http://localhost:3000` para jogar. Para acessar pelo celular na mesma rede, use `http://IP_DO_NOTEBOOK:3000`.

Para testar o modo de produção local, execute `npm run build` e `npm run start`. A rota `/tutoria` pode ser aberta a qualquer momento. O painel consulta o estado a cada segundo e os jogadores a cada 1,2 segundo.

## Publicação na Vercel

Use um projeto Vercel ligado ao repositório `luciano-mendesz9/jogo-labirinto`, separado de outros aplicativos. Configure `DATABASE_URL` e `LABIRINTO_ADMIN_PASSWORD` como segredos do ambiente Production. Configure `DATABASE_URL_UNPOOLED` apenas no ambiente onde você executa `npm run db:migrate`; a aplicação em execução usa somente `DATABASE_URL`. Para Preview, use uma branch própria do Neon e segredos separados, caso habilite esse ambiente. O build não aplica migrações nem precisa consultar o banco.

As migrações PostgreSQL ativas ficam em `prisma/migrations-postgres`. As pastas `prisma/migrations` e `prisma/migrations-sqlite` são históricas. O arquivo SQLite antigo em `data/` não é usado pela aplicação nem enviado ao Git.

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
- `src/lib/competition`: acesso ao Neon e regras da competição.
- `src/lib/game`: mapas e simulação originais.
- `prisma/migrations-postgres`: migrações PostgreSQL ativas.
