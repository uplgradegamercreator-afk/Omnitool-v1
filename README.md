# OMNITOOL v1.0

Central multifuncional digital, com interface holográfica/cósmica.

## Arquivos
- `index.html`: estrutura da interface.
- `style.css`: identidade visual e layout responsivo.
- `app.js`: lógica das ferramentas.
- `manifest.json`: instalação PWA.
- `service-worker.js`: cache dos arquivos principais para uso offline.
- `assets/icon.svg`: ícone inicial.

## Ferramentas funcionais nesta versão
Relógio, cronômetro, temporizador em primeiro plano, calculadora básica, notas locais, tarefas locais, conversor de medidas e painel de favoritos/atalhos.

## Como testar
1. Publique o conteúdo deste projeto em um repositório GitHub.
2. Ative GitHub Pages em Settings > Pages > Deploy from a branch > `main` (ou `principal`) > `/root`.
3. Abra o endereço publicado em HTTPS no Chrome/Android.
4. Use o menu do navegador > Instalar app / Adicionar à tela inicial.

## Limitações importantes
- O temporizador depende de a página permanecer aberta; não é um alarme nativo confiável quando o app está encerrado.
- Alarmes exatos e persistentes exigem integração Android nativa e permissões específicas.
- O service worker exige HTTPS ou localhost.
- Notas e tarefas ficam no armazenamento local do navegador deste dispositivo. Limpar os dados do navegador pode apagá-las.
- Fontes externas são apenas decorativas; o núcleo do app não depende delas para funcionar.

## Próxima etapa
Adicionar módulos em `app.js` e, quando necessário, separar cada módulo em arquivos próprios. Para um APK Android completo com alarmes nativos, será necessário empacotar a interface com uma camada Android nativa (por exemplo, Capacitor) e compilar em um ambiente compatível.
