import { useState } from "react";
import { useParams } from "react-router-dom";
import { gql, LOT, useLive, useNow } from "../api";
import { money, State, Timer } from "../components";

export default function LotPage({ user }) {
  const id = Number(useParams().id);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const now = useNow();
  const { data: lot, error } = useLive(
    async () => (await gql(`query($id: Int!) { lot(id: $id) { ${LOT} } }`, { id })).lot,
    [id],
  );

  if (!lot) return <State data={lot} error={error} />;
  const ended = new Date(lot.endsAt) <= now;

  async function bid(e) {
    e.preventDefault();
    setSending(true);
    setMessage("");
    try {
      await gql(
        `mutation($userId: Int!, $lotId: Int!, $amount: Int!) {
          placeBid(userId: $userId, lotId: $lotId, amount: $amount) { id } }`,
        { userId: user.id, lotId: id, amount: Number(amount || lot.minBid) },
      );
      setAmount("");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <h1>{lot.title}</h1>
      <p>{lot.category}. Продавец: {lot.sellerName}</p>
      <p>{lot.description}</p>
      <section className="board">
        <div className="price" aria-live="polite">{money(lot.price)}</div>
        <p>{lot.leaderName ? `Лидирует ${lot.leaderName}` : "Ставок пока нет"}</p>
        <Timer endsAt={lot.endsAt} />
      </section>
      {error && <p className="error">{error}</p>}
      {ended ? (
        <h2>{lot.leaderName ? `Победитель: ${lot.leaderName}, ${money(lot.price)}` : "Торги завершились без ставок"}</h2>
      ) : lot.sellerId === user.id ? (
        <p className="note">Это ваш лот, ставки делают другие участники.</p>
      ) : (
        <form className="filters" onSubmit={bid}>
          <input type="number" min={lot.minBid} max="1000000000" step="1"
            placeholder={`Не меньше ${lot.minBid}`} value={amount} onChange={(e) => setAmount(e.target.value)} />
          <button disabled={sending}>{sending ? "Отправка…" : `Поставить ${money(Number(amount || lot.minBid))}`}</button>
        </form>
      )}
      {message && <p className="error" role="alert">{message}</p>}
      <h2>История ставок</h2>
      {lot.bids.length === 0 && <p className="note">Ставок пока нет.</p>}
      <ol className="bids">
        {lot.bids.map((b) => (
          <li key={b.id}>
            <span>{b.userName}</span>
            <time>{new Date(b.createdAt).toLocaleString("ru-RU")}</time>
            <strong>{money(b.amount)}</strong>
          </li>
        ))}
      </ol>
    </>
  );
}
