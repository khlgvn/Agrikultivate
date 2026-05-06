import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Package, Leaf, LayoutGrid, ListTree, Search, ArrowUp, ArrowDown, AlertCircle } from 'lucide-react';
import { AddProductModal } from './AddProductModal';
import { EditProductModal } from './EditProductModal';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Product {
  id: string;
  seller_id?: string;
  name: string;
  seller: string;
  location?: string;
  price: number;
  category: string;
  image: string;
  stock?: number;
  available_stock?: number;
}

interface MyProductListingsViewProps {
  products: Product[];
  onAddProduct: (product: any) => void;
  onEditProduct?: (product: any) => void;
  onDeleteProduct?: (productId: string) => void;
  userEmail: string;
  userId?: string;
}

export function MyProductListingsView({ 
  products, 
  onAddProduct, 
  onEditProduct, 
  onDeleteProduct,
  userEmail,
  userId,
}: MyProductListingsViewProps) {
  const { t } = useTranslation();
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [activeView, setActiveView] = useState<'details' | 'stock'>('details');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter products by current seller — prefer seller_id match, fall back to email prefix
  const sellerProducts = products.filter(p =>
    userId ? p.seller_id === userId : p.seller?.toLowerCase().includes(userEmail.split('@')[0].toLowerCase())
  );

  const myProducts = sellerProducts.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddProduct = (productData: any) => {
    onAddProduct(productData);
    setShowAddProductModal(false);
  };

  const handleEditClick = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      setEditingProduct(product);
      setShowEditProductModal(true);
    }
  };

  const handleSaveProduct = (productData: any) => {
    if (onEditProduct) {
      onEditProduct(productData);
    }
    setShowEditProductModal(false);
    setEditingProduct(null);
  };

  const updateStock = (product: Product, delta: number) => {
    const currentStock = product.stock ?? 50;
    const newStock = Math.max(0, currentStock + delta);
    if (onEditProduct && newStock !== currentStock) {
      onEditProduct({ ...product, stock: newStock });
    }
  };

  const updatePrice = (product: Product, newPriceString: string) => {
    const newPrice = parseFloat(newPriceString);
    if (onEditProduct && !isNaN(newPrice) && newPrice >= 0) {
      onEditProduct({ ...product, price: newPrice });
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Product Modal */}
      {showAddProductModal && (
        <AddProductModal
          onClose={() => setShowAddProductModal(false)}
          onAddProduct={handleAddProduct}
        />
      )}

      {/* Edit Product Modal */}
      {showEditProductModal && editingProduct !== null && (
        <EditProductModal
          onClose={() => { 
            setShowEditProductModal(false);
            setEditingProduct(null);
          }}
          onSaveProduct={handleSaveProduct}
          product={editingProduct}
        />
      )}

      {/* Header Section */}
      <div className="bg-linear-to-r from-[#4A7C59] to-[#7FB069] rounded-3xl p-8 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl mb-2 flex items-center gap-3 font-bold">
              {t('nav.myProductListings')} <Leaf size={28} className="text-[#D4E8D4]" />
            </h2>
            <p className="text-white/90 text-lg">Manage your farm products, inventory, and marketplace presence</p>
          </div>
          <div className="flex items-center gap-6 bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/20">
            <div className="text-center px-4 border-r border-white/20">
              <div className="text-3xl font-bold mb-1">{sellerProducts.length}</div>
              <p className="text-white/80 text-xs uppercase tracking-wider font-semibold">{t('seller.profile.products')}</p>
            </div>
            <div className="text-center px-4 border-r border-white/20">
              <div className="text-3xl font-bold mb-1 text-[#D4E8D4]">
                {sellerProducts.filter(p => (p.stock ?? 50) < 10 && (p.stock ?? 50) > 0).length}
              </div>
              <p className="text-white/80 text-xs uppercase tracking-wider font-semibold">{t('dashboard.stockStatus.lowStock')}</p>
            </div>
            <div className="text-center px-4">
              <div className="text-3xl font-bold mb-1 text-red-200">
                {sellerProducts.filter(p => (p.stock ?? 50) === 0).length}
              </div>
              <p className="text-white/80 text-xs uppercase tracking-wider font-semibold">{t('dashboard.stockStatus.outOfStock')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation and Controls */}
      <div className="bg-white/95 backdrop-blur rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-30">
        
        {/* View Tabs */}
        <div className="flex items-center bg-[#F8FAF8] rounded-xl p-1 border border-[#E8EDE8]">
          <button
            onClick={() => setActiveView('details')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeView === 'details' 
                ? 'bg-white text-[#4A7C59] shadow-sm' 
                : 'text-[#6B7C6E] hover:text-[#4A7C59]'
            }`}
          >
            <LayoutGrid size={18} />
            {t('actions.manageProducts')}
          </button>
          <button
            onClick={() => setActiveView('stock')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeView === 'stock' 
                ? 'bg-white text-[#4A7C59] shadow-sm' 
                : 'text-[#6B7C6E] hover:text-[#4A7C59]'
            }`}
          >
            <ListTree size={18} />
            {t('actions.quickInventory')}
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
            <input
              type="text"
              placeholder={t('marketplace.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-[#F8FAF8] border border-[#E8EDE8] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/20 focus:border-[#4A7C59] w-60 transition-all"
            />
          </div>
          <button
            onClick={() => setShowAddProductModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#4A7C59] text-white rounded-xl hover:bg-[#3D6B4A] transition-all shadow-md active:scale-95"
          >
            <Plus size={18} />
            <span className="font-semibold text-sm">{t('actions.addProduct')}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="pt-4">
        {myProducts.length > 0 ? (
          activeView === 'details' ? (
            /* Grid View - Details Management */
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
              {myProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={handleEditClick}
                  onDelete={onDeleteProduct}
                />
              ))}
            </div>
          ) : (
            /* List View - Stock & Price Quick Management */
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAF8] border-b border-gray-100">
                    <th className="py-4 px-6 text-xs font-bold text-[#6B7C6E] uppercase tracking-wider">{t('seller.profile.product')}</th>
                    <th className="py-4 px-6 text-xs font-bold text-[#6B7C6E] uppercase tracking-wider w-40">{t('product.unitPrice')}</th>
                    <th className="py-4 px-6 text-xs font-bold text-[#6B7C6E] uppercase tracking-wider w-48">{t('product.quantity')}</th>
                    <th className="py-4 px-6 text-xs font-bold text-[#6B7C6E] uppercase tracking-wider w-32">{t('orders.status.PENDING').replace('Payment', '')}</th>
                    <th className="py-4 px-6 text-xs font-bold text-[#6B7C6E] uppercase tracking-wider w-24 text-right">{t('common.edit')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {myProducts.map(product => {
                    const stock = product.stock ?? 50;
                    const isLow = stock > 0 && stock < 10;
                    const isOut = stock === 0;

                    return (
                      <tr key={product.id} className="hover:bg-[#FAFCFA] transition-colors group">
                        <td className="py-3 px-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-gray-100 shadow-sm">
                              <ImageWithFallback src={product.image} alt={product.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <p className="font-bold text-[#2C3E2E] text-sm group-hover:text-[#4A7C59] transition-colors line-clamp-1">{product.name}</p>
                              <p className="text-xs text-[#6B7C6E]">{product.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-6">
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9BAD9B] text-sm font-bold">₱</span>
                            <input
                              type="text"
                              inputMode="decimal"
                              defaultValue={product.price.toFixed(2)}
                              onBlur={(e) => {
                                const raw = e.target.value.replace(/[^0-9.]/g, '');
                                const n = parseFloat(raw);
                                if (!isNaN(n) && n > 0) {
                                  e.target.value = n.toFixed(2);
                                  updatePrice(product, n.toFixed(2));
                                } else {
                                  e.target.value = product.price.toFixed(2);
                                }
                              }}
                              className="w-full pl-8 pr-3 py-2 border-2 border-[#E8EDE8] rounded-xl text-sm font-bold focus:border-[#4A7C59] focus:bg-white bg-[#FAFCFA] outline-none transition-all"
                            />
                          </div>
                        </td>
                        <td className="py-3 px-6">
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => updateStock(product, -1)}
                              className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100 text-[#6B7C6E] active:bg-gray-200 transition-colors"
                            >
                              <ArrowDown size={14} />
                            </button>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={stock}
                              onChange={(e) => {
                                const raw = e.target.value.replace(/[^0-9]/g, '');
                                const v = parseInt(raw, 10);
                                if (!isNaN(v) && v >= 0 && onEditProduct) {
                                  onEditProduct({ ...product, stock: v });
                                } else if (raw === '' && onEditProduct) {
                                  onEditProduct({ ...product, stock: 0 });
                                }
                              }}
                              onBlur={(e) => {
                                const v = parseInt(e.target.value, 10);
                                if (isNaN(v) && onEditProduct) onEditProduct({ ...product, stock: 0 });
                              }}
                              className="w-16 py-1.5 text-center border-2 border-[#E8EDE8] rounded-xl text-sm font-bold focus:border-[#4A7C59] bg-[#FAFCFA] focus:bg-white outline-none transition-all"
                            />
                            <button 
                              onClick={() => updateStock(product, 1)}
                              className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-100 text-[#6B7C6E] active:bg-gray-200 transition-colors"
                            >
                              <ArrowUp size={14} />
                            </button>
                            <button 
                              onClick={() => updateStock(product, 10)}
                              className="w-8 h-8 rounded-lg border border-green-200 bg-green-50 flex items-center justify-center hover:bg-green-100 text-green-700 active:bg-green-200 transition-colors ml-1 font-bold text-xs"
                              title="Add 10"
                            >
                              +10
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-6">
                          {isOut ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold w-max">
                              <AlertCircle size={12} /> {t('dashboard.stockStatus.outOfStock')}
                            </span>
                          ) : isLow ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold w-max">
                              <AlertCircle size={12} /> {t('dashboard.stockStatus.lowStock')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold w-max">
                              {t('dashboard.stockStatus.inStock')}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => handleEditClick(product.id)}
                              className="p-2 text-[#4A7C59] hover:bg-[#F0F7F0] rounded-lg transition-colors"
                              title="Edit Full Details"
                            >
                              <Edit size={16} />
                            </button>
                            <button 
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
                                  onDeleteProduct && onDeleteProduct(product.id);
                                }
                              }}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : (
          /* Empty State */
          <div className="bg-white rounded-3xl p-16 border border-gray-100 text-center shadow-sm">
            <div className="w-24 h-24 bg-[#F0F7F0] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Package size={48} className="text-[#4A7C59]" />
            </div>
            <h3 className="text-[#2C3E2E] text-2xl mb-3 font-bold">
              {searchQuery ? "No products match your search" : t('seller.profile.noProducts')}
            </h3>
            <p className="text-[#6B7C6E] mb-8 max-w-md mx-auto text-[15px]">
              {searchQuery 
                ? "Try adjusting your search terms or clear the search to see all your products."
                : "Start selling your farm products by adding your first listing. Manage stock, prices, and track your performance effortlessly."}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowAddProductModal(true)}
                className="inline-flex items-center gap-3 px-8 py-4 bg-[#4A7C59] text-white rounded-xl hover:bg-[#3D6B4A] transition-all shadow-lg active:scale-95"
              >
                <Plus size={24} />
                <span className="font-semibold text-lg">{t('actions.addProduct')}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ 
  product, 
  onEdit, 
  onDelete 
}: { 
  product: Product; 
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  const { t } = useTranslation();
  const stock = product.stock ?? 50;
  const getStockStatus = () => {
    if (stock === 0) return { label: t('dashboard.stockStatus.outOfStock'), color: 'bg-red-500 text-white border-transparent' };
    if (stock < 10) return { label: t('dashboard.stockStatus.lowStock'), color: 'bg-orange-100 text-orange-700 border-orange-200' };
    return { label: t('dashboard.stockStatus.inStock'), color: 'bg-[#F0F7F0] text-[#4A7C59] border-[#D4E8D4]' };
  };

  const stockStatus = getStockStatus();

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl hover:border-[#D4E8D4] transition-all duration-300 group flex flex-col h-full">
      {/* Product Image */}
      <div className="relative h-48 bg-gray-100 overflow-hidden shrink-0">
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Stock Badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider shadow-sm backdrop-blur-md ${stockStatus.color}`}>
            {stockStatus.label}
          </span>
        </div>
        
        {/* Quick Actions overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button 
            onClick={() => onEdit && onEdit(product.id)}
            className="w-11 h-11 bg-white rounded-full flex items-center justify-center hover:bg-[#F0F7F0] text-[#4A7C59] hover:scale-110 transition-all shadow-lg"
            title="Edit Details"
          >
            <Edit size={18} />
          </button>
          <button 
            onClick={() => {
              if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
                onDelete && onDelete(product.id);
              }
            }}
            className="w-11 h-11 bg-white rounded-full flex items-center justify-center hover:bg-red-50 text-red-500 hover:scale-110 transition-all shadow-lg"
            title="Delete Product"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="p-4 flex flex-col flex-1">
        <div className="mb-2">
          <p className="text-[#9BAD9B] text-[11px] font-bold uppercase tracking-wider mb-1">{product.category}</p>
          <h3 className="text-[#2C3E2E] font-bold text-sm line-clamp-2 leading-tight group-hover:text-[#4A7C59] transition-colors">
            {product.name}
          </h3>
        </div>

        <div className="mt-auto pt-3 flex items-end justify-between">
          <div>
            <p className="text-[#6B7C6E] text-[10px] font-semibold uppercase mb-0.5">Price</p>
            <p className="text-[#4A7C59] text-lg font-black leading-none">₱{product.price}</p>
          </div>
          <div className="text-right">
            <p className="text-[#6B7C6E] text-[10px] font-semibold uppercase mb-0.5">Stock</p>
            <p className={`text-sm font-bold ${stock === 0 ? 'text-red-500' : 'text-[#2C3E2E]'}`}>
              {stock} <span className="text-[10px] text-[#9BAD9B] font-normal">units</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}