<div align="center">
  <img src="assets/moviemag-mark.svg" width="76" alt="Símbolo do MovieMag" />
  <h1>MovieMag</h1>
  <p><strong>Sua filmoteca pessoal. Histórias no seu ritmo.</strong></p>
  <p>Guarde filmes, registre sessões e encontre a próxima história sem transformar a escolha em tarefa.</p>
</div>

---

## Uma prévia da filmoteca

O MovieMag usa uma paleta de papel, verde profundo e terracota. Os cartazes de demonstração são ilustrações tipográficas originais, feitas no próprio projeto; cada filme pode receber também um cartaz por URL.

### Visão geral

![Prévia visual do painel inicial do MovieMag](assets/previews/visao-geral.png)

### Catálogo e cadastro

| Meu catálogo | Adicionar um filme |
| --- | --- |
| ![Prévia visual do catálogo de filmes](assets/previews/catalogo.png) | ![Prévia visual do formulário para cadastrar filme](assets/previews/cadastro.png) |

### Passeio pela interface

![GIF animado com a visão geral, o catálogo e o formulário de cadastro](https://raw.githubusercontent.com/allyxzs/moviemag/main/assets/previews/moviemag-tour.gif)

> As imagens e o GIF são prévias estáticas do layout, geradas pelo script incluído em `scripts/`. A aplicação em si é renderizada pelo navegador a partir do HTML, CSS e JavaScript do projeto.

## O que dá para fazer

### Montar uma filmoteca

- Adicionar, editar e remover filmes com título, ano, duração, direção, elenco, gênero e anotações.
- Usar um cartaz ilustrativo local ou informar o link de um cartaz próprio.
- Guardar onde assistir, marcar favoritos e avaliar de uma a cinco estrelas.
- Organizar cada título como **Quero assistir**, **Assistindo**, **Assistido** ou **Deixei para depois**.
- Abrir uma ficha completa com os detalhes e as sessões registradas.

### Registrar sessões

Cada sessão pode guardar data, nota e uma impressão pessoal. Os registros aparecem na ficha do filme; uma nova sessão também marca o título como assistido.

### Encontrar o próximo filme

- Buscar por título, direção, elenco, gênero, plataforma ou anotações.
- Filtrar por gênero, nota mínima e situação.
- Ordenar por adição recente, título, ano ou avaliação.
- Alternar entre grade de cartazes e lista compacta.
- Usar **Me surpreenda** para sortear um filme da lista de próximos títulos.
- Acompanhar totais, gêneros mais frequentes, avaliações e itens adicionados recentemente.

### Levar seus dados com você

- Exportar um backup JSON com filmes, gêneros, favoritos, sessões e tema.
- Importar um backup no navegador atual. A importação **substitui** os dados existentes.
- Criar gêneros próprios e remover gêneros que ainda não estejam em uso.
- Alternar entre aparência clara e escura.

## Começar

O MovieMag não exige instalação de pacotes nem uma conta. Basta abrir `index.html` em um navegador moderno.

Para testar também a instalação PWA e o modo offline, sirva a pasta por `localhost`:

```bash
python -m http.server 8080
```

Abra `http://localhost:8080` no navegador. Em uma hospedagem, o service worker precisa de HTTPS; a abertura direta do arquivo continua disponível, mas não ativa o cache offline.

O primeiro acesso traz dez filmes de demonstração. Edite-os ou remova-os para começar sua própria coleção. **Organizar → Restaurar filmes de exemplo** volta a carregar essa coleção.

## Atalhos de teclado

| Tecla | Ação |
| --- | --- |
| `/` | Focar a busca global |
| `N` | Abrir o cadastro de filme |
| `Esc` | Fechar a janela ou o menu móvel |

## Dados e privacidade

Os dados ficam em `localStorage` no navegador atual. O projeto não cria contas, não envia a coleção para um servidor e não usa analytics. As informações não sincronizam entre navegadores ou aparelhos; exporte um backup JSON para transferi-las.

Se você inserir um link externo de cartaz, o navegador carrega essa imagem do domínio indicado. Sem esse link, o MovieMag usa as ilustrações locais da própria interface.

## Limites desta versão

- O catálogo é pessoal: não busca automaticamente metadados de bases externas.
- Limpar os dados do navegador pode apagar a coleção. Mantenha um backup.
- A importação de backup substitui a filmoteca aberta.
- O cache offline guarda a interface; um cartaz hospedado em outro site pode precisar de conexão.

## Tecnologias

HTML semântico, CSS responsivo, JavaScript nativo, `localStorage`, Web App Manifest e Service Worker. O app não usa frameworks nem dependências de execução.

## Estrutura do projeto

```text
moviemag/
├── index.html                       # Estrutura das páginas, modais e formulários
├── styles.css                       # Identidade visual, responsividade e tema escuro
├── app.js                           # Filmoteca, sessões, filtros e backup
├── manifest.webmanifest             # Metadados para instalação como PWA
├── sw.js                            # Cache da interface para uso offline
├── assets/
│   ├── moviemag-mark.svg            # Símbolo do MovieMag
│   └── previews/                    # Prévias PNG e GIF do README
└── scripts/
    └── create-previews.py           # Recria as imagens e a animação
```

## Recriar as imagens do README

O script usa Pillow e não é necessário para executar o aplicativo:

```bash
python -m pip install -r requirements-dev.txt
python scripts/create-previews.py
```
