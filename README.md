# Escala Backstage — Sara Itajaí

Mesma estrutura do site da Escala VIP, adaptada para o Backstage.

## Arquivos

- `index.html`: o site (não precisa mexer).
- `escala.js`: equipe, funções, avisos e a escala de cada mês. É o arquivo que você edita.
- `logo-branca.png`: logo da Sara.
- `supabase.sql`: cria o banco no Supabase (roda uma vez só).

## Funções e regras

- **SOM** e **PROJEÇÃO/ILUMINAÇÃO**, 1 pessoa em cada por culto.
- Equipe: Jonatan, Gustavo, Fernando, Carlos, Rick, Carol, Daniel, Gabriel V, Marcos, Natalya, Rute e Vitor.
- Na Simulação de escala: no SOM só entram Jonatan, Gustavo, Fernando e Carlos (lista `somPermitidos` no `escala.js`). Na Projeção/Iluminação entram todos. Ninguém é escalado nas duas funções no mesmo dia. Domingo de manhã só entram as equipes RDA, Rocha, Escolhidos e 3:16; domingo à noite, só Atos, Fortis, Revival e Danilo & Mayara (lista `equipesDomingo` no `escala.js`). A equipe de cada pessoa vem da coluna "Equipe" da planilha de disponibilidades ou, se ela não existir, do `equipePessoas` no `escala.js`. Quem não tem equipe informada entra em qualquer culto de domingo. Há um único limite de vezes por pessoa no mês (SOM e Projeção/Iluminação somados).
- Os cultos de dez/2026, jan/2027 e fev/2027 são os mesmos da escala do VIP, com a equipe em branco.

## Já preenchido

- Dezembro/2026 com a escala publicada. Janeiro e fevereiro/2027 estão em branco (use a Simulação de escala).
- WhatsApp da equipe e dos líderes (Gustavo e Jonatan), aba "Servir no próximo mês" com o formulário.
- Ainda vale ajustar o texto da aba Funções (`guia` no `escala.js`).

## Banco de dados e publicação

Siga as Partes 1 e 2 do README da Escala VIP, mas crie um projeto novo no Supabase (nome `escala-backstage`) e um repositório/projeto novo na Vercel, para não misturar com a escala da VIP. Depois do login do líder, use **Disponibilidades** para importar as respostas e **Simulação de escala** para gerar e publicar o mês.

## Novo mês

Em `meses`, crie a chave `"AAAA-MM"` com os cultos e `equipe: {}`, e adicione o tema em `temas`.

## Líderes (Área do líder)

No Supabase, em **Authentication → Users**, crie um usuário (e-mail e senha, com Auto Confirm User) para cada líder. Depois, no **SQL Editor**, cadastre os mesmos e-mails na tabela `lideres` (não guarde e-mails reais neste repositório):

```sql
insert into public.lideres (email, nome) values ('email@exemplo.com', 'Nome')
on conflict (email) do update set nome = excluded.nome;
```

## Relógio de Oração

Aba com os alvos de oração, botão para gerar a imagem (JPEG) e compartilhar no WhatsApp com a mensagem pronta, e pedidos de oração publicados na própria página. Os pedidos ficam na tabela `pedidos_oracao` (bloco 10 do `supabase.sql`). Quem já rodou o SQL antes precisa rodar só esse bloco. Os líderes podem apagar pedidos. Os alvos e a mensagem podem ser trocados com `alvosOracao` e `mensagemOracao` no `escala.js` (opcional).

## Aniversariantes

Aba com os aniversariantes de cada mês e botão para gerar a imagem (JPEG) e compartilhar no WhatsApp. Todos veem; só líderes logados adicionam e apagam. Precisa do Supabase ligado e da tabela `aniversariantes` (bloco 11 do `supabase.sql`; quem já rodou o SQL antes roda só esse bloco). Guarda apenas nome, dia e mês.
