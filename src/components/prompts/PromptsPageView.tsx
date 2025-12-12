import { useState, useRef } from "react";
import { PromptCategorySidebar } from "./PromptCategorySidebar";
import { PromptEditorPanel } from "./PromptEditorPanel";
import { VariablesPanel } from "./VariablesPanel";
import { VersionsPanel } from "./VersionsPanel";
import { HistoryPanel } from "./HistoryPanel";
import { PreviewModal } from "./PreviewModal";
import { SaveModal } from "./SaveModal";

// Types for the Prompts page
export interface PromptTemplate {
    id: string;
    name: string;
    tags: string[];
    content: string;
    categoryId: string;
}

export interface PromptCategory {
    id: string;
    name: string;
    type: "email" | "research" | "dm";
    prompts: PromptTemplate[];
}

export interface PromptVersion {
    version: string;
    author: string;
    timestamp: string;
    isLive: boolean;
    content: string; // Each version has its own content
}

export interface PromptHistoryEntry {
    author: string;
    action: string;
    note?: string;
    timestamp: string;
    content: string; // Content at this point in history
}

export interface PromptVariable {
    id: string;
    name: string;
    type: "org" | "user";
    value?: string;
    description?: string;
    icon?: string;
}

// Rich dummy data
const DUMMY_CATEGORIES: PromptCategory[] = [
    {
        id: "email",
        name: "Email Templates",
        type: "email",
        prompts: [
            {
                id: "email-1",
                name: "Cold Outreach",
                tags: ["Adam", "Saleslife"],
                content: `Hi {{contact_name}},

I noticed that {{company_name}} has been making waves in the {{industry}} space. I wanted to reach out because I believe we could help you {{value_proposition}}.

Would you be open to a quick 15-minute call this week to explore how we've helped similar companies achieve {{specific_result}}?

Best regards,
{{user_name}}
{{user_title}}`,
                categoryId: "email",
            },
            {
                id: "email-2",
                name: "Follow-up Email",
                tags: ["New", "Sam", "Saleslife"],
                content: `Hi {{contact_name}},

Following up on my previous email about {{topic}}. I wanted to share a quick case study that might be relevant to {{company_name}}.

{{case_study_summary}}

Would love to discuss how we achieved these results and explore if similar outcomes are possible for your team.

Best,
{{user_name}}`,
                categoryId: "email",
            },
            {
                id: "email-3",
                name: "Meeting Request",
                tags: ["Team", "Priority"],
                content: `Dear {{contact_name}},

I hope this email finds you well. I'm reaching out to schedule a brief meeting to discuss {{meeting_topic}}.

I'm available on the following dates:
- {{available_date_1}}
- {{available_date_2}}
- {{available_date_3}}

Please let me know what works best for your schedule.

Thank you,
{{user_name}}`,
                categoryId: "email",
            },
        ],
    },
    {
        id: "research",
        name: "Research Templates",
        type: "research",
        prompts: [
            {
                id: "research-1",
                name: "Company Analysis",
                tags: ["Deep Dive", "Intel"],
                content: `# Company Research: {{company_name}}

## Overview
- Industry: {{industry}}
- Founded: {{founded_year}}
- Headquarters: {{hq_location}}
- Employee Count: {{employee_count}}

## Key Insights
{{key_insights}}

## Recent News
{{recent_news}}

## Competitive Landscape
{{competitors}}

## Recommended Approach
{{recommendations}}`,
                categoryId: "research",
            },
            {
                id: "research-2",
                name: "Contact Brief",
                tags: ["Profile", "Intel"],
                content: `# Contact Brief: {{contact_name}}

## Professional Background
- Title: {{job_title}}
- Company: {{company_name}}
- Department: {{department}}
- Years in Role: {{tenure}}

## Communication Style
{{communication_preferences}}

## Key Interests
{{interests}}

## Talking Points
{{talking_points}}`,
                categoryId: "research",
            },
            {
                id: "research-3",
                name: "Market Research",
                tags: ["Strategy", "Analysis"],
                content: `# Market Research Report

## Target Market: {{market_segment}}

### Market Size
- Total Addressable Market: {{tam}}
- Serviceable Market: {{sam}}
- Growth Rate: {{growth_rate}}

### Key Players
{{key_players}}

### Trends & Opportunities
{{trends}}

### Risks & Challenges
{{risks}}

### Strategic Recommendations
{{recommendations}}`,
                categoryId: "research",
            },
            {
                id: "research-4",
                name: "Competitor Analysis",
                tags: ["Competitive", "Intel"],
                content: `# Competitor Analysis: {{competitor_name}}

## Company Overview
- Website: {{competitor_website}}
- Founded: {{competitor_founded}}
- Funding: {{competitor_funding}}

## Product Comparison
| Feature | Us | {{competitor_name}} |
|---------|-----|---------------------|
| {{feature_1}} | ✓ | {{competitor_f1}} |
| {{feature_2}} | ✓ | {{competitor_f2}} |

## Strengths
{{competitor_strengths}}

## Weaknesses
{{competitor_weaknesses}}

## Win Strategy
{{win_strategy}}`,
                categoryId: "research",
            },
        ],
    },
    {
        id: "dm",
        name: "DM Templates",
        type: "dm",
        prompts: [
            {
                id: "dm-1",
                name: "LinkedIn Connect",
                tags: ["LinkedIn", "Networking"],
                content: `Hi {{contact_name}}! 👋

I came across your profile and was impressed by your work at {{company_name}}. I'd love to connect and exchange ideas about {{common_interest}}.

Looking forward to connecting!`,
                categoryId: "dm",
            },
            {
                id: "dm-2",
                name: "Quick Check-in",
                tags: ["Casual", "Follow-up"],
                content: `Hey {{contact_name}}! 

Just wanted to check in and see how things are going with {{project_or_topic}}. 

Any updates on your end? Happy to chat if useful! 🙂`,
                categoryId: "dm",
            },
            {
                id: "dm-3",
                name: "Referral Request",
                tags: ["Warm Intro", "Network"],
                content: `Hi {{contact_name}},

I hope you're doing well! I noticed you're connected with {{referral_name}} at {{target_company}}.

I'm looking to explore potential synergies with their team. Would you be open to making a quick intro? I'd really appreciate it!

Thanks so much,
{{user_name}}`,
                categoryId: "dm",
            },
            {
                id: "dm-4",
                name: "Event Follow-up",
                tags: ["Events", "Networking"],
                content: `Hi {{contact_name}}! 

Great meeting you at {{event_name}} last week! Really enjoyed our conversation about {{topic_discussed}}.

Would love to continue the discussion over coffee/call sometime. What does your schedule look like next week?

Cheers,
{{user_name}}`,
                categoryId: "dm",
            },
            {
                id: "dm-5",
                name: "Content Share",
                tags: ["Value", "Engagement"],
                content: `Hey {{contact_name}}! 👋

Saw your recent post about {{their_topic}} - great insights!

Thought you might find this resource interesting: {{resource_link}}

It covers {{resource_summary}} which seems relevant to what you're working on.

Let me know what you think!`,
                categoryId: "dm",
            },
        ],
    },
];

