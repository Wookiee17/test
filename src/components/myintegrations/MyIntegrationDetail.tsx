import { API_BASE_URL } from "@/lib/utils";
import { config } from "@/config/env";
import { Provider, LoggedinDetailModel } from "@/types";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Trash2, RefreshCcw, Upload, Download } from "lucide-react";
import { useState, useEffect, useCallback, useRef } from "react";
import { useDropzone } from "react-dropzone";
import HubSpotSyncLogPanel from "@/components/hubspot-sync-log/HubSpotSyncLogPanel";

type MyIntegrationDetailProps = {
  provider: Provider;
  onBack: () => void;
  onRelogin: (provider: Provider) => void;
  onRemove: (userProviderId: string) => void;
  onInstall?: (provider: Provider) => void;
};

export default function MyIntegrationDetail({
  provider,
  onBack,
  onRelogin,
  onRemove,
  onInstall,
}: MyIntegrationDetailProps) {
  const [loggedinDetails, setLoggedinDetails] = useState<LoggedinDetailModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadType, setUploadType] = useState<'contacts' | 'companies' | 'deals' | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingUploadType, setPendingUploadType] = useState<'contacts' | 'companies' | 'deals' | null>(null);

  useEffect(() => {
    fetchLoggedinDetails();
  }, [provider.id]);

  const fetchLoggedinDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const authToken = localStorage.getItem('authToken');

      const response = await fetch(
        `${API_BASE_URL}/1626D9F5?providerId=${provider.id}`,
        {
          method: 'GET',
          headers: {
            'authToken': authToken,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch logged-in provider details');
      }

      const data: LoggedinDetailModel[] = await response.json();
      setLoggedinDetails(data);
    } catch (err) {
      console.error('Error fetching logged-in provider details:', err);
      setError('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  // Trigger upload for a specific type directly from buttons
  const handleUploadFor = async (type: 'contacts' | 'companies' | 'deals') => {
    // If a file is already chosen via drag-drop flow, use it
    if (selectedFile) {
      await performUpload(type, selectedFile);
      return;
    }
    // Otherwise trigger hidden picker and upload after selection
    setPendingUploadType(type);
    setUploadError(null);
    setUploadSuccess(null);
    fileInputRef.current?.click();
  };

  const handleHiddenFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file && pendingUploadType) {
      await performUpload(pendingUploadType, file);
    }
  };

  const handleRemove = async (userProviderId: string) => {
    try {
      const authToken = localStorage.getItem('authToken');

      const response = await fetch(
        `${API_BASE_URL}/FC4BD630?userProviderId=${userProviderId}`,
        {
          method: 'POST',
          headers: {
            'authToken': authToken,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to remove provider');
      }

      onRemove(userProviderId);
    } catch (err) {
      console.error('Error removing provider:', err);
      setError('Failed to remove provider');
    }
  };
  // Check if provider is a CRM provider
  const isCrmProvider = provider.providerTypeName === "CRM" ||
    provider.providerTypeId === "002070f6-bd5c-4779-b637-e2007cbc4c5f";

  // File upload handlers
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
      setUploadError(null);
      setUploadSuccess(null);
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

  // Common upload performer used by all flows
  const performUpload = async (type: 'contacts' | 'companies' | 'deals', file: File) => {
    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const authToken = localStorage.getItem('authToken');
      const response = await fetch(
        `${config.apis.golang}/E2786AAC?x-client=test&type=${type}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            authToken: authToken || '',
          },
          body: formData,
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to upload ${type}`);
      }
      setUploadSuccess(`${type} uploaded successfully`);
      setSelectedFile(null);
      toast({
        title: "Upload complete",
        description: `${type} uploaded successfully`,
      });
    } catch (err) {
      console.error(`Error uploading ${type}:`, err);
      setUploadError(`Failed to upload ${type}`);
    } finally {
      setIsUploading(false);
      setPendingUploadType(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !uploadType) return;

    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const authToken = localStorage.getItem('authToken');

      const response = await fetch(
        `${config.apis.golang}/E2786AAC?x-client=test&type=${uploadType}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            authToken: authToken || '',
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to upload ${uploadType}`);
      }

      setUploadSuccess(`${uploadType} uploaded successfully`);
      setSelectedFile(null);
      toast({
        title: "Upload complete",
        description: `${uploadType} uploaded successfully`,
      });
      // Auto-close the upload panel by simulating a Cancel after success
      cancelUpload();
    } catch (err) {
      console.error(`Error uploading ${uploadType}:`, err);
      setUploadError(`Failed to upload ${uploadType}`);
    } finally {
      setIsUploading(false);
    }
  };

  const cancelUpload = () => {
    setUploadType(null);
    setSelectedFile(null);
    setUploadError(null);
    setUploadSuccess(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 p-4 border-b border-teams-border">
        <button
          onClick={onBack}
          className="p-2 rounded-md hover:bg-teams-hover teams-transition"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-teams-input flex items-center justify-center overflow-hidden">
            <img
              src={`https://wcst01.blob.core.windows.net/provider/${provider.id}.png`}
              alt={provider.name}
              className="w-7 h-7 object-contain"
            />
          </div>
          <div>
            <h2 className="text-xs font-semibold">{provider.name}</h2>
            <p className="text-xs text-muted-foreground">Installed integration</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="bg-teams rounded-lg p-4 border border-teams-border">
          <h3 className="text-xs font-semibold mb-2">Details</h3>
          <div className="text-xs text-muted-foreground space-y-1">
            <p><span className="text-foreground">Provider:</span> {provider.name}</p>
            {provider.providerTypeName && (
              <p><span className="text-foreground">Type:</span> {provider.providerTypeName}</p>
            )}
            {provider.description && (
              <p className="mt-2">{provider.description}</p>
            )}
          </div>
        </div>

        {/* Logged-in Accounts */}
        <div className="bg-teams rounded-lg p-4 border border-teams-border">
          <h3 className="text-xs font-semibold mb-2">Connected Accounts</h3>
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teams-primary"></div>
            </div>
          ) : error ? (
            <div className="text-red-500 text-sm">{error}</div>
          ) : loggedinDetails.length > 0 ? (
            <div className="space-y-3">
              {loggedinDetails.map((detail, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-teams-input rounded-md">
                  <div className="text-xs">
                    <p className="text-foreground font-medium">{detail.emailAddress}</p>
                    <p className="text-muted-foreground text-xs">Connected account</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onRelogin(provider)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 text-xs"
                    >
                      <RefreshCcw className="w-3 h-3" />
                      Relogin
                    </button>
                    <button
                      onClick={() => handleRemove(detail.userProviderId)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-red-600 text-white hover:bg-red-600/90 text-xs"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">No connected accounts found</p>

              {/* Install button when no devices are connected */}
              {onInstall && (
                <button
                  onClick={() => onInstall(provider)}
                  className="w-48 mx-auto py-2 px-4 bg-teams-icon-hover text-white rounded-md hover:bg-teams-icon-hover/90 teams-transition flex items-center justify-center gap-2 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Install {provider.name}
                </button>
              )}
            </div>
          )}
        </div>

        {provider.features && provider.features.length > 0 && (
          <div className="bg-teams rounded-lg p-4 border border-teams-border">
            <h3 className="text-xs font-semibold mb-2">Features</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              {provider.features.map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>
          </div>
        )}

        {/* File Upload UI for CRM integrations */}
        {isCrmProvider && (
          <div className="bg-teams rounded-lg p-4 border border-teams-border">
            <h3 className="text-xs font-semibold mb-2">Data Upload</h3>
            {/* Hidden input used by sync buttons to pick files on demand */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/json,text/csv"
              onChange={handleHiddenFileChange}
              style={{ display: 'none' }}
            />

            {uploadType ? (
              <div className="space-y-4">
                <p className="text-xs font-medium">Upload {uploadType} file</p>

                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer teams-transition ${isDragActive
                      ? "border-primary bg-primary/5"
                      : "border-teams-border hover:border-primary"
                    }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    {isDragActive
                      ? "Drop the file here"
                      : "Drag and drop a file here, or click to select"}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Supported formats: CSV, XLSX, XLS, JSON
                  </p>
                </div>

                {selectedFile && (
                  <div className="p-3 bg-teams-input rounded-md">
                    <p className="text-xs truncate">{selectedFile.name}</p>
                  </div>
                )}

                {uploadError && (
                  <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
                    {uploadError}
                  </div>
                )}

                {uploadSuccess && (
                  <div className="p-3 bg-green-100 text-green-700 rounded-md text-sm">
                    {uploadSuccess}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 mt-4">
                  <button
                    type="button"
                    onClick={cancelUpload}
                    className="px-4 py-2 text-sm font-medium text-foreground bg-teams-input hover:bg-teams-input/90 rounded-md teams-transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={!selectedFile || isUploading}
                    className="px-4 py-2 text-sm font-medium text-white bg-teams-icon-hover hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-md teams-transition flex items-center gap-2"
                  >
                    {isUploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Uploading...
                      </>
                    ) : (
                      <>Upload File</>
                    )}
                  </button>
                </div>

                {/* Sync buttons for specific entities */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => handleUploadFor('contacts')}
                    disabled={!selectedFile || isUploading}
                    className="p-3 bg-teams-input hover:bg-teams-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-md teams-transition text-sm font-medium"
                  >
                    Sync Contacts
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUploadFor('companies')}
                    disabled={!selectedFile || isUploading}
                    className="p-3 bg-teams-input hover:bg-teams-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-md teams-transition text-sm font-medium"
                  >
                    Sync Companies
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUploadFor('deals')}
                    disabled={!selectedFile || isUploading}
                    className="p-3 bg-teams-input hover:bg-teams-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-md teams-transition text-sm font-medium"
                  >
                    Sync Deals
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setUploadType('contacts')}
                    className="p-4 bg-teams-input hover:bg-teams-hover rounded-md teams-transition flex flex-col items-center gap-2"
                  >
                    <Upload className="w-6 h-6 text-teams-icon-hover" />
                    <span className="text-xs font-medium">Upload Contacts</span>
                  </button>
                  <button
                    onClick={() => setUploadType('companies')}
                    className="p-4 bg-teams-input hover:bg-teams-hover rounded-md teams-transition flex flex-col items-center gap-2"
                  >
                    <Upload className="w-6 h-6 text-teams-icon-hover" />
                    <span className="text-xs font-medium">Upload Companies</span>
                  </button>
                  <button
                    onClick={() => setUploadType('deals')}
                    className="p-4 bg-teams-input hover:bg-teams-hover rounded-md teams-transition flex flex-col items-center gap-2"
                  >
                    <Upload className="w-6 h-6 text-teams-icon-hover" />
                    <span className="text-xs font-medium">Upload Deals</span>
                  </button>
                </div>

                {/* Sync buttons visible by default */}
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => handleUploadFor('contacts')}
                    disabled={isUploading}
                    className="p-3 bg-teams-input hover:bg-teams-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-md teams-transition text-sm font-medium"
                  >
                    Sync Contacts
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUploadFor('companies')}
                    disabled={isUploading}
                    className="p-3 bg-teams-input hover:bg-teams-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-md teams-transition text-sm font-medium"
                  >
                    Sync Companies
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUploadFor('deals')}
                    disabled={isUploading}
                    className="p-3 bg-teams-input hover:bg-teams-hover disabled:opacity-50 disabled:cursor-not-allowed rounded-md teams-transition text-sm font-medium"
                  >
                    Sync Deals
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SAL-320: HubSpot Sync Log — shown for HubSpot (CRM) provider only */}
        {isCrmProvider && provider.name.toLowerCase().includes("hubspot") && (
          <div className="bg-teams rounded-lg p-4 border border-teams-border">
            <HubSpotSyncLogPanel />
          </div>
        )}
      </div>
    </div>
  );
}

