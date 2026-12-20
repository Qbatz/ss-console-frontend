import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDashboard } from "../../Context/DashboardContext";
import DashboardLayout from "../SidebarScreen/SidebarLayout";
import Toast from "../SuccessModal/ToastDesign";


const formatAmount = (amount) =>
  amount == null
    ? "-"
    : `₹${Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

const isChanged = (oldAmount, newAmount) =>
  Number(oldAmount ?? 0) !== Number(newAmount ?? 0);



const Icon = ({ path, className = "w-5 h-5" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d={path} />
  </svg>
);

const ICONS = {
  doc: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M9 13h6 M9 17h6",
  hash: "M5 9h14 M5 15h14 M10 3 8 21 M16 3l-2 18",
  tag: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z M7.5 7.5h.01",
  check: "M5 13l4 4L19 7",
  alert: "M12 9v4 M12 17h.01 M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  back: "M19 12H5 M11 18l-6-6 6-6",
  refresh: "M21 12a9 9 0 1 1-3-6.7 M21 3v6h-6",
};



const SectionCard = ({ title, subtitle, children }) => (
  <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 shrink-0">
    <div className="mb-3 text-left">
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
    {children}
  </section>
);

const AmountCard = ({ title, oldAmount, newAmount }) => {
  const changed = isChanged(oldAmount, newAmount);

  return (
    <div
      className={`relative rounded-xl border p-3 min-w-0 transition-all hover:-translate-y-0.5 hover:shadow-md ${
        changed
          ? "border-amber-200 bg-gradient-to-br from-amber-50 to-white"
          : "border-slate-200 bg-gradient-to-br from-slate-50 to-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <p className="text-xs font-semibold text-slate-600 truncate">{title}</p>
        <span
          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap ${
            changed
              ? "bg-amber-100 text-amber-700"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {changed ? "Changed" : "Same"}
        </span>
      </div>

      <p className="text-[11px] text-slate-400 uppercase tracking-wide">Old</p>
      <p
        className={`text-sm font-medium text-slate-500 whitespace-nowrap ${
          changed ? "line-through decoration-slate-300" : ""
        }`}
      >
        {formatAmount(oldAmount)}
      </p>

      <div className="flex items-center gap-1 my-1.5 text-slate-300">
        <div className="h-px flex-1 bg-slate-200" />
        <Icon path={ICONS.arrow} className="w-3.5 h-3.5 rotate-90" />
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <p className="text-[11px] text-slate-400 uppercase tracking-wide">New</p>
      <p
        className={`text-base font-bold whitespace-nowrap ${
          changed ? "text-amber-600" : "text-slate-900"
        }`}
      >
        {formatAmount(newAmount)}
      </p>
    </div>
  );
};

const StatTile = ({ title, value, dot }) => (
  <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-3 min-w-0">
    <div className="flex items-center gap-2 mb-1">
      <span className={`w-2 h-2 rounded-full ${dot}`} />
      <p className="text-xs text-slate-500 truncate">{title}</p>
    </div>
    <p className="text-base font-semibold text-slate-800 whitespace-nowrap">
      {value}
    </p>
  </div>
);

const InfoItem = ({ icon, title, value, badge }) => (
  <div className="flex items-center gap-3 min-w-0">
    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
      <Icon path={icon} />
    </div>
    <div className="text-left min-w-0">
      <p className="text-xs text-slate-400">{title}</p>
      {badge ? (
        <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
          {value}
        </span>
      ) : (
        <p className="text-sm font-semibold text-slate-800 truncate">{value}</p>
      )}
    </div>
  </div>
);

/* ---------- main component ---------- */

