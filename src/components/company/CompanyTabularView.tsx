import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";

// Card interfaces for the API response
interface CardFeature {
  id: string;
  name: string;
}

interface CardCustomer {
  id: string;
  name: string;
}

interface Card {
  id: string;
  name: string;
  feature: CardFeature;
  customer: CardCustomer;
}
import OrgChartPopup from "@/components/OrgChartPopup";
import Masonry from "react-masonry-css";
import CompanyHeader from "./CompanyHeader";
import CompanyOverviewCard from "../cards/CompanyOverviewCard";
import HistoryCard from "../cards/HistoryCard";
import BrandingCard from "../cards/BrandingCard";
import { HeadquartersCard } from "../cards/HeadquartersCard";
import { OtherOfficesCard } from "../cards/OtherOfficesCard";
import { RecentOrgChangesCard } from "../cards/RecentOrgChangesCard";
import PeopleYouKnowCard from "../cards/PeopleYouKnowCard";
import InfluencersCard from "../cards/InfluencersCard";
import AchievementsCard from "../cards/AchievementsCard";
import { NewsCard } from "../cards/NewsCard";
import IndustryNewsCard from "../cards/IndustryNewsCard";
import { XNewsCard } from "../cards/XNewsCard";
import { LinkedInNewsCard } from "../cards/LinkedInNewsCard";
import { ReputationAnalysisCard } from "../cards/ReputationAnalysisCard";
import { AnnualReportSummaryCard } from "../cards/AnnualReportSummaryCard";
import { CommunityEventsCard } from "../cards/CommunityEventsCard";
import EarningsCallCard from "../cards/EarningsCallCard";
import FinancialDataAnalysisCard from "../cards/FinancialDataAnalysisCard";
import StockPerformanceOverviewCard from "../cards/StockPerformanceOverviewCard";
import CompetitorsCard from "../cards/CompetitorsCard";
import MarketAnalysisCard from "../cards/MarketAnalysisCard";
import BusinessEcosystemCard from "../cards/BusinessEcosystemCard";
import CorporateReportsCard from "../cards/CorporateReportsCard";
import StockInfoCard from "../cards/StockInfoCard";
import StockGraphCard from "../cards/StockGraphCard";
import TickerNewsCard from "../cards/TickerNewsCard";
import FinancialOverviewCard from "../cards/FinancialOverviewCard";
import FundingEventsCard from "../cards/FundingEventsCard";
import TestimonialsCard from "../cards/TestimonialsCard";
import StrategicPrioritiesCard from "../cards/StrategicPrioritiesCard";
import MediaUpdateCard from "../cards/MediaUpdateCard";
import CorporateInfoCard from "../cards/CorporateInfoCard";
import InvestorInfoCard from "../cards/InvestorInfoCard";
import KeyPersonnelCard from "../cards/KeyPersonnelCard";
import KeyPersonaIdentificationCard from "../cards/KeyPersonaIdentificationCard";
import EarningCallTranscriptsCard from "../cards/EarningCallTranscriptsCard";
import IntellectualPropertyCard from "../cards/IntellectualPropertyCard";
import DigitalPresenceCard from "../cards/DigitalPresenceCard";
import { WorkPolicyCard } from "../cards/WorkPolicyCard";
import { MAndACard } from "../cards/MAndACard";
import { RevenueSourcesCard } from "../cards/RevenueSourcesCard";
import { Loader2, Building2 } from "lucide-react";
import { AskViviSimple } from "../askVivi/AskViviSimple";
import { YahooFinanceStockData, YahooFinanceNewsData } from "@/utils/indexedDB";
import ProductsCard from "../cards/ProductsCard";
import ServicesCard from "../cards/ServicesCard";
import TechnographicsCard from "../cards/TechnographicsCard";
import YoyGrowthCard from "../cards/YOYGrowthCard";
import WorkforceCard from "../cards/WorkforceCard";
import WhyDoAnythingCard from "../cards/WhyDoAnythingCard";
import WhyNowCard from "../cards/WhyNowCard";
import WhyUsCard from "../cards/WhyUsCard";
import OrgChartCard from "../cards/OrgChartCard";
import {
  CompanyApiResponse,
  CompanyApiResponseSetB,
  CompanyApiResponseSetC,
  CompanyApiResponseSetD,
  CompanyApiResponseSetE,
  CompanyApiResponseSetF,
  KeyPersonnelResponse,
  PeopleYouKnowResponse,
  Personnel,
} from "@/types";
import PastChampionsCard from "../cards/PastChampionsCard";
import HeatMapCard from "../cards/HeatMapCard";
import LinkedInHiresCard from "../cards/LinkedInHiresCard";
import NetworkIntroCard from "../cards/NetworkIntroCard";
import InvestorIntroCard from "../cards/InvestorIntroCard";
import OrgIntroCard from "../cards/OrgIntroCard";
import PastMeetingsCard from "../cards/PastMeetingsCard";
import { SyncLoader } from "react-spinners";

