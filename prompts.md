# Ebbas prompts

## 2026-11-30 11:56

**Prompt:** kan du spara alla mina prompts i en fil?

**Svar:** Skapade `prompts.md` i projektroten. Det fanns bara en tidigare sparad session för projektet, så bara den här prompten kom med. Erbjöd en hook i `.claude/settings.json` som loggar framtida prompts automatiskt.

## 2026-11-30

**Prompt:** den får gärna ligga i min front end branch

**Svar:** Committade bara `prompts.md` på branchen `Front-end` (commit `b282ed7`), inte de andra ändringarna i `node_modules`. Inte pushad än.

## 2026-11-30

**Prompt:** hur lägger jag in min menu view

**Svar:** Rättade två fel:
- `menuView.jsx` exporterade `PartyView` i stället för `MenuView`.
- `menuPresenter.jsx` importerade `PartyView` i stället för `MenuView`.

Lade in `<MenuPresenter model={props.model} />` i `App.jsx` ovanför `RouterProvider`, så att menyn syns på alla sidor. Tips: för att menyn ska byta sida, skicka en callback som sätter `window.location.hash = "#/party"` (osv.) från presentern till viewn.

## 2026-11-30

**Prompt:** jag behöver ju menyn i min main view no?

**Svar:** Nej. Menyn syns redan på main-sidan eftersom den ligger i `App`. Enligt MVP ska en view inte rendera presenters, så `<MenuPresenter>` ska inte ligga i `MainView`. Om menyn bara ska synas på main-sidan kan man lägga både `MenuPresenter` och `MainPresenter` i route-elementet för `/` i `App.jsx`.

## 2026-11-30

**Prompt:** jag behöver att i min promptfil också lägger in dina svar ish

**Svar:** Lade till en kort sammanfattning av svaret under varje prompt i den här filen.

## 2026-11-30

**Prompt:** vrf visas inget i min hemsida

**Svar:** Tre fel gjorde att appen kraschade och sidan blev tom:
1. `App.jsx` använde `<MenuPresenter>` utan att importera den, vilket ger ett ReferenceError som kraschar hela appen. Lade till importen.
2. `MenuPresenter.jsx` renderade `<MenuPresenter>` inuti sig själv, vilket ger oändlig rekursion. Den renderar nu `<MenuView>` och importerar `MenuView` i stället för `RepView`.
3. Det fanns två routes med `path: "/"`, så menyn hamnade på samma sökväg som main och visades aldrig. Tog bort den andra och lade tillbaka menyn ovanför `RouterProvider`.

Filerna heter nu `MenuPresenter.jsx` och `MenuView.jsx` (stor bokstav), så importerna skrivs med samma stavning. `vite build` går igenom.

## 2026-11-30

**Prompt:** glöm inte spara mina prompts i en fil och vad du svarar

**Svar:** Återställde den här filen, som hade gått tillbaka till första versionen, och lade till alla prompts med svar. Fortsätter fylla på den efter varje svar.

## 2026-11-30

**Prompt:** vrf uppdateras ej min menu view style

**Svar:** `style.css` laddades aldrig. Varken `index.html` eller någon fil i `src` importerade den. Lade till `import "../style.css";` i `src/index.jsx`. Obs: både `<div>` och `<button>` i `MenuView` har klassen `menuFrame`, så de får varsin ram.

## 2026-11-30

**Prompt:** menu framen ska vara lika stor som sidans bredd, och ha en botten linje

**Svar:** Ändrade `style.css`:
- `body { margin: 0; }` tar bort webbläsarens standardmarginal på 8px, så att menyn kan gå kant i kant.
- `.menuFrame` har `width: 100%` och `box-sizing: border-box`, så att padding inte gör den bredare än sidan.
- Ramen runt om är ersatt med bara en bottenlinje: `border-bottom: 0.1em solid black`.
- `margin-top` är borttagen så att menyn ligger direkt i överkant.
- Behöll Ebbas nya tomma `.menuButtons`-regel.

## 2026-11-30

**Prompt:** kan man ha en placeholder bil i menyn

**Svar:** Ja. Skapade en grå placeholder-bild, `public/placeholder.svg`. Vite serverar allt i `public/` från roten, så `src="/placeholder.svg"` fungerar. I `MenuView` fick `<img>` `src`, `alt` och klassen `menuImage` (40×40px i `style.css`). Gjorde `.menuFrame` till flex (`display: flex; align-items: center; gap: 10px`) så att bild och knapp ligger på rad. Byt mot en riktig bild genom att lägga den i `public/` och ändra `src`.