const UpdateInvoice = () => {
  const { initializeInvoiceAmount, updateInvoiceAmount } = useDashboard();
  const { hostelId, invoiceId } = useParams();
  const navigate = useNavigate();

  const [invoiceData, setInvoiceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [updating, setUpdating] = useState(false);
 const [modalType, setModalType] = useState("success");
    const [showSuccess, setShowSuccess] = useState(false);
    const [message, setMessage] = useState("");
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await initializeInvoiceAmount(hostelId, invoiceId);

        if (res.success) {
          setInvoiceData(res.data);
        } else {
          setError(res.message || "Unable to load invoice details");
        }
      } catch (err) {
        setError("Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [hostelId, invoiceId]);

  const handleUpdateInvoice = async () => {
    try {
      setUpdating(true);

      // Request body needs to match the PUT API schema.
      const payload = {};

      const res = await updateInvoiceAmount(hostelId, invoiceId, payload);

      if (res.success) {
        
      

       
        const updated = await initializeInvoiceAmount(hostelId, invoiceId);

        if (updated.success) {
          setInvoiceData(updated.data);
           setModalType("success");
            setMessage(res.data);
            setShowSuccess(true);
            setShowConfirm(false);
           
            setTimeout(() => {
                setShowSuccess(false);

            }, 800);
        }
      }
       else { setModalType("error");
            setMessage(res.message);
            setShowSuccess(true);
           
            setTimeout(() => {
                setShowSuccess(false);

            }, 800);
       
      }
    } catch (error) {
      alert("Something went wrong");
    } finally {
      setUpdating(false);
    }
  };

  /* ---------- states ---------- */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="h-[calc(100vh-90px)] flex flex-col items-center justify-center gap-3 text-slate-500">
          <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
          <p className="text-sm">Loading invoice...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-6 flex justify-center">
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 rounded-xl px-5 py-4 text-sm">
            <Icon path={ICONS.alert} />
            {error}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!invoiceData) return null;

  const { oldValues, newValues } = invoiceData;

  const changedCount = [
    "invoiceAmount",
    "payableAmount",
    "totalAmount",
    "subTotal",
    "balanceAmount",
  ].filter((k) => isChanged(oldValues?.[k], newValues?.[k])).length;

  return (
    <DashboardLayout>
         <Toast
                show={showSuccess}
                message={message}
                type={modalType}

            />
      <div className="min-h-[calc(100vh-90px)] w-full bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 p-4">
        <div className="max-w-7xl mx-auto flex flex-col gap-3">
          {/* Header */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 text-white px-5 py-4 shadow-lg shadow-indigo-200/60">
            <div className="absolute -right-8 -top-10 w-40 h-40 rounded-full bg-white/10" />
            <div className="absolute right-24 -bottom-12 w-32 h-32 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-left">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  title="Back"
                  className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 active:scale-95 backdrop-blur flex items-center justify-center transition shrink-0"
                >
                  <Icon path={ICONS.back} className="w-5 h-5" />
                </button>
               
                <div>
                  <h2 className="text-xl font-semibold leading-tight">
                    Update Invoice
                  </h2>
                  <p className="text-xs text-indigo-100 mt-0.5">
                    Review invoice details before updating
                  </p>
                </div>
              </div>

              
            </div>
          </div>

          {/* Invoice Information */}
          <SectionCard title="Invoice Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoItem
                icon={ICONS.hash}
                title="Invoice Number"
                value={invoiceData.invoiceNumber}
              />
              <InfoItem
                icon={ICONS.tag}
                title="Invoice Type"
                value={invoiceData.invoiceType}
                badge
              />
            </div>
          </SectionCard>

          {/* Invoice Amount Details */}
          <SectionCard
            title="Invoice Amount Details"
            subtitle="Comparison of existing and recalculated values"
          >
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <AmountCard
                title="Invoice Amount"
                oldAmount={oldValues?.invoiceAmount}
                newAmount={newValues?.invoiceAmount}
              />
              <AmountCard
                title="Payable Amount"
                oldAmount={oldValues?.payableAmount}
                newAmount={newValues?.payableAmount}
              />
              <AmountCard
                title="Total Amount"
                oldAmount={oldValues?.totalAmount}
                newAmount={newValues?.totalAmount}
              />
              <AmountCard
                title="Sub Total"
                oldAmount={oldValues?.subTotal}
                newAmount={newValues?.subTotal}
              />
              <AmountCard
                title="Balance Amount"
                oldAmount={oldValues?.balanceAmount}
                newAmount={newValues?.balanceAmount}
              />
            </div>
          </SectionCard>
{/* Payment Status */}
<SectionCard title="Payment Status">
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

    <InfoItem
      icon={ICONS.check}
      title="Old Payment Status"
      value={oldValues?.paymentStatus || "-"}
      badge
    />

    <InfoItem
      icon={ICONS.check}
      title="New Payment Status"
      value={newValues?.paymentStatus || "-"}
      badge
    />

  </div>
</SectionCard>
          {/* Payment & Adjustments */}
          <SectionCard title="Payment & Adjustments">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-left">
              <StatTile
                title="Items Amount"
                value={formatAmount(invoiceData.itemsAmount)}
                dot="bg-indigo-500"
              />
              <StatTile
                title="Deduction"
                value={formatAmount(invoiceData.deductionAmount)}
                dot="bg-rose-500"
              />
              <StatTile
                title="Discount"
                value={formatAmount(invoiceData.discountAmount)}
                dot="bg-amber-500"
              />
              <StatTile
                title="Paid Amount"
                value={formatAmount(invoiceData.paidAmount)}
                dot="bg-emerald-500"
              />
              <StatTile
                title="Redemption Amount"
                value={formatAmount(invoiceData.redemptionAmount)}
                dot="bg-violet-500"
              />
            </div>
          </SectionCard>

          {/* Footer */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-left">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  invoiceData.canUpdate
                    ? "bg-emerald-100 text-emerald-600"
                    : "bg-red-100 text-red-500"
                }`}
              >
                <Icon
                  path={invoiceData.canUpdate ? ICONS.check : ICONS.alert}
                />
              </div>
              <div>
                <p className="text-xs text-slate-400">Update Availability</p>
                <p
                  className={`text-sm font-semibold ${
                    invoiceData.canUpdate ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {invoiceData.canUpdate
                    ? "This invoice can be updated"
                    : invoiceData.reason || "This invoice cannot be updated"}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!invoiceData.canUpdate}
              onClick={() => setShowConfirm(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-200 hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none disabled:cursor-not-allowed"
            >
              <Icon path={ICONS.refresh} className="w-4 h-4" />
              Update Invoice
            </button>
          </div>
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-[420px] max-w-[90%] p-6 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <Icon path={ICONS.refresh} className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-semibold text-slate-800 mt-4">
              Confirm Invoice Update
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Are you sure you want to update invoice{" "}
              <span className="font-semibold text-slate-700">
                {invoiceData.invoiceNumber}
              </span>
              ? {changedCount} field{changedCount === 1 ? "" : "s"} will be
              recalculated.
            </p>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={updating}
                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleUpdateInvoice}
                disabled={updating}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-110 disabled:opacity-60"
              >
                {updating ? "Updating..." : "Yes, Update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default UpdateInvoice;
