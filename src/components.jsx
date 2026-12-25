import { Link } from "react-router-dom";
import { useNow } from "./api";

export const money = (n) => `${n.toLocaleString("ru-RU")} ₽`;

export function Timer({ endsAt }) {
  const left = Math.ceil((new Date(endsAt) - useNow()) / 1000);
  if (left <= 0) return <span className="timer">Торги окончены</span>;
  const pad = (n) => String(n).padStart(2, "0");
  const days = Math.floor(left / 86400);
  return (
    <span className={`timer ${left < 60 ? "hot" : ""}`}>
      {days > 0 && `${days} д `}
      {pad(Math.floor(left / 3600) % 24)}:{pad(Math.floor(left / 60) % 60)}:{pad(left % 60)}
    </span>
  );
}

export function State({ data, error, empty }) {
  if (error) return <p className="error" role="alert">{error}</p>;
  if (data === null) return <p className="note">Загрузка…</p>;
  if (Array.isArray(data) && data.length === 0) return <p className="note">{empty}</p>;
  return null;
}

export function LotList({ lots }) {
  return (
    <ul className="lots">
      {lots.map((lot) => (
        <li key={lot.id}>
          <Link to={`/lots/${lot.id}`}>{lot.title}</Link>
          <span>{lot.category}</span>
          <strong>{money(lot.price)}</strong>
          <Timer endsAt={lot.endsAt} />
        </li>
      ))}
    </ul>
  );
}
