import { Provider } from "@/types";
import { Upload } from "lucide-react";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import IntegrationHeader from "./IntegrationHeader";

interface UploadFormProps {
  provider: Provider;
  onBack: () => void;
  onSubmit: (file: File) => void;
  isEditing?: boolean;
}

export default function UploadForm({ provider, onBack, onSubmit, isEditing = false }: UploadFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "application/json": [".json"],
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFile) {
      onSubmit(selectedFile);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <IntegrationHeader title={`${isEditing ? 'Edit' : 'Configure'} ${provider.name}`} onBack={onBack} />

      <div className="flex-1 p-6">
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer teams-transition ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-teams-border hover:border-primary"
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-12 h-12 mx-auto mb-6 text-muted-foreground" />
            <p className="text-base text-muted-foreground">
              {isDragActive
                ? "Drop the file here"
                : "Drag and drop a file here, or click to select"}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Supported formats: CSV, XLSX, XLS, JSON
            </p>
          </div>

          {selectedFile && (
            <div className="p-4 bg-teams-input rounded-md">
              <p className="text-sm truncate">{selectedFile.name}</p>
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-sm font-medium text-foreground bg-teams-input hover:bg-teams-input/90 rounded-md teams-transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedFile}
              className="px-4 py-2 text-sm font-medium text-white bg-teams-icon-hover hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-md teams-transition"
            >
              Upload File
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}