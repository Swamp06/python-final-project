import { useState } from "react";
import { gql, LOT, useLive } from "../api";
import { LotList, State } from "../components";

export default function Lots({ categories }) {
  const [filter, setFilter] = useState({ search: "", categoryId: "", status: "active" });
  const set = (key) => (e) => setFilter({ ...filter, [key]: e.target.value });

  const { data, error } = useLive(
    async () =>
      (await gql(
        `query($search: String!, $categoryId: Int, $status: String!) {
          lots(search: $search, categoryId: $categoryId, status: $status) { ${LOT} } }`,
        { ...filter, categoryId: Number(filter.categoryId) || null },
      )).lots,
    [filter.search, filter.categoryId, filter.status],
  );

  return (
    <>
      <h1>Лоты</h1>
      <div className="filters">
        <input placeholder="Поиск по названию" value={filter.search} onChange={set("search")} />
        <select value={filter.categoryId} onChange={set("categoryId")}>
          <option value="">Все категории</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filter.status} onChange={set("status")}>
          <option value="active">Идут торги</option>
          <option value="ended">Завершённые</option>
          <option value="all">Все</option>
        </select>
      </div>
      <State data={data} error={error} empty="Лотов не найдено. Измените фильтры или создайте свой." />
      {data && <LotList lots={data} />}
    </>
  );
}
