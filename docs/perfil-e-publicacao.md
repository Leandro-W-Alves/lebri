# Perfil, nuvem e publicação

## Como funciona
- Login (email e senha ou Google) e banco: Firebase, plano gratuito. Configuração em `js/firebase-config.js`.
- Cada ficha, criatura, modelo, campanha, anotação, versão manual e entrada da lixeira tem um documento. Perfil e preferências também ficam em `usuarios/{uid}/itens/{tipo_id}`, com o conteúdo em JSON.
- O navegador continua salvando tudo localmente; `js/nuvem.js` envia as mudanças cerca de 3 segundos depois. Entre duas versões, vale a mais recente.
- PDFs não vão para a nuvem. Ao enviar um arquivo de mesmo nome em outro aparelho, as anotações dele voltam a funcionar.
- Tipo novo de item (além de ficha, modelo, criatura, modelo de criatura, campanha e anotação): criar a lista em `DB` e registrar em `COLS` (`js/nuvem.js`).

## Regras do Firestore
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /usuarios/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

## Proteções do site

- `index.html` tem uma política de segurança (CSP): só carrega scripts e conexões dos endereços listados. Ao usar um serviço novo (outro projeto Firebase, outra biblioteca, App Check), acrescente o endereço dele ali.
- Arquivos e links recebidos passam por `dadosLink` ou `limpaModelo`, que copiam só os campos conhecidos. Campo novo na ficha precisa entrar ali, ou some ao importar.
- Códigos internos e dados usam o gerador seguro do navegador (`sorteio`, em `js/nucleo.js`).

## Publicar no GitHub Pages
1. Criar um repositório público e enviar `index.html`, `css`, `js`, `sw.js`, `app.webmanifest` e `forja.svg` (o `index.html` fica na raiz).
2. Settings, Pages: Deploy from a branch, `main`, `/ (root)`.
3. No Firebase, Authentication, Configurações, Domínios autorizados: adicionar `SEU-USUARIO.github.io`.

## Acesso e armazenamento

- Acesse por HTTPS ou localhost para usar a conta. Em Meu perfil, use Entrar, Continuar com o Google ou Criar conta. O cadastro pede confirmação da senha. Quem usa e-mail pode pedir a verificação e a recuperação pelo próprio Firebase.
- O banco Firestore existente recebe também favoritos, recentes, preferências de leitura e rolagens favoritas. A versão mais recente ainda prevalece por documento. A opção Sincronizar agora tenta enviar alterações pendentes. A saída normal aguarda a sincronização para evitar perda de dados.
- A coleção local permanece no armazenamento original enquanto couber. Quando atingir o limite, a aplicação tenta salvar a coleção completa em IndexedDB no banco forja-colecao, separado dos PDFs. O marcador local só é gravado depois da transação. Não limpe os dados do navegador antes de exportar ou sincronizar sua coleção.
- Itens individuais acima de 950.000 bytes permanecem locais e geram aviso. Os PDFs continuam locais. O arquivo de dados da Oficina contém informações privadas e não deve ser usado para compartilhar fichas.

## Links

1. O mestre abre Campanhas, escolhe a mesa e usa Convidar por link. Quem recebe confirma o nome e entra, sem digitar código. Se já participa, o link abre a campanha direto. O mestre precisa estar online. Quem tiver o link pode entrar, por isso há Remover jogador (aba Jogadores) e Gerar novo link. Detalhes em `campanha-ao-vivo.md`.
2. Abra uma ficha de personagem, criatura ou modelo e escolha Compartilhar por link. O link contém uma cópia compactada. Não há atualização contínua, revogação ou proteção por senha. O navegador pode manter o endereço no histórico. Sempre confira o conteúdo antes de enviar.
3. Por padrão são omitidos retrato, descrição e itens de blocos personalizados. Outros textos, como habilidades, equipamentos e identidade, podem conter informações particulares. A opção de incluir conteúdo adicional pode exceder o limite de 24 KB compactados. Para links cortados use a exportação do arquivo.
4. Publique o conjunto completo da aplicação, incluindo os novos scripts, o CSS e o service worker. Verifique as regras e os métodos de autenticação no projeto Firebase antes de usar dados reais. O endereço local de teste não funciona em outros aparelhos.

## Validação

Execute node tests/links.cjs em ambiente com Chrome e playwright-core. A variável CAPTURAR=1 salva capturas em docs/previas. A variável SDK=1 carrega o SDK real do Firebase e verifica o estado desconectado sem criar contas.
