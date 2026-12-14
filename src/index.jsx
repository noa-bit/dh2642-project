import { createRoot } from "react-dom/client";
import "../style.css";
import { App } from "./app/app.jsx";
import { reactiveModel } from "./products/mobxReactiveModel.js";
import { connectToPersistence } from "./products/userPersistence.js";

createRoot(document.getElementById('root')).render(<App model={reactiveModel}/>);

// Before initialize(): it sets model.ready, which initialize() waits for
connectToPersistence(reactiveModel);
reactiveModel.initialize();


// For debugging 

window.myModel = reactiveModel;
