import { format, addDays, addWeeks, getDay, getMonth, getDate, getYear } from "date-fns";

let lastLeadSourceContext = "";

const getRandomLeadSourceContext = () => {
  const options = [
    "downloaded our media kit",
    "visited our advertiser solutions page",
    "expressed interest in iHeart advertising solutions"
  ];
  
  const availableOptions = options.filter(opt => opt !== lastLeadSourceContext);
  const selected = availableOptions[Math.floor(Math.random() * availableOptions.length)];
  lastLeadSourceContext = selected;
  return selected;
};

// US Federal Holidays (approximate - some shift based on observed dates)
const getUSHolidays = (year: number): Date[] => {
  const holidays: Date[] = [];
  
  // New Year's Day - January 1
  holidays.push(new Date(year, 0, 1));
  
  // MLK Day - 3rd Monday of January
  holidays.push(getNthWeekdayOfMonth(year, 0, 1, 3));
  
  // Presidents Day - 3rd Monday of February
  holidays.push(getNthWeekdayOfMonth(year, 1, 1, 3));
  
  // Memorial Day - Last Monday of May
  holidays.push(getLastWeekdayOfMonth(year, 4, 1));
  
  // Independence Day - July 4
  holidays.push(new Date(year, 6, 4));
  
  // Labor Day - 1st Monday of September
  holidays.push(getNthWeekdayOfMonth(year, 8, 1, 1));
  
  // Columbus Day - 2nd Monday of October
  holidays.push(getNthWeekdayOfMonth(year, 9, 1, 2));
  
  // Veterans Day - November 11
  holidays.push(new Date(year, 10, 11));
  
  // Thanksgiving - 4th Thursday of November
  holidays.push(getNthWeekdayOfMonth(year, 10, 4, 4));
  
  // Christmas Day - December 25
  holidays.push(new Date(year, 11, 25));
  
  return holidays;
};

// Get the nth occurrence of a weekday in a month (weekday: 0=Sun, 1=Mon, etc.)
const getNthWeekdayOfMonth = (year: number, month: number, weekday: number, n: number): Date => {
  const firstDay = new Date(year, month, 1);
  const firstWeekday = getDay(firstDay);
  let dayOffset = weekday - firstWeekday;
  if (dayOffset < 0) dayOffset += 7;
  return new Date(year, month, 1 + dayOffset + (n - 1) * 7);
};

// Get the last occurrence of a weekday in a month
const getLastWeekdayOfMonth = (year: number, month: number, weekday: number): Date => {
  const lastDay = new Date(year, month + 1, 0);
  const lastWeekday = getDay(lastDay);
  let dayOffset = lastWeekday - weekday;
  if (dayOffset < 0) dayOffset += 7;
  return new Date(year, month + 1, -dayOffset);
};

// Check if a date is a US holiday
const isUSHoliday = (date: Date): boolean => {
  const year = getYear(date);
  const holidays = getUSHolidays(year);
  const dateStr = format(date, "yyyy-MM-dd");
  return holidays.some(holiday => format(holiday, "yyyy-MM-dd") === dateStr);
};

// Check if a date is a weekend (Saturday = 6, Sunday = 0)
const isWeekend = (date: Date): boolean => {
  const day = getDay(date);
  return day === 0 || day === 6;
};

// Get the next US working day from a given date
const getNextUSWorkingDay = (date: Date): Date => {
  let currentDate = date;
  while (isWeekend(currentDate) || isUSHoliday(currentDate)) {
    currentDate = addDays(currentDate, 1);
  }
  return currentDate;
};

