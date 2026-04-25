import { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Package, Leaf } from 'lucide-react';
import { AddProductModal } from './AddProductModal';
import { EditProductModal } from './EditProductModal';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Product {
  id: string;
  name: string;
  seller: string;
  location: string;
  price: number;
  category: string;
  image: string;
  stock?: number;
}

interface MyProductListingsViewProps {
  products: Product[];
  onAddProduct: (product: any) => void;
  onEditProduct?: (product: any) => void;
  onDeleteProduct?: (productId: string) => void;
  userEmail: string;
}

export function MyProductListingsView({ 
  products, 
  onAddProduct, 
  onEditProduct, 
  onDeleteProduct,
  userEmail 
}: MyProductListingsViewProps) {
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Filter products by current seller
  const myProducts = products.filter(p => 
    p.seller.toLowerCase().includes(userEmail.split('@')[0].toLowerCase())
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
      <div className="bg-gradient-to-r from-[#4A7C59] to-[#7FB069] rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl mb-2 flex items-center gap-2">My Product Listings <Leaf size={28} /></h2>
            <p className="text-white/90 text-lg">Manage your farm products and marketplace listings</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold mb-1">{myProducts.length}</div>
            <p className="text-white/80">Active Products</p>
          </div>
        </div>
      </div>

      {/* Add New Product Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[#2C3E2E] text-xl mb-1">All Listings</h3>
          <p className="text-[#6B7C6E]">View and manage all your product listings</p>
        </div>
        <button
          onClick={() => setShowAddProductModal(true)}
          className="flex items-center gap-3 px-6 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-all shadow-lg hover:shadow-xl"
        >
          <Plus size={20} />
          <span className="font-medium">Add New Product</span>
        </button>
      </div>

      {/* Products Grid */}
      {myProducts.length > 0 ? (
        <div className="grid grid-cols-5 gap-5">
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
        /* Empty State */
        <div className="bg-white rounded-2xl p-16 border border-gray-100 text-center">
          <div className="w-24 h-24 bg-[#F5F1E8] rounded-full flex items-center justify-center mx-auto mb-6">
            <Package size={48} className="text-[#6B7C6E]" />
          </div>
          <h3 className="text-[#2C3E2E] text-2xl mb-3">No products listed yet</h3>
          <p className="text-[#6B7C6E] mb-6 max-w-md mx-auto">
            Start selling your farm products by adding your first listing. It only takes a few minutes!
          </p>
          <button
            onClick={() => setShowAddProductModal(true)}
            className="inline-flex items-center gap-3 px-8 py-4 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-all shadow-lg"
          >
            <Plus size={24} />
            <span className="font-medium text-lg">Add Your First Product</span>
          </button>
        </div>
      )}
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
  const stock = product.stock ?? 50;
  const getStockStatus = () => {
    if (stock === 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-700' };
    if (stock < 10) return { label: 'Low Stock', color: 'bg-orange-100 text-orange-700' };
    return { label: 'In Stock', color: 'bg-green-100 text-green-700' };
  };

  const stockStatus = getStockStatus();

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all group">
      {/* Product Image */}
      <div className="relative h-48 bg-gradient-to-br from-[#A8D5BA] to-[#7FB069] overflow-hidden">
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        {/* Stock Badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
            {stockStatus.label}
          </span>
        </div>
        {/* Quick Actions - Visible on Hover */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button 
            onClick={() => alert(`View details for ${product.name}`)}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-[#F5F1E8] transition-colors"
          >
            <Eye size={18} className="text-[#4A7C59]" />
          </button>
          <button 
            onClick={() => onEdit && onEdit(product.id)}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-[#F5F1E8] transition-colors"
          >
            <Edit size={18} className="text-[#4A7C59]" />
          </button>
          <button 
            onClick={() => {
              if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
                onDelete && onDelete(product.id);
              }
            }}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-red-50 transition-colors"
          >
            <Trash2 size={18} className="text-red-500" />
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="p-4">
        <div className="mb-3">
          <h3 className="text-[#2C3E2E] font-medium mb-1 line-clamp-1">{product.name}</h3>
          <p className="text-[#6B7C6E] text-sm">{product.category}</p>
        </div>

        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-[#4A7C59] text-xl font-bold">₱{product.price}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#6B7C6E] text-xs">Stock:</span>
            <span className="text-[#2C3E2E] font-bold text-sm bg-[#F5F1E8] px-2 py-0.5 rounded">{stock}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#6B7C6E] mb-3 pb-3 border-b border-gray-100">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="line-clamp-1">{product.location}</span>
        </div>
      </div>
    </div>
  );
}