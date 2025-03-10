import { useState, useEffect } from "react";
import ChatHeader from "../ChatHeader";
import MessageList from "../MessageList";
import MessageInput from "../MessageInput";
import { GoLang_API_BASE_URL } from "@/lib/utils";
import Masonry from "react-masonry-css";
import CompanyOverviewCard from "../cards/CompanyOverviewCard";
import HistoryCard from "../cards/HistoryCard";
import BrandingCard from "../cards/BrandingCard";
import TagsCard from "../cards/TagsCard";
import FundingEventsCard from "../cards/FundingEventsCard";
import WorkforceCard from "../cards/WorkforceCard";
import AchievementsCard from "../cards/AchievementsCard";
import FinancialOverviewCard from "../cards/FinancialOverviewCard";
import RevenueCard from "../cards/RevenueCard";
import BusinessEcosystemCard from "../cards/BusinessEcosystemCard";
import CompanyNewsCard from "../cards/CompanyNewsCard";
import CompetitorsCard from "../cards/CompetitorsCard";
import CorporateReportsCard from "../cards/CorporateReportsCard";
import DigitalPresenceCard from "../cards/DigitalPresenceCard";
import IndustryNewsCard from "../cards/IndustryNewsCard";
import MarketAnalysisCard from "../cards/MarketAnalysisCard";
import MediaUpdateCard from "../cards/MediaUpdateCard";
import ProductsCard from "../cards/ProductsCard";
import TechnographicsCard from "../cards/TechnographicsCard";
import TestimonialsCard from "../cards/TestimonialsCard";
import { CompanyApiResponse, CompanyApiResponseSetB, CompanyApiResponseSetC } from "@/types";

interface CompanyViewProps {
  onToggleDetails: () => void;
  selectedItemName: string | null;
  companyApiResponse?: CompanyApiResponse | null | undefined; // Updated to use CompanyApiResponse
  companyApiResponseB?: CompanyApiResponseSetB | null | undefined; // Updated to use CompanyApiResponse
  companyApiResponseC?: CompanyApiResponseSetC | null | undefined; // Updated to use CompanyApiResponse
}

// const mockMessages = [
//   {
//     id: "1",
//     sender: {
//       id: "user1",
//       name: "Gagandeep Singh",
//       avatar: "GS",
//     },
//     text: "what?",
//     timestamp: new Date(2024, 8, 17, 15, 18),
//     isCurrentUser: false,
//   },
//   {
//     id: "2",
//     sender: {
//       id: "user2",
//       name: "Roshan M (Unverified)",
//       avatar: "RM",
//     },
//     text: "i think new text of credit card is there to add",
//     timestamp: new Date(2024, 8, 17, 15, 18),
//     isCurrentUser: true,
//   },
//   {
//     id: "3",
//     sender: {
//       id: "user1",
//       name: "Gagandeep Singh",
//       avatar: "GS",
//     },
//     text: "translations?",
//     timestamp: new Date(2024, 8, 17, 15, 20),
//     isCurrentUser: false,
//   },
//   {
//     id: "4",
//     sender: {
//       id: "user2",
//       name: "Roshan M (Unverified)",
//       avatar: "RM",
//     },
//     text: "yes",
//     timestamp: new Date(2024, 8, 17, 15, 21),
//     isCurrentUser: true,
//   },
//   {
//     id: "5",
//     sender: {
//       id: "user1",
//       name: "Gagandeep Singh",
//       avatar: "GS",
//     },
//     text: "ok",
//     timestamp: new Date(2024, 8, 17, 15, 22),
//     isCurrentUser: false,
//   },
//   {
//     id: "6",
//     sender: {
//       id: "user1",
//       name: "Gagandeep Singh",
//       avatar: "GS",
//     },
//     text: "send me the latest",
//     timestamp: new Date(2024, 8, 17, 15, 23),
//     isCurrentUser: false,
//   },
//   {
//     id: "7",
//     sender: {
//       id: "user2",
//       name: "Roshan M (Unverified)",
//       avatar: "RM",
//     },
//     text: "ok",
//     timestamp: new Date(2024, 8, 17, 15, 24),
//     isCurrentUser: true,
//   },
//   {
//     id: "8",
//     sender: {
//       id: "user1",
//       name: "Gagandeep Singh",
//       avatar: "GS",
//     },
//     text: "i will stop",
//     timestamp: new Date(2024, 8, 17, 15, 25),
//     isCurrentUser: false,
//   },
//   {
//     id: "9",
//     sender: {
//       id: "user3",
//       name: "Unknown User (Unverified)",
//       avatar: "UU",
//     },
//     text: "",
//     timestamp: new Date(2024, 8, 18, 10, 19),
//     isCurrentUser: false,
//   },
//   {
//     id: "10",
//     sender: {
//       id: "user4",
//       name: "Prasad",
//       avatar: "P",
//     },
//     text: "https://web.get1page.com/complete?s=(CHECKOUT_SESSION_ID)&sub=freemium",
//     timestamp: new Date(2024, 8, 18, 9, 47),
//     isCurrentUser: false,
//   },
// ];

export default function CompanyView({ 
  onToggleDetails,
  companyApiResponse,
  companyApiResponseB,
  companyApiResponseC,
  selectedItemName,
 }: CompanyViewProps) {
  //const [messages, setMessages] = useState(mockMessages);

  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState("");

  // const handleSendMessage = (text: string) => {
  //   const newMessage = {
  //     id: Date.now().toString(),
  //     sender: {
  //       id: "user2",
  //       name: "Roshan M (Unverified)",
  //       avatar: "RM",
  //     },
  //     text,
  //     timestamp: new Date(),
  //     isCurrentUser: true,
  //   };

  //   // setMessages([...messages, newMessage]);
  // };

  const setAData = companyApiResponse?.data;
  const setBData = companyApiResponseB?.data;
  const setCData = companyApiResponseC?.data;

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader chatName={selectedItemName} onToggleDetails={onToggleDetails} />
      <div className="flex-1 overflow-y-auto p-4">
        <Masonry
          breakpointCols={{ default: 3, 1100: 2, 700: 1 }}
          className="flex w-auto -ml-4"
          columnClassName="pl-4"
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
              setAData.branding_operations && (
                <BrandingCard
                  key="branding"
                  data={setAData.branding_operations}
                />
              ),
              setAData.branding_operations && (
                <TagsCard key="tags" data={setAData.branding_operations} />
              ),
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
              <DigitalPresenceCard
                key="digital"
                data={setBData.digital_presence}
              />,
              setBData.products_and_intellectual_property && (
                <ProductsCard
                  key="products"
                  data={setBData.products_and_intellectual_property}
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
            [
              <BusinessEcosystemCard
                key="ecosystem"
                data={setCData.business_ecosystem}
              />,
              setCData.corporate_reports && (
                <CorporateReportsCard
                  key="reports"
                  data={setCData.corporate_reports}
                />
              ),
              setCData.market_analysis && (
                <MarketAnalysisCard
                  key="market"
                  data={setCData.market_analysis}
                />
              ),
              setCData.company_news && (
                <CompanyNewsCard
                  key="company-news"
                  data={setCData.company_news}
                />
              ),
              setCData.industry_news && (
                <IndustryNewsCard
                  key="industry-news"
                  data={setCData.industry_news}
                />
              ),
              setCData.competitors && (
                <CompetitorsCard key="competitors" data={setCData.competitors} />
              ),
            ].filter(Boolean)}
        </Masonry>
      </div>
    </div>
  );
};
