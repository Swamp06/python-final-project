import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import { gql } from "./api";
import CreateLot from "./pages/CreateLot";
import LotPage from "./pages/LotPage";
import Lots from "./pages/Lots";
import Mine from "./pages/Mine";
import "./styles.css";

const saved = () => JSON.parse(sessionStorage.getItem("user") || "null");

function App() {
  const [user, setUser] = useState(saved);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    gql("{ categories { id name } }")
      .then((d) => setCategories(d.categories))
      .catch((e) => setError(e.message));
  }, [user]);

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const name = new FormData(e.target).get("name");
      const data = await gql("mutation($name: String!) { login(name: $name) { id name } }", { name });
      sessionStorage.setItem("user", JSON.stringify(data.login));
      setUser(data.login);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!user)
    return (
      <main>
        <h1>Онлайн-аукцион</h1>
        <form className="stack" onSubmit={login}>
          <label>Ваше имя<input name="name" minLength="2" maxLength="30" required /></label>
          <button disabled={loading}>{loading ? "Вход…" : "Войти"}</button>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      </main>
    );

  const logout = () => { sessionStorage.removeItem("user"); setUser(null); };

  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Лоты</NavLink>
        <NavLink to="/new">Выставить лот</NavLink>
        <NavLink to="/mine">Мои лоты и ставки</NavLink>
        <button onClick={logout}>Выйти ({user.name})</button>
      </nav>
      <main>
        {error && <p className="error">{error}</p>}
        <Routes>
          <Route path="/" element={<Lots categories={categories} />} />
          <Route path="/lots/:id" element={<LotPage user={user} />} />
          <Route path="/new" element={<CreateLot user={user} categories={categories} />} />
          <Route path="/mine" element={<Mine user={user} />} />
          <Route path="*" element={<p>Страница не найдена.</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<App />);
