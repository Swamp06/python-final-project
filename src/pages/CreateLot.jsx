import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { gql } from "../api";

export default function CreateLot({ user, categories }) {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    setSending(true);
    setError("");
    try {
      const data = await gql(
        `mutation($userId: Int!, $title: String!, $description: String!, $categoryId: Int!,
                  $startPrice: Int!, $step: Int!, $durationMinutes: Int!) {
          createLot(userId: $userId, title: $title, description: $description, categoryId: $categoryId,
                    startPrice: $startPrice, step: $step, durationMinutes: $durationMinutes) { id } }`,
        {
          userId: user.id, title: f.title, description: f.description,
          categoryId: Number(f.categoryId), startPrice: Number(f.startPrice),
          step: Number(f.step), durationMinutes: Number(f.durationMinutes),
        },
      );
      navigate(`/lots/${data.createLot.id}`);
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  const number = (name, label, value, max = 1000000000) => (
    <label>{label}<input name={name} type="number" min="1" max={max} defaultValue={value} required /></label>
  );

  return (
    <>
      <h1>Новый лот</h1>
      <form className="stack" onSubmit={submit}>
        <label>Название<input name="title" minLength="3" maxLength="100" required /></label>
        <label>Описание<textarea name="description" maxLength="1000" rows="4" /></label>
        <label>Категория
          <select name="categoryId" required>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        {number("startPrice", "Начальная цена, ₽", 1000)}
        {number("step", "Минимальный шаг, ₽", 100)}
        {number("durationMinutes", "Длительность, минут", 10, 10080)}
        <button disabled={sending || !categories.length}>{sending ? "Создание…" : "Создать лот"}</button>
        {error && <p className="error" role="alert">{error}</p>}
      </form>
    </>
  );
}
