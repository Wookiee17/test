import { useState, useEffect } from "react";
import { trackEvent } from "@/utils/analytics";
import OrgChartPopup from "@/components/OrgChartPopup";
import ChatHeader from "../ChatHeader";
import MessageList from "../MessageList";
import MessageInput from "../MessageInput";
import { GoLang_API_BASE_URL } from "@/lib/utils";
import Masonry from "react-masonry-css";
import CompanyOverviewCard from "@/components/cards/CompanyOverviewCard";
import HistoryCard from "@/components/cards/HistoryCard";
import BrandingCard from "@/components/cards/BrandingCard";
import { HeadquartersCard } from "@/components/cards/HeadquartersCard";
import { OtherOfficesCard } from "@/components/cards/OtherOfficesCard";
import EarningsCallCard from "@/components/cards/EarningsCallCard";
import YoyGrowthCard from "@/components/cards/YOYGrowthCard";
import CompetitorFinanceCard from "@/components/cards/CompetitorFinanceCard";
import LinkedInHiresCard from "@/components/cards/LinkedInHiresCard";
import NetworkIntroCard from "@/components/cards/NetworkIntroCard";
import OrgIntroCard from "@/components/cards/OrgIntroCard";
import HeatMapCard from "@/components/cards/HeatMapCard";
import InvestorIntroCard from "@/components/cards/InvestorIntroCard";
import PastChampionsCard from "@/components/cards/PastChampionsCard";
import FundingEventsCard from "@/components/cards/FundingEventsCard";
import WorkforceCard from "@/components/cards/WorkforceCard";
import AchievementsCard from "../cards/AchievementsCard";
import FinancialOverviewCard from "../cards/FinancialOverviewCard";
import RevenueCard from "../cards/RevenueCard";
import BusinessEcosystemCard from "../cards/BusinessEcosystemCard";
import CompetitorsCard from "../cards/CompetitorsCard";
import { NewsCard } from "../cards/NewsCard";
import CorporateReportsCard from "../cards/CorporateReportsCard";
import DigitalPresenceCard from "../cards/DigitalPresenceCard";
import IndustryNewsCard from "../cards/IndustryNewsCard";
import MarketAnalysisCard from "../cards/MarketAnalysisCard";
import MediaUpdateCard from "../cards/MediaUpdateCard";
import ProductsCard from "../cards/ProductsCard";
import ServicesCard from "../cards/ServicesCard";
import IntellectualPropertyCard from "../cards/IntellectualPropertyCard";
import TechnographicsCard from "../cards/TechnographicsCard";
import TestimonialsCard from "../cards/TestimonialsCard";
import StockInfoCard from "../cards/StockInfoCard";
import CorporateInfoCard from "../cards/CorporateInfoCard";
import InvestorInfoCard from "../cards/InvestorInfoCard";
import KeyPersonnelCard from "../cards/KeyPersonnelCard";
import { CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC, CompanyApiResponseSetD, CompanyApiResponseSetE, CompanyApiResponseSetF, KeyPersonnelResponse, PeopleYouKnowResponse, Personnel } from "@/types";
import { MAndACard } from "../cards/MAndACard";
import { CommunityEventsCard } from "../cards/CommunityEventsCard";
import { WorkPolicyCard } from "../cards/WorkPolicyCard";
import { RecentOrgChangesCard } from "../cards/RecentOrgChangesCard";
import { ReputationAnalysisCard } from "../cards/ReputationAnalysisCard";
import { RevenueSourcesCard } from "../cards/RevenueSourcesCard";

import { XNewsCard } from "../cards/XNewsCard";
import { LinkedInNewsCard } from "../cards/LinkedInNewsCard";
import { AnnualReportSummaryCard } from "../cards/AnnualReportSummaryCard";
import StockGraphCard from "../cards/StockGraphCard";
import TickerNewsCard from "../cards/TickerNewsCard";
import StrategicPrioritiesCard from "../cards/StrategicPrioritiesCard";
import InfluencersCard from "../cards/InfluencersCard";
import { Loader2, Building2 } from "lucide-react";
import CompanyHeader from "./CompanyHeader";
import { YahooFinanceNewsData, YahooFinanceStockData } from "@/utils/indexedDB";
import PeopleYouKnowCard from "../cards/PeopleYouKnowCard";

import LocationsCard from "../cards/LocationsCard";

