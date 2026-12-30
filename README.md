# Organização da biblioteca Kindle por categorias

Projeto de reorganização de uma biblioteca Amazon Kindle com 2.657 itens, saindo de coleções alfabéticas (LETRA A–Z e NÚMEROS) para 24 coleções por categoria/gênero literário.

## Como funciona

A Amazon não permite acesso de agentes de IA à conta, então o trabalho é dividido:

1. O inventário da biblioteca é exportado em CSV (`dados/inventario_kindle_automatico.csv`).
2. Os livros são classificados nas categorias (`dados/classificacao-completa.csv`), com aprovação antes de qualquer alteração em massa.
3. Um userscript do Tampermonkey (`scripts/kindle-varredura-categorias.user.js`), executado pelo dono da conta no próprio navegador, varre uma categoria por vez nas 107 páginas da biblioteca, selecionando os livros dela.
4. O dono da conta confere a contagem e confirma manualmente em "Fazer alterações". O script nunca confirma, exclui ou remove nada sozinho.

## Estrutura

- `scripts/` — userscript de varredura, scripts do teste com 20 livros e o gerador do userscript a partir da classificação
- `dados/` — inventário e classificação completa dos 2.657 itens
- `docs/` — roteiro das 24 varreduras, resumo da classificação e a skill do processo

## Estado

- Todas as 24 coleções confirmadas com as contagens esperadas (3.822 lugares em coleções para 2.657 livros).
- Inclusões acima de 400 livros de uma vez não gravam na Amazon, mesmo com confirmação verde; a versão 2.0 do script faz coleções grandes em pedaços de até ~250 livros por confirmação.
- Coleções alfabéticas (LETRA A-Z e NÚMEROS) excluídas ao final, com os livros preservados nas categorias.

## Categorias

Ficção científica, Fantasia, Romance, Suspense e mistério, Terror, História, Filosofia, Psicologia, Ciência, Tecnologia e informática, Religião e espiritualidade, Desenvolvimento pessoal, Biografias e autobiografias, Negócios e finanças, Educação e conhecimento, Política e sociedade, Literatura clássica, Saúde e bem-estar, Poesia, Infantojuvenil, Quadrinhos e mangás, Outros, Outros - Crimes reais e Romance - Dark romance.