const DUMMY_VARIABLES: PromptVariable[] = [
    { id: "org-1", name: "company_name", type: "org", description: "Your organization name", icon: "🏢" },
    { id: "org-2", name: "industry", type: "org", description: "Target industry", icon: "🏭" },
    { id: "org-3", name: "product_name", type: "org", description: "Main product/service", icon: "📦" },
    { id: "user-1", name: "user_name", type: "user", description: "Your full name", icon: "👤" },
    { id: "user-2", name: "user_title", type: "user", description: "Your job title", icon: "💼" },
    { id: "user-3", name: "user_email", type: "user", description: "Your email address", icon: "📧" },
    { id: "user-4", name: "contact_name", type: "user", description: "Contact's name", icon: "🧑" },
];

const createVersions = (currentContent: string): PromptVersion[] => [
    { version: "1.3", author: "Adam", timestamp: "12:30pm", isLive: true, content: currentContent },
    { version: "1.2", author: "Adam", timestamp: "2 days ago", isLive: false, content: currentContent.replace("Hi", "Hello").replace("Best regards", "Warm regards") },
    { version: "1.1", author: "Sarah", timestamp: "2 weeks ago", isLive: false, content: currentContent.replace("I noticed", "I saw").replace("15-minute", "20-minute") },
    { version: "1.0", author: "Saleslife", timestamp: "1 year ago", isLive: false, content: "Hello {{contact_name}},\n\nWe would like to introduce our services.\n\nRegards,\n{{user_name}}" },
];

const createHistory = (currentContent: string): PromptHistoryEntry[] => [
    { author: "Adam", action: "edited subject line", note: "Made it more personal", timestamp: "12:30pm", content: currentContent },
    { author: "Adam", action: "updated CTA", timestamp: "Yesterday", content: currentContent.replace("15-minute", "quick") },
    { author: "Sarah", action: "added variables", note: "company_name, contact_name", timestamp: "2 days ago", content: currentContent.replace("{{company_name}}", "Acme Corp") },
    { author: "Mike", action: "created template", timestamp: "1 week ago", content: "Initial template content..." },
];

