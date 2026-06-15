import { useState } from 'react';
import { Plus, Edit, Trash2, Eye, X, Save, Search } from 'lucide-react';
import { useAdminStore, type AdminKnowledgeArticle } from '../../stores/adminStore';

function AdminKnowledgePage() {
  const { knowledgeArticles, updateKnowledgeArticle, addKnowledgeArticle } = useAdminStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingArticle, setEditingArticle] = useState<AdminKnowledgeArticle | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState<Partial<AdminKnowledgeArticle>>({});

  const categories = ['水质指标', '选购指南', '技术解析', '使用指南', '行业资讯'];

  const filteredArticles = knowledgeArticles.filter(
    (article) =>
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (article: AdminKnowledgeArticle) => {
    setEditingArticle(article);
    setFormData(article);
    setIsAddingNew(false);
  };

  const handleAddNew = () => {
    setIsAddingNew(true);
    setEditingArticle(null);
    setFormData({
      title: '',
      category: categories[0],
      content: '',
      author: '水哪吒专家',
      views: 0,
      status: 'draft'
    });
  };

  const handleSave = () => {
    if (isAddingNew) {
      addKnowledgeArticle({
        title: formData.title || '',
        category: formData.category || categories[0],
        content: formData.content || '',
        author: formData.author || '水哪吒专家',
        views: 0,
        status: formData.status || 'draft'
      });
    } else if (editingArticle) {
      updateKnowledgeArticle(editingArticle.id, formData);
    }
    setEditingArticle(null);
    setIsAddingNew(false);
    setFormData({});
  };

  const handleClose = () => {
    setEditingArticle(null);
    setIsAddingNew(false);
    setFormData({});
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">水质百科管理</h1>
        <button
          onClick={handleAddNew}
          className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>新增文章</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索文章标题或分类..."
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
        />
      </div>

      {/* Articles List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">标题</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">分类</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">作者</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">浏览量</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">更新时间</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredArticles.map((article) => (
                <tr key={article.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <p className="font-medium text-gray-800 line-clamp-1">{article.title}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 text-xs bg-sky-50 text-sky-600 rounded-full">
                      {article.category}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">{article.author}</td>
                  <td className="py-4 px-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Eye className="w-3 h-3" />
                      <span>{article.views}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        article.status === 'published'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {article.status === 'published' ? '已发布' : '草稿'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-500">
                    {article.updatedAt.toLocaleDateString()}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(article)}
                        className="p-1.5 text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                        title="编辑"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredArticles.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            暂无文章
          </div>
        )}
      </div>

      {/* Edit/Add Modal */}
      {(editingArticle || isAddingNew) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                {isAddingNew ? '新增文章' : '编辑文章'}
              </h2>
              <button
                onClick={handleClose}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">文章标题</label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="请输入文章标题"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                <select
                  value={formData.category || ''}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Author */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">作者</label>
                <input
                  type="text"
                  value={formData.author || ''}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">文章内容</label>
                <textarea
                  value={formData.content || ''}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={8}
                  placeholder="请输入文章内容..."
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">发布状态</label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="status"
                      value="draft"
                      checked={formData.status === 'draft'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' })}
                      className="text-sky-500 focus:ring-sky-500"
                    />
                    <span className="text-sm text-gray-700">草稿</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={formData.status === 'published'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'published' })}
                      className="text-sky-500 focus:ring-sky-500"
                    />
                    <span className="text-sm text-gray-700">发布</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end space-x-3">
              <button
                onClick={handleClose}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>保存</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminKnowledgePage;
