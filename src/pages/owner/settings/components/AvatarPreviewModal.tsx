import React from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";

interface AvatarPreviewModalProps {
  avatarSrc: string;
  fullName: string;
  email: string;
  onClose: () => void;
}

export const AvatarPreviewModal: React.FC<AvatarPreviewModalProps> = ({
  avatarSrc,
  fullName,
  email,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="relative max-h-[85vh] max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-black/50 text-white hover:bg-black/70"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <img
          src={avatarSrc}
          alt={fullName || "Profile"}
          className="max-h-[85vh] w-full object-contain"
        />
        <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800">
          <p className="m-0 text-sm font-semibold text-slate-800 dark:text-slate-100">
            {fullName || "Owner"}
          </p>
          <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {email}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
