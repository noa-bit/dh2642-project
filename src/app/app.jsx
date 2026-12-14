
import { observer } from "mobx-react-lite";
import { createHashRouter, RouterProvider, Outlet } from "react-router-dom";

import { MainPresenter } from "../presenters/mainPresenter.jsx";
import { DocPresenter } from "../presenters/docPresenter.jsx";
import { PartyPresenter } from "../presenters/partyPresenter.jsx";
import { RepPresenter } from "../presenters/repPresenter.jsx";
import { MenuPresenter } from "../presenters/menuPresenter.jsx";
import { LoadingPresenter } from "../presenters/loadingPresenter.jsx";
import { AuthPresenter } from "../presenters/authPresenter.jsx";

const App = observer(function AppRoot(props) {
  function makeRouter(model) {
    return createHashRouter([
      {
        element: (
          <LoadingPresenter model={model}>
            <MenuPresenter model={model} />
            <Outlet />
            <RepPresenter model={model} />
          </LoadingPresenter>
        ),
        children: [
          {
            path: "/",
            element: <MainPresenter model={model} />,
          },
          {
            path: "/doc",
            element: <DocPresenter model={model} />,
          },
          {
            path: "/party",
            element: <PartyPresenter model={model} />,
          },
          {
            path: "/party/:partyCode",
            element: <PartyPresenter model={model} />,
          },
          {
            path: "/login",
            element: <AuthPresenter model={model}/>,
          },
        ],
      },
    ]);
  }

  return (
    <div>
      <RouterProvider router={makeRouter(props.model)} />
    </div>
  );
});

export { App };
