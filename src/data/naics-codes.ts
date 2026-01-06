export interface NAICSCode {
  code: string;
  title: string;
  level: 2 | 3 | 4 | 5;
  parentCode?: string;
}

export const naicsCodes: NAICSCode[] = [
  // 2-digit codes (Sectors)
  { code: "11", title: "Agriculture, Forestry, Fishing and Hunting", level: 2 },
  { code: "21", title: "Mining, Quarrying, and Oil and Gas Extraction", level: 2 },
  { code: "22", title: "Utilities", level: 2 },
  { code: "23", title: "Construction", level: 2 },
  { code: "31", title: "Manufacturing", level: 2 },
  { code: "32", title: "Manufacturing", level: 2 },
  { code: "33", title: "Manufacturing", level: 2 },
  { code: "42", title: "Wholesale Trade", level: 2 },
  { code: "44", title: "Retail Trade", level: 2 },
  { code: "45", title: "Retail Trade", level: 2 },
  { code: "48", title: "Transportation and Warehousing", level: 2 },
  { code: "49", title: "Transportation and Warehousing", level: 2 },
  { code: "51", title: "Information", level: 2 },
  { code: "52", title: "Finance and Insurance", level: 2 },
  { code: "53", title: "Real Estate and Rental and Leasing", level: 2 },
  { code: "54", title: "Professional, Scientific, and Technical Services", level: 2 },
  { code: "55", title: "Management of Companies and Enterprises", level: 2 },
  { code: "56", title: "Administrative and Support and Waste Management and Remediation Services", level: 2 },
  { code: "61", title: "Educational Services", level: 2 },
  { code: "62", title: "Health Care and Social Assistance", level: 2 },
  { code: "71", title: "Arts, Entertainment, and Recreation", level: 2 },
  { code: "72", title: "Accommodation and Food Services", level: 2 },
  { code: "81", title: "Other Services (except Public Administration)", level: 2 },
  { code: "92", title: "Public Administration", level: 2 },

  // 3-digit codes - Healthcare (62)
  { code: "621", title: "Ambulatory Health Care Services", level: 3, parentCode: "62" },
  { code: "622", title: "Hospitals", level: 3, parentCode: "62" },
  { code: "623", title: "Nursing and Residential Care Facilities", level: 3, parentCode: "62" },
  { code: "624", title: "Social Assistance", level: 3, parentCode: "62" },

  // 4-digit codes - Ambulatory Health Care Services (621)
  { code: "6211", title: "Offices of Physicians", level: 4, parentCode: "621" },
  { code: "6212", title: "Offices of Dentists", level: 4, parentCode: "621" },
  { code: "6213", title: "Offices of Other Health Practitioners", level: 4, parentCode: "621" },
  { code: "6214", title: "Outpatient Care Centers", level: 4, parentCode: "621" },
  { code: "6215", title: "Medical and Diagnostic Laboratories", level: 4, parentCode: "621" },
  { code: "6216", title: "Home Health Care Services", level: 4, parentCode: "621" },
  { code: "6219", title: "Other Ambulatory Health Care Services", level: 4, parentCode: "621" },

  // 5-digit codes - Offices of Physicians (6211)
  { code: "62111", title: "Offices of Physicians (except Mental Health Specialists)", level: 5, parentCode: "6211" },
  { code: "62112", title: "Offices of Physicians, Mental Health Specialists", level: 5, parentCode: "6211" },

  // 5-digit codes - Offices of Dentists (6212)
  { code: "62121", title: "Offices of Dentists", level: 5, parentCode: "6212" },

  // 5-digit codes - Offices of Other Health Practitioners (6213)
  { code: "62131", title: "Offices of Chiropractors", level: 5, parentCode: "6213" },
  { code: "62132", title: "Offices of Optometrists", level: 5, parentCode: "6213" },
  { code: "62133", title: "Offices of Mental Health Practitioners (except Physicians)", level: 5, parentCode: "6213" },
  { code: "62134", title: "Offices of Physical, Occupational and Speech Therapists, and Audiologists", level: 5, parentCode: "6213" },
  { code: "62139", title: "Offices of All Other Health Practitioners", level: 5, parentCode: "6213" },

  // 3-digit codes - Professional Services (54)
  { code: "541", title: "Professional, Scientific, and Technical Services", level: 3, parentCode: "54" },

  // 4-digit codes - Professional Services (541)
  { code: "5411", title: "Legal Services", level: 4, parentCode: "541" },
  { code: "5412", title: "Accounting, Tax Preparation, Bookkeeping, and Payroll Services", level: 4, parentCode: "541" },
  { code: "5413", title: "Architectural, Engineering, and Related Services", level: 4, parentCode: "541" },
  { code: "5414", title: "Specialized Design Services", level: 4, parentCode: "541" },
  { code: "5415", title: "Computer Systems Design and Related Services", level: 4, parentCode: "541" },
  { code: "5416", title: "Management, Scientific, and Technical Consulting Services", level: 4, parentCode: "541" },
  { code: "5417", title: "Scientific Research and Development Services", level: 4, parentCode: "541" },
  { code: "5418", title: "Advertising, Public Relations, and Related Services", level: 4, parentCode: "541" },
  { code: "5419", title: "Other Professional, Scientific, and Technical Services", level: 4, parentCode: "541" },

  // 5-digit codes - Legal Services (5411)
  { code: "54111", title: "Offices of Lawyers", level: 5, parentCode: "5411" },
  { code: "54112", title: "Offices of Notaries", level: 5, parentCode: "5411" },
  { code: "54119", title: "Other Legal Services", level: 5, parentCode: "5411" },

  // 5-digit codes - Accounting Services (5412)
  { code: "54121", title: "Accounting, Tax Preparation, Bookkeeping, and Payroll Services", level: 5, parentCode: "5412" },

  // 3-digit codes - Retail Trade (44-45)
  { code: "441", title: "Motor Vehicle and Parts Dealers", level: 3, parentCode: "44" },
  { code: "442", title: "Furniture and Home Furnishings Stores", level: 3, parentCode: "44" },
  { code: "443", title: "Electronics and Appliance Stores", level: 3, parentCode: "44" },
  { code: "444", title: "Building Material and Garden Equipment and Supplies Dealers", level: 3, parentCode: "44" },
  { code: "445", title: "Food and Beverage Stores", level: 3, parentCode: "44" },
  { code: "446", title: "Health and Personal Care Stores", level: 3, parentCode: "44" },
  { code: "447", title: "Gasoline Stations", level: 3, parentCode: "44" },
  { code: "448", title: "Clothing and Clothing Accessories Stores", level: 3, parentCode: "44" },
  { code: "451", title: "Sporting Goods, Hobby, Musical Instrument, and Book Stores", level: 3, parentCode: "45" },
  { code: "452", title: "General Merchandise Stores", level: 3, parentCode: "45" },
  { code: "453", title: "Miscellaneous Store Retailers", level: 3, parentCode: "45" },
  { code: "454", title: "Nonstore Retailers", level: 3, parentCode: "45" },

  // 4-digit codes - Motor Vehicle and Parts Dealers (441)
  { code: "4411", title: "Automobile Dealers", level: 4, parentCode: "441" },
  { code: "4412", title: "Other Motor Vehicle Dealers", level: 4, parentCode: "441" },
  { code: "4413", title: "Automotive Parts, Accessories, and Tire Stores", level: 4, parentCode: "441" },

  // 5-digit codes - Automobile Dealers (4411)
  { code: "44111", title: "New Car Dealers", level: 5, parentCode: "4411" },
  { code: "44112", title: "Used Car Dealers", level: 5, parentCode: "4411" },

  // 3-digit codes - Accommodation and Food Services (72)
  { code: "721", title: "Accommodation", level: 3, parentCode: "72" },
  { code: "722", title: "Food Services and Drinking Places", level: 3, parentCode: "72" },

  // 4-digit codes - Food Services (722)
  { code: "7221", title: "Full-Service Restaurants", level: 4, parentCode: "722" },
  { code: "7222", title: "Limited-Service Restaurants", level: 4, parentCode: "722" },
  { code: "7223", title: "Special Food Services", level: 4, parentCode: "722" },
  { code: "7224", title: "Drinking Places (Alcoholic Beverages)", level: 4, parentCode: "722" },

  // 5-digit codes - Full-Service Restaurants (7221)
  { code: "72211", title: "Full-Service Restaurants", level: 5, parentCode: "7221" },

  // 5-digit codes - Limited-Service Restaurants (7222)
  { code: "72221", title: "Limited-Service Restaurants", level: 5, parentCode: "7222" },

  // 3-digit codes - Manufacturing (31-33)
  { code: "311", title: "Food Manufacturing", level: 3, parentCode: "31" },
  { code: "312", title: "Beverage and Tobacco Product Manufacturing", level: 3, parentCode: "31" },
  { code: "313", title: "Textile Mills", level: 3, parentCode: "31" },
  { code: "314", title: "Textile Product Mills", level: 3, parentCode: "31" },
  { code: "315", title: "Apparel Manufacturing", level: 3, parentCode: "31" },
  { code: "316", title: "Leather and Allied Product Manufacturing", level: 3, parentCode: "31" },
  { code: "321", title: "Wood Product Manufacturing", level: 3, parentCode: "32" },
  { code: "322", title: "Paper Manufacturing", level: 3, parentCode: "32" },
  { code: "323", title: "Printing and Related Support Activities", level: 3, parentCode: "32" },
  { code: "324", title: "Petroleum and Coal Products Manufacturing", level: 3, parentCode: "32" },
  { code: "325", title: "Chemical Manufacturing", level: 3, parentCode: "32" },
  { code: "326", title: "Plastics and Rubber Products Manufacturing", level: 3, parentCode: "32" },
  { code: "327", title: "Nonmetallic Mineral Product Manufacturing", level: 3, parentCode: "32" },
  { code: "331", title: "Primary Metal Manufacturing", level: 3, parentCode: "33" },
  { code: "332", title: "Fabricated Metal Product Manufacturing", level: 3, parentCode: "33" },
  { code: "333", title: "Machinery Manufacturing", level: 3, parentCode: "33" },
  { code: "334", title: "Computer and Electronic Product Manufacturing", level: 3, parentCode: "33" },
  { code: "335", title: "Electrical Equipment, Appliance, and Component Manufacturing", level: 3, parentCode: "33" },
  { code: "336", title: "Transportation Equipment Manufacturing", level: 3, parentCode: "33" },
  { code: "337", title: "Furniture and Related Product Manufacturing", level: 3, parentCode: "33" },
  { code: "339", title: "Miscellaneous Manufacturing", level: 3, parentCode: "33" },

  // 4-digit codes - Food Manufacturing (311)
  { code: "3111", title: "Animal Food Manufacturing", level: 4, parentCode: "311" },
  { code: "3112", title: "Grain and Oilseed Milling", level: 4, parentCode: "311" },
  { code: "3113", title: "Sugar and Confectionery Product Manufacturing", level: 4, parentCode: "311" },
  { code: "3114", title: "Fruit and Vegetable Preserving and Specialty Food Manufacturing", level: 4, parentCode: "311" },
  { code: "3115", title: "Dairy Product Manufacturing", level: 4, parentCode: "311" },
  { code: "3116", title: "Animal Slaughtering and Processing", level: 4, parentCode: "311" },
  { code: "3117", title: "Seafood Product Preparation and Packaging", level: 4, parentCode: "311" },
  { code: "3118", title: "Bakeries and Tortilla Manufacturing", level: 4, parentCode: "311" },
  { code: "3119", title: "Other Food Manufacturing", level: 4, parentCode: "311" },

  // 5-digit codes - Bakeries (3118)
  { code: "31181", title: "Bread and Bakery Product Manufacturing", level: 5, parentCode: "3118" },
  { code: "31182", title: "Cookie, Cracker, and Pasta Manufacturing", level: 5, parentCode: "3118" },
  { code: "31183", title: "Tortilla Manufacturing", level: 5, parentCode: "3118" },

  // 3-digit codes - Construction (23)
  { code: "236", title: "Construction of Buildings", level: 3, parentCode: "23" },
  { code: "237", title: "Heavy and Civil Engineering Construction", level: 3, parentCode: "23" },
  { code: "238", title: "Specialty Trade Contractors", level: 3, parentCode: "23" },

  // 4-digit codes - Construction of Buildings (236)
  { code: "2361", title: "Residential Building Construction", level: 4, parentCode: "236" },
  { code: "2362", title: "Nonresidential Building Construction", level: 4, parentCode: "236" },

  // 5-digit codes - Residential Building Construction (2361)
  { code: "23611", title: "Residential Building Construction", level: 5, parentCode: "2361" },

  // 5-digit codes - Nonresidential Building Construction (2362)
  { code: "23621", title: "Industrial Building Construction", level: 5, parentCode: "2362" },
  { code: "23622", title: "Commercial and Institutional Building Construction", level: 5, parentCode: "2362" },

  // 3-digit codes - Finance and Insurance (52)
  { code: "521", title: "Monetary Authorities-Central Bank", level: 3, parentCode: "52" },
  { code: "522", title: "Credit Intermediation and Related Activities", level: 3, parentCode: "52" },
  { code: "523", title: "Securities, Commodity Contracts, and Other Financial Investments and Related Activities", level: 3, parentCode: "52" },
  { code: "524", title: "Insurance Carriers and Related Activities", level: 3, parentCode: "52" },
  { code: "525", title: "Funds, Trusts, and Other Financial Vehicles", level: 3, parentCode: "52" },

  // 4-digit codes - Credit Intermediation (522)
  { code: "5221", title: "Depository Credit Intermediation", level: 4, parentCode: "522" },
  { code: "5222", title: "Nondepository Credit Intermediation", level: 4, parentCode: "522" },
  { code: "5223", title: "Activities Related to Credit Intermediation", level: 4, parentCode: "522" },

  // 5-digit codes - Depository Credit Intermediation (5221)
  { code: "52211", title: "Commercial Banking", level: 5, parentCode: "5221" },
  { code: "52212", title: "Savings Institutions", level: 5, parentCode: "5221" },
  { code: "52213", title: "Credit Unions", level: 5, parentCode: "5221" },
  { code: "52219", title: "Other Depository Credit Intermediation", level: 5, parentCode: "5221" },
];

// Helper functions
export const getCodesByLevel = (level: 2 | 3 | 4 | 5): NAICSCode[] => {
  return naicsCodes.filter(code => code.level === level);
};

export const getCodesByParent = (parentCode: string): NAICSCode[] => {
  return naicsCodes.filter(code => code.parentCode === parentCode);
};

export const searchCodes = (query: string, level?: 2 | 3 | 4 | 5): NAICSCode[] => {
  const searchTerm = query.toLowerCase();
  let results = naicsCodes.filter(code => 
    code.title.toLowerCase().includes(searchTerm) || 
    code.code.includes(searchTerm)
  );
  
  if (level) {
    results = results.filter(code => code.level === level);
  }
  
  return results;
};
