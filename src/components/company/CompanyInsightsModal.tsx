import React, { useEffect, useState, useMemo } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { GoLang_Company_Url } from "@/lib/utils";
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";
import { ExternalLink, TrendingUp, Users, Briefcase, UserMinus, Building2 } from "lucide-react";

// Types for API response
interface GrowthPeriod {
    monthDifference: number;
    monthDifferenceStr: string;
    changePercentage: number;
    changePercentageStr: string;
}

interface HeadcountGrowthData {
    employeeCount: number;
    Date: { month: number; day: number; year: number };
}

interface HeadcountInsights {
    title: string;
    totalEmployees: number;
    growthPeriods: GrowthPeriod[];
    headcountGrowth: HeadcountGrowthData[];
}

interface HeadcountByFunction {
    percentage: number;
    urn: string;
    employeeCount: number;
    name: string;
}

interface FunctionHeadcountInsights {
    title: string;
    latestHeadcountByFunction: {
        headcountByFunction: HeadcountByFunction[];
        totalCount: number;
        yearMonthOn: { month: number; day: number; year: number };
    };
    headcountGrowthByFunction: {
        urn: string;
        name: string;
        growthPeriods: GrowthPeriod[];
    }[];
}

interface JobOpeningsByFunction {
    totalCount: number;
    yearMonthOn: { month: number; day: number; year: number };
    countByFunction: HeadcountByFunction[];
}

interface JobOpeningsInsights {
    title: string;
    jobOpeningsByFunction: JobOpeningsByFunction[];
    jobOpeningsGrowthAllFunctions: GrowthPeriod[];
    jobOpeningsGrowthByFunction: {
        urn: string;
        name: string;
        growthPeriods: GrowthPeriod[];
    }[];
}

interface HireCount {
    allEmployeeHireCount: number;
    seniorHireCount: number;
    yearMonthOn: { month: number; day: number; year: number };
}

interface HireProfile {
    fullName: string;
    url: string;
    username: string;
}

interface SeniorHire {
    hiredPosition: string;
    hiredProfile: HireProfile;
    hireYearMonthOn: { month: number; day: number; year: number };
}

interface HiresInsights {
    title: string;
    totalHires: number;
    totalNumberOfSeniorHires: number;
    hireCounts: HireCount[];
    seniorHires: SeniorHire[];
}

interface AlumniProfile {
    fullName: string;
    url: string;
    username: string;
}

interface Alumni {
    exitedPosition: string;
    exitYearMonthOn: { month: number; day: number; year: number };
    profile: AlumniProfile;
}

interface AlumniInsights {
    title: string;
    totalNumberOfAlumni: number;
    alumni: Alumni[];
}

interface CompanyInsightsData {
    staffCountRange: string;
    headcountInsights: HeadcountInsights;
    functionHeadcountInsights: FunctionHeadcountInsights;
    jobOpeningsInsights: JobOpeningsInsights;
    hiresInsights: HiresInsights;
    alumniInsights: AlumniInsights;
    medianEmployeeTenure: number;
}

interface CompanyInsightsModalProps {
    linkedinUrl: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    companyId?: string;
}

// Helper to format month name
const getMonthName = (month: number): string => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[month - 1] || "";
};

// Color palette for pie/donut chart
const PIE_COLORS = [
    "#ef4444", "#f97316", "#eab308", "#84cc16", "#22c55e",
    "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#f43f5e",
    "#14b8a6", "#6366f1", "#a855f7", "#d946ef"
];

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string; color: string; name?: string }>; label?: string }) => {
    if (!active || !payload || payload.length === 0) return null;
    return (
        <div className="rounded-lg border border-teams-border bg-teams-surface px-3 py-2 text-xs shadow-lg z-50 pointer-events-auto">
            <div className="font-semibold text-teams-foreground mb-1">{label}</div>
            {payload.map((entry, index) => (
                <div key={index} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className="text-teams-foreground-muted">{entry.name || entry.dataKey}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}</span>
                </div>
            ))}
        </div>
    );
};