type Interval = "5m" | "15m" | "30m" | "1h" | "1d" | "1wk" | "1mo" | "3mo";

// Define tab categories
type TabCategory =
  | "all"
  | "corporate intelligence"
  | "financial intelligence"
  | "social intelligence"
  | "industry intelligence"
  | "prospecting intelligence"
  | "sales intelligence"
  | "ask vivi";

// Map tab categories to URL paths
const tabToUrlMap: Record<Exclude<TabCategory, "ask vivi">, string> = {
  all: "overview",
  "corporate intelligence": "corporateIntelligence",
  "financial intelligence": "financialIntelligence",
  "social intelligence": "socialIntelligence",
  "industry intelligence": "industryIntelligence",
  "prospecting intelligence": "prospectingIntelligence",
  "sales intelligence": "salesIntelligence",
};

// Map URL paths to tab categories
const urlToTabMap: Record<string, TabCategory> = {
  overview: "all",
  "ask-vivi": "ask vivi",
  corporateIntelligence: "corporate intelligence",
  financialIntelligence: "financial intelligence",
  socialIntelligence: "social intelligence",
  industryIntelligence: "industry intelligence",
  prospectingIntelligence: "prospecting intelligence",
  salesIntelligence: "sales intelligence",
  "ask vivi": "ask vivi",
};

interface CompanyTabularViewProps {
  orgChartEmbedUrl?: string;
  currentInterval: Interval;
  onIntervalChange: (interval: Interval) => void;
  onToggleDetails: () => void;
  selectedItemName: string | null;
  selectedCompanyDomain: string | null;
  selectedCompanyId: string | null;
  companyApiResponse: CompanyApiResponse | null;
  companyApiResponseB: CompanyApiResponseSetB | null;
  companyApiResponseC: CompanyApiResponseSetC | null;
  companyApiResponseD: CompanyApiResponseSetD | null;
  companyApiResponseE: CompanyApiResponseSetE | null;
  companyApiResponseF: CompanyApiResponseSetF | null;
  stockGraphApiResponse: YahooFinanceStockData | null;
  tickerNewsResponse?: YahooFinanceNewsData | null;
  companyApiResponseKeyPersonnel: KeyPersonnelResponse | null;
  companyApiResponsePeopleYouKnow: PeopleYouKnowResponse | null;
  onAddContact: (person: Personnel) => Promise<void>;
  earningsCallData?: {
    earnings_call_summary: string[];
    financial_data_analysis: string[];
    stock_performance_overview: string[];
  } | null;
  id?: string;
  earnings_call_summary?: string[];
  financial_data_analysis?: string[];
  stock_performance_overview?: string[];
}

