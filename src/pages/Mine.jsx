import { gql, LOT, useLive, useNow } from "../api";
import { LotList, State } from "../components";

export default function Mine({ user }) {
  const now = useNow();
  const { data, error } = useLive(() =>
    gql(`query($u: Int!) { myLots: lots(sellerId: $u) { ${LOT} } myBidLots: lots(bidderId: $u) { ${LOT} } }`, { u: user.id }),
  );

  if (!data) return <State data={data} error={error} />;
  const won = data.myBidLots.filter((l) => l.leaderId === user.id && new Date(l.endsAt) <= now);
  const section = (title, lots, empty) => (
    <>
      <h2>{title}</h2>
      {lots.length ? <LotList lots={lots} /> : <p className="note">{empty}</p>}
    </>
  );

  return (
    <>
      <h1>Мои лоты и ставки</h1>
      {error && <p className="error">{error}</p>}
      {section("Мои лоты", data.myLots, "Вы ещё не выставляли лоты.")}
      {section("Я делал ставки", data.myBidLots, "Вы ещё не делали ставок.")}
      {section("Я победил", won, "Выигранных лотов пока нет.")}
    </>
  );
}
