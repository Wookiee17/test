# Deal Intelligence - Aggregated Meeting Synthesis on Deal Page

**Status:** To Do · **Type:** Task

---

**USER STORY**

As a **sales representative**

I want **a synthesized summary of all meetings associated with a deal displayed on the Deal Detail page**

So that **I can instantly understand the full conversation history and key themes across all interactions without reviewing each meeting individually**



**BUSINESS CONTEXT**

Sales reps managing active deals often lose context across multiple touchpoints. By surfacing a single synthesized view of all meeting intelligence on the Deal page — reusing the same aggregation logic already built for meeting preparation — reps can walk into any conversation fully briefed, improving deal velocity and reducing the risk of missed commitments or repeated discovery.



**ACCEPTANCE CRITERIA**

- Note: This is a full reuse of the logic used for meeting preparation. Please let Amit know if there is anything that requires change
- A 'Meeting Intelligence' section is displayed on the Deal Detail page for any deal that has one or more associated meetings.
- The section renders a synthesized summary across all meetings linked to the deal, covering key themes, pain points, next steps, and stakeholder sentiment — using the same aggregation logic as the existing meeting preparation feature.
- The synthesis updates dynamically as new meetings are added or existing meeting summaries are updated.
- If no meetings are associated with the deal, the section displays an empty state with a prompt to link or record a meeting.
- The synthesis is clearly labelled with the number of meetings it covers (e.g. 'Based on 4 meetings').
- The feature is accessible to any user with read access to the deal.



**UX / EXPERIENCE NOTES**

The Meeting Intelligence section should appear prominently on the Deal Detail page — recommended placement below deal metadata and above the activity timeline. Reuse the existing synthesis component from meeting preparation exactly as-is to ensure visual and functional consistency. No new UI patterns should be introduced for this story.



**TECHNICAL NOTES**

Reuse the existing meeting aggregation and synthesis service already implemented for the meeting preparation flow. The Deal Detail page should pass the list of associated meeting IDs to this service and render the returned synthesis payload. No new AI prompts or summarization logic are required for this story. This is a display integration, not a new AI feature.
