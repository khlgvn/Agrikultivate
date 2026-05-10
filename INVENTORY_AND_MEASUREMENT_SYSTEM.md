# Inventory & Measurement System Architecture

## Table of Contents

1. [System Overview](#system-overview)
2. [Measurement Types](#measurement-types)
3. [Data Flow](#data-flow)
4. [Seller Workflow](#seller-workflow)
5. [Buyer Workflow](#buyer-workflow)
6. [Database Schema](#database-schema)
7. [Conversion Logic](#conversion-logic)
8. [Technical Implementation](#technical-implementation)
9. [API Reference](#api-reference)

---

## System Overview

The inventory and measurement system enables products to be sold in multiple units with automatic conversion between compatible measurements. All internal stock tracking uses **base units** to ensure consistency and prevent rounding errors.

### Key Principles

- **Type Safety**: Units are grouped by measurement type (Count, Weight, Volume)
- **Base Unit Storage**: All stock tracked internally in one base unit per type
- **Buyer Flexibility**: Customers can purchase in any compatible unit
- **Accurate Conversions**: Bidirectional conversions between compatible units
- **No Cross-Type Mixing**: Can't convert kg ↔ liters or pieces ↔ kg

---

## Measurement Types

### 1. COUNT (Discrete/Countable Items)

**Base Unit:** Pieces (pcs)

| Unit | Symbol | To Base | Example |
|------|--------|---------|---------|
| Pieces | pcs | 1 | Single egg, individual item |
| Box | box | 10 | 10 pieces per box |
| Dozen | doz | 12 | 12 pieces per dozen |
| Bundle | bundle | 5 | 5 pieces per bundle |

**Use Cases:** Eggs, fruits, vegetables (sold individually), flowers, seedlings

**Example Conversions:**
```
12 pieces = 1 dozen
2 boxes = 20 pieces
5 bundles + 2 pieces = 27 pieces
```

---

### 2. WEIGHT

**Base Unit:** Kilogram (kg)

| Unit | Symbol | To Base | Example |
|------|--------|---------|---------|
| Kilogram | kg | 1 | Standard unit |
| Gram | g | 0.001 | 1000 g = 1 kg |
| Milligram | mg | 0.000001 | Very small quantities |
| Sack | sack | 50 | Standard agricultural sack |

**Use Cases:** Grains, flour, rice, vegetables (sold by weight), fertilizer, seeds

**Example Conversions:**
```
100 kg = 2 sacks
500 g = 0.5 kg
1500 mg = 0.0015 kg
3 sacks + 25 kg = 175 kg
```

---

### 3. VOLUME

**Base Unit:** Liter (L)

| Unit | Symbol | To Base | Example |
|------|--------|---------|---------|
| Liter | L | 1 | Standard unit |
| Milliliter | ml | 0.001 | 1000 ml = 1 L |

**Use Cases:** Honey, cooking oil, juice, syrup, liquid fertilizer

**Example Conversions:**
```
1000 ml = 1 L
5 L = 5000 ml
0.5 L = 500 ml
```

---

## Data Flow

### Complete System Flow Diagram

```
┌─────────────────────────────────────────┐
│       SELLER: Create Product            │
│  1. Choose Measurement Type             │
│     [📦 Count | ⚖️ Weight | 💧 Volume] │
│  2. Choose Base Unit (filtered)         │
│  3. Enter Stock Quantity                │
└──────────────┬──────────────────────────┘
               │
               ▼
       ┌───────────────────┐
       │ Database: products│
       │ base_unit: "kg"   │
       │ stock: 100        │
       └───────────┬───────┘
                   │
        ┌──────────┴───────────┐
        ▼                      ▼
   ┌──────────────┐    ┌──────────────────┐
   │ ProductPage  │    │ QuantityInquiry  │
   │  (Browse)    │    │  Modal           │
   └──────┬───────┘    └─────────┬────────┘
          │                      │
      Filter units:          Filter units:
   getCompatible()       getCompatible()
          │                      │
          ▼                      ▼
   Unit dropdown        Unit dropdown
   (kg, g, mg, sack)    (kg, g, mg, sack)
          │                      │
   Select: 1 sack       Send: 5 sacks
   Qty: 1               Qty: 5
          │                      │
          ▼                      ▼
   ┌──────────────┐    ┌──────────────────┐
   │ Add to Cart  │    │ Send Inquiry     │
   │qty=1,unit    │    │ (via chat)       │
   │=sack         │    │                  │
   └──────┬───────┘    └──────────────────┘
          │
          ▼
   ┌──────────────────────┐
   │    Cart              │
   │ [qty: 1, unit:sack] │
   │ [qty: 2, unit:kg]   │
   └──────┬───────────────┘
          │
          ▼
   ┌──────────────────────┐
   │    Checkout          │
   │ Convert all to base: │
   │ 1 sack = 50 kg       │
   │ 2 kg = 2 kg          │
   │ Total: 52 kg         │
   └──────┬───────────────┘
          │
          ▼
   ┌──────────────────────┐
   │  Create Order        │
   │ qty: 52 (in kg)      │
   └──────┬───────────────┘
          │
          ▼
   ┌──────────────────────┐
   │  Deduct Stock        │
   │ 100kg - 52kg = 48kg  │
   └──────────────────────┘
```

---

## Seller Workflow

### Step 1: Create Product

1. Go to **Add Product** modal
2. Fill basic details:
   - Product name (e.g., "Organic Rice")
   - Category
   - Description
   - Images
   - **Price** (per base unit)

### Step 2: Choose Measurement Type

Select ONE measurement type with clear labels:

```
📦 COUNT    - for discrete items (eggs, fruits, boxes)
⚖️ WEIGHT   - for goods sold by mass (rice, flour, seeds)
💧 VOLUME   - for liquid/volumetric products (oil, honey)
```

### Step 3: Choose Base Unit

Dropdown filtered to selected type. Examples:

- **If COUNT selected:** pieces, box, dozen, bundle
- **If WEIGHT selected:** kg, g, mg, sack
- **If VOLUME selected:** L, ml

### Step 4: Enter Stock

Input quantity in chosen base unit:
```
Measurement Type: [⚖️ WEIGHT selected]
Base Unit: [kg ↓]
Stock: [100]
↓
Result: 100 kg stored in database
```

### Step 5: Save

Product created with:
- `base_unit`: "kg"
- `available_stock`: 100
- Type inferred from `base_unit`

### Important Notes

- ✅ **Base unit is locked** after creation (prevents stock confusion)
- ✅ **Type is locked** after creation (immutable)
- ✅ **Edit allows restocking only** (change quantity, not unit)

---

## Product Bundles

### What are Bundles?

Bundles are **pre-defined package quantities** that sellers can create to make purchasing easier for buyers. Instead of letting buyers enter any amount, bundles present quick-select options.

### Bundle Structure

```typescript
interface ProductBundle {
  label: string;        // Display name (e.g., "Small Pack", "Case of 10")
  quantity: number;     // Quantity in bundle
  unit: string;         // Unit (defaults to product's base_unit)
}
```

### Examples

**Rice Product (base_unit: kg):**
```
Bundle 1: "5 kg Bag" → 5 kg
Bundle 2: "20 kg Sack" → 20 kg (or 1 sack if sack = 20 kg)
Bundle 3: "50 kg Bulk" → 50 kg
```

**Eggs Product (base_unit: pieces):**
```
Bundle 1: "Dozen" → 12 pieces
Bundle 2: "Half Crate" → 30 pieces
Bundle 3: "Full Crate" → 60 pieces
```

**Honey Product (base_unit: L):**
```
Bundle 1: "Small Bottle" → 0.5 L
Bundle 2: "Large Bottle" → 1 L
Bundle 3: "Bulk Can" → 5 L
```

### How Bundles Work

#### 1. Seller Creates Bundles (Product Creation)

```
Add Product Modal → Bundles Section
├─ Add Bundle Button
├─ Bundle 1: Label="5kg Bag", Qty=5, Unit="kg"
├─ Bundle 2: Label="Sack", Qty=1, Unit="sack"
└─ Bundle 3: Label="Bulk", Qty=50, Unit="kg"
```

**Optional:** If no bundles added, buyer gets free-form quantity input.

#### 2. Buyer Selects Bundle or Custom

**With Bundles:**
```
Select Quantity:
[5kg Bag] [Sack] [Bulk] [Custom]
   ↓
If "Sack" selected:
  - Quantity: 1
  - Unit: sack
  - Display: "1 sack = 20 kg" (if sack = 20 kg)
```

**Without Bundles:**
```
Select Quantity:
[Custom] (only option)
  ↓
Buyer enters: [50] [kg ↓]
```

#### 3. At Checkout (Same Conversion Process)

Regardless of bundles or custom entry, all quantities convert to base_unit:

```
Bundle 2 selected (1 sack):
- Unit: "sack", Qty: 1
- Convert: 1 sack × 20 kg/sack = 20 kg
- Order stored as: qty: 20 (in kg)
```

### Buyer Experience Benefits

✅ **Faster Purchasing:** Pre-selected popular sizes
✅ **Better Pricing:** Sellers can incentivize bundles
✅ **Clear Options:** No confusion about what to order
✅ **Reduced Cart Abandonment:** Easy one-click selection

### Seller Benefits

✅ **Inventory Control:** Guide buyers to popular sizes
✅ **Flexible Pricing:** Different unit prices for different quantities
✅ **Marketing:** Eye-catching bundle labels ("Limited Time Bundle")
✅ **Flexibility:** Can still offer custom quantities alongside bundles

### Bundle Unit Handling

**Important:** Bundles can have different units than the product's base_unit!

**Example:**
```
Product:
- base_unit: "kg" (weight)
- price: ₱50/kg

Bundle 1:
- label: "Box of Flour"
- quantity: 5
- unit: "box"    ← Different from base_unit!
- Result: 1 box = 5 kg (if box = 5 kg)

Bundle 2:
- label: "5 kg Sack"
- quantity: 5
- unit: "kg"     ← Same as base_unit
- Result: 5 kg
```

**At Checkout:**
```
Bundle 1 selected: 1 box
Convert: 1 box × 5 kg/box = 5 kg ✓

Bundle 2 selected: 5 kg
Convert: 5 kg × 1 = 5 kg ✓
```

### Bundle Validation

Bundles must respect measurement type compatibility:

```
Product base_unit: "kg" (weight type)

✅ Valid Bundle Units:
   - kg, g, mg, sack (all weight type)

❌ Invalid Bundle Units:
   - pieces (count type) ← Can't convert kg ↔ pieces
   - L (volume type) ← Can't convert kg ↔ L
```

**System Behavior:**
- Invalid units are prevented in UI (dropdown filtered)
- If somehow stored invalid, conversion returns NaN (caught as error)

### Database: Bundles Storage

Bundles stored in **products** table:

```sql
CREATE TABLE products (
  -- ... other columns ...
  bundles JSONB DEFAULT '[]',  -- Array of bundle objects
  -- ... other columns ...
);

-- Example data:
{
  "bundles": [
    {
      "label": "5 kg Bag",
      "quantity": 5,
      "unit": "kg"
    },
    {
      "label": "Sack",
      "quantity": 1,
      "unit": "sack"
    }
  ]
}
```

### API: Bundle Handling

#### Cart Item with Bundle

```typescript
interface CartItem {
  product_id: string;
  quantity: number;     // In selected unit (from bundle or input)
  unit: string;         // From bundle or buyer selection
}

// Example: Buyer selected 1 sack bundle
{
  product_id: "rice_123",
  quantity: 1,
  unit: "sack"
}
```

#### At Checkout (Convert Bundle to Base)

```typescript
const product = getProduct(cartItem.product_id)
const baseQuantity = convert(
  cartItem.quantity,
  cartItem.unit,
  product.base_unit
)
// baseQuantity is now in product.base_unit
```

### UI Components Affected

1. **AddProductModal:**
   - Bundle creation form
   - Add/remove bundle buttons
   - Validation (unit compatibility)

2. **ProductDetailsPage / Modal:**
   - Display bundle buttons (if bundles exist)
   - Show quantity in bundle (with conversion)
   - Custom quantity input (if custom selected)

3. **QuantityInquiryModal:**
   - Same bundle display as product details
   - Inquiry message shows selected bundle

---

## Buyer Workflow

### Step 1: Browse Product

Product displays:
```
Product: Premium Rice
Price: ₱50 per kg
Available: 100 kg in stock
```

### Step 2: Select Unit (Optional)

Click unit dropdown. Shows **only compatible units**:

```
Product base_unit: "kg" (weight type)
↓
Available units: [Kilogram (kg), Gram (g), Milligram (mg), Sack (sack)]
              ↑
        Auto-filtered to weight type only
```

**Cannot see:**
- ❌ "Box" (count type)
- ❌ "Liter" (volume type)
- ❌ Any incompatible units

### Step 3: View Converted Quantity

When unit changes, stock display updates:

```
Default (kg):    100 kg available
Select "g":      100,000 g available
Select "sack":   2 sacks available (100 ÷ 50)
Select "mg":     100,000,000 mg available
```

### Step 4: Enter Quantity

```
Unit: [Sack ↓]
Quantity: [2]
↓
Price: ₱2,500 (₱50/kg × 50 kg/sack × 2 sacks)
```

### Step 5: Add to Cart

Cart stores:
```javascript
{
  product_id: "rice_123",
  quantity: 2,
  unit: "sack"      // buyer's chosen unit
}
```

### Step 6: Checkout

At checkout, all quantities converted to base units:

```
CartItems:
- Quantity: 2, Unit: sack
- Base unit: kg, ToBase: 50

Conversion: 2 sacks × 50 kg/sack = 100 kg
↓
OrderItem stored as: quantity: 100 (in kg)
```

---

## Database Schema

### Products Table

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  seller_id UUID NOT NULL,
  
  -- Pricing
  price DECIMAL NOT NULL,      -- ₱ per base_unit
  
  -- Inventory (stored in base_unit)
  base_unit TEXT NOT NULL,     -- 'kg', 'pieces', 'L', etc.
  available_stock DECIMAL NOT NULL,
  
  -- Metadata
  category TEXT,
  description TEXT,
  image TEXT,
  images TEXT[] DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Key Notes:**
- `base_unit`: Stored string (e.g., "kg"), defines both type and unit
- `available_stock`: Always in base_unit (e.g., 100 means 100 kg if base_unit="kg")
- No separate `measurement_type` column (derived from `base_unit`)

### Cart Items Table

```sql
CREATE TABLE cart_items (
  id UUID PRIMARY KEY,
  cart_id UUID NOT NULL,
  product_id UUID NOT NULL,
  
  -- Buyer's selection
  quantity DECIMAL NOT NULL,   -- in buyer's chosen unit
  unit TEXT NOT NULL,          -- 'sack', 'ml', 'box', etc.
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Key Notes:**
- `unit`: Buyer's selected unit (may differ from product's `base_unit`)
- `quantity`: In buyer's chosen unit, NOT base_unit
- Converted to base_unit at checkout

### Order Items Table

```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY,
  order_id UUID NOT NULL,
  product_id UUID NOT NULL,
  
  -- Normalized to base_unit
  quantity DECIMAL NOT NULL,   -- in product's base_unit
  unit_price DECIMAL NOT NULL,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Key Notes:**
- `quantity`: Always in product's `base_unit` (normalized)
- No `unit` column (order stores base units only)
- Clean, consistent representation

### Example Data

```sql
-- Product: Rice sold by kg
INSERT INTO products (name, base_unit, available_stock, price)
VALUES ('Premium Rice', 'kg', 100, 50);

-- Buyer adds to cart: 1 sack
INSERT INTO cart_items (product_id, quantity, unit)
VALUES ('rice_id', 1, 'sack');

-- At checkout, converted and ordered:
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
VALUES ('order_123', 'rice_id', 50, 50);  -- 1 sack = 50 kg
-- Stock deducted: 100 kg - 50 kg = 50 kg
```

---

## Conversion Logic

### Core Algorithm

```typescript
function convert(
  quantity: number,
  fromUnit: string,
  toUnit: string
): number {
  // Step 1: Get unit definitions
  const fromDef = UNITS[fromUnit];
  const toDef = UNITS[toUnit];
  
  // Step 2: Validate existence
  if (!fromDef || !toDef) return NaN;
  
  // Step 3: Check type compatibility
  if (fromDef.type !== toDef.type) return NaN;
  
  // Step 4: Convert to base unit
  const inBase = quantity * fromDef.toBase;
  
  // Step 5: Convert from base to target
  return inBase / toDef.toBase;
}
```

### Example Conversions

**Weight:** Convert 500g to kg
```
fromUnit: "g" (toBase: 0.001)
toUnit: "kg" (toBase: 1)

valueInBase = 500 * 0.001 = 0.5
result = 0.5 / 1 = 0.5 kg ✓
```

**Count:** Convert 3 dozen to pieces
```
fromUnit: "dozen" (toBase: 12)
toUnit: "pieces" (toBase: 1)

valueInBase = 3 * 12 = 36
result = 36 / 1 = 36 pieces ✓
```

**Incompatible:** Try to convert kg to L
```
fromUnit: "kg" (type: weight, toBase: 1)
toUnit: "L" (type: volume, toBase: 1)

fromDef.type !== toDef.type
return NaN ❌ (incompatible)
```

### Conversion Examples Table

| From | To | Quantity | Result |
|------|-----|----------|--------|
| 1 dozen | pieces | 1 | 12 |
| 2 sacks | kg | 2 | 100 |
| 500 ml | L | 500 | 0.5 |
| 2 boxes | dozen | 2 | NaN (incompatible) |
| 1 kg | L | 1 | NaN (incompatible) |

---

## Technical Implementation

### File Structure

```
src/
├── lib/
│   └── measurements.ts          # Unit definitions, conversions
├── components/
│   ├── AddProductModal.tsx       # Seller: create with type selector
│   ├── EditProductModal.tsx      # Seller: edit, type locked
│   ├── ProductDetailsPage.tsx    # Buyer: browse with unit filter
│   ├── ProductDetailsModal.tsx   # Buyer: modal view with unit filter
│   └── QuantityInquiryModal.tsx  # Inquiry with unit filter
└── context/
    └── ProductContext.tsx        # Add to cart, purchase, checkout
```

### Key Functions in measurements.ts

```typescript
// Unit definitions
export const UNITS: Record<string, UnitDef> = { ... }
export const UNIT_OPTIONS: string[] = Object.keys(UNITS)

// Core conversion
export function convert(quantity, fromUnit, toUnit): number

// Helper: Get base unit for a type
export function baseUnitFor(type: UnitType): string

// Helper: Get unit's type
export function unitType(unitId: string): UnitType | null

// Helper: Get display name
export function getUnitDisplay(unitId: string): string

// Helper: Get compatible units (same type)
export function getCompatibleUnits(unitId: string): string[]

// Helper: Get all units of a type
export function getUnitsByType(type: UnitType): string[]
```

### Component Integration

**AddProductModal:**
```typescript
const [measurementType, setMeasurementType] = useState('count')
const [baseUnit, setBaseUnit] = useState('pieces')

// When type changes, auto-select first unit of that type
const unitsForType = getUnitsByType(measurementType)
setBaseUnit(unitsForType[0])

// Dropdown filtered by type
<select>
  {getUnitsByType(measurementType).map(u => (
    <option>{getUnitDisplay(u)}</option>
  ))}
</select>
```

**ProductDetailsPage:**
```typescript
const baseUnit = product.base_unit
const compatibleUnits = getCompatibleUnits(baseUnit)

// Display filtered units
<select>
  {compatibleUnits.map(u => (
    <option>{getUnitDisplay(u)}</option>
  ))}
</select>

// Convert stock for display
const displayStock = convert(product.available_stock, baseUnit, selectedUnit)
```

**ProductContext (Checkout):**
```typescript
// Convert cart items to base units
const preparedItems = cartItems.map(item => {
  const baseQty = convert(item.quantity, item.unit, product.base_unit)
  return { product_id: item.product_id, quantity: baseQty }
})

// Deduct normalized stock
product.available_stock -= baseQty
```

---

## API Reference

### Measurement Library

#### `convert(quantity, fromUnit, toUnit): number`
Converts a quantity from one unit to another.

**Parameters:**
- `quantity` (number): Amount to convert
- `fromUnit` (string): Source unit ID (e.g., 'sack')
- `toUnit` (string): Target unit ID (e.g., 'kg')

**Returns:**
- (number): Converted quantity, or NaN if units incompatible

**Example:**
```typescript
convert(2, 'sack', 'kg')  // → 100
convert(500, 'g', 'kg')   // → 0.5
convert(1, 'kg', 'L')     // → NaN (incompatible)
```

---

#### `getCompatibleUnits(unitId): string[]`
Gets all units compatible with a given unit (same type).

**Parameters:**
- `unitId` (string): Unit ID (e.g., 'kg')

**Returns:**
- (string[]): Array of compatible unit IDs

**Example:**
```typescript
getCompatibleUnits('kg')     // → ['kg', 'g', 'mg', 'sack']
getCompatibleUnits('pieces') // → ['pieces', 'box', 'dozen', 'bundle']
getCompatibleUnits('L')      // → ['L', 'ml']
```

---

#### `getUnitsByType(type): string[]`
Gets all units of a specific measurement type.

**Parameters:**
- `type` ('count' | 'weight' | 'volume'): Measurement type

**Returns:**
- (string[]): Array of unit IDs of that type

**Example:**
```typescript
getUnitsByType('weight')  // → ['kg', 'g', 'mg', 'sack']
getUnitsByType('count')   // → ['pieces', 'box', 'dozen', 'bundle']
getUnitsByType('volume')  // → ['L', 'ml']
```

---

#### `getUnitDisplay(unitId): string`
Gets a human-readable display name for a unit.

**Parameters:**
- `unitId` (string): Unit ID (e.g., 'kg')

**Returns:**
- (string): Display name (e.g., 'Kilogram (kg)')

**Example:**
```typescript
getUnitDisplay('kg')  // → 'Kilogram (kg)'
getUnitDisplay('sack') // → 'Sack (sack)'
getUnitDisplay('ml')  // → 'Milliliter (ml)'
```

---

#### `baseUnitFor(type): string`
Gets the base unit for a measurement type.

**Parameters:**
- `type` ('count' | 'weight' | 'volume'): Measurement type

**Returns:**
- (string): Base unit ID

**Example:**
```typescript
baseUnitFor('count')   // → 'pieces'
baseUnitFor('weight')  // → 'kg'
baseUnitFor('volume')  // → 'L'
```

---

#### `unitType(unitId): UnitType | null`
Gets the measurement type of a unit.

**Parameters:**
- `unitId` (string): Unit ID (e.g., 'kg')

**Returns:**
- (UnitType | null): Type, or null if unit invalid

**Example:**
```typescript
unitType('kg')     // → 'weight'
unitType('sack')   // → 'weight'
unitType('L')      // → 'volume'
unitType('pieces') // → 'count'
unitType('xyz')    // → null
```

---

## Common Workflows

### Workflow: Sell Rice in Multiple Units

**Seller Setup:**
```
Measurement Type: ⚖️ Weight
Base Unit: Kilogram (kg)
Price: ₱50
Stock: 100
```

**Buyer Experiences:**
```
Display: "100 kg in stock, ₱50/kg"
Unit Options: [Kilogram (kg), Gram (g), Milligram (mg), Sack (sack)]
Select: 1 sack
Display: "2 sacks in stock, ₱2,500/sack"
Quantity: 1
```

**Checkout:**
```
CartItem: qty=1, unit="sack"
Converted: 1 sack × 50 kg/sack = 50 kg
OrderItem: qty=50 (in kg)
Stock Deducted: 100 kg - 50 kg = 50 kg ✓
```

---

### Workflow: Sell Eggs by Count

**Seller Setup:**
```
Measurement Type: 📦 Count
Base Unit: Pieces (pcs)
Price: ₱20
Stock: 1200
```

**Buyer Experiences:**
```
Display: "1200 pieces in stock, ₱20 each"
Unit Options: [Pieces (pcs), Box (box), Dozen (dz), Bundle (bundle)]
Select: Box
Display: "120 boxes in stock, ₱200/box"
Quantity: 5
```

**Checkout:**
```
CartItem: qty=5, unit="box"
Converted: 5 boxes × 10 pcs/box = 50 pcs
OrderItem: qty=50 (in pcs)
Stock Deducted: 1200 pcs - 50 pcs = 1150 pcs ✓
```

---

### Workflow: Sell Honey by Volume

**Seller Setup:**
```
Measurement Type: 💧 Volume
Base Unit: Liter (L)
Price: ₱300
Stock: 50
```

**Buyer Experiences:**
```
Display: "50 L in stock, ₱300/L"
Unit Options: [Liter (L), Milliliter (ml)]
Select: ml
Display: "50,000 ml in stock, ₱0.30/ml"
Quantity: 500
```

**Checkout:**
```
CartItem: qty=500, unit="ml"
Converted: 500 ml × 0.001 L/ml = 0.5 L
OrderItem: qty=0.5 (in L)
Stock Deducted: 50 L - 0.5 L = 49.5 L ✓
```

---

## Troubleshooting

### Issue: "Unit dropdown shows incompatible units"

**Cause:** Using wrong helper function
```typescript
// ❌ Wrong: shows all units
{UNIT_OPTIONS.map(u => <option>{u}</option>)}

// ✅ Correct: shows only compatible
{getCompatibleUnits(baseUnit).map(u => <option>{u}</option>)}
```

---

### Issue: "Stock calculation is wrong"

**Cause:** Using cart unit instead of base unit for deduction
```typescript
// ❌ Wrong: deducts in cart unit
stock -= cartItem.quantity

// ✅ Correct: deducts in base unit
const baseQty = convert(cartItem.quantity, cartItem.unit, product.base_unit)
stock -= baseQty
```

---

### Issue: "Conversion returns NaN"

**Cause:** Units are different types
```typescript
convert(100, 'kg', 'L')      // → NaN (weight vs volume)
convert(5, 'pieces', 'kg')   // → NaN (count vs weight)

// ✅ Only convert within same type
convert(100, 'kg', 'g')      // → 100,000 ✓
convert(5, 'pieces', 'box')  // → 0.5 ✓
```

---

## Summary

| Aspect | Implementation | Status |
|--------|----------------|--------|
| Measurement Types | 3 types (count, weight, volume) | ✅ Complete |
| Unit Definitions | 10 units with conversion factors | ✅ Complete |
| Seller UI | Type selector + filtered base unit | 🔄 In Progress |
| Buyer UI | Filtered units, accurate display | ✅ Complete |
| Conversions | Bidirectional, type-safe | ✅ Complete |
| Database Schema | Base unit storage, normalized | ✅ Complete |
| Stock Deduction | Base unit normalization | ✅ Complete |
| Order Storage | Base units, consistent | ✅ Complete |

---

## Next Steps

1. Complete measurement type selector in AddProductModal
2. Add type selector to EditProductModal (locked for existing)
3. Add helpful labels and examples in UI
4. Test cross-type prevention
5. Deploy and monitor for edge cases
