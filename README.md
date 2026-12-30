# RITMO

Primeira prévia do app: Next.js, TypeScript, Tailwind CSS e Supabase (PostgreSQL e Auth).

## Rodar no computador

Precisa do Node.js 20.9 ou mais recente.

    npm install
    npm run dev

Abra http://localhost:3000. Sem configurar nada, o app abre em **modo demonstração**: dados fictícios salvos só no navegador.

## Ligar o Supabase

1. Crie um projeto em supabase.com.
2. No SQL Editor, rode o arquivo `supabase/migrations/0001_init.sql`.
3. Copie `.env.example` para `.env.local` e preencha a URL e a chave publicável do projeto. Nunca use a chave secreta aqui.
4. Em Authentication, URL Configuration, informe o endereço do app e adicione `/auth/callback` nas URLs de redirecionamento.
5. Reinicie o app.

## O que existe

Boas-vindas, Início, Retomada, Foco, Planejar (dia, semana, hábitos), Objetivos, Evolução, Perfil, Comunidade (feed, publicar, respostas, denunciar, bloquear, regras) e telas de acesso.

## Limites desta versão

* O modo com Supabase ainda não foi testado contra um projeto real. As regras de acesso foram testadas em um PostgreSQL local (`supabase/tests/rls.sql`, que simula o esquema de autenticação).
* A Retomada usa sugestões prontas, sem inteligência artificial.
* Não há cobrança do plano Plus, notificações nem painel de moderação. Denúncias ficam na tabela `reports`.
