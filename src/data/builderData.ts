export type JarSize = 'nho' | 'lon';
export type DrinkOptionId = 'ruou_mo_nho' | 'ruou_mo_lon' | 'tra_hoa_hong';
export type BudgetTierId = '350_500' | '550_800' | '850_1200';

export interface BudgetTier {
  id: BudgetTierId;
  label: string;
  shortLabel: string;
  tagline: string;
  packageOptNote: string;
  minBudget: number;
  maxBudget: number;
  packagePrice: number;
}

export interface PackagingLayout {
  id: string;
  label: string;
  jarSize: JarSize;
  jarCount: number;
  allowedDrinks: DrinkOptionId[];
  drinkRequired: boolean;
}

export interface PackagingItem {
  id: string;
  name: string;
  /** Internal cost used silently for budget cap & total set estimation (never shown per-item) */
  price: number;
  budgetTierId: BudgetTierId;
  capacitySummary: string;
  imageSrc: string;
  layouts: PackagingLayout[];
}

export interface IngredientJar {
  id: string;
  name: string;
  /** Internal jar costs used silently for budget cap & total set estimation */
  priceSmall: number;
  priceLarge: number;
  imageSrc: string;
}

export interface DrinkOption {
  id: DrinkOptionId;
  name: string;
  sizeLabel: string;
  /** Internal drink cost used silently for budget cap & total set estimation */
  price: number;
  imageSrc: string;
  note?: string;
}

export const BUDGET_TIERS: BudgetTier[] = [
  {
    id: '350_500',
    label: '350k – 500k',
    shortLabel: '350 – 500',
    tagline: 'Gọn gàng, tinh tế cho quà tặng số lượng lớn',
    packageOptNote: 'Tối ưu nhất cho ngân sách 350k-500k',
    minBudget: 350000,
    maxBudget: 500000,
    packagePrice: 159000,
  },
  {
    id: '550_800',
    label: '550k – 800k',
    shortLabel: '550 – 800',
    tagline: 'Cân bằng đẳng cấp, đa dạng thức quà sức khỏe',
    packageOptNote: 'Tối ưu nhất cho ngân sách 550k-800k',
    minBudget: 550000,
    maxBudget: 800000,
    packagePrice: 239000,
  },
  {
    id: '850_1200',
    label: '850k – 1.200k',
    shortLabel: '850 – 1200',
    tagline: 'Bề thế, sang trọng biếu tặng đối tác & ban lãnh đạo',
    packageOptNote: 'Tối ưu nhất cho ngân sách 850k-1200k',
    minBudget: 850000,
    maxBudget: 1200000,
    packagePrice: 350000,
  },
];

