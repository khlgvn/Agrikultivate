import { useState, useMemo } from 'react';
import { Star, MessageSquare, Filter, Package, Calendar } from 'lucide-react';
import { getInitials } from './ui/utils';

interface SellerReviewsViewProps {
  reviews: any[];
}

export function SellerReviewsView({ reviews }: SellerReviewsViewProps) {
  const [filterStar, setFilterStar] = useState<number>(0);
  const [filterProduct, setFilterProduct] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  // Compute aggregate stats
  const stats = useMemo(() => {
    if (!reviews.length) return { avg: 0, counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }, total: 0 };
    
    let sum = 0;
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    
    reviews.forEach(r => {
      sum += r.rating;
      if (r.rating >= 1 && r.rating <= 5) {
        counts[r.rating as keyof typeof counts]++;
      }
    });

    return {
      avg: sum / reviews.length,
      counts,
      total: reviews.length
    };
  }, [reviews]);

  // Unique products that have reviews
  const reviewProducts = useMemo(() => {
    const productNames = new Set<string>();
    reviews.forEach(r => {
      if (r.products?.name) productNames.add(r.products.name);
    });
    return Array.from(productNames);
  }, [reviews]);

  // Filtered and sorted reviews
  const filteredReviews = useMemo(() => {
    return reviews
      .filter(r => {
        if (filterStar > 0 && r.rating !== filterStar) return false;
        if (filterProduct !== 'all' && r.products?.name !== filterProduct) return false;
        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.created_at).getTime();
        const timeB = new Date(b.created_at).getTime();
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
      });
  }, [reviews, filterStar, filterProduct, sortOrder]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Stats Card */}
      <div className="bg-white rounded-[28px] border-2 border-[#E8EDE8] p-6 lg:p-8 flex flex-col md:flex-row gap-8 items-center shadow-sm">
        <div className="flex flex-col items-center justify-center shrink-0 w-48 text-center border-b md:border-b-0 md:border-r border-[#E8EDE8] pb-6 md:pb-0 md:pr-8">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#9BAD9B] mb-2">Overall Rating</p>
          <div className="flex items-baseline gap-1">
            <span className="text-5xl font-black text-[#2C3E2E] tracking-tighter">{stats.avg.toFixed(1)}</span>
            <span className="text-xl font-bold text-[#9BAD9B]">/ 5</span>
          </div>
          <div className="flex items-center gap-1 mt-2 mb-1">
            {[1, 2, 3, 4, 5].map(star => (
              <Star
                key={star}
                size={16}
                className={star <= Math.round(stats.avg) ? "fill-[#E8C547] text-[#E8C547]" : "fill-[#F0F7F0] text-[#F0F7F0]"}
              />
            ))}
          </div>
          <p className="text-[#6B7C6E] text-xs font-bold">{stats.total} total reviews</p>
        </div>

        <div className="flex-1 w-full space-y-3">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = stats.counts[star as keyof typeof stats.counts];
            const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-10 shrink-0">
                  <span className="text-[#2C3E2E] text-xs font-black">{star}</span>
                  <Star size={12} className="fill-[#E8C547] text-[#E8C547]" />
                </div>
                <div className="flex-1 h-3 bg-[#F0F7F0] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#E8C547] rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="w-10 text-right shrink-0">
                  <span className="text-[#6B7C6E] text-[10px] font-bold">{count}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border-2 border-[#E8EDE8] p-2 flex flex-col md:flex-row gap-2 shadow-sm">
        <div className="flex items-center gap-2 px-3 shrink-0">
          <Filter size={16} className="text-[#9BAD9B]" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[#6B7C6E]">Filter</span>
        </div>
        
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
          {/* Star Filter */}
          <div className="relative">
            <select
              value={filterStar}
              onChange={e => setFilterStar(Number(e.target.value))}
              className="w-full appearance-none bg-[#F8FBF8] border-2 border-transparent hover:border-[#E8EDE8] focus:border-[#4A7C59] rounded-xl px-4 py-2.5 text-sm font-bold text-[#2C3E2E] outline-none transition-all cursor-pointer"
            >
              <option value={0}>All Ratings</option>
              <option value={5}>5 Stars Only</option>
              <option value={4}>4 Stars Only</option>
              <option value={3}>3 Stars Only</option>
              <option value={2}>2 Stars Only</option>
              <option value={1}>1 Star Only</option>
            </select>
            <Star size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
          </div>

          {/* Product Filter */}
          <div className="relative">
            <select
              value={filterProduct}
              onChange={e => setFilterProduct(e.target.value)}
              className="w-full appearance-none bg-[#F8FBF8] border-2 border-transparent hover:border-[#E8EDE8] focus:border-[#4A7C59] rounded-xl px-4 py-2.5 text-sm font-bold text-[#2C3E2E] outline-none transition-all cursor-pointer truncate pr-10"
            >
              <option value="all">All Products</option>
              {reviewProducts.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <Package size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
          </div>

          {/* Sort Order */}
          <div className="relative">
            <select
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value as any)}
              className="w-full appearance-none bg-[#F8FBF8] border-2 border-transparent hover:border-[#E8EDE8] focus:border-[#4A7C59] rounded-xl px-4 py-2.5 text-sm font-bold text-[#2C3E2E] outline-none transition-all cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
            <Calendar size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="bg-white rounded-[28px] border-2 border-dashed border-[#E8EDE8] p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-[#F0F7F0] rounded-2xl flex items-center justify-center mb-4 text-[#4A7C59]">
              <MessageSquare size={28} />
            </div>
            <h3 className="text-[#2C3E2E] text-lg font-black mb-1">No reviews found</h3>
            <p className="text-[#6B7C6E] text-sm font-bold max-w-sm">
              {reviews.length === 0 
                ? "You haven't received any reviews yet. Keep fulfilling orders to get feedback from buyers!" 
                : "No reviews match your current filters."}
            </p>
            {reviews.length > 0 && (
              <button 
                onClick={() => { setFilterStar(0); setFilterProduct('all'); }}
                className="mt-6 px-6 py-2 bg-[#F8FBF8] border-2 border-[#E8EDE8] rounded-xl text-[#4A7C59] text-xs font-black uppercase tracking-widest hover:border-[#4A7C59] transition-all"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          filteredReviews.map((review) => (
            <div key={review.id} className="bg-white p-6 lg:p-8 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm animate-in slide-in-from-bottom-4 duration-300">
              <div className="flex flex-col sm:flex-row gap-6">
                {/* Reviewer Info */}
                <div className="w-full sm:w-48 shrink-0 flex flex-row sm:flex-col items-center sm:items-start gap-4 sm:gap-2">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#4A7C59] to-[#7FB069] flex items-center justify-center text-white font-black text-lg shrink-0 shadow-md">
                    {getInitials(review.buyer?.name || 'A')}
                  </div>
                  <div>
                    <p className="text-[#2C3E2E] font-black text-sm">{review.buyer?.name || 'Anonymous Buyer'}</p>
                    <p className="text-[#9BAD9B] text-[10px] font-bold uppercase tracking-widest mt-0.5">
                      {new Date(review.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                {/* Review Content */}
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          size={14}
                          className={star <= review.rating ? "fill-[#E8C547] text-[#E8C547]" : "fill-[#F0F7F0] text-[#F0F7F0]"}
                        />
                      ))}
                    </div>
                    {review.products?.name && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F8FBF8] border border-[#E8EDE8] rounded-lg text-[10px] font-bold text-[#6B7C6E]">
                        <Package size={10} />
                        {review.products.name}
                      </div>
                    )}
                  </div>
                  
                  {review.comment ? (
                    <p className="text-[#2C3E2E] text-sm leading-relaxed font-medium">"{review.comment}"</p>
                  ) : (
                    <p className="text-[#9BAD9B] text-sm italic font-medium">No written feedback provided.</p>
                  )}
                  
                  {/* Future Reply Stub */}
                  {/* <div className="pt-4 border-t border-[#F0F7F0] flex justify-end">
                    <button className="text-[10px] font-black uppercase tracking-widest text-[#4A7C59] hover:bg-[#F0F7F0] px-4 py-2 rounded-xl transition-colors">
                      Reply to Buyer
                    </button>
                  </div> */}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
