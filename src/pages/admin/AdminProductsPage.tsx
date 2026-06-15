import { useState } from 'react';
import { Edit, X, Save, Zap, Package, Trash2, Search, Eye } from 'lucide-react';
import { useAdminStore, type AdminProduct } from '../../stores/adminStore';

function AdminProductsPage() {
  const { products, updateProductStatus, updateProduct, deleteProduct } = useAdminStore();
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [formData, setFormData] = useState<Partial<AdminProduct>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(null);
  const [viewingProduct, setViewingProduct] = useState<AdminProduct | null>(null);

  // 搜索筛选
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (product: AdminProduct) => {
    setEditingProduct(product);
    setFormData(product);
  };

  const handleSave = () => {
    if (editingProduct) {
      updateProduct(editingProduct.id, formData);
      setEditingProduct(null);
      setFormData({});
    }
  };

  const handleToggleStatus = (productId: string, currentStatus: 'active' | 'inactive') => {
    updateProductStatus(productId, currentStatus === 'active' ? 'inactive' : 'active');
  };

  const handleDelete = () => {
    if (deletingProduct) {
      deleteProduct(deletingProduct.id);
      setDeletingProduct(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">商品管理</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Package className="w-4 h-4" />
          <span>共 {products.length} 件商品</span>
        </div>
      </div>

      {/* 搜索框 */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索商品名称或描述..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          />
        </div>
        {searchQuery && (
          <p className="mt-2 text-sm text-gray-500">
            找到 {filteredProducts.length} 个匹配的商品
          </p>
        )}
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">商品</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">原价</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">秒杀价</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">库存</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">秒杀</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr 
                  key={product.id} 
                  className="border-b last:border-0 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setViewingProduct(product)}
                >
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-800">{product.name}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[200px]">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-600">¥{product.originalPrice}</td>
                  <td className="py-4 px-4">
                    <span className="text-red-500 font-medium">¥{product.seckillPrice}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <span className={`${product.stock <= 10 ? 'text-red-500' : 'text-gray-600'}`}>
                        {product.stock}
                      </span>
                      <span className="text-gray-400">/ {product.totalStock}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {product.isSeckill ? (
                      <div className="flex items-center space-x-1 text-xs text-orange-500">
                        <Zap className="w-3 h-3" />
                        <span>{product.seckillStartTime}-{product.seckillEndTime}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </td>
                  <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleToggleStatus(product.id, product.status)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        product.status === 'active' ? 'bg-sky-500' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          product.status === 'active' ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setViewingProduct(product)}
                        className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(product)}
                        className="flex items-center space-x-1 px-3 py-1.5 text-sm text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        <span>编辑</span>
                      </button>
                      <button
                        onClick={() => setDeletingProduct(product)}
                        className="flex items-center space-x-1 px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    {searchQuery ? '未找到匹配的商品' : '暂无商品数据'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 查看详情弹窗 */}
      {viewingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">商品详情</h2>
              <button
                onClick={() => setViewingProduct(null)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* 商品图片 */}
              <div className="flex justify-center">
                <img
                  src={viewingProduct.image}
                  alt={viewingProduct.name}
                  className="w-48 h-48 rounded-xl object-cover shadow-md"
                />
              </div>

              {/* 基本信息 */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold text-gray-800">{viewingProduct.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    viewingProduct.status === 'active' 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {viewingProduct.status === 'active' ? '上架中' : '已下架'}
                  </span>
                </div>

                <p className="text-gray-600">{viewingProduct.description}</p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-500">原价</p>
                    <p className="text-xl font-semibold text-gray-800">¥{viewingProduct.originalPrice}</p>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4">
                    <p className="text-sm text-red-400">秒杀价</p>
                    <p className="text-xl font-semibold text-red-500">¥{viewingProduct.seckillPrice}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-500">当前库存</p>
                    <p className="text-xl font-semibold text-gray-800">{viewingProduct.stock}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-500">总库存</p>
                    <p className="text-xl font-semibold text-gray-800">{viewingProduct.totalStock}</p>
                  </div>
                </div>

                {viewingProduct.isSeckill && (
                  <div className="bg-orange-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2 text-orange-500 mb-2">
                      <Zap className="w-4 h-4" />
                      <span className="font-medium">秒杀时段</span>
                    </div>
                    <p className="text-gray-600">
                      {viewingProduct.seckillStartTime} - {viewingProduct.seckillEndTime}
                    </p>
                  </div>
                )}

                {/* 模拟销量数据 */}
                <div className="bg-sky-50 rounded-lg p-4">
                  <p className="text-sm text-sky-600">累计销量</p>
                  <p className="text-2xl font-semibold text-sky-700">
                    {Math.floor(Math.random() * 500) + 100} 件
                  </p>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end space-x-3">
              <button
                onClick={() => setViewingProduct(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  setViewingProduct(null);
                  handleEdit(viewingProduct);
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>编辑</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认弹窗 */}
      {deletingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">确认删除</h3>
                <p className="text-sm text-gray-500">此操作不可撤销</p>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              确定要删除商品 <span className="font-medium text-gray-800">「{deletingProduct.name}」</span> 吗？
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setDeletingProduct(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">编辑商品</h2>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">商品名称</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">商品描述</label>
                <textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              {/* Prices */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">原价</label>
                  <input
                    type="number"
                    value={formData.originalPrice || ''}
                    onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">秒杀价</label>
                  <input
                    type="number"
                    value={formData.seckillPrice || ''}
                    onChange={(e) => setFormData({ ...formData, seckillPrice: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">当前库存</label>
                  <input
                    type="number"
                    value={formData.stock || ''}
                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">总库存</label>
                  <input
                    type="number"
                    value={formData.totalStock || ''}
                    onChange={(e) => setFormData({ ...formData, totalStock: Number(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Seckill Settings */}
              <div className="border-t pt-4">
                <div className="flex items-center space-x-2 mb-3">
                  <input
                    type="checkbox"
                    id="isSeckill"
                    checked={formData.isSeckill || false}
                    onChange={(e) => setFormData({ ...formData, isSeckill: e.target.checked })}
                    className="w-4 h-4 text-sky-500 rounded focus:ring-sky-500"
                  />
                  <label htmlFor="isSeckill" className="text-sm font-medium text-gray-700">
                    参与秒杀活动
                  </label>
                </div>

                {formData.isSeckill && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                      <input
                        type="time"
                        value={formData.seckillStartTime || ''}
                        onChange={(e) => setFormData({ ...formData, seckillStartTime: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                      <input
                        type="time"
                        value={formData.seckillEndTime || ''}
                        onChange={(e) => setFormData({ ...formData, seckillEndTime: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end space-x-3">
              <button
                onClick={() => setEditingProduct(null)}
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

export default AdminProductsPage;
