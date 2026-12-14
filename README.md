# Newt OS · Portfólio

Portfólio em forma de sistema operacional: área de trabalho com ícones
arrastáveis, janelas, um personagem 3D e uma página para cada projeto.

Feito com Next.js 13 (app router), React, TypeScript, Tailwind CSS 4,
Framer Motion e Three.js.

```bash
npm install
npm run dev        # abre em http://localhost:3000
npm test           # testes (jest)
npm run lint:fix   # formata com prettier
```

## Onde editar cada coisa

| Quero mudar…                              | Arquivo                                          |
| ----------------------------------------- | ------------------------------------------------ |
| Textos, bio, formação, contatos, skills   | `data/portfolio.ts`                              |
| Adicionar/editar um projeto               | `data/portfolio.ts` → lista `projects`           |
| Imagens dos projetos                      | coloque em `public/` e preencha `src` no projeto |
| Cores, fontes, sombras                    | `app/globals.css` (bloco `@theme`)               |
| Fontes carregadas                         | `app/layout.tsx`                                 |
| Ícones do desktop e janelas               | `components/os/Icon.tsx` (Phosphor Icons)        |
| Conteúdo de cada janela (Sobre, Contato…) | `components/apps/`                               |
| Página de um projeto (cada seção)         | `components/projects/stage/`                     |
| Fala do personagem                        | `data/portfolio.ts` (`message` de cada seção)    |

## Estrutura

```
app/                  rotas (/, /projetos/[slug], 404) e CSS global
data/portfolio.ts     TODO o conteúdo do site
types/portfolio.ts    formato dos dados (o que cada projeto precisa ter)
components/
  desktop/            área de trabalho, ícones e a pasta animada
  os/                 peças do "sistema": janela, barra do topo, menus, botões
  apps/               o que aparece dentro de cada janela
  projects/           pasta Projetos e a página de cada projeto
    stage/            seções da página do projeto + efeitos de animação
  character/          personagem 3D e o balão de fala
  transition/         transição entre páginas
lib/                  lógica sem visual (janelas, grade dos ícones, hooks) + testes
```

## Como adicionar um projeto

Copie um item de `projects` em `data/portfolio.ts` e troque os campos. O
`id` vira a URL (`/projetos/<id>`). Campos sem valor (como `liveUrl` e
`github`) fazem o botão aparecer como "em breve", e imagens sem `src`
aparecem como espaço reservado.
