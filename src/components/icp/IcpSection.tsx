import React, { useState } from "react";
import IcpListPane from "./IcpListPane";
import IcpDetailPane from "./IcpDetailPane";
import { useIcpSegments } from "./hooks/useIcpSegments";
import { useIcpGenerateStatus } from "./hooks/useIcpGenerateStatus";

export default function IcpSection() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, allSegments, isLoading, error, refetch } = useIcpSegments();
  const { status, refetch: refetchStatus } = useIcpGenerateStatus();

  const selected = selectedId
    ? allSegments.find((s) => s.id === selectedId) ?? null
    : null;

  const handleRetry = () => {
    refetch();
    refetchStatus();
  };

  return (
    <>
      <IcpListPane
        data={data}
        isLoading={isLoading}
        error={error}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onRetry={handleRetry}
        generateStatus={status}
      />
      <div className="flex-1 min-w-0 min-h-0 h-full overflow-hidden">
        <IcpDetailPane segment={selected} hasSelection={!!selectedId} />
      </div>
    </>
  );
}
