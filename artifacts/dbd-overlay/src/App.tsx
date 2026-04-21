import { Switch, Route, Router as WouterRouter } from "wouter";
import EditorPage from "./pages/EditorPage";
import OverlayPage from "./pages/OverlayPage";
import MatchOverlayPage from "./pages/MatchOverlayPage";

function NotFound() {
  return (
    <div style={{ padding: 40, color: "#fff" }}>
      <h1>Not found</h1>
      <p>Try the editor or the overlay.</p>
    </div>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Switch>
        <Route path="/" component={EditorPage} />
        <Route path="/overlay" component={OverlayPage} />
        <Route path="/match" component={MatchOverlayPage} />
        <Route component={NotFound} />
      </Switch>
    </WouterRouter>
  );
}

export default App;
