import { ImageWithFallback } from './figma/ImageWithFallback';
import { CheckCircle, Clock, Package, XCircle } from 'lucide-react';

export function TransactionsView() {
  const transactions = [
    {
      id: 'TXN001',
      product: 'Fresh Organic Tomatoes (1kg)',
      seller: 'Green Valley Farm',
      price: 85,
      status: 'completed',
      paymentMethod: 'GCash',
      date: '10 Nov 2025',
      image: 'https://images.unsplash.com/photo-1546470427-e26264be0b1f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b21hdG9lcyUyMGZyZXNofGVufDF8fHx8MTc2MzA2MDAwMHww&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      id: 'TXN002',
      product: 'Farm Fresh Eggs (1 Dozen)',
      seller: 'Sunrise Poultry',
      price: 120,
      status: 'pending',
      paymentMethod: 'Meet Up',
      date: '11 Nov 2025',
      image: 'https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMGVnZ3N8ZW58MXx8fHwxNzYzMDYwMDAwfDA&ixlib=rb-4.1.0&q=80&w=1080'
    },
    {
      id: 'TXN003',
      product: 'Organic Leafy Greens Mix (500g)',
      seller: 'Urban Harvest',
      price: 95,
      status: 'completed',
      paymentMethod: 'GCash',
      date: '09 Nov 2025',
      image: 'https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsZWFmeSUyMGdyZWVucyUyMHZlZ2V0YWJsZXN8ZW58MXx8fHwxNzYzMDYwMDAwfDA&ixlib=rb-4.1.0&q=80&w=1080'
    }
  ];

  return (
    <>
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">Transaction History💳</h2>
        <p className="text-gray-600">View all your purchases and payment details</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm">Total Spent</p>
            <Package size={20} className="text-[#2ECC71]" />
          </div>
          <p className="text-2xl text-gray-900">₱300</p>
        </div>
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm">Completed</p>
            <CheckCircle size={20} className="text-[#2ECC71]" />
          </div>
          <p className="text-2xl text-gray-900">2</p>
        </div>
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm">Pending</p>
            <Clock size={20} className="text-[#F39C12]" />
          </div>
          <p className="text-2xl text-gray-900">1</p>
        </div>
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-600 text-sm">Cancelled</p>
            <XCircle size={20} className="text-red-500" />
          </div>
          <p className="text-2xl text-gray-900">0</p>
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-4">
        {transactions.map((transaction) => (
          <TransactionCard key={transaction.id} transaction={transaction} />
        ))}
      </div>
    </>
  );
}

function TransactionCard({ transaction }: { transaction: any }) {
  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'completed':
        return { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Completed' };
      case 'pending':
        return { color: 'bg-yellow-100 text-yellow-700', icon: Clock, label: 'Pending' };
      case 'processing':
        return { color: 'bg-blue-100 text-blue-700', icon: Package, label: 'Processing' };
      case 'cancelled':
        return { color: 'bg-red-100 text-red-700', icon: XCircle, label: 'Cancelled' };
      default:
        return { color: 'bg-gray-100 text-gray-700', icon: Package, label: 'Unknown' };
    }
  };

  const statusInfo = getStatusInfo(transaction.status);
  const StatusIcon = statusInfo.icon;

  return (
    <div className="bg-white rounded-2xl p-5 hover:shadow-md transition-shadow">
      <div className="flex gap-4">
        {/* Product Image */}
        <div className="w-24 h-24 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] rounded-lg overflow-hidden flex-shrink-0">
          <ImageWithFallback
            src={transaction.image}
            alt={transaction.product}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Transaction Details */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="text-gray-900 mb-1">{transaction.product}</h3>
              <p className="text-gray-600 text-sm">Sold by {transaction.seller}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs flex items-center gap-1 ${statusInfo.color}`}>
              <StatusIcon size={14} />
              {statusInfo.label}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6 text-sm text-gray-600">
              <div>
                <p className="text-xs text-gray-500">Transaction ID</p>
                <p>{transaction.id}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Date</p>
                <p>{transaction.date}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Payment Method</p>
                <p className="flex items-center gap-1">
                  {transaction.paymentMethod === 'GCash' ? '💰' : '🤝'} {transaction.paymentMethod}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 mb-1">Total Amount</p>
              <p className="text-xl text-[#2ECC71]">₱{transaction.price}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {transaction.status === 'pending' && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          <button className="flex-1 px-4 py-2 bg-[#2ECC71] text-white rounded-lg hover:bg-[#27ae60] transition-colors">
            Confirm Receipt
          </button>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            Contact Seller
          </button>
        </div>
      )}
      {transaction.status === 'completed' && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          <button className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            Buy Again
          </button>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            Leave Review
          </button>
        </div>
      )}
    </div>
  );
}