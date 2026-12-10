import { createRoot } from "react-dom/client";
import "../style.css";
import { App } from "./app/app.jsx";
import { reactiveModel } from "./products/mobxReactiveModel.js";

createRoot(document.getElementById('root')).render(<App model={reactiveModel}/>);

reactiveModel.initialize();


// For debugging 

window.myModel = reactiveModel;
