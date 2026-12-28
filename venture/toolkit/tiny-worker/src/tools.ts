/**
 * Synthetic chart of accounts for a made-up bakery ("Corner Loaf Bakery").
 * No real business or customer data is stored here.
 */
export interface AccountCategory {
  code: string;
  name: string;
  type: "expense" | "asset" | "liability" | "equity" | "revenue";
  guidance: string;
}

const BAKERY_CATEGORIES: AccountCategory[] = [
  {
    code: "5100",
    name: "Ingredients & Raw Materials",
    type: "expense",
    guidance: "Flour, yeast, butter, sugar, eggs, milk used to make baked goods.",
  },
  {
    code: "5200",
    name: "Packaging Supplies",
    type: "expense",
    guidance: "Bags, boxes, labels, parchment paper for customer sales.",
  },
  {
    code: "6100",
    name: "Rent & Occupancy",
    type: "expense",
    guidance: "Shop lease payments and building service charges.",
  },
  {
    code: "6200",
    name: "Utilities",
    type: "expense",
    guidance: "Electricity, gas (ovens), water, and internet for the shop.",
  },
  {
    code: "6300",
    name: "Wages & Payroll",
    type: "expense",
    guidance: "Staff salaries, baker wages, and payroll taxes.",
  },
  {
    code: "6400",
    name: "Equipment Repairs & Maintenance",
    type: "expense",
    guidance: "Routine oven servicing, slicer repair, minor maintenance.",
  },
  {
    code: "1500",
    name: "Kitchen Equipment (Fixed Asset)",
    type: "asset",
    guidance: "Capital purchases of ovens, mixers, or display cases above capitalization threshold.",
  },
  {
    code: "3200",
    name: "Owner's Drawings",
    type: "equity",
    guidance: "Personal spending or cash withdrawals by the owner; never a business expense.",
  },
  {
    code: "6500",
    name: "Marketing & Advertising",
    type: "expense",
    guidance: "Flyers, social ads, local sponsorships for the shop.",
  },
  {
    code: "6600",
    name: "Bank & Merchant Fees",
    type: "expense",
    guidance: "Card terminal fees, monthly account fees, transfer charges.",
  },
];

export const LOOKUP_CATEGORIES_TOOL_DEF = {
  name: "lookupCategories",
  description:
    "Returns the synthetic bakery's chart of accounts (codes, names, types, and booking guidance). Optionally filter by keyword.",
  input_schema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Optional keyword to filter categories (e.g., 'flour', 'rent', 'personal').",
      },
    },
  },
};

export function lookupCategories(input: Record<string, unknown>): AccountCategory[] {
  const rawQuery = typeof input.query === "string" ? input.query.trim().toLowerCase() : "";
  if (!rawQuery) {
    return BAKERY_CATEGORIES;
  }
  const matches = BAKERY_CATEGORIES.filter(
    (c) =>
      c.name.toLowerCase().includes(rawQuery) ||
      c.guidance.toLowerCase().includes(rawQuery) ||
      c.code.includes(rawQuery),
  );
  // If keyword matches nothing, return the full chart so the model can still pick accurately.
  return matches.length > 0 ? matches : BAKERY_CATEGORIES;
}
