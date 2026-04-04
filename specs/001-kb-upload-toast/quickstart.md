# Quickstart: Knowledge Base Upload/Submit Feedback

## What Changes

**Single file**: `src/components/knowledge/KnowledgeDetailView.tsx`

### 1. Add toast import

```tsx
import { toast } from "@/components/ui/use-toast";
```

### 2. Update `handleFileUpload`

```tsx
const handleFileUpload = async (files: FileList) => {
  if (!files.length) return;
  setIsUploading(true);

  const { dismiss } = toast({
    title: "Processing your data...",
    description: "Your file is being uploaded.",
    duration: Infinity,
  });

  try {
    const formData = new FormData();
    formData.append("company_id", localStorage.getItem("orgId") || "");
    formData.append("file", files[0]);

    const response = await fetch(`${GoLang_API_BASE_URL2}/A1B2C3D4`, {
      method: "POST",
      headers: {
        accept: "application/json",
        authToken: localStorage.getItem("authToken") || "",
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to upload file");
    }

    dismiss();
    toast({
      title: "Processing completed",
      description: "Your file has been uploaded successfully.",
      duration: 3000,
    });

    refreshAnswers();
  } catch (error) {
    console.error("Error uploading file:", error);
    dismiss();
    toast({
      title: "Upload failed",
      description: "Please try again.",
      variant: "destructive",
    });
  } finally {
    setIsUploading(false);
  }
};
```

### 3. Update `handleUrlSubmit`

```tsx
const handleUrlSubmit = async (questionId: string | undefined, url: string) => {
  if (!questionId || !url.trim()) return;

  const { dismiss } = toast({
    title: "Processing your data...",
    description: "Your URL is being saved.",
    duration: Infinity,
  });

  try {
    const formData = new URLSearchParams();
    formData.append("company_id", "stringa");
    formData.append("url", url.trim());

    const response = await fetch(`${GoLang_API_BASE_URL2}/E5F6A7B8`, {
      method: "POST",
      headers: {
        accept: "application/json",
        authToken: localStorage.getItem("authToken") || "",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      throw new Error("Failed to save URL");
    }

    dismiss();
    toast({
      title: "Processing completed",
      description: "Your URL has been saved successfully.",
      duration: 3000,
    });

    refreshAnswers();
  } catch (error) {
    console.error("Error saving URL:", error);
    dismiss();
    toast({
      title: "Failed to save URL",
      description: "Please try again.",
      variant: "destructive",
    });
  }
};
```

### 4. Remove auto-scroll effect

Remove this `useEffect` block entirely:

```tsx
// DELETE THIS BLOCK
// Auto-scroll to selected group
useEffect(() => {
  if (group && selectedGroupRef.current) {
    selectedGroupRef.current.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}, [group]);
```

## Test Scenarios

| Scenario | Expected |
|----------|----------|
| Upload valid file | "Processing your data..." toast → "Processing completed" toast (auto-dismisses ~3s) |
| Upload fails (network error) | "Processing your data..." → "Upload failed. Please try again." |
| Submit valid URL | "Processing your data..." toast → "Processing completed" toast |
| Submit URL fails | "Processing your data..." → "Failed to save URL. Please try again." |
| Upload while scrolled mid-page | Scroll position unchanged after upload |
| Submit URL while scrolled mid-page | Scroll position unchanged after submit |
