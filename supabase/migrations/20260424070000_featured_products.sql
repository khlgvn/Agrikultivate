-- Returns a list of featured products
-- For authenticated users, it could sort by products in their general area or categories they've bought before.
-- For now, it simply randomizes or returns newest to simulate a dynamic feed.
CREATE OR REPLACE FUNCTION public.get_featured_products(p_user_id UUID DEFAULT NULL)
RETURNS SETOF public.products AS $$
BEGIN
  -- Future expansion: if p_user_id is not null, join with orders and rank by previously bought categories
  RETURN QUERY 
  SELECT * FROM public.products 
  ORDER BY random() 
  LIMIT 8;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
