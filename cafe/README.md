# Turning on sign-in and the café

Until this is done, the site shows no sign-in button and never contacts Google. It takes about ten minutes, and the free "Spark" plan is enough.
Only the owner of the site can do it, with their own Google account.

1. Open https://console.firebase.google.com and create a project. Turn Google Analytics **off** when it asks: the privacy page says we use none.
2. **Authentication** → Get started → Sign-in method → **Google** → Enable → Save.
   Then Settings → Authorized domains → add the address of the site (for now `rayehfeen.github.io`).
3. **Firestore Database** → Create database → a location in Europe → **production mode**.
4. Firestore → **Rules** → delete what is there, paste all of `cafe/firestore.rules`, and Publish.
5. Project settings (the gear) → Your apps → the web icon `</>` → register an app. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `firebase` in `public/js/settings.js`, and add `with: ['google']`.
   These four are public by design. What protects the café is the rules of step 4.
6. In the same file set `cafeOpen: true`, so the café gets its place among the main buttons. Then `npm run build`, `npm test`, and put it online.
7. Open the café on the site and sign in. In the console, under Authentication → Users, copy your **User UID**. In Firestore, start a collection called `owners`, with a document whose ID is that UID (one field is needed, such as `name`).
   Next time you open the café, the owner's desk is there: posts waiting to be read, and the button that opens the café.

How many people signed in: Authentication → Users, or the count on the café page.

Facebook and X need a developer account with each of them first. Then enable them in step 2 and write `with: ['google', 'facebook', 'x']`.

Before advertising sign-in: names and emails are personal data under Egypt's law 151 of 2020. Ask a lawyer what the site has to register.
