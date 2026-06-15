import { useState } from 'react';
import { BookOpen, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Layout } from '../components/Layout';
import { KnowledgeCard } from '../components/KnowledgeCard';
import { waterKnowledge } from '../data/mockData';
import type { WaterKnowledge } from '../types';

function KnowledgePage() {
  const [selectedKnowledge, setSelectedKnowledge] = useState<WaterKnowledge | null>(null);

  return (
    <Layout title="水质百科">
      {/* Header */}
      <section className="relative h-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        </div>
        <div className="relative h-full flex flex-col items-center justify-center text-white px-4">
          <div className="flex items-center mb-2">
            <BookOpen className="w-8 h-8 mr-2" />
            <h1 className="text-2xl font-bold">水质百科</h1>
          </div>
          <p className="text-white/80">了解水质知识，喝出健康好水</p>
        </div>
      </section>

      {/* Knowledge Cards */}
      <section className="px-4 py-6">
        <div className="space-y-3">
          {waterKnowledge.map((knowledge) => (
            <KnowledgeCard
              key={knowledge.id}
              knowledge={knowledge}
              onClick={() => setSelectedKnowledge(knowledge)}
            />
          ))}
        </div>
      </section>

      {/* Tips Section */}
      <section className="px-4 py-4">
        <div className="bg-gray-50 rounded-xl p-4">
          <h3 className="font-semibold text-gray-800 mb-3">水质小贴士</h3>
          <ul className="space-y-3">
            <li className="flex items-start">
              <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600">建议每天饮水1500-2000ml，保持身体水分平衡</p>
            </li>
            <li className="flex items-start">
              <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600">自来水煮沸后继续沸腾1-2分钟，可有效去除余氯</p>
            </li>
            <li className="flex items-start">
              <AlertCircle className="w-5 h-5 text-orange-500 mr-3 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600">长时间未使用的净水器，首次出水建议排放1-2分钟</p>
            </li>
          </ul>
        </div>
      </section>

      {/* Detail Modal */}
      {selectedKnowledge && (
        <div className="fixed inset-0 bg-black/50 flex items-end lg:items-center justify-center z-50">
          <div className="bg-white rounded-t-2xl lg:rounded-2xl w-full max-w-md max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">{selectedKnowledge.title}</h2>
              <button
                onClick={() => setSelectedKnowledge(null)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-gray-600 mb-4">{selectedKnowledge.description}</p>
              <div className="bg-emerald-50 rounded-xl p-4 mb-4">
                <h4 className="font-medium text-emerald-700 mb-2">正常范围</h4>
                <p className="text-emerald-600">{selectedKnowledge.normalRange}</p>
              </div>
              <div className="space-y-3">
                <h4 className="font-medium text-gray-800">小知识</h4>
                {(selectedKnowledge.tips || []).map((tip: string, index: number) => (
                  <div key={index} className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-sky-500 mr-2 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-600">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default KnowledgePage;
