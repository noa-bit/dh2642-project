import { observable } from "mobx";

import {model} from "./parliamentModel.js";

export const reactiveModel = observable(model);
