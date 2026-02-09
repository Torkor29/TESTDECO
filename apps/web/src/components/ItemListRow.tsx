export const ItemListRow = ({ item }: { item: any }) => <div className="bg-white border rounded p-3 flex justify-between"><span>{item.title}</span><span>{item.price ?? "-"}</span></div>;