export default function CompanyInsightsModal({
    linkedinUrl,
    open,
    onOpenChange,
    companyId,
}: CompanyInsightsModalProps) {
    const [data, setData] = useState<CompanyInsightsData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open || !linkedinUrl) return;

        const controller = new AbortController();
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const authToken = localStorage.getItem("authToken") || "";
                if (!authToken) throw new Error("Not authenticated");

                const clientEnv = typeof window !== 'undefined'
                    ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
                        ? 'saleslife-dev'
                        : (window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife'))
                    : 'saleslife';

                let url = `${GoLang_Company_Url}/api/v1/9D389C91?x-client=${clientEnv}&linkedin_url=${encodeURIComponent(linkedinUrl)}`;
                if (companyId) {
                    url += `&company_id=${encodeURIComponent(companyId)}`;
                }
                const res = await fetch(url, {
                    method: "GET",
                    headers: { accept: "application/json", authToken },
                    signal: controller.signal,
                });

                if (!res.ok) throw new Error(`API failed: ${res.status}`);
                const json = await res.json();
                if (json.success && json.data) {
                    setData(json.data);
                } else {
                    throw new Error("Invalid response format");
                }
            } catch (err: unknown) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(err instanceof Error ? err.message : "Failed to load data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        return () => controller.abort();
    }, [open, linkedinUrl, companyId]);

    // Find specific growth periods
    const getGrowthByMonths = (periods: GrowthPeriod[] | undefined, months: number) => {
        return periods?.find((p) => p.monthDifference === months);
    };

    // Chart data for Headcount Growth Over Time (line chart)
    const headcountTrendData = useMemo(() => {
        if (!data?.headcountInsights?.headcountGrowth) return [];
        return data.headcountInsights.headcountGrowth
            .map((entry) => ({
                date: `${getMonthName(entry.Date.month)} ${entry.Date.year}`,
                employees: entry.employeeCount,
                sortKey: entry.Date.year * 100 + entry.Date.month,
            }))
            .sort((a, b) => a.sortKey - b.sortKey);
    }, [data]);

    // Chart data for Employee Distribution by Function (donut chart)
    const distributionData = useMemo(() => {
        if (!data?.functionHeadcountInsights?.latestHeadcountByFunction?.headcountByFunction) return [];
        return data.functionHeadcountInsights.latestHeadcountByFunction.headcountByFunction
            .filter((f) => f.name && f.percentage > 0)
            .map((f) => ({
                name: f.name,
                value: f.employeeCount,
                percentage: f.percentage,
            }));
    }, [data]);

    // Chart data for Headcount Growth by Function (6M & 1Y)
    const headcountGrowthByFunctionData = useMemo(() => {
        if (!data?.functionHeadcountInsights?.headcountGrowthByFunction) return [];
        return data.functionHeadcountInsights.headcountGrowthByFunction
            .map((func) => {
                const sixMonth = func.growthPeriods.find((p) => p.monthDifference === 6)?.changePercentage ?? 0;
                const oneYear = func.growthPeriods.find((p) => p.monthDifference === 12)?.changePercentage ?? 0;
                return { name: func.name, "6M Growth %": sixMonth, "1Y Growth %": oneYear };
            })
            .filter((f) => f.name)
            .sort((a, b) => b["1Y Growth %"] - a["1Y Growth %"]);
    }, [data]);

    // Chart data for Monthly Hiring Trends (All vs Senior Hires)
    const hiringTrendsData = useMemo(() => {
        if (!data?.hiresInsights?.hireCounts) return [];
        return data.hiresInsights.hireCounts
            .map((entry) => ({
                date: `${getMonthName(entry.yearMonthOn.month)} ${entry.yearMonthOn.year}`,
                "All Hires": entry.allEmployeeHireCount,
                "Senior Hires": entry.seniorHireCount,
                sortKey: entry.yearMonthOn.year * 100 + entry.yearMonthOn.month,
            }))
            .sort((a, b) => a.sortKey - b.sortKey);
    }, [data]);

    // Chart data for Job Openings Trend Over Time
    const jobTrendData = useMemo(() => {
        if (!data?.jobOpeningsInsights?.jobOpeningsByFunction) return [];
        return data.jobOpeningsInsights.jobOpeningsByFunction
            .map((entry) => ({
                date: `${getMonthName(entry.yearMonthOn.month)} ${entry.yearMonthOn.year}`,
                totalOpenings: entry.totalCount,
                sortKey: entry.yearMonthOn.year * 100 + entry.yearMonthOn.month,
            }))
            .sort((a, b) => a.sortKey - b.sortKey);
    }, [data]);

    // Job Openings Growth by Function
    const jobGrowthData = useMemo(() => {
        if (!data?.jobOpeningsInsights?.jobOpeningsGrowthByFunction) return [];
        return data.jobOpeningsInsights.jobOpeningsGrowthByFunction
            .map((func) => {
                const threeMonth = func.growthPeriods.find((p) => p.monthDifference === 3)?.changePercentage ?? 0;
                const sixMonth = func.growthPeriods.find((p) => p.monthDifference === 6)?.changePercentage ?? 0;
                return { name: func.name, "3M Growth": threeMonth, "6M Growth": sixMonth };
            })
            .filter((f) => f.name);
    }, [data]);

    const latestMonthLabel = useMemo(() => {
        if (!data?.functionHeadcountInsights?.latestHeadcountByFunction?.yearMonthOn) return "";
        const d = data.functionHeadcountInsights.latestHeadcountByFunction.yearMonthOn;
        return `${getMonthName(d.month)} ${d.year}`;
    }, [data]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <Building2 className="w-5 h-5 text-teams-accent" />
                        Company Insights
                    </DialogTitle>
                </DialogHeader>

                {loading ? (
                    <div className="space-y-6">
                        <Skeleton className="h-24 w-full rounded-lg" />
                        <Skeleton className="h-64 w-full rounded-lg" />
                        <Skeleton className="h-64 w-full rounded-lg" />
                    </div>
                ) : error ? (
                    <div className="text-sm text-red-500 bg-red-500/10 px-4 py-3 rounded-lg">{error}</div>
                ) : data ? (
                    <div className="space-y-6">
                        {/* Summary Bar */}
                        <div className="bg-[#e8f4fc] dark:bg-slate-800/50 rounded-lg p-4">
                            <div className="text-xs text-muted-foreground text-center mb-3">
                                Data as of {latestMonthLabel} • Current date: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            </div>
                            <div className="grid grid-cols-5 gap-4 text-center">
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Current Headcount</div>
                                    <div className="text-2xl font-bold text-[#2c4a6b]">
                                        {data.headcountInsights?.totalEmployees?.toLocaleString() || "N/A"}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">6M Growth</div>
                                    <div className={`text-2xl font-bold ${(getGrowthByMonths(data.headcountInsights?.growthPeriods, 6)?.changePercentage ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {getGrowthByMonths(data.headcountInsights?.growthPeriods, 6)?.changePercentageStr || "N/A"}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">1Y Growth</div>
                                    <div className={`text-2xl font-bold ${(getGrowthByMonths(data.headcountInsights?.growthPeriods, 12)?.changePercentage ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {getGrowthByMonths(data.headcountInsights?.growthPeriods, 12)?.changePercentageStr || "N/A"}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">2Y Growth</div>
                                    <div className={`text-2xl font-bold ${(getGrowthByMonths(data.headcountInsights?.growthPeriods, 24)?.changePercentage ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {getGrowthByMonths(data.headcountInsights?.growthPeriods, 24)?.changePercentageStr || "N/A"}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Median Tenure</div>
                                    <div className="text-2xl font-bold text-[#2c4a6b]">
                                        {data.medianEmployeeTenure ? `${data.medianEmployeeTenure} years` : "N/A"}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <Tabs defaultValue="headcount" className="w-full">
                            <TabsList className="grid w-full grid-cols-4 mb-4">
                                <TabsTrigger value="headcount" className="text-xs">
                                    <Users className="w-3 h-3 mr-1" /> Headcount
                                </TabsTrigger>
                                <TabsTrigger value="hiring" className="text-xs">
                                    <Briefcase className="w-3 h-3 mr-1" /> Hiring & Turnover
                                </TabsTrigger>
                                <TabsTrigger value="openings" className="text-xs">
                                    <TrendingUp className="w-3 h-3 mr-1" /> Job Openings
                                </TabsTrigger>
                                <TabsTrigger value="people" className="text-xs">
                                    <UserMinus className="w-3 h-3 mr-1" /> People
                                </TabsTrigger>
                            </TabsList>

                            {/* Headcount Tab */}
                            <TabsContent value="headcount" className="space-y-6">
                                {/* Headcount Growth Over Time */}
                                {headcountTrendData.length > 0 && (
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <h3 className="text-sm font-semibold text-[#2c4a6b] mb-4">Headcount Growth Over Time</h3>
                                        <div className="h-72">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={headcountTrendData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                                                    <XAxis
                                                        dataKey="date"
                                                        tick={{ fontSize: 10, fill: "#9ca3af" }}
                                                        angle={-45}
                                                        textAnchor="end"
                                                        height={60}
                                                    />
                                                    <YAxis
                                                        tick={{ fontSize: 11, fill: "#9ca3af" }}
                                                        domain={['dataMin - 200', 'dataMax + 200']}
                                                        tickFormatter={(v) => v.toLocaleString()}
                                                    />
                                                    <Tooltip content={<CustomTooltip />} />
                                                    <Line
                                                        type="monotone"
                                                        dataKey="employees"
                                                        name="Employees"
                                                        stroke="#3b82f6"
                                                        strokeWidth={2}
                                                        dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
                                                        activeDot={{ r: 5 }}
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-6">
                                    {/* Employee Distribution by Function (Donut Chart) */}
                                    {distributionData.length > 0 && (
                                        <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                            <h3 className="text-sm font-semibold text-[#2c4a6b] mb-4">
                                                Employee Distribution by Function ({latestMonthLabel})
                                            </h3>
                                            <div className="h-72">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={distributionData}
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius={60}
                                                            outerRadius={100}
                                                            paddingAngle={1}
                                                            dataKey="value"
                                                            label={({ name, percentage }) => `${name} (${percentage}%)`}
                                                            labelLine={false}
                                                        >
                                                            {distributionData.map((_, index) => (
                                                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                                            ))}
                                                        </Pie>
                                                        <Tooltip
                                                            formatter={(value: number, name: string) => [value.toLocaleString(), name]}
                                                        />
                                                        <Legend
                                                            layout="vertical"
                                                            align="right"
                                                            verticalAlign="middle"
                                                            wrapperStyle={{ fontSize: 10 }}
                                                        />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>
                                    )}

                                    {/* Headcount Growth by Function (6M & 1Y) */}
                                    {headcountGrowthByFunctionData.length > 0 && (
                                        <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                            <h3 className="text-sm font-semibold text-[#2c4a6b] mb-4">Headcount Growth by Function (6M & 1Y)</h3>
                                            <div className="h-72 overflow-y-auto">
                                                <ResponsiveContainer width="100%" height={Math.max(300, headcountGrowthByFunctionData.length * 35)}>
                                                    <BarChart data={headcountGrowthByFunctionData} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                                                        <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} label={{ value: 'Growth %', position: 'bottom', fontSize: 10 }} />
                                                        <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "#9ca3af" }} width={110} />
                                                        <Tooltip content={<CustomTooltip />} />
                                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                                        <Bar dataKey="6M Growth %" fill="#22d3ee" radius={[0, 4, 4, 0]} barSize={12} />
                                                        <Bar dataKey="1Y Growth %" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={12} />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* Hiring & Turnover Tab */}
                            <TabsContent value="hiring" className="space-y-6">
                                {/* Monthly Hiring Trends */}
                                {hiringTrendsData.length > 0 && (
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <h3 className="text-sm font-semibold text-[#2c4a6b] mb-4">Monthly Hiring Trends (All vs Senior Hires)</h3>
                                        <div className="h-72">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={hiringTrendsData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                                                    <XAxis
                                                        dataKey="date"
                                                        tick={{ fontSize: 10, fill: "#9ca3af" }}
                                                        angle={-45}
                                                        textAnchor="end"
                                                        height={60}
                                                    />
                                                    <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                                                    <Tooltip content={<CustomTooltip />} />
                                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                                    <Bar dataKey="All Hires" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                                    <Bar dataKey="Senior Hires" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}

                                {/* Hiring Summary */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <div className="text-xs text-muted-foreground mb-1">Total Hires (Tracked Period)</div>
                                        <div className="text-2xl font-bold text-[#2c4a6b]">
                                            {data.hiresInsights?.totalHires?.toLocaleString() || "N/A"}
                                        </div>
                                    </div>
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <div className="text-xs text-muted-foreground mb-1">Total Senior Hires</div>
                                        <div className="text-2xl font-bold text-[#2c4a6b]">
                                            {data.hiresInsights?.totalNumberOfSeniorHires?.toLocaleString() || "N/A"}
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            {/* Job Openings Tab */}
                            <TabsContent value="openings" className="space-y-6">
                                {/* Job Openings Summary */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <div className="text-xs text-muted-foreground mb-1">Current Job Openings</div>
                                        <div className="text-2xl font-bold text-[#2c4a6b]">
                                            {data.jobOpeningsInsights?.jobOpeningsByFunction?.[0]?.totalCount?.toLocaleString() || "N/A"}
                                        </div>
                                    </div>
                                    {data.jobOpeningsInsights?.jobOpeningsGrowthAllFunctions?.map((p, i) => (
                                        <div key={i} className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                            <div className="text-xs text-muted-foreground mb-1">{p.monthDifferenceStr} Growth</div>
                                            <div className={`text-2xl font-bold ${p.changePercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {p.changePercentageStr}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Job Openings Trend Over Time */}
                                {jobTrendData.length > 0 && (
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <h3 className="text-sm font-semibold text-[#2c4a6b] mb-4">Job Openings Trend Over Time</h3>
                                        <div className="h-64">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={jobTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                                    <defs>
                                                        <linearGradient id="colorOpenings" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                                                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                                        </linearGradient>
                                                    </defs>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                                                    <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                                                    <Tooltip content={<CustomTooltip />} />
                                                    <Area
                                                        type="monotone"
                                                        dataKey="totalOpenings"
                                                        name="Total Job Openings"
                                                        stroke="#f59e0b"
                                                        strokeWidth={2}
                                                        fillOpacity={1}
                                                        fill="url(#colorOpenings)"
                                                    />
                                                </AreaChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}

                                {/* Job Openings Growth by Function */}
                                {jobGrowthData.length > 0 && (
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <h3 className="text-sm font-semibold text-[#2c4a6b] mb-4">Job Openings Growth by Function (3M vs 6M)</h3>
                                        <div className="h-72 overflow-y-auto">
                                            <ResponsiveContainer width="100%" height={Math.max(280, jobGrowthData.length * 30)}>
                                                <BarChart data={jobGrowthData} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                                                    <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                                                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#9ca3af" }} width={100} />
                                                    <Tooltip content={<CustomTooltip />} />
                                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                                    <Bar dataKey="3M Growth" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                                                    <Bar dataKey="6M Growth" fill="#ef4444" radius={[0, 4, 4, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}
                            </TabsContent>

                            {/* People Tab */}
                            <TabsContent value="people" className="space-y-6">
                                {/* Recent Senior Hires */}
                                {data.hiresInsights?.seniorHires && data.hiresInsights.seniorHires.length > 0 && (
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <h3 className="text-sm font-semibold text-[#2c4a6b] mb-2 flex items-center gap-2">
                                            <Briefcase className="w-4 h-4" />
                                            Recent Senior Hires
                                        </h3>
                                        <p className="text-xs text-muted-foreground mb-4">
                                            {data.hiresInsights.totalNumberOfSeniorHires} total senior hires in the tracked period.
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {data.hiresInsights.seniorHires.slice(0, 6).map((hire, idx) => (
                                                <div key={idx} className="border border-teams-border rounded-lg p-4 bg-teams-background hover:border-teams-accent transition-colors">
                                                    <div className="flex flex-col items-center text-center">
                                                        <div className="w-14 h-14 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 text-lg font-semibold mb-3">
                                                            {hire.hiredProfile.fullName
                                                                .split(" ")
                                                                .map((n) => n.charAt(0))
                                                                .join("")
                                                                .slice(0, 2)}
                                                        </div>
                                                        <h4 className="font-semibold text-sm text-teams-foreground">{hire.hiredProfile.fullName}</h4>
                                                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{hire.hiredPosition}</p>
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            Hired: {getMonthName(hire.hireYearMonthOn.month)} {hire.hireYearMonthOn.year}
                                                        </p>
                                                        <a
                                                            href={hire.hiredProfile.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-xs text-blue-500 hover:text-blue-400 mt-2 flex items-center gap-1"
                                                        >
                                                            LinkedIn <ExternalLink className="w-3 h-3" />
                                                        </a>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Notable Alumni & Recent Departures */}
                                {data.alumniInsights?.alumni && data.alumniInsights.alumni.length > 0 && (
                                    <div className="bg-teams-surface border border-teams-border rounded-lg p-4">
                                        <h3 className="text-sm font-semibold text-[#2c4a6b] mb-2 flex items-center gap-2">
                                            <UserMinus className="w-4 h-4" />
                                            Notable Alumni & Recent Departures
                                        </h3>
                                        <p className="text-xs text-muted-foreground mb-2">
                                            {data.alumniInsights.totalNumberOfAlumni} total alumni tracked.
                                        </p>
                                        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-2 mb-4">
                                            <p className="text-xs text-teams-foreground">
                                                Median tenure: {data.medianEmployeeTenure} years. Recent high-profile departures below.
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {data.alumniInsights.alumni.slice(0, 6).map((alum, idx) => (
                                                <div key={idx} className="border border-teams-border rounded-lg p-4 bg-teams-background hover:border-teams-accent transition-colors">
                                                    <div className="flex flex-col items-center text-center">
                                                        <div className="w-14 h-14 rounded-full bg-gray-500/20 flex items-center justify-center text-gray-400 text-lg font-semibold mb-3">
                                                            {alum.profile.fullName
                                                                .split(" ")
                                                                .map((n) => n.charAt(0))
                                                                .join("")
                                                                .slice(0, 2)}
                                                        </div>
                                                        <h4 className="font-semibold text-sm text-teams-foreground">{alum.profile.fullName}</h4>
                                                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{alum.exitedPosition}</p>
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            Exited: {getMonthName(alum.exitYearMonthOn.month)} {alum.exitYearMonthOn.year}
                                                        </p>
                                                        <a
                                                            href={alum.profile.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-xs text-blue-500 hover:text-blue-400 mt-2 flex items-center gap-1"
                                                        >
                                                            LinkedIn <ExternalLink className="w-3 h-3" />
                                                        </a>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </TabsContent>
                        </Tabs>
                    </div>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
