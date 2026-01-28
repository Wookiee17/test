import { useEffect, useState, useMemo } from "react";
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
import { TrendingUp, TrendingDown, Users, Briefcase, UserMinus, Clock, Linkedin } from "lucide-react";

// Types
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
    jobsOpeningsGrowthUnselectedFunctions?: GrowthPeriod[];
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

interface CompanyInsightsTabProps {
    linkedinUrl: string | null | undefined;
    companyId?: string;
}

const getMonthName = (month: number): string => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[month - 1] || "";
};

const PIE_COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#14b8a6"];
const HISTORICAL_COLORS = ["#ec4899", "#3b82f6", "#22c55e"]; // Pink, Blue, Green for Dec, Mar, Jun

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string; color: string; name?: string }>; label?: string }) => {
    if (!active || !payload || payload.length === 0) return null;
    return (
        <div className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs shadow-2xl z-50 pointer-events-auto">
            <div className="font-bold text-slate-900 mb-2">{label}</div>
            {payload.map((entry, index) => (
                <div key={index} className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                    <span className="text-slate-700">{entry.name || entry.dataKey}: <span className="font-semibold">{typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}</span></span>
                </div>
            ))}
        </div>
    );
};

const StatCard = ({ label, value, trend, icon: Icon }: { label: string; value: string | number; trend?: number; icon?: React.ElementType }) => (
    <div className="bg-teams-surface rounded-xl p-4 border border-teams-border hover:border-teams-accent/30 transition-all">
        <div className="flex items-center gap-2 mb-2">
            {Icon && <Icon className="w-4 h-4 text-teams-accent" />}
            <span className="text-xs text-muted-foreground uppercase tracking-wide">{label}</span>
        </div>
        <div className="flex items-baseline gap-2">
            <span className="text-xs font-bold text-teams-foreground">{value}</span>
            {trend !== undefined && (
                <span className={`flex items-center text-sm font-medium ${trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {trend >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                    {trend >= 0 ? '+' : ''}{trend}%
                </span>
            )}
        </div>
    </div>
);

const GrowthBadge = ({ value, label }: { value: string; label: string }) => {
    const numValue = parseFloat(value) || 0;
    const isPositive = numValue >= 0;
    // Format value with + or - sign
    const formattedValue = value && value !== 'N/A'
        ? (isPositive && !value.startsWith('+') ? `+${value}` : value)
        : 'N/A';
    return (
        <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-xs text-muted-foreground uppercase">{label}</span>
            </div>
            <div className={`text-xl font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>{formattedValue}</div>
        </div>
    );
};

export default function CompanyInsightsTab({ linkedinUrl, companyId }: CompanyInsightsTabProps) {
    const [data, setData] = useState<CompanyInsightsData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!linkedinUrl) return;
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
                const res = await fetch(url, { method: "GET", headers: { accept: "application/json", authToken }, signal: controller.signal });
                if (!res.ok) throw new Error(`API failed: ${res.status}`);
                const json = await res.json();
                if (json.success && json.data) setData(json.data);
                else throw new Error("Invalid response format");
            } catch (err: unknown) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(err instanceof Error ? err.message : "Failed to load data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
        return () => controller.abort();
    }, [linkedinUrl, companyId]);

    const getGrowthByMonths = (periods: GrowthPeriod[] | undefined, months: number) => periods?.find((p) => p.monthDifference === months);

    const headcountTrendData = useMemo(() => {
        if (!data?.headcountInsights?.headcountGrowth) return [];
        return data.headcountInsights.headcountGrowth
            .map((e) => ({ date: `${getMonthName(e.Date.month)} ${e.Date.year}`, employees: e.employeeCount, sortKey: e.Date.year * 100 + e.Date.month }))
            .sort((a, b) => a.sortKey - b.sortKey);
    }, [data]);

    const distributionData = useMemo(() => {
        if (!data?.functionHeadcountInsights?.latestHeadcountByFunction?.headcountByFunction) return [];
        return data.functionHeadcountInsights.latestHeadcountByFunction.headcountByFunction
            .filter((f) => f.name && f.percentage > 0)
            .map((f) => ({ name: f.name, value: f.employeeCount, percentage: f.percentage }));
    }, [data]);

    const headcountGrowthByFunctionData = useMemo(() => {
        if (!data?.functionHeadcountInsights?.headcountGrowthByFunction) return [];
        return data.functionHeadcountInsights.headcountGrowthByFunction
            .filter((func) => func.growthPeriods && Array.isArray(func.growthPeriods))
            .map((func) => ({
                name: func.name,
                "6M": func.growthPeriods?.find((p) => p.monthDifference === 6)?.changePercentage ?? 0,
                "1Y": func.growthPeriods?.find((p) => p.monthDifference === 12)?.changePercentage ?? 0,
            }))
            .filter((f) => f.name)
            .sort((a, b) => b["1Y"] - a["1Y"]);
    }, [data]);

    const hiringTrendsData = useMemo(() => {
        if (!data?.hiresInsights?.hireCounts) return [];
        return data.hiresInsights.hireCounts
            .map((e) => ({ date: `${getMonthName(e.yearMonthOn.month)} ${e.yearMonthOn.year}`, "All Hires": e.allEmployeeHireCount, "Senior Hires": e.seniorHireCount, sortKey: e.yearMonthOn.year * 100 + e.yearMonthOn.month }))
            .sort((a, b) => a.sortKey - b.sortKey);
    }, [data]);

    const jobTrendData = useMemo(() => {
        if (!data?.jobOpeningsInsights?.jobOpeningsByFunction) return [];
        return data.jobOpeningsInsights.jobOpeningsByFunction
            .map((e) => ({ date: `${getMonthName(e.yearMonthOn.month)} ${e.yearMonthOn.year}`, openings: e.totalCount, sortKey: e.yearMonthOn.year * 100 + e.yearMonthOn.month }))
            .sort((a, b) => a.sortKey - b.sortKey);
    }, [data]);

    const jobGrowthData = useMemo(() => {
        if (!data?.jobOpeningsInsights?.jobOpeningsGrowthByFunction) return [];
        const functionData = data.jobOpeningsInsights.jobOpeningsGrowthByFunction
            .filter((func) => func.growthPeriods && Array.isArray(func.growthPeriods))
            .map((func) => ({
                name: func.name,
                "3M": func.growthPeriods?.find((p) => p.monthDifference === 3)?.changePercentage ?? 0,
                "6M": func.growthPeriods?.find((p) => p.monthDifference === 6)?.changePercentage ?? 0,
            }))
            .filter((f) => f.name);

        // Add "Others" from unselected functions
        if (data.jobOpeningsInsights.jobsOpeningsGrowthUnselectedFunctions) {
            const others3M = data.jobOpeningsInsights.jobsOpeningsGrowthUnselectedFunctions.find(p => p.monthDifference === 3)?.changePercentage ?? 0;
            const others6M = data.jobOpeningsInsights.jobsOpeningsGrowthUnselectedFunctions.find(p => p.monthDifference === 6)?.changePercentage ?? 0;
            functionData.push({ name: "Others", "3M": others3M, "6M": others6M });
        }

        // Add "Total" from all functions
        if (data.jobOpeningsInsights.jobOpeningsGrowthAllFunctions) {
            const total3M = data.jobOpeningsInsights.jobOpeningsGrowthAllFunctions.find(p => p.monthDifference === 3)?.changePercentage ?? 0;
            const total6M = data.jobOpeningsInsights.jobOpeningsGrowthAllFunctions.find(p => p.monthDifference === 6)?.changePercentage ?? 0;
            functionData.push({ name: "Total", "3M": total3M, "6M": total6M });
        }

        return functionData;
    }, [data]);

    // Historical job openings data for grouped bar chart
    const historicalJobOpeningsData = useMemo(() => {
        if (!data?.jobOpeningsInsights?.jobOpeningsByFunction || data.jobOpeningsInsights.jobOpeningsByFunction.length < 3) return [];

        // Get the last 3 snapshots and sort them chronologically (earliest first)
        const snapshots = data.jobOpeningsInsights.jobOpeningsByFunction
            .slice(-3)
            .sort((a, b) => {
                const aKey = a.yearMonthOn.year * 100 + a.yearMonthOn.month;
                const bKey = b.yearMonthOn.year * 100 + b.yearMonthOn.month;
                return aKey - bKey;
            });

        // Get all unique function names
        const allFunctions = new Set<string>();
        snapshots.forEach(snapshot => {
            snapshot.countByFunction?.forEach(func => {
                if (func.name) allFunctions.add(func.name);
            });
        });

        // Build data for each function
        const result: Array<{ name: string;[key: string]: string | number }> = [];
        allFunctions.forEach(funcName => {
            const item: { name: string;[key: string]: string | number } = { name: funcName };
            snapshots.forEach((snapshot, idx) => {
                const monthLabel = `${getMonthName(snapshot.yearMonthOn.month)} ${snapshot.yearMonthOn.year}`;
                const funcData = snapshot.countByFunction?.find(f => f.name === funcName);
                item[monthLabel] = funcData?.employeeCount || 0;
            });
            result.push(item);
        });

        // Sort by the latest month's value
        const latestMonth = `${getMonthName(snapshots[2]?.yearMonthOn.month)} ${snapshots[2]?.yearMonthOn.year}`;
        result.sort((a, b) => (b[latestMonth] as number || 0) - (a[latestMonth] as number || 0));

        return { data: result.slice(0, 12), months: snapshots.map(s => `${getMonthName(s.yearMonthOn.month)} ${s.yearMonthOn.year}`) };
    }, [data]);

    const latestMonthLabel = useMemo(() => {
        if (!data?.functionHeadcountInsights?.latestHeadcountByFunction?.yearMonthOn) return "";
        const d = data.functionHeadcountInsights.latestHeadcountByFunction.yearMonthOn;
        return `${getMonthName(d.month)} ${d.year}`;
    }, [data]);

    // Get growth summary for display below chart
    const growthSummary = useMemo(() => {
        if (!data?.jobOpeningsInsights) return null;

        const allFunc = data.jobOpeningsInsights.jobOpeningsGrowthAllFunctions;
        const unselected = data.jobOpeningsInsights.jobsOpeningsGrowthUnselectedFunctions;

        const all3M = allFunc?.find(p => p.monthDifference === 3);
        const all6M = allFunc?.find(p => p.monthDifference === 6);
        const unsel3M = unselected?.find(p => p.monthDifference === 3);
        const unsel6M = unselected?.find(p => p.monthDifference === 6);

        return { all3M, all6M, unsel3M, unsel6M };
    }, [data]);

    // If no LinkedIn URL, show nothing
    if (!linkedinUrl) return null;

    if (loading) {
        return (
            <div className="space-y-4 p-4">
                <div className="grid grid-cols-5 gap-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
            </div>
        );
    }

    // If error or no data, show nothing
    if (error) return null;
    if (!data) return null;

    const growth6M = getGrowthByMonths(data.headcountInsights?.growthPeriods, 6);
    const growth1Y = getGrowthByMonths(data.headcountInsights?.growthPeriods, 12);
    const growth2Y = getGrowthByMonths(data.headcountInsights?.growthPeriods, 24);

    return (
        <div className="space-y-6 p-4 min-h-screen bg-teams-bg">
            {/* Header Summary */}
            <div className="bg-teams-surface rounded-2xl p-6 border border-teams-border">
                <div className="text-xs text-muted-foreground text-center mb-4">Data as of {latestMonthLabel}</div>
                <div className="grid grid-cols-5 gap-4">
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <Users className="w-4 h-4 text-teams-accent" />
                            <span className="text-xs text-muted-foreground uppercase">Headcount</span>
                        </div>
                        <div className="text-xs font-bold text-teams-foreground">{data.headcountInsights?.totalEmployees?.toLocaleString() || "N/A"}</div>
                    </div>
                    <GrowthBadge label="6M Growth" value={growth6M?.changePercentageStr || "N/A"} />
                    <GrowthBadge label="1Y Growth" value={growth1Y?.changePercentageStr || "N/A"} />
                    <GrowthBadge label="2Y Growth" value={growth2Y?.changePercentageStr || "N/A"} />
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <Clock className="w-4 h-4 text-teams-accent" />
                            <span className="text-xs text-muted-foreground uppercase">Median Tenure</span>
                        </div>
                        <div className="text-xs font-bold text-teams-foreground">{data.medianEmployeeTenure ? `${data.medianEmployeeTenure} years` : "N/A"}</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="headcount" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-4">
                    <TabsTrigger value="headcount"><Users className="w-4 h-4 mr-2" /> Headcount</TabsTrigger>
                    <TabsTrigger value="hiring"><Briefcase className="w-4 h-4 mr-2" /> Hiring</TabsTrigger>
                    <TabsTrigger value="openings"><TrendingUp className="w-4 h-4 mr-2" /> Openings</TabsTrigger>
                    <TabsTrigger value="people"><UserMinus className="w-4 h-4 mr-2" /> People</TabsTrigger>
                </TabsList>

                {/* Headcount Tab */}
                <TabsContent value="headcount" className="space-y-6 mt-4">
                    {headcountTrendData.length > 0 && (
                        <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                            <h3 className="text-14px font-semibold text-teams-foreground mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-teams-accent" /> Headcount Growth Over Time
                            </h3>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={headcountTrendData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                                        <CartesianGrid strokeDasharray="3 3" className="stroke-teams-border" opacity={0.5} />
                                        <XAxis dataKey="date" tick={{ fontSize: 10 }} className="fill-muted-foreground" angle={-45} textAnchor="end" height={60} />
                                        <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" domain={['dataMin - 5', 'dataMax + 5']} tickFormatter={(v) => v.toLocaleString()} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Line type="monotone" dataKey="employees" name="Employees" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }} activeDot={{ r: 6, fill: '#60a5fa' }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6">
                        {distributionData.length > 0 && (
                            <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                                <h3 className="text-14px font-semibold text-teams-foreground mb-4 flex items-center gap-2">
                                    <Users className="w-5 h-5 text-teams-accent" /> Employee Distribution by Function
                                </h3>
                                <div className="flex gap-4">
                                    <div className="w-48 h-48 shrink-0">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={distributionData} cx="50%" cy="50%" innerRadius={35} outerRadius={70} paddingAngle={2} dataKey="value">
                                                    {distributionData.map((_, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                                                </Pie>
                                                <Tooltip formatter={(value: number, name: string) => [value.toLocaleString(), name]} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="flex-1 space-y-2 max-h-48 overflow-y-auto pr-2">
                                        {distributionData.map((item, index) => (
                                            <div key={index} className="flex items-center justify-between gap-2 text-sm">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                                                    <span className="text-teams-foreground truncate">{item.name}</span>
                                                </div>
                                                <span className="text-teams-foreground font-medium shrink-0">{item.percentage}%</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {headcountGrowthByFunctionData.length > 0 && (
                            <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                                <h3 className="text-14px font-semibold text-teams-foreground mb-4">Growth by Function (6M & 1Y)</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={headcountGrowthByFunctionData} layout="vertical" margin={{ top: 5, right: 20, left: 5, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" className="stroke-teams-border" opacity={0.5} />
                                            <XAxis type="number" tick={{ fontSize: 10 }} className="fill-muted-foreground" />
                                            <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} className="fill-muted-foreground" width={100} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Legend wrapperStyle={{ fontSize: 10 }} />
                                            <Bar dataKey="6M" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                                            <Bar dataKey="1Y" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}
                    </div>
                </TabsContent>

                {/* Hiring Tab */}
                <TabsContent value="hiring" className="space-y-6 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                        <StatCard label="Total Hires" value={data.hiresInsights?.totalHires?.toLocaleString() || "N/A"} icon={Users} />
                        <StatCard label="Senior Hires" value={data.hiresInsights?.totalNumberOfSeniorHires?.toLocaleString() || "N/A"} icon={Briefcase} />
                    </div>

                    {hiringTrendsData.length > 0 && (
                        <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                            <h3 className="text-14px font-semibold text-teams-foreground mb-4 flex items-center gap-2">
                                <Briefcase className="w-5 h-5 text-green-500" /> Monthly Hiring Trends
                            </h3>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={hiringTrendsData} margin={{ top: 10, right: 30, left: 10, bottom: 30 }}>
                                        <defs>
                                            <linearGradient id="allHiresGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#22c55e" />
                                                <stop offset="100%" stopColor="#16a34a" />
                                            </linearGradient>
                                            <linearGradient id="seniorHiresGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#ef4444" />
                                                <stop offset="100%" stopColor="#dc2626" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" className="stroke-teams-border" opacity={0.5} />
                                        <XAxis dataKey="date" tick={{ fontSize: 10 }} className="fill-muted-foreground" angle={-45} textAnchor="end" height={60} />
                                        <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                        <Bar dataKey="All Hires" fill="url(#allHiresGradient)" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="Senior Hires" fill="url(#seniorHiresGradient)" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}
                </TabsContent>

                {/* Job Openings Tab */}
                <TabsContent value="openings" className="space-y-6 mt-4">
                    <div className="grid grid-cols-3 gap-4">
                        <StatCard label="Current Openings" value={data.jobOpeningsInsights?.jobOpeningsByFunction?.[0]?.totalCount?.toLocaleString() || "N/A"} icon={Briefcase} />
                        {data.jobOpeningsInsights?.jobOpeningsGrowthAllFunctions?.slice(0, 2).map((p, i) => (
                            <StatCard key={i} label={`${p.monthDifferenceStr} Growth`} value={p.changePercentageStr} trend={p.changePercentage} />
                        ))}
                    </div>

                    {jobTrendData.length > 0 && (
                        <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                            <h3 className="text-14px font-semibold text-teams-foreground mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-amber-500" /> Job Openings Trend
                            </h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={jobTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="openingsGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                                                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" className="stroke-teams-border" opacity={0.5} />
                                        <XAxis dataKey="date" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                                        <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Area type="monotone" dataKey="openings" name="Openings" stroke="#f59e0b" strokeWidth={2} fill="url(#openingsGradient)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Historical Job Openings by Function - Grouped Bar Chart */}
                    {historicalJobOpeningsData && historicalJobOpeningsData.data && historicalJobOpeningsData.data.length > 0 && (
                        <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                            <h3 className="text-14px font-semibold text-teams-foreground mb-4">
                                Historical Job Openings by Function ({historicalJobOpeningsData.months[0]} – {historicalJobOpeningsData.months[2]})
                            </h3>
                            <div className="h-96">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={historicalJobOpeningsData.data} margin={{ top: 10, right: 30, left: 30, bottom: 60 }}>
                                        <defs>
                                            <linearGradient id="historicalGradient0" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#ec4899" />
                                                <stop offset="100%" stopColor="#db2777" />
                                            </linearGradient>
                                            <linearGradient id="historicalGradient1" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#3b82f6" />
                                                <stop offset="100%" stopColor="#2563eb" />
                                            </linearGradient>
                                            <linearGradient id="historicalGradient2" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#22c55e" />
                                                <stop offset="100%" stopColor="#16a34a" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" className="stroke-teams-border" opacity={0.5} />
                                        <XAxis dataKey="name" tick={{ fontSize: 9 }} className="fill-muted-foreground" angle={-45} textAnchor="end" height={80} />
                                        <YAxis tick={{ fontSize: 11 }} className="fill-muted-foreground" width={60} label={{ value: 'Number of Job Openings', angle: -90, position: 'insideLeft', dy: 60, style: { fontSize: 11, fill: '#888' } }} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                        {historicalJobOpeningsData.months.map((month, idx) => (
                                            <Bar key={month} dataKey={month} fill={`url(#historicalGradient${idx})`} radius={[2, 2, 0, 0]} />
                                        ))}
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {jobGrowthData.length > 0 && (
                        <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                            <h3 className="text-14px font-semibold text-teams-foreground mb-4">Openings Growth by Function</h3>
                            <div className="h-auto">
                                <ResponsiveContainer width="100%" height={Math.max(300, jobGrowthData.length * 32)}>
                                    <BarChart data={jobGrowthData} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
                                        <defs>
                                            <linearGradient id="job3MGradient" x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stopColor="#f59e0b" />
                                                <stop offset="100%" stopColor="#fbbf24" />
                                            </linearGradient>
                                            <linearGradient id="job6MGradient" x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stopColor="#ef4444" />
                                                <stop offset="100%" stopColor="#f87171" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" className="stroke-teams-border" opacity={0.5} />
                                        <XAxis type="number" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                                        <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} className="fill-muted-foreground" width={110} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend wrapperStyle={{ fontSize: 11 }} />
                                        <Bar dataKey="3M" fill="url(#job3MGradient)" radius={[0, 4, 4, 0]} />
                                        <Bar dataKey="6M" fill="url(#job6MGradient)" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            {/* Growth Summary */}
                            {growthSummary && (
                                <div className="mt-4 p-4 bg-teams rounded-lg border border-teams-border text-sm">
                                    <p className="font-semibold text-teams-foreground mb-2">Overall Job Openings Growth (All Functions):</p>
                                    <ul className="space-y-1 text-teams-foreground">
                                        {growthSummary.all3M && (
                                            <li>â€¢ 3 months: <span className={growthSummary.all3M.changePercentage >= 0 ? 'text-green-500' : 'text-red-500'}>{growthSummary.all3M.changePercentage >= 0 ? '+' : ''}{growthSummary.all3M.changePercentageStr}</span></li>
                                        )}
                                        {growthSummary.all6M && (
                                            <li>â€¢ 6 months: <span className={growthSummary.all6M.changePercentage >= 0 ? 'text-green-500' : 'text-red-500'}>{growthSummary.all6M.changePercentage >= 0 ? '+' : ''}{growthSummary.all6M.changePercentageStr}</span></li>
                                        )}
                                    </ul>
                                    {(growthSummary.unsel3M || growthSummary.unsel6M) && (
                                        <>
                                            <p className="font-semibold text-teams-foreground mt-3 mb-2">Other/Unselected Functions Growth:</p>
                                            <ul className="space-y-1 text-teams-foreground">
                                                {growthSummary.unsel3M && (
                                                    <li>â€¢ 3 months: <span className={growthSummary.unsel3M.changePercentage >= 0 ? 'text-green-500' : 'text-red-500'}>{growthSummary.unsel3M.changePercentage >= 0 ? '+' : ''}{growthSummary.unsel3M.changePercentageStr}</span></li>
                                                )}
                                                {growthSummary.unsel6M && (
                                                    <li>â€¢ 6 months: <span className={growthSummary.unsel6M.changePercentage >= 0 ? 'text-green-500' : 'text-red-500'}>{growthSummary.unsel6M.changePercentage >= 0 ? '+' : ''}{growthSummary.unsel6M.changePercentageStr}</span></li>
                                                )}
                                            </ul>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </TabsContent>

                {/* People Tab */}
                <TabsContent value="people" className="space-y-6 mt-4">
                    {data.hiresInsights?.seniorHires && data.hiresInsights.seniorHires.length > 0 && (
                        <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                            <h3 className="text-14px font-semibold text-teams-foreground mb-4 flex items-center gap-2">
                                <Briefcase className="w-5 h-5 text-green-500" /> Recent Senior Hires
                                <span className="text-xs text-muted-foreground ml-2">({data.hiresInsights.totalNumberOfSeniorHires} total)</span>
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {data.hiresInsights.seniorHires.slice(0, 6).map((hire, idx) => (
                                    <div key={idx} className="bg-teams border border-teams-border rounded-xl p-4 hover:border-green-500/30 transition-all">
                                        <div className="flex items-start gap-3">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold shrink-0">
                                                {hire.hiredProfile.fullName.split(" ").map((n) => n.charAt(0)).join("").slice(0, 2)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-sm text-teams-foreground truncate">{hire.hiredProfile.fullName}</h4>
                                                <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{hire.hiredPosition}</p>
                                                <p className="text-xs text-muted-foreground mt-1">{getMonthName(hire.hireYearMonthOn.month)} {hire.hireYearMonthOn.year}</p>
                                                <a href={hire.hiredProfile.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600/20 hover:bg-blue-600/40 text-blue-500 hover:text-blue-400 text-xs font-medium transition-all">
                                                    <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {data.alumniInsights?.alumni && data.alumniInsights.alumni.length > 0 && (
                        <div className="bg-teams-surface border border-teams-border rounded-2xl p-6">
                            <h3 className="text-xs font-semibold text-teams-foreground mb-4 flex items-center gap-2">
                                <UserMinus className="w-5 h-5 text-purple-500" /> Notable Alumni
                                <span className="text-xs text-muted-foreground ml-2">({data.alumniInsights.totalNumberOfAlumni} tracked)</span>
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {data.alumniInsights.alumni.slice(0, 6).map((alum, idx) => (
                                    <div key={idx} className="bg-teams border border-teams-border rounded-xl p-4 hover:border-purple-500/30 transition-all">
                                        <div className="flex items-start gap-3">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white font-bold shrink-0">
                                                {alum.profile.fullName.split(" ").map((n) => n.charAt(0)).join("").slice(0, 2)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-sm text-teams-foreground truncate">{alum.profile.fullName}</h4>
                                                <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{alum.exitedPosition}</p>
                                                <p className="text-xs text-muted-foreground mt-1">Left {getMonthName(alum.exitYearMonthOn.month)} {alum.exitYearMonthOn.year}</p>
                                                <a href={alum.profile.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600/20 hover:bg-blue-600/40 text-blue-500 hover:text-blue-400 text-xs font-medium transition-all">
                                                    <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}

