import { observer } from "mobx-react-lite";
import { createHashRouter, RouterProvider, Outlet } from "react-router-dom";

import { MainPresenter } from "../presenters/mainPresenter.jsx";
import { DocPresenter } from "../presenters/docPresenter.jsx";
import { PartyPresenter } from "../presenters/partyPresenter.jsx";
import { RepPresenter } from "../presenters/repPresenter.jsx";
import { MenuPresenter } from "../presenters/menuPresenter.jsx";

const App = observer(function AppRoot(props) {
  function makeRouter(model) {
    return createHashRouter([
      {
        // Alla sidor kan visa en ledamot som overlay via ?rep=<id>
        element: (
          <>
            <Outlet />
            <RepPresenter model={model} />
          </>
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
        ],
      },
    ]);
  }

  return (
    <div>
      <MenuPresenter model={props.model} />
      <RouterProvider router={makeRouter(props.model)} />
    </div>
  );
});

export { App };
