import { observable, configure, autorun, reaction } from "mobx";

import {model} from "./parliamentModel.js";

export const reactiveModel = observable(model);
