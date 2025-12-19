import { X } from "lucide-react";
import type { PromptVariable } from "./PromptsPageView";

interface PreviewModalProps {
    content: string;
    variables: PromptVariable[];
    onClose: () => void;
}

export function PreviewModal({ content, variables, onClose }: PreviewModalProps) {
    // Replace variables with sample values for preview
    const getPreviewContent = () => {
        let previewContent = content;

        const sampleValues: Record<string, string> = {
            company_name: "Acme Corporation",
            industry: "Technology",
            product_name: "SalesLife Pro",
            user_name: "John Smith",
            user_title: "Sales Manager",
            user_email: "john.smith@company.com",
            contact_name: "Sarah Johnson",
            topic: "digital transformation",
            value_proposition: "streamline your sales process",
            specific_result: "40% increase in conversion rates",
            case_study_summary: "A leading tech company saw 3x ROI within 6 months...",
            meeting_topic: "partnership opportunities",
            available_date_1: "Monday, Dec 16 at 2pm",
            available_date_2: "Tuesday, Dec 17 at 10am",
            available_date_3: "Wednesday, Dec 18 at 3pm",
            job_title: "VP of Sales",
            department: "Revenue",
            tenure: "3 years",
            communication_preferences: "Prefers email, responds quickly to LinkedIn",
            interests: "Golf, AI/ML, Leadership",
            talking_points: "Recent product launch, Q4 targets, Team expansion",
            common_interest: "sales automation",
            project_or_topic: "the new CRM implementation",
            referral_name: "Mike Wilson",
            target_company: "TechCorp Inc",
            event_name: "SaaS Connect 2024",
            topic_discussed: "AI in sales",
            their_topic: "lead generation strategies",
            resource_link: "https://example.com/guide",
            resource_summary: "advanced prospecting techniques",
        };

        // Replace all {{variable}} patterns
        previewContent = previewContent.replace(/\{\{(\w+)\}\}/g, (match, varName) => {
            return sampleValues[varName] || `[${varName}]`;
        });

        return previewContent;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative z-10 w-full max-w-3xl mx-4 max-h-[80vh] rounded-2xl border border-teams-divider bg-teams shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-teams-divider bg-gradient-to-r from-teams-hover/30 to-transparent">
                    <div>
                        <h2 className="text-lg font-bold text-foreground">Preview</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Variables replaced with sample values
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-teams-hover teams-transition"
                    >
                        <X className="w-5 h-5 text-foreground" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="bg-teams-hover/30 rounded-xl p-6 border border-teams-divider">
                        <pre className="whitespace-pre-wrap text-sm text-foreground font-sans leading-relaxed">
                            {getPreviewContent()}
                        </pre>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-teams-divider bg-teams">
                    <div className="flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 text-sm font-medium rounded-xl bg-teams-hover hover:bg-teams-icon-hover text-foreground hover:text-white teams-transition shadow-md"
                        >
                            Close Preview
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PreviewModal;
