import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Check, Copy, Cpu } from "lucide-react";
import type { BinCard, SmartBin } from "../../../../../types/bin";

interface HardwareCardProps {
  raw: SmartBin;
  bin: BinCard;
}

export const HardwareCard: React.FC<HardwareCardProps> = ({ raw, bin }) => {
  const { t } = useTranslation();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      whileHover={{ y: -2 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <h3 className="m-0 mb-4 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
        <Cpu className="h-4 w-4 text-emerald-600" />
        {t("binDetails.hardware")}
      </h3>
      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
        {[
          {
            key: "eui",
            label: t("binDetails.deviceEui"),
            value: raw.deviceEui,
          },
          { key: "id", label: t("binDetails.binId"), value: raw.id },
          {
            key: "created",
            label: t("binDetails.created"),
            value: new Date(raw.createdAt).toLocaleDateString(),
            copy: false as boolean | undefined,
          },
          {
            key: "updated",
            label: t("binDetails.lastUpdated"),
            value: bin.lastUpdated,
            copy: false as boolean | undefined,
          },
        ].map((item) => (
          <div
            key={item.key}
            className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 dark:border-slate-600/60 dark:bg-slate-800/70"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="m-0 text-[10px] font-bold uppercase text-slate-400 dark:text-slate-400">
                {item.label}
              </p>
              {item.copy !== false && (
                <button
                  type="button"
                  onClick={() => void copyText(item.key, item.value)}
                  className="cursor-pointer rounded border-none bg-transparent p-0.5 text-slate-400 transition hover:text-emerald-600 dark:hover:text-emerald-400"
                  title={t("common.copy", { defaultValue: "Copy" })}
                >
                  {copiedKey === item.key ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
            <p className="m-0 mt-0.5 break-all font-mono font-bold text-slate-800 dark:text-slate-100">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
