import React from "react";

export const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  align = "left",
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  action?: React.ReactNode;
}) => (
  <div
    className={`flex flex-col gap-4 ${
      align === "center"
        ? "items-center text-center max-w-2xl mx-auto"
        : "md:flex-row md:items-end md:justify-between"
    }`}
  >
    <div className={align === "center" ? "" : "max-w-xl"}>
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#30cf77] mb-2">
          {eyebrow}
        </p>
      )}
      <h2 className="font-poppins text-3xl md:text-4xl font-bold text-slate-900">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-slate-600 leading-relaxed">{subtitle}</p>
      )}
    </div>
    {action && align !== "center" && <div>{action}</div>}
  </div>
);

export const CardSkeleton = () => (
  <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse">
    <div className="h-56 bg-[#e2ffef]" />
    <div className="p-5 space-y-3">
      <div className="h-4 bg-slate-200 rounded w-1/3" />
      <div className="h-5 bg-slate-200 rounded w-3/4" />
      <div className="h-4 bg-slate-100 rounded w-full" />
      <div className="flex justify-between pt-2">
        <div className="h-5 bg-slate-200 rounded w-24" />
        <div className="h-8 bg-[#c5f8dc] rounded-full w-20" />
      </div>
    </div>
  </div>
);

export const EmptyState = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) => (
  <div className="rounded-2xl border-2 border-dashed border-[#c5f8dc] bg-[#eefdf4] py-14 px-6 text-center">
    <h3 className="font-poppins text-xl font-bold text-slate-900">{title}</h3>
    <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    confirmed: "bg-[#c5f8dc] text-[#14532d] border-[#47da93]",
    paid: "bg-[#c5f8dc] text-[#14532d] border-[#47da93]",
    completed: "bg-sky-50 text-sky-700 border-sky-200",
    resolved: "bg-[#c5f8dc] text-[#14532d] border-[#47da93]",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    in_progress: "bg-amber-50 text-amber-700 border-amber-200",
    new: "bg-sky-50 text-sky-700 border-sky-200",
    cancelled: "bg-rose-50 text-rose-700 border-rose-200",
    refunded: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
};