## 2026-11-30

**Prompt:** hur directar jag button till en ny sida av mina sidor

**Svar:** Enligt MVP, som i `mainPresenter`:
- `MenuPresenter` har `onNavigateACB(path)`, som sätter `window.location.hash = "#" + path`, och skickar den som prop till `MenuView`.
- I `MenuView` har varje knapp en egen ACB (`homeClickACB`, `repsClickACB`, `partyClickACB`) som anropar `props.onNavigateACB("/")`, `("/rep")` respektive `("/party")` via `onClick`.

Viewn vet alltså inte hur navigeringen går till. Den säger bara vart användaren vill. Ny sida: lägg till en knapp med en ACB som skickar sökvägen från routen i `App.jsx`.

## 2026-11-30

**Prompt:** menu imagen ska vara centrerad

**Svar:** `align-items: center` på själva bilden gör ingenting. Den egenskapen styr barnen i en flex-container, inte elementet självt. Centrerade bilden mitt i menyraden oavsett knapparna:
- `.menuFrame` fick `position: relative`.
- `.menuImage` fick `position: absolute; left: 50%; transform: translateX(-50%)`.

Knapparna ligger kvar till vänster, och flexens `align-items: center` centrerar fortfarande bilden på höjden.

## 2026-11-30

**Prompt:** min bild förflyttar sig på home pagen

**Svar:** Trolig orsak: när dokumentlistan på home-sidan blir lång dyker en scrollbar upp. Den tar cirka 15px av sidans bredd, så mitten (`left: 50%`) flyttas en bit åt vänster. Lade till `html { scrollbar-gutter: stable; }` i `style.css`, som reserverar plats för scrollbaren hela tiden så att bredden aldrig ändras. Om bilden fortfarande flyttar sig: beskriv när det händer (vid sidbyte, vid sökning eller vid laddning).

## 2026-11-30

**Prompt:** hur gör jag annan stil på aktiv sida?

**Svar:** Menyn ligger utanför `RouterProvider` och vet därför inte vilken sida som visas.
- `MenuPresenter` håller koll på den aktiva sidan med `useState`, utifrån `window.location.hash`, och lyssnar på `hashchange` i en `useEffect`, så att den uppdateras även vid bakåtknapp och när `mainPresenter` byter sida. Den skickar `currentPath` som prop.
- `MenuView` har `buttonClass(path)`, som ger `"menuButtons menuButtonActive"` om knappens sökväg är den aktiva, annars bara `"menuButtons"`. Alla tre knapparna har nu `menuButtons`.
- `style.css`: ny regel `.menuButtonActive` (fet och understruken text). Byt till den stil du vill ha.

## 2026-11-30

**Prompt:** nu är det lite fel

**Svar:** `position: absolute; left: 100%` på `.menuButtons` lade alla tre knapparna ovanpå varandra och utanför sidans högerkant. Gissade att knapparna skulle ligga till höger:
- Tog bort `position: absolute` och `left: 100%` från `.menuButtons`.
- Lade till `justify-content: flex-end` på `.menuFrame`.
- Ändrade `background-color: none` (ogiltigt) till `transparent`.

Bilden ligger kvar i mitten, eftersom den fortfarande är `absolute`.

## 2026-11-30

**Prompt:** kanpparna ska vara till vänster

**Svar:** Tog bort `justify-content: flex-end` från `.menuFrame`. Flex lägger innehållet till vänster som standard, så knapparna hamnar där, och bilden ligger kvar i mitten.

## 2026-11-30

**Prompt:** vrf kan min logga flyttas över knapparna, det ska ej gå

**Svar:** Loggan hade `position: absolute`, så den räknades inte med i layouten och kunde hamna över knapparna i ett smalt fönster. Bytte till grid:
- `.menuFrame`: `display: grid; grid-template-columns: 1fr auto 1fr;` ger tre kolumner: knappar, logga och en tom högerkolumn.
- Knapparna ligger i en ny `<div className="menuButtonGroup">` (flex med `gap`) i `MenuView`.
- `.menuImage`: tog bort `position: absolute`, `left` och `transform`.

Loggan är centrerad så länge knapparna får plats i vänsterkolumnen. Annars knuffas den åt höger i stället för att hamna över dem.
