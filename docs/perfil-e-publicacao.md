# Perfil, nuvem e publicação

## Como funciona
- Login (email e senha ou Google) e banco: Firebase, plano gratuito. Configuração em `js/firebase-config.js`.
- Cada ficha, modelo, campanha, anotação e o perfil é um documento em `usuarios/{uid}/itens/{tipo_id}`, com o conteúdo em JSON.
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

## Publicar no GitHub Pages
1. Criar um repositório público e enviar `index.html`, `css` e `js` (o `index.html` fica na raiz).
2. Settings, Pages: Deploy from a branch, `main`, `/ (root)`.
3. No Firebase, Authentication, Configurações, Domínios autorizados: adicionar `SEU-USUARIO.github.io`.