type Interval = '5m' | '15m' | '30m' | '1h' | '1d' | '1wk' | '1mo' | '3mo';

interface CompanyViewProps {
  orgChartEmbedUrl?: string;
  currentInterval: Interval;
  onIntervalChange: (interval: Interval) => void;
  onToggleDetails: () => void;
  selectedItemName: string | null;
  companyApiResponse?: CompanyApiResponse | null | undefined;
  companyApiResponseB?: CompanyApiResponseSetB | null | undefined;
  companyApiResponseC?: CompanyApiResponseSetC | null | undefined;
  companyApiResponseD?: CompanyApiResponseSetD | null | undefined;
  companyApiResponseE?: CompanyApiResponseSetE | null | undefined;
  companyApiResponseF?: CompanyApiResponseSetF | null | undefined;
  stockGraphApiResponse?: YahooFinanceStockData | null | undefined;
  tickerNewsResponse?: YahooFinanceNewsData | null | undefined;
  companyApiResponseKeyPersonnel?: KeyPersonnelResponse | null | undefined;
  companyApiResponsePeopleYouKnow?: PeopleYouKnowResponse | null | undefined;
  onAddContact?: (person: Personnel) => Promise<void>;
}

export default function CompanyView({ 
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
  onAddContact,
  currentInterval,
  onIntervalChange,
  orgChartEmbedUrl
 }: CompanyViewProps) {
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState("");
  const [showOrgChart, setShowOrgChart] = useState(false);
  
  // Track when a company is viewed
  useEffect(() => {
    if (selectedItemName) {
      trackEvent('company_viewed', {
        company_name: selectedItemName,
        has_data: !!companyApiResponse?.data,
        has_key_personnel: !!companyApiResponseKeyPersonnel?.data?.personnel?.length,
        has_people_you_know: !!companyApiResponsePeopleYouKnow?.data?.contacts?.length,
        is_public_company: companyApiResponse?.data?.is_public || false,
        timestamp: new Date().toISOString()
      });
    }
  }, [selectedItemName, companyApiResponse, companyApiResponseKeyPersonnel, companyApiResponsePeopleYouKnow]);

  // Check if any data is available
  const hasPartialData = companyApiResponse || companyApiResponseB || companyApiResponseC || companyApiResponseD || companyApiResponseE;
  
  // Check if all data is loaded
  const hasAllData = companyApiResponse && companyApiResponseB && companyApiResponseC && companyApiResponseD && companyApiResponseE;

  useEffect(() => {
    setLoading(!hasAllData);
  }, [hasAllData]);

  const setAData = companyApiResponse?.data;
  const setBData = companyApiResponseB?.data;
  const setCData = companyApiResponseC?.data;
  const setDData = companyApiResponseD?.data;
  const setEData = companyApiResponseE?.data;
  const stockGraphData = stockGraphApiResponse;
  const tickerNewsData = tickerNewsResponse;
  const keyPersonnelData = companyApiResponseKeyPersonnel?.data;
  const peopleYouKnowData = companyApiResponsePeopleYouKnow?.data;
  const setFData = companyApiResponseF?.data;
  console.log('SetF data:', setFData);

  // Show empty state if no company is selected
  if (!selectedItemName) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <CompanyHeader title="No Company Selected" onToggleDetails={onToggleDetails} />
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
      <CompanyHeader title={selectedItemName} onToggleDetails={onToggleDetails} />
      {loading && hasPartialData && (
        <div className="bg-teams-hover text-teams-foreground py-2 px-4 text-sm flex items-center justify-center border-b border-teams-divider">
          <Loader2 className="w-4 h-4 animate-spin mr-2 text-teams-icon-hover" />
          Fetching additional data...
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4">
        {loading && !hasPartialData ? (
          <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-teams-icon-hover" />
              <p className="text-teams-foreground">Loading company data...</p>
            </div>
          </div>
        ) : (
          <Masonry
            breakpointCols={{ 
              default: 3,
              1600: 3,
              1200: 2,
              700: 1
            }}
            className="flex w-auto -ml-4 masonry-grid"
            columnClassName="pl-4 masonry-grid_column"
          >
            {/* Set A Cards */}
            {setAData?.company_overview &&
              [
                <CompanyOverviewCard
                  key="overview"
                  data={setAData.company_overview}
                />,
                setAData.history_future_outlook && (
                  <HistoryCard
                    key="history"
                    data={setAData.history_future_outlook}
                  />
                ),
                setAData.branding_operations && [
                  <BrandingCard
                    key="branding"
                    data={setAData.branding_operations}
                  />,
                  <HeadquartersCard
                    key="headquarters"
                    headquarters={setAData.branding_operations?.headquarters}
                  />,
                  <OtherOfficesCard
                    key="other-offices"
                    otherLocations={setAData.branding_operations?.other_locations}
                  />,
                  <EarningsCallCard key="earnings-call" />,
                  <YoyGrowthCard key="yoy-growth" />,
                  <CompetitorFinanceCard key="competitor-finance" />,
                  <LinkedInHiresCard key="linkedin-hires" />,
                  <NetworkIntroCard key="network-intro" />,
                  <OrgIntroCard key="org-intro" />,
                  <HeatMapCard key="heat-map" />,
                  <InvestorIntroCard key="investor-intro" />,
                  setFData?.revenue_sources && (
                    <RevenueSourcesCard
                      key="revenue-sources"
                      data={setFData.revenue_sources}
                    />
                  ),
                ],
                setAData.funding_events && (
                  <FundingEventsCard key="funding" data={setAData.funding_events} />
                ),
                setAData.workforce_overview && (
                  <WorkforceCard
                    key="workforce"
                    data={setAData.workforce_overview}
                  />
                ),
                setAData.achievements_recognition && (
                  <AchievementsCard
                    key="achievements"
                    data={setAData.achievements_recognition}
                  />
                ),
                setAData.financial_overview && (
                  <FinancialOverviewCard
                    key="financial"
                    data={setAData.financial_overview}
                  />
                ),
                setAData.financial_overview && (
                  <RevenueCard key="revenue" data={setAData.financial_overview} />
                ),
              ].filter(Boolean)}
            {/* Set B Cards */}
            {setBData?.digital_presence &&
              [
                orgChartEmbedUrl && (
                  <div key="org-chart" className="bg-teams rounded-lg shadow-md p-4 border border-teams-divider">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold flex items-center">Organization Chart</h2>
                      <div 
                        onClick={() => {
                          const handleViewOrgChart = () => {
                            // Track when user views org chart
                            if (selectedItemName) {
                              trackEvent('org_chart_viewed', {
                                company_name: selectedItemName,
                                timestamp: new Date().toISOString()
                              });
                            }
                            setShowOrgChart(true);
                          };
                          handleViewOrgChart();
                        }}
                        className="flex items-center gap-2 text-teams-link hover:text-teams-link-hover cursor-pointer transition-colors"
                      >
                        <span className="text-sm text-muted-foreground mb-1">View Chart</span>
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
                <DigitalPresenceCard
                  key="digital"
                  data={setBData.digital_presence}
                />,
                setBData.products && (
                  <ProductsCard
                    key="products"
                    data={setBData.products}
                  />
                ),
                setBData.services && (
                  <ServicesCard
                    key="services"
                    data={setBData.services}
                  />
                ),
                setBData.intellectual_property && (
                  <IntellectualPropertyCard
                    key="intellectual-property"
                    data={setBData.intellectual_property}
                  />
                ),
                setBData.customer_insights && (
                  <TestimonialsCard
                    key="testimonials"
                    data={setBData.customer_insights}
                  />
                ),
                setBData.media_update && (
                  <MediaUpdateCard key="media" data={setBData.media_update} />
                ),
                setBData.technographics && (
                  <TechnographicsCard
                    key="technographics"
                    data={setBData.technographics}
                  />
                ),
              ].filter(Boolean)}
            {/* Set C Cards */}
            {setCData?.business_ecosystem &&
              [<BusinessEcosystemCard
                key="ecosystem"
                data={setCData.business_ecosystem}
              />,
              setCData.corporate_reports && setAData?.is_public && (
                <CorporateReportsCard
                  key="reports"
                  data={setCData.corporate_reports}
                />
              ),
              /* Set E Cards */
              setEData?.m_and_a && (
                <MAndACard
                  key="ma"
                  data={setEData.m_and_a}
                />
              ),
              setEData?.community_events && (
                <CommunityEventsCard
                  key="events"
                  events={setEData.community_events}
                />
              ),
              setEData?.work_policy && (setEData.work_policy.current_policy ||
                setEData.work_policy.employee_sentiment || 
                setEData.work_policy.details ||
                setEData.work_policy.sales_relevance ||
                setEData.work_policy.date_updated) && (
                <WorkPolicyCard
                  key="policy"
                  policy={setEData.work_policy}
                />
              ),
              setEData?.recent_org_changes && (
                <RecentOrgChangesCard
                  key="changes"
                  changes={setEData.recent_org_changes}
                />
              ),
              <PastChampionsCard key="past-champions" />,
              setEData?.annual_report_summary && (
                <AnnualReportSummaryCard
                  key="annual-report"
                  data={setEData.annual_report_summary}
                />
              ),
              setCData.market_analysis && (
                <MarketAnalysisCard
                  key="market"
                  data={setCData.market_analysis}
                />
              ),
              (setCData.company_news || setCData.industry_news) && (
                <NewsCard
                  key="news"
                  companyNews={setCData.company_news || []}
                  industryNews={setCData.industry_news || []}
                />
              ),
              setCData.competitors && (
                <CompetitorsCard
                  key="competitors"
                  data={setCData.competitors}
                />
              ),
              setCData.x_news && setCData.x_news.length > 0 && setCData.x_news[0].news_title !=='' && (
                <XNewsCard
                  key="x-news"
                  data={setCData.x_news}
                />
              ),
              setCData.linkedin_news && setCData.linkedin_news.length > 0 && setCData.linkedin_news[0].news_title !=='' && (
                <LinkedInNewsCard
                  key="linkedin-news"
                  data={setCData.linkedin_news}
                />
              ),
              setCData.reputation_analysis && 
              (setCData.reputation_analysis.google_reviews.length > 0 ||
                 setCData.reputation_analysis.analyst_ratings !=='' || setCData.reputation_analysis.forecasts !=='' 
                 || setCData.reputation_analysis.glassdoor_reviews.length > 0 || 
                 setCData.reputation_analysis.g2_reviews.length > 0) && (
                <ReputationAnalysisCard
                  key="reputation"
                  data={setCData.reputation_analysis}
                />
              )
              ].filter(Boolean)}
            {/* Set D Cards */}
            {setDData && [
              setDData.stock_info && (
                <InvestorInfoCard
                  key="investor"
                  data={setDData.stock_info.investor_details}
                />
              ),
              stockGraphData && setAData?.is_public && (
                <StockGraphCard
                  key="stock-graph"
                  stockData={stockGraphData}
                />
              ),
              tickerNewsResponse && setAData?.is_public && (
                <TickerNewsCard
                  key="ticker-news"
                  data={tickerNewsResponse}
                />
              ),

              setDData.stock_info && (
                <StockInfoCard
                  key="stock-info"
                  data={setDData.stock_info}
                />
              ),
              setDData.corporate_info && (
                <CorporateInfoCard
                  key="corporate-info"
                  data={setDData.corporate_info}
                />
              ),
            ].filter(Boolean)}
            {/* Set F Cards */}
            {setFData && [
              setFData.priority && (
                <StrategicPrioritiesCard
                  key="strategic-priorities"
                  data={setFData.priority}
                />
              ),
              setFData.influencers && setFData.influencers.length > 0 && setFData.influencers[0].name !=='' && (
                <InfluencersCard
                  key="influencers"
                  data={setFData.influencers}
                />
              ),
            ].filter(Boolean)}
            {/* Key Personnel */}
              {keyPersonnelData?.personnel && (
                <KeyPersonnelCard
                  key="personnel"
                  data={keyPersonnelData.personnel}
                  onAddContact={onAddContact}
                />
              )}
            {/* People You Know */}
            {peopleYouKnowData?.contacts && (
              <PeopleYouKnowCard
                key="people-you-know"
                data={peopleYouKnowData.contacts}
              />
            )}
          </Masonry>
        )}
      </div>
      <style>{`
        .masonry-grid {
          display: flex;
          width: auto;
          margin-left: -16px;
        }
        .masonry-grid_column {
          background-clip: padding-box;
        }
        .masonry-grid_column > div {
          margin-bottom: 16px;
        }
        @media (min-width: 1200px) {
          .masonry-grid_column {
            flex: 1;
            max-width: calc(100% / 3);
          }
        }
        @media (max-width: 1199px) and (min-width: 701px) {
          .masonry-grid_column {
            flex: 1;
            max-width: calc(100% / 2);
          }
        }
        @media (max-width: 700px) {
          .masonry-grid_column {
            flex: 1;
            max-width: 100%;
          }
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
