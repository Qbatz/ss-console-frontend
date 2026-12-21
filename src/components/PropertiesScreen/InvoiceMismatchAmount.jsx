
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDashboard } from "../../Context/DashboardContext";
import Circle from "../../assets/menucircle.png";
import { createPortal } from "react-dom";

const AmountMismatch = () => {
  const { getAmountMismatch } = useDashboard();
  const { hostelId } = useParams();
  const navigate = useNavigate();

  const [mismatchData, setMismatchData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(50);

  const [openActionId, setOpenActionId] = useState(null);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  const menuRef = useRef(null);

  // Fetch Amount Mismatch
  const fetchAmountMismatch = async (page = 1, size = pageSize) => {
    try {
      setLoading(true);
      setOpenActionId(null);

      const res = await getAmountMismatch(
        hostelId,
        page,
        size,
        ""
      );

      if (res.success) {
        setMismatchData(res.data?.invoiceList || []);
        setTotalPages(res.data?.totalPages || 1);
        setTotalItems(res.data?.totalItems || 0);
        setCurrentPage(res.data?.currentPage || page);
      } else {
        setMismatchData([]);
        setTotalPages(1);
        setTotalItems(0);
        setCurrentPage(1);
      }
    } catch (error) {
      console.error("Amount Mismatch Error:", error);
      setMismatchData([]);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hostelId) {
      fetchAmountMismatch(1, pageSize);
    }
  }, [hostelId, pageSize]);

  // Outside click closes action menu
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpenActionId(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Page change
  const handlePageChange = (page) => {
    if (
      page >= 1 &&
      page <= totalPages &&
      page !== currentPage &&
      !loading
    ) {
      fetchAmountMismatch(page, pageSize);
    }
  };

  // Page size change
  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  // Update Invoice navigation
  const handleUpdateInvoice = (invoiceId) => {
    setOpenActionId(null);
    navigate(`/update-invoice/${hostelId}/${invoiceId}`);
  };

  const startRecord =
    totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const endRecord = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="p-5">

      {/* Table */}
      <div className="max-h-[300px] overflow-auto bg-white rounded-lg border border-gray-300">

        <table className="min-w-max w-full text-sm text-left border-separate border-spacing-0">

          <thead>
            <tr>
              <th className="sticky top-0 left-0 z-50 bg-gray-100 px-4 py-3 min-w-[70px] border-b border-gray-300">
                S.No
              </th>

              <th className="sticky top-0 left-[70px] z-50 bg-gray-100 px-4 py-3 min-w-[190px] whitespace-nowrap border-b border-gray-300">
                Tenant Name
              </th>

              <th className="sticky top-0 z-40 bg-gray-100 px-4 py-3 whitespace-nowrap border-b border-gray-300">
                Invoice Number
              </th>

              <th className="sticky top-0 z-40 bg-gray-100 px-4 py-3 whitespace-nowrap border-b border-gray-300">
                Invoice Type
              </th>

              <th className="sticky top-0 z-40 bg-gray-100 px-4 py-3 whitespace-nowrap border-b border-gray-300">
                Payment Status
              </th>

              <th className="sticky top-0 z-40 bg-gray-100 px-4 py-3 whitespace-nowrap border-b border-gray-300">
                Payable Amount
              </th>

              <th className="sticky top-0 z-40 bg-gray-100 px-4 py-3 whitespace-nowrap border-b border-gray-300">
                Total Amount
              </th>

              <th className="sticky top-0 z-40 bg-gray-100 px-4 py-3 whitespace-nowrap border-b border-gray-300">
                Difference
              </th>

              <th className="sticky top-0 right-0 z-50 bg-gray-100 px-4 py-3 text-center min-w-[80px] border-b border-gray-300">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" className="text-center py-6">
                  Loading...
                </td>
              </tr>
            ) : mismatchData.length > 0 ? (
              mismatchData.map((item, index) => (
                <tr
                  key={item.invoiceId}
                  className="bg-white hover:bg-gray-50"
                >
                  <td className="sticky left-0 z-20 bg-inherit px-4 py-3 min-w-[70px] border-b border-gray-300">
                    {(currentPage - 1) * pageSize + index + 1}
                  </td>

                  <td className="sticky left-[70px] z-20 bg-inherit px-4 py-3 min-w-[190px] font-medium whitespace-nowrap border-b border-gray-300">
                    {item.tenantName || "-"}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap border-b border-gray-300">
                    {item.invoiceNumber || "-"}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap border-b border-gray-300">
                    {item.invoiceType || "-"}
                  </td>

                  <td className="px-4 py-3 border-b border-gray-300">
                    <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                      {item.paymentStatus || "-"}
                    </span>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap border-b border-gray-300">
                    ₹{Number(item.payableAmount || 0).toFixed(2)}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap border-b border-gray-300">
                    ₹{Number(item.totalAmount || 0).toFixed(2)}
                  </td>

                  <td className="px-4 py-3 font-semibold text-red-600 whitespace-nowrap border-b border-gray-300">
                    ₹{Number(item.difference || 0).toFixed(2)}
                  </td>

                  {/* Fixed Action Column */}
                  <td className="sticky right-0 z-20 bg-inherit px-4 py-3 text-center min-w-[80px] border-b border-gray-300">
                    <button
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const menuHeight = 45;

                        const openAbove =
                          window.innerHeight - rect.bottom < menuHeight + 10;

                        setMenuPosition({
                          top: openAbove
                            ? rect.top - menuHeight - 5
                            : rect.bottom + 5,
                          left: rect.right - 160,
                        });

                        setOpenActionId(
                          openActionId === item.invoiceId
                            ? null
                            : item.invoiceId
                        );
                      }}
                      className="p-1 rounded hover:bg-gray-100"
                    >
                      <img
                        src={Circle}
                        alt="Action"
                        className="w-5 h-5 cursor-pointer"
                      />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="9"
                  className="text-center py-6 text-gray-500"
                >
                  No Amount Mismatch Records Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Action Menu Portal */}
      {openActionId &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: `${menuPosition.top}px`,
              left: `${Math.max(
                8,
                Math.min(menuPosition.left, window.innerWidth - 168)
              )}px`,
              zIndex: 99999,
            }}
            className="w-40 bg-white border border-gray-300 rounded-md shadow-lg"
          >
            <button
              type="button"
              onClick={() => handleUpdateInvoice(openActionId)}
              className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
            >
              Update Invoice
            </button>
          </div>,
          document.body
        )}

      {/* Pagination Design */}
      {!loading && totalItems > 50 && totalPages > 1 && (
      <div className="flex flex-wrap justify-between items-center gap-4 mt-5 px-2">

        
        <div className="text-base text-gray-700">
          Total Record Count :{" "}
          <span className="text-blue-600 font-medium">
            {mismatchData.length}
          </span>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center gap-5">

          {/* Page Size Dropdown */}
          <select
            value={pageSize}
            onChange={handlePageSizeChange}
            disabled={loading}
            className="border border-gray-300 rounded-lg px-3 py-2 outline-none bg-white cursor-pointer disabled:opacity-50"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>

          {/* Previous Arrow */}
          <button
            type="button"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || loading}
            className="text-xl text-blue-600 disabled:text-gray-300 disabled:cursor-not-allowed"
          >
            ‹
          </button>

          {/* Current Page */}
          <div className="border border-gray-300 rounded-lg min-w-[46px] h-[42px] flex items-center justify-center text-gray-800">
            {currentPage}
          </div>

          {/* Record Range */}
          <span className="text-base text-gray-800 whitespace-nowrap">
            {currentPage} - {totalPages}
          </span>

          {/* Next Arrow */}
          <button
            type="button"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= totalPages || loading}
            className="text-xl text-blue-600 disabled:text-gray-300 disabled:cursor-not-allowed"
          >
            ›
          </button>

        </div>
      </div>
      )}

    </div>
  );
};

export default AmountMismatch;
