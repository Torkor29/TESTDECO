import { getJson } from "../../../../lib/api";
import { PageHeader } from "../../../../components/PageHeader";
import { TagPicker } from "../../../../components/TagPicker";
export default async function ItemDetail({ params }: { params: Promise<{id:string}> }) { const {id}=await params; const item=await getJson(`/items/${id}`);
 return <div><PageHeader title={item?.title ?? 'Item'} /><a href={item?.url} className="text-blue-600 text-sm">Source</a><TagPicker /><pre className="text-xs">{JSON.stringify(item,null,2)}</pre></div>; }
