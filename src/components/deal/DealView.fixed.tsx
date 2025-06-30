import React, { useState, useEffect, useCallback } from "react";
import Masonry from "react-masonry-css";
import { useParams } from "react-router-dom";
import { format, parse, parseISO, isValid } from "date-fns";
import {
  CalendarIcon,
  DollarSign,
  Building,
  User,
  Tag,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  BarChart2,
  Linkedin,
  Mail,
  Globe,
} from "lucide-react";
import { API_BASE_URL, GoLang_API_BASE_URL } from "@/lib/utils";
import { trackEvent } from "@/utils/tracking";
import { Deal } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import DealHeader from "./DealHeader";

interface PeopleYouKnowPerson {
  name: string;
  email: string;
  title?: string;
  company?: string;
  linkedin?: string;
  twitter?: string;
  phone?: string;
  location?: string;
  avatar?: string;
}

interface DealActivity {
  engagement: {
    id: number;
    type: string;
    timestamp: number;
    bodyPreview: string;
    bodyPreviewHtml: string;
    createdAt: number;
  };
  associations: {
    dealIds: number[];
  };
  metadata: {
    body: string;
    status: string | null;
    subject: string | null;
    taskType: string | null;
  };
}

interface DealViewProps {
  deal?: Deal | null;
  dealId?: string;
  onCompanyClick?: (
    companyId: string,
    companyName: string,
    companyWebsite?: string
  ) => void;
  onContactClick?: (
    contactId: string,
    contactName: string,
    contactEmail?: string,
    linkedinUrl?: string
  ) => void;
}

const DealView = ({
