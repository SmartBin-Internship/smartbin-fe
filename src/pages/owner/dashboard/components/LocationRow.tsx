import React from "react";
import { MapPin } from "lucide-react";
import type { BinCard } from "../../../../types/bin";

interface LocationRowProps {
  bin: BinCard;
}

export const LocationRow: React.FC<LocationRowProps> = ({ bin }) => {
  return (
    <div className="mt-1.5 flex items-center gap-1">
      <p className="m-0 flex min-w-0 flex-1 items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="truncate">{bin.location}</span>
      </p>
    </div>
  );
};
