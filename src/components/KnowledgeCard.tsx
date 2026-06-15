export function KnowledgeCard({ item }: { item: { id: string; title: string; summary: string; category: string } }) {
  return <div className="bg-white rounded-xl p-4 shadow-sm border cursor-pointer">{item.title}</div>;
}
