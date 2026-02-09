"use client";
import { useEffect, useState } from "react";
import { FilterSidebar } from "../../components/FilterSidebar";
import { ItemCard } from "../../components/ItemCard";
import { ItemListRow } from "../../components/ItemListRow";
import { PageHeader } from "../../components/PageHeader";
import { SearchBar } from "../../components/SearchBar";
import { apiUrl } from "../../lib/api";

export default function CatalogPage() {
  const [items, setItems] = useState<any[]>([]); const [query, setQuery] = useState(""); const [list, setList] = useState(false);
  useEffect(() => { fetch(`${apiUrl}/items?query=${encodeURIComponent(query)}`).then((r) => r.json()).then(setItems); }, [query]);
  return <div><PageHeader title="Catalogue" subtitle="Articles déco" /><div className="grid grid-cols-[260px_1fr] gap-4"><FilterSidebar /><div className="space-y-3"><div className="flex gap-2"><SearchBar value={query} onChange={setQuery} /><button className="border rounded px-3" onClick={() => setList(!list)}>{list ? "Grid" : "List"}</button></div><div className={list ? "space-y-2" : "grid grid-cols-3 gap-3"}>{items.map((item) => list ? <ItemListRow item={item} key={item.id} /> : <ItemCard item={item} key={item.id} />)}</div></div></div></div>;
}
