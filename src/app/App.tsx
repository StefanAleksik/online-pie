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
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,30rem)]">
      <div />
      <Runner>
        {state.phase === "setup" && <SetupPanel setup={state.setup} dispatch={dispatch} />}
      </Runner>
    </div>
  );
}