export const getSampleData = (): Record<string, string> => {
  const now = new Date();
  const nextWeek = addWeeks(now, 1);
  const twoMonthsOut = addWeeks(now, 8);
  const followUpDate = getNextUSWorkingDay(addDays(nextWeek, 5));
  const finalReportDate = getNextUSWorkingDay(addDays(twoMonthsOut, 7));
  
  return {
    // Common parameters across all stages
    Company_Name: "Slomin's Security",
    First_Name: "Katie",
    Last_Name: "Smith",
    AE_Name: "Grant Giessinger",
    Title: "Senior VP, Sales Operations",
    Phone: "(555) 123-4567",
    Email: "grant.giessinger@iheartmedia.com",
    
    // Call script parameters
    "Your Name": "Grant Giessinger",
    "Your Company": "iHeart Media",
    "Prospect Name": "Chris",
    "Prospect Full Name": "Chris Vitale",
    Industry: "Home Security",
    
    // Email 1 stage parameters
    Prospect_Name: "Chris",
    Your_Name: "Grant Giessinger",
    
    // Lead Generation stage parameters
    Lead_Source_Context: getRandomLeadSourceContext(),
    Event_Name: "NAB Show 2025",
    Referral_Source: "Marketing Partner",
    Lead_Score: "85",
    Lead_Source: "Website Download",
    
    // Campaign Launch stage parameters
    Campaign_Name: "Holiday Brand Awareness Campaign",
    Channel_Count: "12",
    Launch_Date: format(nextWeek, "EEEE, MMMM do"),
    Start_Date: format(nextWeek, "MMMM d, yyyy"),
    End_Date: format(twoMonthsOut, "MMMM d, yyyy"),
    Station_List: "KISS FM, Z100, Power 105.1",
    Digital_Platforms: "iHeartRadio App, Podcast Network",
    Daypart_Schedule: "Morning Drive (6-10 AM), Afternoon Drive (3-7 PM)",
    Veritone_Spot_Link_1: "https://veritone.com/listen/spot-12345",
    Veritone_Spot_Link_2: "https://veritone.com/listen/spot-12346",
    Performance_Dashboard_Link: "https://dashboard.iheartmedia.com/campaign/holiday-2025",
    Follow_Up_Date: format(followUpDate, "EEEE, MMMM do"),
    Client_Brand_Image: "[Brand Logo]",
    AE_Title: "Senior VP, Sales Operations",
    AE_Phone: "(555) 123-4567",
    AE_Email: "grant.giessinger@iheartmedia.com",
    
    // Mid-Campaign Updates stage parameters
    Weeks_Completed: "4",
    Total_Weeks: "8",
    Days_Remaining: "28",
    Total_Impressions: "2.4M",
    Unique_Reach: "485K",
    Avg_Frequency: "4.9x",
    Store_Visits: "12,847",
    Footfall_Lift: "23",
    Visit_Rate: "2.6",
    Trade_Area_Penetration: "68",
    Peak_Visit_Days: "Thursday-Saturday",
    Competitor_Crossshop: "14",
    Web_Traffic_Lift: "31",
    Direct_Traffic_Increase: "18",
    Avg_Time_On_Site: "3:42",
    Time_On_Site_Change: "22%",
    Top_Performing_Channel: "Morning Drive on KISS FM",
    Top_Channel_Metric: "18% higher engagement than other dayparts",
    Optimization_Insight: "Consider increasing morning allocation for the second half of the flight",
    Recommended_Action: "Based on these strong results, I recommend we add a two-week extension to capitalize on momentum. I'll send over a proposal by Friday.",
    Final_Report_Date: format(finalReportDate, "EEEE, MMMM do"),
    
    // End of Campaign Recap stage parameters
    Market_Count: "8",
    Campaign_Investment: "$125,000",
    Reach_vs_Goal: "112% (exceeded goal by 58K listeners)",
    Total_Store_Visits: "24,593",
    Footfall_Lift_Percentage: "31",
    Cost_Per_Visit: "$5.08",
    Footfall_ROI: "4.2x return on ad spend",
    New_Visitor_Percentage: "67",
    Avg_Dwell_Time: "18 minutes",
    Purchase_Conversion_Rate: "23",
    Web_Traffic_Lift_Percentage: "42",
    Total_New_Sessions: "38,742",
    Engagement_Rate: "64",
    Mobile_Split: "58",
    Desktop_Split: "42",
    Overall_ROI_Statement: "For every dollar invested, your campaign generated $4.20 in measurable customer visits and digital engagement, plus significant brand lift across all measured channels.",
    Case_Study_Download_Link: "https://iheartmedia.com/case-studies/holiday-campaign-2025",
    Next_Campaign_Suggestion: "With the holiday season showing such strong performance, I'd love to discuss an extension into Q1 2026 to maintain this momentum and capture New Year shopping behavior.",
    Next_Quarter: "Q1 2026"
  };
};

export const fillParametersWithSampleData = (text: string, parameters: string[]): string => {
  const sampleData = getSampleData();
  let result = text;
  
  // First, replace explicitly listed parameters
  parameters.forEach(param => {
    const paramName = param.replace(/[{}\[\]]/g, "");
    const sampleValue = sampleData[paramName] || `[${paramName}]`;
    result = result.replace(new RegExp(`\\{\\{${paramName}\\}\\}`, "g"), sampleValue);
    result = result.replace(new RegExp(`\\[${paramName}\\]`, "g"), sampleValue);
  });
  
  // Then, find and replace any remaining {{...}} patterns that match sample data keys
  const remainingParams = result.match(/\{\{([^}]+)\}\}/g);
  if (remainingParams) {
    remainingParams.forEach(match => {
      const paramName = match.replace(/[{}]/g, "");
      if (sampleData[paramName]) {
        result = result.replace(new RegExp(`\\{\\{${paramName}\\}\\}`, "g"), sampleData[paramName]);
      }
    });
  }
  
  return result;
};

// Slomin's Security account info
export const FARMERS_DOG_ACCOUNT = {
  name: "Slomin's Security",
  website: "www.slomins.com",
  industry: "Home Security Services",
  subIndustry: "Residential & Commercial Security Systems",
  contactEmail: "chris@slomins.com",
  contactName: "Chris",
  logoUrl: "https://www.slomins.com/img/Slomins-Logo-New.svg",
};