export function PromptsPageView() {
    const [categories] = useState<PromptCategory[]>(DUMMY_CATEGORIES);
    const [selectedPrompt, setSelectedPrompt] = useState<PromptTemplate | null>(null);
    const [editorContent, setEditorContent] = useState<string>("");
    const [variables] = useState<PromptVariable[]>(DUMMY_VARIABLES);
    const [versions, setVersions] = useState<PromptVersion[]>([]);
    const [history, setHistory] = useState<PromptHistoryEntry[]>([]);
    const [searchValue, setSearchValue] = useState("");
    const [showPreview, setShowPreview] = useState(false);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [selectedVersion, setSelectedVersion] = useState<string | null>(null);

    const editorRef = useRef<HTMLTextAreaElement>(null);

    const handleSelectPrompt = (prompt: PromptTemplate) => {
        setSelectedPrompt(prompt);
        setEditorContent(prompt.content);
        setVersions(createVersions(prompt.content));
        setHistory(createHistory(prompt.content));
        setSelectedVersion("1.3"); // Set latest as selected
    };

    const handleAddPrompt = (categoryId: string) => {
        console.log("Add prompt to category:", categoryId);
    };

    const handleSave = () => {
        setShowSaveModal(true);
    };

    const handleSaveConfirm = (note: string) => {
        console.log("Saving with note:", note, "Content:", editorContent);
        // Add to history
        const newHistoryEntry: PromptHistoryEntry = {
            author: "You",
            action: "saved changes",
            note: note || undefined,
            timestamp: "Just now",
            content: editorContent,
        };
        setHistory([newHistoryEntry, ...history]);
        setShowSaveModal(false);
    };

    const handlePreview = () => {
        setShowPreview(true);
    };

    const handleMakeDefault = () => {
        console.log("Make default");
    };

    const handleMakeAccessible = () => {
        console.log("Make accessible orgwide");
    };

    const handleVersionSelect = (version: PromptVersion) => {
        setEditorContent(version.content);
        setSelectedVersion(version.version);
    };

    const handleHistorySelect = (entry: PromptHistoryEntry) => {
        setEditorContent(entry.content);
    };

    const handleVariableInsert = (variableName: string) => {
        const variable = `{{${variableName}}}`;
        const textarea = editorRef.current;

        if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const newContent = editorContent.slice(0, start) + variable + editorContent.slice(end);
            setEditorContent(newContent);

            // Set cursor position after insertion
            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(start + variable.length, start + variable.length);
            }, 0);
        } else {
            // Fallback: append to end
            setEditorContent(editorContent + variable);
        }
    };

    const handleVariableDrop = (variableName: string, cursorPosition: number) => {
        const variable = `{{${variableName}}}`;
        const newContent = editorContent.slice(0, cursorPosition) + variable + editorContent.slice(cursorPosition);
        setEditorContent(newContent);
    };

    return (
        <div className="flex h-full w-full bg-gradient-to-br from-teams via-teams to-teams-hover/20">
            {/* Left Sidebar - Prompt Categories */}
            <PromptCategorySidebar
                categories={categories}
                selectedPromptId={selectedPrompt?.id || null}
                searchValue={searchValue}
                onSearchChange={setSearchValue}
                onSelectPrompt={handleSelectPrompt}
                onAddPrompt={handleAddPrompt}
            />

            {/* Center - Editor Panel */}
            <PromptEditorPanel
                ref={editorRef}
                content={editorContent}
                onChange={setEditorContent}
                onSave={handleSave}
                onPreview={handlePreview}
                onMakeDefault={handleMakeDefault}
                onMakeAccessible={handleMakeAccessible}
                selectedPrompt={selectedPrompt}
                onVariableDrop={handleVariableDrop}
            />

            {/* Right Side - Variables Panel */}
            <VariablesPanel
                variables={variables}
                onVariableClick={handleVariableInsert}
            />

            {/* Far Right - Versions and History */}
            <div className="w-72 flex flex-col border-l border-teams-divider bg-teams/80 backdrop-blur-sm">
                <VersionsPanel
                    versions={versions}
                    selectedVersion={selectedVersion}
                    onVersionSelect={handleVersionSelect}
                />
                <HistoryPanel
                    history={history}
                    onHistorySelect={handleHistorySelect}
                />
            </div>

            {/* Preview Modal */}
            {showPreview && (
                <PreviewModal
                    content={editorContent}
                    variables={variables}
                    onClose={() => setShowPreview(false)}
                />
            )}

            {/* Save Modal */}
            {showSaveModal && (
                <SaveModal
                    onSave={handleSaveConfirm}
                    onCancel={() => setShowSaveModal(false)}
                />
            )}
        </div>
    );
}

export default PromptsPageView;
