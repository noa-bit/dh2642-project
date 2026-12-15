import { createRoot } from "react-dom/client";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import "../style.css";
import { App } from "./app/app.jsx";
import { reactiveModel } from "./products/mobxReactiveModel.js";
import { connectToPersistence } from "./products/userPersistence.js";
import { app } from "./products/firebaseConfig.js";

onAuthStateChanged(getAuth(app), (user) => {
  reactiveModel.setLoggedIn(Boolean(user));
});

createRoot(document.getElementById('root')).render(<App model={reactiveModel}/>);

// Before initialize(): it sets model.ready, which initialize() waits for
connectToPersistence(reactiveModel);
reactiveModel.initialize();


// For debugging 

window.myModel = reactiveModel;
