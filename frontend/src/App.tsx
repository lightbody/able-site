import { Route, Routes } from "react-router-dom";

export default function App() {
  return (
    <Routes>
      <Route path="/*" element={<Home />} />
    </Routes>
  );
}

// "Hello world": each feature of the app adds one line here.
function Home() {
  return (
    <main className="app">
      <header className="topbar">
        <h1>Able Site</h1>
      </header>
      <p className="subtitle">A new app, ready for its first feature.</p>
    </main>
  );
}
