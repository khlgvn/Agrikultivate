# Product and Inventory Management Guide

## Table of Contents

1. [Overview](#overview)
2. [Measurement System](#measurement-system)
3. [Product Management](#product-management)
4. [Inventory Management](#inventory-management)
5. [Shopping & Checkout](#shopping--checkout)
6. [Unit Conversions](#unit-conversions)
7. [Technical Reference](#technical-reference)

---

## Overview

Agrikultivate supports flexible product sales with **custom measurement units**. Sellers can specify products in any unit (kg, liters, pieces, etc.), and buyers can purchase in different units with automatic conversion.

### Key Features

- **Multiple Measurement Types**: Count, Weight, Volume
- **Flexible Unit Selection**: Products can be sold in any supported unit
- **Automatic Conversion**: Buyers can purchase in different units; stock is tracked in a base unit
- **Accurate Stock Management**: All inventory is tracked in a consistent base unit internally
- **Display Flexibility**: Units are shown throughout the UI (e.g., "50 kg", "12 pieces")

---

## Measurement System

### Supported Measurement Types

#### **Count (Pieces)**
Used for countable items without weight/volume conversion.

| Unit | Symbol | Base Factor |
|------|--------|------------|
| Pieces | pcs | 1.0 |
| Box | box | 10 |
| Dozen | dz | 12 |
| Bundle | bundle | 20 |

#### **Weight**
Used for products sold by mass.

| Unit | Symbol | Base Factor |
|------|--------|------------|
| Kilogram | kg | 1.0 |
| Gram | g | 0.001 |
| Milligram | mg | 0.000001 |
| Sack | sack | 50 |

#### **Volume**
Used for liquid or volumetric products.

| Unit | Symbol | Base Factor |
|------|--------|------------|
| Liter | L | 1.0 |
| Milliliter | ml | 0.001 |

### Base Units

The system uses one **base unit** per measurement type for internal storage and calculations:

| Type | Base Unit | Reason |
|------|-----------|--------|
| Count | Pieces | Simple counting reference |
| Weight | Kilogram (kg) | SI standard |
| Volume | Liter (L) | SI standard |

**Why base units matter:**
- All inventory stock is stored in the base unit (e.g., 100 kg, 50 pieces, 10 L)
- Purchases are converted from buyer's selected unit → base unit → order storage
- This ensures accurate stock deduction and prevents rounding errors

---

## Product Management

### Creating a Product

**As a Seller:**

1. Go to **Add Product**
2. Fill in basic details:
   - **Product Name** (e.g., "Organic Rice")
   - **Category**
   - **Description**
   - **Price** (per base unit)
   - **Image**

3. **Select Base Unit**
   - Choose the unit in which this product is naturally sold
   - Examples:
     - Rice: **kg** (customers buy in kilograms)
     - Eggs: **pieces** (customers buy individual eggs or boxes)
     - Honey: **L** (customers buy in liters)

4. **Set Initial Stock**
   - Enter quantity in your chosen base unit
   - Example: If base unit is "kg", enter "100" for 100 kg

5. **Save Product**

**Example:**
- Product: "Premium Coffee Beans"
- Base Unit: **kg**
- Initial Stock: **50** (means 50 kg)
- Price: $8 per kg

### Editing a Product

1. Go to **My Products** → Select product
2. Click **Edit**
3. Update details (name, description, image, price)
4. **Note:** Base unit cannot be changed after creation (to maintain stock consistency)
5. **Update Stock:** Adjust available inventory in the base unit
6. **Save Changes**

### Why Base Unit Matters

- **Consistency:** All stock calculations use the same unit
- **Accuracy:** No conversion errors between sells
- **Simplicity:** Easier to track inventory internally

**Once set, the base unit is locked** to prevent stock confusion. If you need a different unit, create a new product.

---

## Inventory Management

### Stock Tracking

Stock is **always stored and tracked in the base unit**:

```
Product: Flour
Base Unit: kg
Available Stock: 200 (in kg)

User can buy in:
- kg (200 kg available)
- g (200,000 g available)
- sack (4 sacks available, since 1 sack = 50 kg)
```

### Adding Stock (Restocking)

1. Go to **My Products** → Select product
2. Click **Edit**
3. Update the **Available Stock** field with new quantity
4. Save changes

**Example:**
- Current stock: 50 kg
- Add new shipment: 100 kg
- Update stock field to: **150**
- Save

### Viewing Inventory

**As a Seller:**
- Go to **My Products**
- See available stock for each product in its base unit
- View total sales and customer inquiries

**As a Buyer:**
- Product pages show availability in your selected unit
- Stock updates in real-time as items sell

---

## Shopping & Checkout

### How Unit Selection Works

1. **Browse Product**
   - See price (e.g., "$5 per kg")
   - See available stock in selected unit

2. **Select Unit (Optional)**
   - Default shows product's base unit
   - Click dropdown to choose alternative unit:
     - **kg, g, sack** (if weight product)
     - **L, ml** (if volume product)
     - **pcs, box, dozen, bundle** (if count product)

3. **Enter Quantity**
   - Input quantity in your chosen unit
   - Price adjusts automatically
   - Example: 5 boxes of eggs = 50 pieces (if 1 box = 10 pcs)

4. **Add to Cart**
   - Item added with your selected unit
   - You can buy same product in different units (e.g., 2 kg + 1 sack of flour)

### Checkout Process

1. Review cart items with quantities in your selected units
2. At checkout:
   - **All quantities are converted to base units**
   - Stock is reserved in base units
   - Order is created with base unit quantities

**Example:**
```
Shopping Cart:
- 5 kg of Rice (base unit: kg) → 5 kg reserved
- 2 sacks of Rice (base unit: kg) → 100 kg reserved (2 sacks × 50 kg/sack)

Total reserved: 105 kg

If seller had 110 kg available:
✅ Order succeeds
❌ If only 100 kg available, shows insufficient stock
```

---

## Unit Conversions

### How Conversions Work

The system uses a **base unit approach** for conversions:

```
Convert 2 dozen eggs to boxes:

Source → Base → Target
dozen → pieces → box

2 dozen × 12 pieces/dozen = 24 pieces
24 pieces ÷ 10 pieces/box = 2.4 boxes
```

### Conversion Examples

#### **Weight Conversions**
- 1 kg = 1,000 g
- 1 sack = 50 kg
- 500 g = 0.5 kg
- 10 g = 0.01 kg

#### **Volume Conversions**
- 1 L = 1,000 ml
- 500 ml = 0.5 L

#### **Count Conversions**
- 1 dozen = 12 pieces
- 1 box = 10 pieces
- 1 bundle = 20 pieces

### Incompatible Conversions

**You cannot convert between different measurement types:**

| From | To | Result |
|------|-----|--------|
| kg | L | ❌ Invalid (weight → volume) |
| pieces | kg | ❌ Invalid (count → weight) |
| L | pieces | ❌ Invalid (volume → count) |

**The system prevents these errors** by showing "N/A" or disabling invalid conversions.

---

## Technical Reference

### Database Schema

#### Products Table
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY,
  name TEXT,
  description TEXT,
  category TEXT,
  price DECIMAL,
  image_url TEXT,
  base_unit TEXT,           -- e.g., 'kg', 'L', 'pcs'
  available_stock DECIMAL,  -- stored in base_unit
  seller_id UUID,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

#### Cart Items Table
```sql
CREATE TABLE cart_items (
  id UUID PRIMARY KEY,
  cart_id UUID,
  product_id UUID,
  quantity DECIMAL,
  unit TEXT,                -- unit buyer selected
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

#### Order Items Table
```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY,
  order_id UUID,
  product_id UUID,
  quantity DECIMAL,         -- stored in base_unit
  unit_price DECIMAL,
  created_at TIMESTAMP
);
```

### Unit Definitions (src/lib/measurements.ts)

```typescript
// Unit structure
interface Unit {
  id: string;           // e.g., 'kg', 'L'
  label: string;        // e.g., 'Kilogram'
  type: 'count' | 'weight' | 'volume';
  toBase: number;       // conversion factor to base unit
}

// Example units:
const UNITS = {
  // Count
  'pcs': { id: 'pcs', label: 'Pieces', type: 'count', toBase: 1 },
  'dz': { id: 'dz', label: 'Dozen', type: 'count', toBase: 12 },
  'box': { id: 'box', label: 'Box', type: 'count', toBase: 10 },
  
  // Weight
  'kg': { id: 'kg', label: 'Kilogram', type: 'weight', toBase: 1 },
  'g': { id: 'g', label: 'Gram', type: 'weight', toBase: 0.001 },
  'sack': { id: 'sack', label: 'Sack', type: 'weight', toBase: 50 },
  
  // Volume
  'L': { id: 'L', label: 'Liter', type: 'volume', toBase: 1 },
  'ml': { id: 'ml', label: 'Milliliter', type: 'volume', toBase: 0.001 },
};
```

### Conversion Function

```typescript
// src/lib/measurements.ts

/**
 * Convert a quantity from one unit to another
 * @param quantity - amount to convert
 * @param fromUnit - source unit ID (e.g., 'dz')
 * @param toUnit - target unit ID (e.g., 'pcs')
 * @returns converted quantity, or NaN if units are incompatible
 */
export function convert(quantity: number, fromUnit: string, toUnit: string): number {
  if (fromUnit === toUnit) return quantity;
  
  const source = UNITS[fromUnit];
  const target = UNITS[toUnit];
  
  // Only convert within same type
  if (source.type !== target.type) return NaN;
  
  // Convert: source → base (÷ source.toBase) → target (× target.toBase)
  return (quantity * source.toBase) / target.toBase;
}
```

### Key Functions

#### **Get Units of Type**
```typescript
getUnitsOfType(type: 'count' | 'weight' | 'volume'): Unit[]
// Returns all units matching the type
// Example: getUnitsOfType('weight') → [kg, g, mg, sack]
```

#### **Get Unit Type**
```typescript
getUnitType(unitId: string): 'count' | 'weight' | 'volume' | null
// Returns the type of a unit, or null if invalid
// Example: getUnitType('kg') → 'weight'
```

#### **Check Compatibility**
```typescript
areUnitsCompatible(unit1: string, unit2: string): boolean
// Returns true if units can convert between each other
// Example: areUnitsCompatible('kg', 'g') → true
// Example: areUnitsCompatible('kg', 'L') → false
```

### Integration Points

#### **Product Creation** (src/components/AddProductModal.tsx)
- Seller selects `base_unit` in dropdown
- Initial stock saved in that unit
- Stock field labeled with selected unit (e.g., "Stock (kg)")

#### **Product Purchase** (src/components/ProductDetailsPage.tsx)
- Buyer selects `unit` from dropdown
- Display converts: `stock × base_unit.toBase / selected_unit.toBase`
- Quantity input in buyer's selected unit

#### **Cart Item** (src/context/ProductContext.tsx)
- Each item stores selected `unit`
- At checkout, quantity converted to base unit before order creation
- Stock reserved in base unit

#### **Inquiry Modal** (src/components/QuantityInquiryModal.tsx)
- Shows conversion helper: `displayQty(quantity, fromUnit, toUnit)`
- Handles NaN gracefully (shows "N/A" for incompatible types)

---

## Common Workflows

### Workflow 1: Sell Rice in Multiple Units

**Seller Setup:**
1. Create product: "Premium Rice"
2. Set base unit: **kg**
3. Set price: $2 per kg
4. Add stock: 500 kg

**Buyer Experiences:**
- Default: 500 kg available
- Select "g": 500,000 g available
- Select "sack": 10 sacks available (500 kg ÷ 50 kg/sack)

**Purchase Example:**
- Buyer: "Give me 2 sacks"
- Conversion: 2 sacks × 50 kg/sack = 100 kg
- Stock deducted: 100 kg
- Order stored: 100 kg

---

### Workflow 2: Sell Eggs in Boxes and Pieces

**Seller Setup:**
1. Create product: "Farm Fresh Eggs"
2. Set base unit: **pcs** (pieces)
3. Set price: $0.20 per piece
4. Add stock: 1200 pieces

**Buyer Experiences:**
- Default: 1200 pieces available
- Select "box": 120 boxes available (1200 ÷ 10)
- Select "dozen": 100 dozens available (1200 ÷ 12)

**Purchase Example:**
- Buyer 1: "10 pieces" → 10 pieces deducted
- Buyer 2: "5 boxes" → 50 pieces deducted (5 × 10)
- Stock remaining: 1140 pieces

---

### Workflow 3: Sell Honey in Liters and Milliliters

**Seller Setup:**
1. Create product: "Pure Honey"
2. Set base unit: **L** (liter)
3. Set price: $15 per liter
4. Add stock: 50 liters

**Buyer Experiences:**
- Default: 50 L available
- Select "ml": 50,000 ml available
- Price adjusts: $0.015 per ml

**Purchase Example:**
- Buyer: "I'll take 500 ml"
- Conversion: 500 ml = 0.5 L
- Stock deducted: 0.5 L
- Order stored: 0.5 L

---

## Troubleshooting

### Issue: "Stock shows as unavailable even though seller has inventory"

**Cause:** Unit mismatch or incompatible conversion.

**Solution:**
1. Check product's base unit (e.g., kg)
2. Verify stock value is in that unit
3. Ensure selected unit is same type (weight → weight, not weight → volume)

---

### Issue: "Quantity in cart doesn't match order quantity"

**Cause:** This is expected! The cart shows your selected unit, the order stores base units.

**Example:**
- Cart: 2 sacks of flour (base unit: kg)
- Order: 100 kg flour (2 sacks × 50 kg/sack = 100 kg)

This is correct behavior.

---

### Issue: "Cannot select certain units for a product"

**Cause:** Unit is not compatible with product's measurement type.

**Solution:**
- Weight products (kg, g, sack) ↔ can convert between each other
- Volume products (L, ml) ↔ can convert between each other
- Count products (pcs, box, dozen, bundle) ↔ can convert between each other
- **Cannot mix types** (e.g., kg + L, or kg + pieces)

---

## FAQ

**Q: Can I change a product's base unit after creating it?**  
A: No. Base unit is locked to ensure stock consistency. If needed, create a new product with a different base unit.

**Q: What happens if I buy 1 box of eggs but only 5 pieces are available?**  
A: The system shows "insufficient stock" because 1 box = 10 pieces required, but only 5 available.

**Q: Can I sell the same product in multiple base units?**  
A: No, but you can create separate products. Example: "Rice - by Kg" and "Rice - by Sack" with different base units.

**Q: Does the price change per unit?**  
A: Yes, proportionally. If rice is $2/kg and you select sacks (50 kg/sack), the price becomes $100/sack.

**Q: What if I buy 0.5 kg but the product sells in whole pieces?**  
A: Decimals are allowed for weight and volume. For count products with small quantities, decimals may cause issues (can't have 0.5 pieces). Avoid this by sticking to whole numbers for count products.

---

## Summary

The product and inventory management system enables:

✅ **Flexible selling** in any supported unit  
✅ **Accurate stock tracking** with base units  
✅ **Automatic price conversion** based on selected unit  
✅ **Seamless checkout** with unit-to-base-unit conversion  
✅ **Error prevention** through type-safe unit compatibility checks  

By understanding base units and conversions, you can efficiently manage inventory and provide buyers with flexible purchasing options.
