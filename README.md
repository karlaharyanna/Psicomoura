# Psicomoura

Sistema local para controle de atendimentos terapeuticos em psicomotricidade.

Ele roda no proprio computador, acessando pelo navegador em `http://localhost:3001`, com os dados salvos em PostgreSQL.

## Por que rodar localmente?

Este sistema nao tem tela de login. Por isso, a forma recomendada de uso e deixar tudo rodando apenas no computador da pessoa que vai usar.

Com a configuracao deste projeto, o Docker publica a aplicacao somente em `127.0.0.1:3001`. Isso significa que ela abre no navegador do proprio computador, mas nao fica exposta para outras pessoas na internet ou na rede local.

## O que precisa instalar

Para testar ou usar no Windows:

1. Instalar o Docker Desktop:
   <https://www.docker.com/products/docker-desktop/>
2. Reiniciar o computador se o instalador pedir.
3. Abrir o Docker Desktop e esperar ele ficar iniciado.

Tambem e possivel rodar sem Docker, instalando Node.js e PostgreSQL manualmente, mas o Docker e o caminho mais simples porque ja deixa o banco persistente configurado.

## Testar no seu PC

Abra um terminal dentro da pasta do projeto e rode:

```bash
docker compose up --build
```

Depois acesse no navegador:

```text
http://localhost:3001
```

Na primeira inicializacao, o sistema cria as tabelas automaticamente.

Para parar a aplicacao, pressione `Ctrl+C` no terminal.

Para iniciar de novo depois:

```bash
docker compose up
```

## Confirmar que os dados persistem

1. Acesse `http://localhost:3001`.
2. Cadastre um paciente de teste.
3. Pare a aplicacao com `Ctrl+C`.
4. Rode novamente:

```bash
docker compose up
```

5. Abra `http://localhost:3001` de novo.

O paciente cadastrado deve continuar aparecendo. Os dados ficam no volume Docker chamado `psicomoura_postgres_data`.

## Validar a instalacao no Windows

Para testar tudo de uma vez no Windows, clique duas vezes em:

```text
validar-psicomoura.bat
```

Esse script verifica o Docker, valida o `docker-compose.yml`, sobe o sistema em segundo plano e testa:

```text
http://localhost:3001
http://localhost:3001/api/dashboard
```

Se terminar com sucesso, abra:

```text
http://localhost:3001
```

## Instalar no PC dela

No computador dela:

1. Instale o Docker Desktop.
2. Copie a pasta do projeto para um local fixo, por exemplo:

```text
C:\Psicomoura
```

3. Abra o Docker Desktop.
4. Abra a pasta `C:\Psicomoura`.
5. Clique duas vezes no arquivo:

```text
iniciar-psicomoura.bat
```

6. Quando aparecer que o servidor esta rodando, abra no navegador:

```text
http://localhost:3001
```

Se preferir fazer pelo terminal:

1. Abra o Prompt de Comando, PowerShell ou Terminal.
2. Entre na pasta do projeto:

```powershell
cd C:\Psicomoura
```

3. Suba o sistema:

```powershell
docker compose up --build
```

4. Abra no navegador:

```text
http://localhost:3001
```

Enquanto a janela do terminal estiver aberta, o sistema fica funcionando.

## Criar um atalho para abrir o sistema

Depois que o sistema estiver rodando, crie um atalho na area de trabalho apontando para:

```text
http://localhost:3001
```

Nome sugerido:

```text
PsicoMotor
```

## Fazer o sistema iniciar com o Windows

O `docker-compose.yml` usa `restart: unless-stopped`, entao os containers podem voltar automaticamente quando o Docker Desktop iniciar.

No Docker Desktop, confira se a opcao de iniciar com o Windows esta habilitada:

```text
Settings > General > Start Docker Desktop when you sign in
```

Depois disso, ela normalmente so precisa abrir o atalho `PsicoMotor` no navegador.

## Backup dos dados

Como os dados sao importantes, faca backup com frequencia.

Forma mais simples no Windows:

1. Deixe o sistema rodando.
2. Clique duas vezes em:

```text
backup-psicomoura.bat
```

Ele cria um arquivo parecido com:

```text
backup_psicomoura_20260508_143000.sql
```

Forma pelo terminal:

Com o sistema rodando, execute:

```bash
docker exec psicomoura-db pg_dump -U postgres psicomotricidade > backup_psicomoura.sql
```

Esse comando gera um arquivo `backup_psicomoura.sql` na pasta atual.

Guarde esse arquivo em outro lugar seguro, como HD externo, pendrive ou nuvem privada.

## Restaurar um backup

Com o sistema rodando, coloque o arquivo `backup_psicomoura.sql` na pasta do projeto e execute:

```bash
docker exec -i psicomoura-db psql -U postgres psicomotricidade < backup_psicomoura.sql
```

Use restauracao com cuidado: ela pode misturar ou sobrescrever dados dependendo do conteudo do backup.

## Comandos uteis

Ver containers rodando:

```bash
docker compose ps
```

Parar o sistema:

```bash
docker compose stop
```

Iniciar novamente:

```bash
docker compose up
```

Parar e remover os containers sem apagar os dados:

```bash
docker compose down
```

Apagar tudo, incluindo o banco de dados:

```bash
docker compose down -v
```

Use `docker compose down -v` somente quando tiver certeza, porque ele remove o volume onde os dados ficam salvos.

## Configuracao tecnica

O backend usa:

- Node.js
- Express
- PostgreSQL

O frontend fica em `index.html` e chama a API por `/api`.

O servidor escuta na porta `3001`.

No Docker, a porta e publicada assim:

```yaml
127.0.0.1:3001:3001
```

Isso limita o acesso ao proprio computador.