export default function CompanyTabularView({
  onToggleDetails,
  companyApiResponse,
  companyApiResponseB,
  companyApiResponseC,
  companyApiResponseD,
  companyApiResponseE,
  companyApiResponseF,
  stockGraphApiResponse,
  tickerNewsResponse,
  companyApiResponseKeyPersonnel,
  companyApiResponsePeopleYouKnow,
  selectedItemName,
  selectedCompanyDomain,
  selectedCompanyId,
  onAddContact,
  currentInterval,
  onIntervalChange,
  orgChartEmbedUrl,
  earningsCallData,
}: CompanyTabularViewProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { companyId } = useParams<{ companyId?: string }>();

  // Extract the current tab from the URL path
  const getTabFromUrl = useCallback((): TabCategory => {
    const pathSegments = location.pathname.split("/");
    const lastSegment = pathSegments[pathSegments.length - 1];
    // Special case for 'ask-vivi' URL segment
    if (lastSegment === "ask-vivi") return "ask vivi";
    return urlToTabMap[lastSegment] || "all";
  }, [location.pathname]);

  const [activeTab, setActiveTab] = useState<TabCategory>(getTabFromUrl());
  const [loading, setLoading] = useState(false);
  const [showOrgChart, setShowOrgChart] = useState(false);
  const [previousCompany, setPreviousCompany] = useState<string | null>(null);
  const [companyCards, setCompanyCards] = useState<Card[]>([]);

  // Prepare data
  const setAData = companyApiResponse?.data;
  const setBData = companyApiResponseB?.data;
  const setCData = companyApiResponseC?.data;
  const setDData = companyApiResponseD?.data;
  const setEData = companyApiResponseE?.data;
  const setFData = companyApiResponseF?.data;
  const keyPersonnelData = companyApiResponseKeyPersonnel?.data;
  const peopleYouKnowData = companyApiResponsePeopleYouKnow?.data;
  const stockGraphData = stockGraphApiResponse;

  // Reset loading state when switching companies or when API responses change
  useEffect(() => {
    console.log(
      "CompanyTabularView - Checking API responses for loading state"
    );

    // Check for minimum required data to show content
    // Only require the basic company info to show content, don't block on all APIs
    const hasMinimumRequiredData = companyApiResponse !== null;

    if (activeTab === "all") {
      // For 'All' tab, only require the minimum data to proceed
      // Log which APIs have loaded for debugging
      console.log("API loading status:", {
        companyApiResponse: !!companyApiResponse,
        companyApiResponseB: !!companyApiResponseB,
        companyApiResponseC: !!companyApiResponseC,
        companyApiResponseD: !!companyApiResponseD,
        companyApiResponseE: !!companyApiResponseE,
        companyApiResponseF: !!companyApiResponseF,
        keyPersonnel: !!companyApiResponseKeyPersonnel,
        peopleYouKnow: !!companyApiResponsePeopleYouKnow,
        stockGraph: !!stockGraphApiResponse,
      });

      // If we have the minimum required data, check if it's for the correct company
      if (hasMinimumRequiredData) {
        const companyName = companyApiResponse?.data.company_overview.name || '';
        const isCorrectCompany = selectedItemName && companyName.toLowerCase().includes(selectedItemName.toLowerCase());
        
        console.log("111");
        console.log("selectedItemName:", selectedItemName);
        console.log("company name from API:", companyName);
        console.log("isCorrectCompany:", isCorrectCompany);
        
        if (isCorrectCompany) {
          console.log("CompanyTabularView - Correct company data loaded, showing content");
          setLoading(false);
        } else {
          console.log("CompanyTabularView - Data loaded but not for the selected company, keeping loading state");
          setLoading(true);
        }
      } else {
        console.log("CompanyTabularView - Waiting for minimum required data");
        setLoading(true);
      }
    } else {
      // For other tabs, use a short loading state
      setLoading(true);
      const timer = setTimeout(() => {
        if (hasMinimumRequiredData) {
          const companyName = companyApiResponse?.data.company_overview.name || '';
          const isCorrectCompany = selectedItemName && companyName.toLowerCase().includes(selectedItemName.toLowerCase());
          
          console.log("112");
          console.log("selectedItemName:", selectedItemName);
          console.log("company name from API:", companyName);
          console.log("isCorrectCompany:", isCorrectCompany);
          
          if (isCorrectCompany) {
            console.log("CompanyTabularView - Correct company data loaded for tab, showing content");
            setLoading(false);
          }
        }
      }, 300); // Reduced from 500ms to 300ms for faster response
      return () => clearTimeout(timer);
    }
  }, [
    activeTab,
    companyApiResponse,
    companyApiResponseB,
    companyApiResponseC,
    companyApiResponseD,
    companyApiResponseE,
    companyApiResponseF,
    companyApiResponseKeyPersonnel,
    companyApiResponsePeopleYouKnow,
    stockGraphApiResponse,
  ]);

  // Listen for URL changes and update the active tab accordingly
  useEffect(() => {
    const tabFromUrl = getTabFromUrl();
    if (activeTab !== tabFromUrl) {
      setActiveTab(tabFromUrl);
    }
  }, [location.pathname, getTabFromUrl]);

  // Load cards from localStorage and filter for Companies feature
  useEffect(() => {
    const storedCards = localStorage.getItem("askViviCards");
    if (storedCards) {
      const cards: Card[] = JSON.parse(storedCards);
      const filteredCards = cards.filter(
        (card) => card.feature && card.feature.name === "Companies"
      );
      setCompanyCards(filteredCards);
      console.log("Filtered Company cards:", filteredCards);
    } else {
      // If no cards are found in localStorage, initialize with empty array
      setCompanyCards([]);
    }
  }, []);

  // Function to check if a tab exists in stored cards
  const isTabAvailable = useCallback((tab: string) => {
    const storedCards = localStorage.getItem("askViviCards");
    if (!storedCards) return true; // Default to showing tab if no stored cards

    const parsedCards = JSON.parse(storedCards);
    return parsedCards.some(
      (viewType) =>
        viewType.id === "00000000-0000-0000-0000-000000000000" &&
        viewType.name?.toLowerCase() === tab.toLowerCase()
    );
  }, []);

  // This effect is no longer needed as loading state is now handled in the first effect

  // Define cards for each category

  const getCorporateIntelligenceCards = () => {
    return [
      companyCards &&
        companyCards.some((card) => card.name === "Company Overview") &&
        setAData?.company_overview && (
          <CompanyOverviewCard
            key="company-overview"
            data={setAData.company_overview}
          />
        ),
      // History card - if it exists in the API
      companyCards &&
        companyCards.some((card) => card.name === "History & Timeline") &&
        setAData?.history_future_outlook && (
          <HistoryCard key="history" data={setAData.history_future_outlook} />
        ),

      companyCards &&
        companyCards.some((card) => card.name === "Workforce Overview") &&
        setAData &&
        setAData.workforce_overview && (
          <WorkforceCard key="workforce" data={setAData.workforce_overview} />
        ),

      // Add Past Meetings card to corporate intelligence section for visibility

      // <PastMeetingsCard
      //   key="past-meetings-corporate"
      //   domain={selectedCompanyDomain || ""}
      // />,

      companyCards &&
        companyCards.some((card) => card.name === "Branding and Operations") &&
        setAData?.branding_operations && (
          <BrandingCard key="branding" data={setAData.branding_operations} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Headquarters") &&
        setAData?.branding_operations?.headquarters && (
          <HeadquartersCard
            key="headquarters"
            headquarters={setAData.branding_operations?.headquarters}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Other Offices") &&
        setAData?.branding_operations?.other_locations && (
          <OtherOfficesCard
            key="other-offices"
            otherLocations={setAData.branding_operations?.other_locations}
          />
        ),

      companyCards &&
        companyCards.some(
          (card) => card.name === "ELT (Executive Leadership Team)"
        ) &&
        keyPersonnelData?.personnel && (
          <KeyPersonnelCard
            key="personnel"
            data={keyPersonnelData.personnel}
            onAddContact={onAddContact}
          />
        ),

      companyCards &&
        companyCards.some((card) => card.name === "Company Wide Priorities") &&
        setDData &&
        setDData.corporate_info && (
          <CorporateInfoCard
            key="corporate-info"
            data={setDData.corporate_info}
          />
        ),

      companyCards &&
        companyCards.some((card) => card.name === "Work Policy") &&
        setEData?.work_policy && (
          <WorkPolicyCard key="work-policy" policy={setEData.work_policy} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Revenue Sources") &&
        setFData?.revenue_sources && (
          <RevenueSourcesCard
            key="revenue-sources"
            data={setFData.revenue_sources}
          />
        ),

      companyCards &&
        companyCards.some((card) => card.name === "Products") &&
        setBData?.products && (
          <ProductsCard key="products" data={setBData.products} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Services") &&
        setBData?.services && (
          <ServicesCard key="services" data={setBData.services} />
        ),

      companyCards &&
        companyCards.some((card) => card.name === "Tech stack") &&
        setBData?.technographics && (
          <TechnographicsCard
            key="technographics"
            data={setBData.technographics}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Partners") &&
        setCData?.business_ecosystem && (
          <BusinessEcosystemCard
            key="ecosystem"
            data={setCData.business_ecosystem}
          />
        ),
    ].filter(Boolean);
  };

  const getFinancialIntelligenceCards = () => {
    console.log("Earnings call data in CompanyTabularView:", earningsCallData);
    return [
      companyCards &&
        companyCards.some((card) => card.name === "Stock Price") &&
        stockGraphData &&
        setAData?.is_public && (
          <StockGraphCard key="stock-graph" stockData={stockGraphData} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Stock News") &&
        tickerNewsResponse &&
        setAData?.is_public && (
          <TickerNewsCard
            key="ticker-news"
            data={tickerNewsResponse as YahooFinanceNewsData}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Earnings Call Insights") &&
        setAData?.is_public && (
          <EarningsCallCard
            key="earnings-call"
            data={earningsCallData?.earnings_call_summary}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Financial Data Analysis") &&
        setAData?.is_public &&
        earningsCallData?.financial_data_analysis && (
          <FinancialDataAnalysisCard
            key="financial-data-analysis"
            data={earningsCallData.financial_data_analysis}
          />
        ),
      companyCards &&
        companyCards.some(
          (card) => card.name === "Stock Performance Overview"
        ) &&
        setAData?.is_public &&
        earningsCallData?.stock_performance_overview && (
          <StockPerformanceOverviewCard
            key="stock-performance-overview"
            data={earningsCallData.stock_performance_overview}
          />
        ),
      // setAData?.is_public && <EarningCallTranscriptsCard key="earning-calls" />,
      companyCards &&
        companyCards.some((card) => card.name === "Stock Information") &&
        setDData &&
        setDData.stock_info && (
          <StockInfoCard key="stock-info" data={setDData.stock_info} />
        ),
      companyCards &&
        companyCards.some(
          (card) => card.name === "Summary of Annual Reports"
        ) &&
        setEData?.annual_report_summary && (
          <AnnualReportSummaryCard
            key="annual-report"
            data={setEData.annual_report_summary}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "10-Ks") &&
        setCData?.corporate_reports &&
        setAData?.is_public && (
          <CorporateReportsCard
            key="reports"
            data={setCData.corporate_reports}
          />
        ),
      companyCards &&
        companyCards.some(
          (card) => card.name === "Industry awards and recognition"
        ) &&
        setAData?.achievements_recognition && (
          <AchievementsCard
            key="achievements"
            data={setAData.achievements_recognition}
          />
        ),
      companyCards &&
        companyCards.some(
          (card) => card.name === "CEO Outlook/Strategic plans"
        ) &&
        setFData &&
        setFData.priority && (
          <StrategicPrioritiesCard
            key="strategic-priorities"
            data={setFData.priority}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "YOY Growth") &&
        setAData?.company_overview && <YoyGrowthCard key="yoy-growth" />,
      companyCards &&
        companyCards.some((card) => card.name === "M&A") &&
        setEData?.m_and_a && <MAndACard key="ma" data={setEData.m_and_a} />,
    ].filter(Boolean);
  };

  const getPersonnelCards = () => {
    return [
      companyCards &&
        companyCards.some(
          (card) => card.name === "Key Persona Identification"
        ) && <KeyPersonaIdentificationCard key="key-persona" />,
      companyCards &&
        companyCards.some(
          (card) => card.name === "Recent Organizational Changes"
        ) &&
        setEData?.recent_org_changes && (
          <RecentOrgChangesCard
            key="changes"
            changes={setEData.recent_org_changes}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "People you know") &&
        peopleYouKnowData?.contacts && (
          <PeopleYouKnowCard
            key="people-you-know"
            data={peopleYouKnowData.contacts}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "ORGANIZATIONAL CHART") && (
          <OrgChartCard key="org-chart-api" domain={selectedCompanyDomain} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Past Champions") && (
          <PastChampionsCard key="past-champions" />
        ),
      companyCards && companyCards.some((card) => card.name === "Heat Map") && (
        <HeatMapCard key="heat-map" />
      ),
      companyCards &&
        companyCards.some((card) => card.name === "Network Introductions") && (
          <NetworkIntroCard key="network-intro" />
        ),
      companyCards &&
        companyCards.some(
          (card) => card.name === "Current Org Introductions"
        ) && <OrgIntroCard key="org-intro" />,
      companyCards &&
        companyCards.some((card) => card.name === "Investor Introductions") && (
          <InvestorIntroCard key="investor-intro" />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "LinkedIn New Hires") && (
          <LinkedInHiresCard key="linkedin-hires" />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Organization Chart") &&
        orgChartEmbedUrl && (
          <div
            key="org-chart"
            className="bg-teams rounded-lg shadow-md p-4 border border-teams-divider"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center">
                Organization Chart
              </h2>
              <div
                onClick={() => setShowOrgChart(true)}
                className="flex items-center gap-2 text-teams-link hover:text-teams-link-hover cursor-pointer transition-colors"
              >
                <span className="text-sm text-muted-foreground mb-1">
                  View Chart
                </span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </div>
            </div>
          </div>
        ),
    ].filter(Boolean);
  };

  const getSocialCards = () => {
    return [
      companyCards &&
        companyCards.some((card) => card.name === "Digital Presence") &&
        setBData?.digital_presence && (
          <DigitalPresenceCard key="digital" data={setBData.digital_presence} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "News") &&
        (setCData?.company_news || setCData?.industry_news) && (
          <NewsCard
            key="news"
            companyNews={setCData?.company_news || []}
            industryNews={setCData?.industry_news || []}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "X (Twitter) News") &&
        setCData?.x_news &&
        setCData.x_news.length > 0 &&
        setCData.x_news[0].news_title !== "" && (
          <XNewsCard key="x-news" data={setCData.x_news} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Media Updates") &&
        setBData &&
        setBData.media_update && (
          <MediaUpdateCard key="media" data={setBData.media_update} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "LinkedIn News") &&
        setCData?.linkedin_news &&
        setCData.linkedin_news.length > 0 &&
        setCData.linkedin_news[0].news_title !== "" && (
          <LinkedInNewsCard key="linkedin-news" data={setCData.linkedin_news} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Community Events") &&
        setEData?.community_events &&
        setEData.community_events.length > 0 && (
          <CommunityEventsCard
            key="community-events"
            events={setEData.community_events}
          />
        ),
    ].filter(Boolean);
  };

  const getSalesIntelligenceCards = () => {
    return [
      companyCards &&
        companyCards.some((card) => card.name === "Why Do Anything?") && (
          <WhyDoAnythingCard key="why-do-anything" />
        ),
      companyCards && companyCards.some((card) => card.name === "Why Now?") && (
        <WhyNowCard key="why-now" />
      ),
      companyCards && companyCards.some((card) => card.name === "Why Us?") && (
        <WhyUsCard key="why-us" />
      ),
      companyCards &&
        companyCards.some((card) => card.name === "Past Meetings") && (
          <PastMeetingsCard
            key="past-meetings"
            domain={selectedCompanyDomain}
          />
        ),
    ].filter(Boolean);
  };

  const getIndustryLandscapeCards = () => {
    return [
      companyCards &&
        companyCards.some((card) => card.name === "Industry insights") &&
        setCData?.market_analysis &&
        (setCData.market_analysis.target_market !== "" ||
         setCData.market_analysis.industry_reports_research !== "" ||
         setCData.market_analysis.citations.length > 0 ||
         setCData.market_analysis.market_challenges !== "" || 
        setCData.market_analysis.market_opportunities !== "" || 
        setCData.market_analysis.market_share_analysis !== "") && (
          <MarketAnalysisCard key="market" data={setCData.market_analysis} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Competitors") &&
        setCData?.competitors && (
          <CompetitorsCard key="competitors" data={setCData.competitors} />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Reputation Analysis") &&
        setCData?.reputation_analysis &&
        (setCData.reputation_analysis.google_reviews.length > 0 ||
          setCData.reputation_analysis.analyst_ratings !== "" ||
          setCData.reputation_analysis.forecasts !== "" ||
          setCData.reputation_analysis.glassdoor_reviews.length > 0 ||
          setCData.reputation_analysis.g2_reviews.length > 0) && (
          <ReputationAnalysisCard
            key="reputation"
            data={setCData.reputation_analysis}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Customer Testimonials") &&
        setBData?.customer_insights && (
          <TestimonialsCard
            key="testimonials"
            data={setBData.customer_insights}
          />
        ),
      companyCards &&
        companyCards.some((card) => card.name === "Key Influencers") &&
        setFData?.influencers &&
        setFData.influencers.length > 0 &&
        setFData.influencers[0].name !== "" && (
          <InfluencersCard key="influencers" data={setFData.influencers} />
        ),
    ].filter(Boolean);
  };

  // Get all cards
  const getAllCards = () => {
    return [
      ...getCorporateIntelligenceCards(),
      ...getFinancialIntelligenceCards(),
      ...getPersonnelCards(),
      ...getSocialCards(),
      ...getIndustryLandscapeCards(),
      ...getSalesIntelligenceCards(),
    ];
  };

  // Get cards based on active tab
  const getActiveTabCards = () => {
    console.log("Active tab:", activeTab);
    let cards;
    switch (activeTab) {
      case "corporate intelligence":
        cards = getCorporateIntelligenceCards();
        console.log("Corporate intelligence cards:", cards.length);
        return cards;
      case "financial intelligence":
        cards = getFinancialIntelligenceCards();
        console.log("Financial intelligence cards:", cards.length);
        console.log("Financial intelligence cards content:", cards);
        return cards;
      case "industry intelligence":
        return getIndustryLandscapeCards();
      case "prospecting intelligence":
        return getPersonnelCards();
      case "social intelligence":
        return getSocialCards();
      case "sales intelligence":
        return getSalesIntelligenceCards();
      case "ask vivi":
        // This tab is handled separately in the render method
        return [];
      case "all":
      default:
        return getAllCards();
    }
  };

  // Show empty state if no company is selected
  if (!selectedItemName) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <CompanyHeader title="No Company Selected" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8">
            <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground max-w-md">
              Select a company from the list to view its details.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <CompanyHeader
        title={selectedItemName}
        onToggleDetails={onToggleDetails}
      />

      {/* Tabs with styling similar to the screenshot */}
      <div className="flex px-4 pt-2 bg-teams-background border-b border-teams-divider overflow-x-auto">
        {[
          "all",
          "corporate intelligence",
          "financial intelligence",
          "social intelligence",
          "industry intelligence",
          "prospecting intelligence",
          "sales intelligence",
          "ask vivi",
        ]
          .filter(Boolean)
          .filter((tab) => isTabAvailable(tab))
          .map((tab) => (
            <button
              key={tab}
              className={`
              px-6 py-2 font-medium text-sm relative overflow-hidden
              transition-all duration-300 ease-in-out rounded-t-lg
              ${
                activeTab === tab
                  ? "text-white bg-black/80 font-semibold"
                  : "text-teams-foreground hover:text-white hover:bg-black/50"
              }
              focus:outline-none focus:ring-0 mx-1 first:ml-0 last:mr-0
            `}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const newTab = tab as TabCategory;
                setActiveTab(newTab);
                // Update the URL based on the selected tab
                if (companyId) {
                  // Special handling for 'ask vivi' tab since it's not in tabToUrlMap
                  const pathSegment =
                    tab === "ask vivi" ? "ask-vivi" : tabToUrlMap[newTab];
                  navigate(`/a/${companyId}/${pathSegment}`);
                }
              }}
            >
              {/* Tab text with scale animation on active */}
              <span
                className={`
                relative z-10 capitalize block transition-transform duration-200
                ${activeTab === tab ? "transform scale-105" : ""}
              `}
              >
                {tab}
              </span>

              {/* Subtle glow effect for active tab */}
              {activeTab === tab && (
                <span className="absolute inset-0 bg-black/20 opacity-50 animate-pulse-subtle" />
              )}

              {/* Ripple effect on click */}
              <span
                className={`
                absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                w-0 h-0 rounded-full bg-white opacity-20
                ${activeTab === tab ? "animate-ripple" : ""}
              `}
              />
            </button>
          ))}
      </div>

      {/* Loading Banner */}
      {loading && (
        <div className="w-full bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-[2000px] mx-auto px-6 py-2 text-center">
            <div className="flex items-center justify-center space-x-2 text-sm text-gray-700 dark:text-gray-300">
              <div className="h-2 w-2 rounded-full bg-blue-500 dark:bg-blue-400 animate-ping" />
              <span>Loading {selectedItemName || "company"} data...</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4">
        <div
          className="transition-opacity duration-300 ease-in-out"
          style={{ opacity: loading ? 0.5 : 1 }}
        >
          {loading ? (
            <div className="h-full flex items-center justify-center min-h-[300px]">
              <div className="flex flex-col items-center gap-4 p-6 bg-teams-bg-secondary/50 rounded-lg">
                <SyncLoader color="#4F46E5" size={10} margin={4} />
                <div className="text-center space-y-2">
                  <p className="text-teams-foreground font-medium text-lg">
                    Loading {selectedItemName || "Company"} Data
                  </p>
                  <p className="text-teams-foreground/70 text-sm animate-pulse">
                    {
                      [
                        "Gathering insights",
                        "Analyzing data",
                        "Preparing information",
                        "Almost there",
                      ][Math.floor((Date.now() / 1000) % 4)]
                    }
                    ...
                  </p>
                </div>
              </div>
            </div>
          ) : activeTab === "ask vivi" ? (
            <div className="w-full h-[calc(100vh-180px)] flex flex-col">
              <div className="h-full">
                <AskViviSimple
                  companyName={selectedItemName || undefined}
                  companyDomain={selectedCompanyDomain || undefined}
                  companyId={selectedCompanyId || undefined}
                />
              </div>
            </div>
          ) : (
            <Masonry
              breakpointCols={{
                default: 3,
                1600: 3,
                1200: 2,
                700: 1,
              }}
              className="flex w-auto -ml-4 masonry-grid"
              columnClassName="pl-4 masonry-grid_column"
            >
              {getActiveTabCards()}
            </Masonry>
          )}
        </div>
      </div>

      <style>{`
        .masonry-grid {
          display: flex;
          width: auto;
        }
        .masonry-grid_column {
          background-clip: padding-box;
        }
        .masonry-grid_column > div {
          margin-bottom: 16px;
        }
      `}</style>

      {showOrgChart && orgChartEmbedUrl && (
        <OrgChartPopup
          embedUrl={orgChartEmbedUrl}
          onClose={() => setShowOrgChart(false)}
        />
      )}
    </div>
  );
}