export const PACKAGING_OPTIONS: PackagingItem[] = [
  // Khung 350k – 500k
  {
    id: 'dang_nep_xua',
    name: 'Dáng Nếp Xưa',
    price: 159000,
    budgetTierId: '350_500',
    capacitySummary: 'Chọn 3 hũ nhỏ',
    imageSrc: '/assets/builder/pkg_nep_xua.jpg',
    layouts: [
      {
        id: 'nep_xua_3',
        label: '3 hũ nhỏ',
        jarSize: 'nho',
        jarCount: 3,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_phu_quy',
    name: 'Dáng Phú Quý',
    price: 159000,
    budgetTierId: '350_500',
    capacitySummary: 'Chọn 3 hũ lớn',
    imageSrc: '/assets/builder/pkg_phu_quy.jpg',
    layouts: [
      {
        id: 'phu_quy_3',
        label: '3 hũ lớn',
        jarSize: 'lon',
        jarCount: 3,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_cat_tuong',
    name: 'Dáng Cát Tường',
    price: 129000,
    budgetTierId: '350_500',
    capacitySummary: 'Chọn 3 hũ nhỏ',
    imageSrc: '/assets/builder/pkg_cat_tuong.jpg',
    layouts: [
      {
        id: 'cat_tuong_3',
        label: '3 hũ nhỏ',
        jarSize: 'nho',
        jarCount: 3,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },

  // Khung 550k – 800k
  {
    id: 'dang_nep_viet',
    name: 'Dáng Nếp Việt',
    price: 199000,
    budgetTierId: '550_800',
    capacitySummary: 'Chọn 3 hũ nhỏ + 1 rượu mơ nhỏ hoặc 4 hũ nhỏ',
    imageSrc: '/assets/builder/pkg_nep_viet.jpg',
    layouts: [
      {
        id: 'nep_viet_3_1',
        label: '3 hũ nhỏ + 1 rượu mơ nhỏ',
        jarSize: 'nho',
        jarCount: 3,
        allowedDrinks: ['ruou_mo_nho'],
        drinkRequired: true,
      },
      {
        id: 'nep_viet_4_0',
        label: '4 hũ nhỏ (không rượu)',
        jarSize: 'nho',
        jarCount: 4,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_gam_xua',
    name: 'Dáng Gấm Xưa',
    price: 239000,
    budgetTierId: '550_800',
    capacitySummary: 'Chọn 4 hũ lớn + 1 trà hoa hồng Tây Tạng',
    imageSrc: '/assets/builder/pkg_gam_xua.jpg',
    layouts: [
      {
        id: 'gam_xua_4_1',
        label: '4 hũ lớn + 1 trà hoa hồng Tây Tạng',
        jarSize: 'lon',
        jarCount: 4,
        allowedDrinks: ['tra_hoa_hong'],
        drinkRequired: true,
      },
    ],
  },
  {
    id: 'dang_gam_hoa',
    name: 'Dáng Gấm Hoa',
    price: 239000,
    budgetTierId: '550_800',
    capacitySummary: 'Chọn 6 hũ lớn',
    imageSrc: '/assets/builder/pkg_gam_hoa.jpg',
    layouts: [
      {
        id: 'gam_hoa_6',
        label: '6 hũ lớn',
        jarSize: 'lon',
        jarCount: 6,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },

  // Khung 850k – 1.200k
  {
    id: 'dang_lua_la',
    name: 'Dáng Lụa Là',
    price: 350000,
    budgetTierId: '850_1200',
    capacitySummary: 'Chọn 6 hũ lớn + 1 rượu mơ lớn hoặc 8 hũ lớn',
    imageSrc: '/assets/builder/pkg_lua_la.jpg',
    layouts: [
      {
        id: 'lua_la_6_1',
        label: '6 hũ lớn + 1 rượu mơ lớn',
        jarSize: 'lon',
        jarCount: 6,
        allowedDrinks: ['ruou_mo_lon'],
        drinkRequired: true,
      },
      {
        id: 'lua_la_8_0',
        label: '8 hũ lớn (không rượu)',
        jarSize: 'lon',
        jarCount: 8,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_gam_lua',
    name: 'Dáng Gấm Lụa',
    price: 450000,
    budgetTierId: '850_1200',
    capacitySummary: 'Chọn 6 hũ lớn + 1 rượu mơ lớn hoặc 8 hũ lớn',
    imageSrc: '/assets/builder/pkg_gam_lua.jpg',
    layouts: [
      {
        id: 'gam_lua_6_1',
        label: '6 hũ lớn + 1 rượu mơ lớn',
        jarSize: 'lon',
        jarCount: 6,
        allowedDrinks: ['ruou_mo_lon'],
        drinkRequired: true,
      },
      {
        id: 'gam_lua_8_0',
        label: '8 hũ lớn (không rượu)',
        jarSize: 'lon',
        jarCount: 8,
        allowedDrinks: [],
        drinkRequired: false,
      },
    ],
  },
  {
    id: 'dang_sac_huong_xuan',
    name: 'Dáng Sắc Hương Xuân',
    price: 320000,
    budgetTierId: '850_1200',
    capacitySummary: 'Chọn 7 hũ nhỏ + 1 rượu mơ lớn',
    imageSrc: '/assets/builder/pkg_sac_huong_xuan.jpg',
    layouts: [
      {
        id: 'sac_huong_xuan_7_1',
        label: '7 hũ nhỏ + 1 rượu mơ lớn',
        jarSize: 'nho',
        jarCount: 7,
        allowedDrinks: ['ruou_mo_lon'],
        drinkRequired: true,
      },
    ],
  },
];

export const INGREDIENT_JARS: IngredientJar[] = [
  {
    id: 'macca',
    name: 'Macca Úc',
    priceSmall: 67000,
    priceLarge: 85000,
    imageSrc: '/assets/builder/ing_macca.jpg',
  },
  {
    id: 'hat_dieu',
    name: 'Hạt điều lụa',
    priceSmall: 103000,
    priceLarge: 121000,
    imageSrc: '/assets/builder/ing_hat_dieu.jpg',
  },
  {
    id: 'kho_ga',
    name: 'Khô gà lá chanh',
    priceSmall: 55000,
    priceLarge: 63000,
    imageSrc: '/assets/builder/ing_kho_ga.jpg',
  },
  {
    id: 'kiwi_say',
    name: 'Kiwi sấy dẻo',
    priceSmall: 63000,
    priceLarge: 54000,
    imageSrc: '/assets/builder/ing_kiwi_say.jpg',
  },
  {
    id: 'mut_gung',
    name: 'Mứt gừng Huế',
    priceSmall: 49000,
    priceLarge: 59000,
    imageSrc: '/assets/builder/ing_mut_gung.jpg',
  },
  {
    id: 'cha_la',
    name: 'Chà là sấy dẻo',
    priceSmall: 56000,
    priceLarge: 49000,
    imageSrc: '/assets/builder/ing_cha_la.jpg',
  },
  {
    id: 'xoai_say',
    name: 'Xoài sấy dẻo',
    priceSmall: 58000,
    priceLarge: 67000,
    imageSrc: '/assets/builder/ing_xoai_say.jpg',
  },
  {
    id: 'hanh_nhan',
    name: 'Hạnh nhân rang bơ',
    priceSmall: 83000,
    priceLarge: 95000,
    imageSrc: '/assets/builder/ing_hanh_nhan.jpg',
  },
  {
    id: 'kho_heo',
    name: 'Khô heo cháy tỏi',
    priceSmall: 67000,
    priceLarge: 85000,
    imageSrc: '/assets/builder/ing_kho_heo.jpg',
  },
  {
    id: 'cherry_say',
    name: 'Cherry sấy dẻo',
    priceSmall: 103000,
    priceLarge: 121000,
    imageSrc: '/assets/builder/ing_cherry_say.jpg',
  },
];

export const DRINK_OPTIONS: Record<DrinkOptionId, DrinkOption> = {
  ruou_mo_nho: {
    id: 'ruou_mo_nho',
    name: 'Rượu mơ má đào',
    sizeLabel: 'Chai nhỏ',
    price: 112000,
    imageSrc: '/assets/builder/ing_ruou_mo.jpg',
  },
  ruou_mo_lon: {
    id: 'ruou_mo_lon',
    name: 'Rượu mơ má đào',
    sizeLabel: 'Chai lớn',
    price: 145000,
    imageSrc: '/assets/builder/ing_ruou_mo.jpg',
  },
  tra_hoa_hong: {
    id: 'tra_hoa_hong',
    name: 'Trà hoa hồng Tây Tạng',
    sizeLabel: 'Riêng cho Dáng Gấm Xưa',
    price: 56000,
    imageSrc: '/assets/builder/ing_tra_hoa_hong.jpg',
    note: 'Chỉ áp dụng với Dáng Gấm Xưa',
  },
};

export function getMinJarPrice(_jarSize: JarSize): number {
  return 49000;
}

export function getJarPrice(jar: IngredientJar, jarSize: JarSize): number {
  return jarSize === 'nho' ? jar.priceSmall : jar.priceLarge;
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export interface DiscountTierRule {
  id: string;
  minQty: number;
  percent: number;
  label: string;
  shortDesc: string;
  earlyBirdOnly?: boolean;
}

export const DISCOUNT_RULES: DiscountTierRule[] = [
  {
    id: 'early_10',
    minQty: 10,
    percent: 5,
    label: 'Từ 10 set (trước 1/1/2027)',
    shortDesc: 'Chiết khấu 5%',
    earlyBirdOnly: true,
  },
  {
    id: 'tier_20',
    minQty: 20,
    percent: 5,
    label: 'Từ 20 set',
    shortDesc: 'Chiết khấu 5%',
  },
  {
    id: 'tier_40',
    minQty: 40,
    percent: 7,
    label: 'Từ 40 set',
    shortDesc: 'Chiết khấu 7%',
  },
  {
    id: 'tier_80',
    minQty: 80,
    percent: 8,
    label: 'Từ 80 set',
    shortDesc: 'Chiết khấu 8%',
  },
  {
    id: 'tier_100',
    minQty: 100,
    percent: 10,
    label: 'Trên 100 set',
    shortDesc: 'Chiết khấu 10%',
  },
];

export interface FreeServiceRule {
  id: 'handwriting' | 'freeship' | 'logo' | 'custom_card';
  minQty: number;
  title: string;
  shortLabel: string;
}

export const FREE_SERVICE_RULES: FreeServiceRule[] = [
  {
    id: 'handwriting',
    minQty: 10,
    title: 'Dịch vụ viết tay',
    shortLabel: 'Viết thiệp tay miễn phí',
  },
  {
    id: 'freeship',
    minQty: 20,
    title: 'Freeship',
    shortLabel: 'Miễn phí giao hàng',
  },
  {
    id: 'logo',
    minQty: 30,
    title: 'Free logo doanh nghiệp',
    shortLabel: 'Miễn phí in logo doanh nghiệp',
  },
  {
    id: 'custom_card',
    minQty: 50,
    title: 'Free in thiệp thiết kế',
    shortLabel: 'Miễn phí in thiệp thiết kế riêng',
  },
];

export interface DiscountTierInfo {
  isBefore2027: boolean;
  activeRuleId: string | null;
  discountPercent: number;
  tierLabel: string;
  nextHigherRule: DiscountTierRule | null;
  freeHandwriting: boolean;
  freeShipping: boolean;
  freeLogo: boolean;
  freeCustomCard: boolean;
  nextFreeService: FreeServiceRule | null;
}

export function getDiscountTier(
  boxQuantity: number,
  nowDate: Date = new Date()
): DiscountTierInfo {
  const safeQty = Math.max(1, Math.floor(boxQuantity));
  const isBefore2027 = nowDate.getTime() < new Date('2027-01-01T00:00:00').getTime();

  let activeRuleId: string | null = null;
  let discountPercent = 0;
  let tierLabel = 'Chưa đạt mốc chiết khấu';

  if (safeQty >= 100) {
    activeRuleId = 'tier_100';
    discountPercent = 10;
    tierLabel = 'Trên 100 set: Chiết khấu 10%';
  } else if (safeQty >= 80) {
    activeRuleId = 'tier_80';
    discountPercent = 8;
    tierLabel = 'Từ 80 set: Chiết khấu 8%';
  } else if (safeQty >= 40) {
    activeRuleId = 'tier_40';
    discountPercent = 7;
    tierLabel = 'Từ 40 set: Chiết khấu 7%';
  } else if (safeQty >= 20) {
    activeRuleId = 'tier_20';
    discountPercent = 5;
    tierLabel = 'Từ 20 set: Chiết khấu 5%';
  } else if (safeQty >= 10 && isBefore2027) {
    activeRuleId = 'early_10';
    discountPercent = 5;
    tierLabel = 'Từ 10 set (trước 1/1/2027): Chiết khấu 5%';
  }

  // Next strictly higher % discount tier to upsell toward
  let nextHigherRule: DiscountTierRule | null = null;
  if (discountPercent === 0) {
    nextHigherRule = isBefore2027 ? DISCOUNT_RULES[0] : DISCOUNT_RULES[1];
  } else if (discountPercent === 5) {
    nextHigherRule = DISCOUNT_RULES[2]; // 40 sets -> 7%
  } else if (discountPercent === 7) {
    nextHigherRule = DISCOUNT_RULES[3]; // 80 sets -> 8%
  } else if (discountPercent === 8) {
    nextHigherRule = DISCOUNT_RULES[4]; // 100+ sets -> 10%
  }

  const nextFreeService = FREE_SERVICE_RULES.find((srv) => safeQty < srv.minQty) ?? null;

  return {
    isBefore2027,
    activeRuleId,
    discountPercent,
    tierLabel,
    nextHigherRule,
    freeHandwriting: safeQty >= 10,
    freeShipping: safeQty >= 20,
    freeLogo: safeQty >= 30,
    freeCustomCard: safeQty >= 50,
    nextFreeService,
  };
}
