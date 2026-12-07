import { type Dispatch, useEffect } from "react";
import { SUSPENSE_MS } from "../config";
import type { CeremonyAction, CeremonyState } from "../domain/ceremony";
import { CeremonyPanel } from "../features/ceremony/CeremonyPanel";
import { PieStage } from "../features/ceremony/PieStage";
import { SetupPanel } from "../features/setup/SetupPanel";
import { LocaleProvider } from "../i18n";
import { Layout } from "./Layout";
import { Runner } from "./ui";
import { usePersistentCeremony } from "./usePersistentCeremony";

export function App() {
  return (
    <LocaleProvider>
      <Layout>
        <Table />
      </Layout>
    </LocaleProvider>
  );
}

function Table() {
  const [state, dispatch] = usePersistentCeremony();
  useRevealAfterSearch(state.phase, dispatch);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,30rem)] lg:gap-10">
      <PieStage state={state} dispatch={dispatch} />
      <Runner>
        {state.phase === "setup" ? (
          <SetupPanel setup={state.setup} dispatch={dispatch} />
        ) : (
          <CeremonyPanel state={state} dispatch={dispatch} />
        )}
      </Runner>
    </div>
  );
}

/** Everyone breaks their slice open for a moment before the coin is shown. */
function useRevealAfterSearch(phase: CeremonyState["phase"], dispatch: Dispatch<CeremonyAction>) {
  useEffect(() => {
    if (phase !== "searching") return;
    const timer = setTimeout(() => dispatch({ type: "revealDone" }), SUSPENSE_MS);
    return () => clearTimeout(timer);
  }, [phase, dispatch]);
}
