# Solly: página de atendimento

Página da Solly, barbearia em casa em Santos, São Vicente e Praia Grande.

Endereço: https://kayquem7.github.io/solly/

## O que a página faz

- **Quatro perguntas e uma cena.** A pessoa responde para quem é, o que vai ser, onde e em qual cidade. O desenho muda a cada resposta e a mensagem do WhatsApp sai pronta.
- **Modo claro e escuro.** Começa igual ao aparelho e pode ser trocado no topo.
- **Ajustar.** Letra em três tamanhos e movimento ligado ou parado. As escolhas ficam guardadas só no aparelho da pessoa.
- **Ouvir.** Lê a página em voz alta e marca o trecho lido. O botão só aparece quando o aparelho tem voz em português.
- **Sem JavaScript** a página continua completa, com o botão do WhatsApp funcionando.

## O que tem aqui

- `index.html`: os textos, os desenhos e a estrutura da página
- `style.css`: cores, tamanhos, espaços e movimento
- `script.js`: ajustes, perguntas, cena, mensagem do WhatsApp e leitura em voz alta
- `assets/`: logo, padrão, fotos, fonte e a imagem que aparece ao compartilhar o link

## Como mudar as informações

- **Textos:** edite direto no `index.html`.
- **Número do WhatsApp:** troque `5513978148177` no `script.js` e nos links do `index.html`. Troque também o número escrito no rodapé, o atributo `data-fala` ao lado dele (é o que a voz lê) e os dados para o Google, no começo do arquivo.
- **Taxas de deslocamento:** ficam em dois lugares do `index.html`: na pergunta "Em qual cidade?" (atributo `data-taxa`) e na parte "Quanto custa".
- **Dia e horário:** ficam em três lugares do `index.html`: no passo 2, no rodapé e nos dados para o Google.
- **Imagem de compartilhamento:** ao trocar `assets/compartilhar.jpg`, aumente o número em `?v=3` no `index.html`. Sem isso o WhatsApp mostra a imagem antiga.

## Como publicar uma mudança

Envie a alteração para a branch `main`. O GitHub Pages atualiza a página sozinho, em geral em um ou dois minutos.

A versão anterior da página está guardada na etiqueta `versao-1`. Para voltar a ela:

```
git checkout versao-1 -- .
git commit -m "Volta para a versão anterior"
git push
```

## Acessibilidade

A página foi feita para atender às WCAG 2.2 no nível AAA. O que conferir depois de cada mudança:

- Contraste de todo texto de 7 para 1 ou mais, nos dois modos.
- Nenhum texto menor que 24 px, entrelinha de 1,5 e linhas com menos de 80 letras.
- Botões e links com 44 px ou mais, e anel de foco visível e nunca coberto.
- Tudo funciona só com o teclado.
- Nada rola para o lado em 320 px, com texto em 200% ou com mais espaço entre letras.
- Com "Parado", ou se o aparelho pede menos movimento, nada se mexe.
- Frases curtas e palavras comuns. Termo menos conhecido vem explicado no texto.

Programas de teste encontram só uma parte dos problemas. Vale também pedir para pessoas idosas e para quem usa leitor de tela experimentarem a página.

## Regras da marca

- Cores: Papel `#F6F4EF`, Marinho `#1C2B5A`, Cobalto `#3E64D6`, Menta `#A8E0C8` e Lilás `#D9D2F2`, este só como apoio. O modo escuro usa um marinho mais fundo, `#0F1836`.
- O logo e o padrão são sempre os SVG originais, sem redesenhar, redigitar nem distorcer.

A fonte é a Lexend, usada com a licença que está em `assets/fonte/OFL.txt`.
