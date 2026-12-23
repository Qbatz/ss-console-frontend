import React, { useState, useEffect } from "react";
import DashboardLayout from "../SidebarScreen/SidebarLayout";
import Search from "../../assets/Search.png";
import AddAdmin from "./AddAdmin";
import { useRole } from "../../Context/RoleContext";
import { useNavigate, useParams } from "react-router-dom";
import swap from "../../assets/arrowswap.png";
import LoginImg from "../../assets/permission.svg";
import Add from "../../assets/add_admin.png";
import Frame from "../../assets/Frame.png";
import DownArrow from "../../assets/dropdownImg.png";
import Toast from "../SuccessModal/ToastDesign";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import { usePermission } from "../../Utils/permissionHelper";



const IamAdminUser = () => {
  const navigate = useNavigate();
  const { getAdminDetails, loading, agents, getAllAgents, accessError, deactivateAgent, reactivateAgent, getAgentDetails, getAgentRoles, agentRoles, updateAdminRole, getAgentRoleDropdown } = useRole();
  const { canRead, canWrite, canUpdate, canDelete } =
    usePermission("Admin");
  const [admin, setAdmin] = useState(null);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [status, setStatus] = useState("ACTIVE");
  const [showReactivateModal, setShowReactivateModal] = useState(false);
  const [modalType, setModalType] = useState("success");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [agentDetails, setAgentDetails] = useState(null);
  const [message, setMessage] = useState("");
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [roleError, setRoleError] = useState("")
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [openRoleDropdown, setOpenRoleDropdown] = useState(false);
  const [roleOptions, setRoleOptions] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
 
  const {
    adminRoleId,
    filterRoleId
  } = useParams();

  const [roleId, setRoleId] = useState(filterRoleId || "");
  const [searchInput, setSearchInput] = useState("");
  console.log("agentDetails", agentDetails)

  useEffect(() => {
    const handleClickOutside = () => setMenuOpen(null);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);
  useEffect(() => {
    getAgentRoles()
  }, [])
  useEffect(() => {
    const fetchRoleDropdown = async () => {
      const res = await getAgentRoleDropdown();

      if (res.success) {
        setRoleOptions(res.data);
      }
    };

    fetchRoleDropdown();
  }, []);
  useEffect(() => {
    if (filterRoleId) {
      setRoleId(filterRoleId);

      navigate(`/iam-admin-user/${adminRoleId}`, {
        replace: true
      });
    }
  }, [filterRoleId]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const fetchData = async () => {
      setInitialLoading(true);

      await getAllAgents({
        name: search,
        isActive: status === "ACTIVE",
        roleId: roleId ? Number(roleId) : "",
        page,
        size: pageSize,
      });

      setInitialLoading(false);
    };

    fetchData();
  }, [search, status, roleId, page, pageSize]);

  


  const filteredAgents = agents?.agentList || [];
  console.log("search", search);
  console.log("agents state", agents);
  console.log("filteredAgents", filteredAgents);

  const adminList = Array.isArray(admin) ? admin : [admin];
  const handleDeactivate = async (agentId) => {

    const res = await deactivateAgent(agentId);

    if (res.success) {

      setShowSuccess(true)
      setModalType("success");
      setMessage(res.message);
      setTimeout(() => {
        setShowSuccess(false)
      }, 1000)
    }
    else {

      setShowSuccess(true)
      setModalType("error");
      setMessage(res.message);
      setTimeout(() => {
        setShowSuccess(false)
      }, 1000)
    }

  };
  const handleOpenDetails = async (user) => {
    const res = await getAgentDetails(user.agentId);

    if (res?.success) {
      setAgentDetails(res.data);
      setShowDetailsModal(true);
    } else {
      alert(res.message);
    }
  };
  const handleUpdateRole = async () => {
    if (!selectedRoleId) {
      setRoleError("Please select a role");
      return;
    }


    if (Number(selectedRoleId) === selectedUser.roleId) {
      setRoleError("No changes detected");
      return;
    }

    const payload = {
      roleId: Number(selectedRoleId)
    };

    const res = await updateAdminRole(
      selectedUser.agentId,
      payload
    );

    if (res?.success) {
      setModalType("success");
      setMessage(res.message);
      setShowSuccess(true);
      await getAllAgents();
      setShowEditModal(false);

      setTimeout(() => setShowSuccess(false), 1500);
    } else {
      setModalType("error");
      setMessage(res.message);
      setShowSuccess(true);

      setTimeout(() => setShowSuccess(false), 1500);
    }
  };
  const handleReactivate = async () => {
    const res = await reactivateAgent(selectedUser.agentId);

    if (res.success) {
      setModalType("success");
      setMessage(res.message);


      setStatus("ACTIVE");

      await getAllAgents({
        name: search,
        isActive: true,
        page: 1,
        size: 10
      });
    } else {
      setModalType("error");
      setMessage(res.message);
    }

    setShowSuccess(true);

    setTimeout(() => setShowSuccess(false), 1500);

    setShowReactivateModal(false);
  };
  const TableSkeleton = () => {
    return (
      <>
        {[...Array(6)].map((_, i) => (
          <tr
            key={i}
            className="border-b border-gray-200"
          >
            {[1, 2, 3, 4, 5].map((item) => (
              <td className="px-4 py-3">
                <div className="h-4 w-24 relative overflow-hidden rounded-md bg-gray-200">
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/70 to-transparent"></div>
                </div>
              </td>
            ))}
          </tr>
        ))}
      </>
    );
  };


  return (
    <DashboardLayout>
      <Toast
        show={showSuccess}
        message={message}
        type={modalType}

      />
      {(canRead === false || accessError === "Access Restricted") ? (

        <div className="flex flex-col items-center justify-center h-[400px] gap-4">

          <img
            src={LoginImg}
            alt="Access Restricted"
            className="w-[170px] sm:w-[140px] md:w-[150px] object-contain"
          />

          <h1 className="mt-1 text-[24px]  font-semibold text-[#101828]">
            Permission Restricted !
          </h1>

          <p className="mt-1 text-sm md:text-base text-[#4A5565] max-w-md">
            Your permission is restricted for this module
          </p>

        </div>

      ) : (
        <>
          <div className="w-full  space-y-6">

            <div className="px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-gray-200 pb-4">
              <h2 className="text-xl font-semibold text-gray-800 text-center lg:text-left">
                IAM- Admin User
              </h2>

              <div className="flex flex-col items-center lg:flex-row lg:items-center gap-3">

                <button
                  disabled={!canWrite}
                  onClick={() => {
                    if (!canWrite) return;

                    setOpen(true);
                  }}
                  className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg transition w-full sm:w-auto justify-center ${canWrite
                      ? "text-blue-600 cursor-pointer"
                      : "text-gray-400 cursor-not-allowed"
                    }`}
                >
                  <img
                    src={Add}
                    alt="Add"
                    className={`w-6 h-6 object-contain ${!canWrite ? "opacity-40" : ""}`}
                  />
                  Add Admin User
                </button>
              </div>

            </div>


            <div className="px-2 md:px-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">

              <div className="flex gap-3">

                <div className="relative w-full md:w-auto">

                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="appearance-none border border-gray-200 rounded-lg px-4 py-2 text-sm bg-white-common w-full md:w-auto"
                  >

                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                  <img
                    src={DownArrow}
                    alt="down"
                    className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 object-contain cursor-pointer"
                  />
                </div>



                <div className="relative w-full md:w-[200px]">

  <button
    type="button"
    onClick={() => setOpenRoleDropdown(!openRoleDropdown)}
    className="w-full h-[42px] border border-gray-200 rounded-lg px-4 text-sm bg-white flex items-center justify-between"
  >
    <span>
      {roleOptions?.find((role) => String(role.roleId) === String(roleId))?.roleName || "All Roles"}
    </span>

    <img src={DownArrow} alt="down" className="w-4 h-4" />
  </button>

  {openRoleDropdown && (
    <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-[180px] overflow-y-auto">

      <button
        type="button"
        onClick={() => {
          setRoleId("");
          setPage(1);
          setOpenRoleDropdown(false);
        }}
        className="w-full px-4 py-2.5 text-sm text-left hover:bg-blue-50"
      >
        All Roles
      </button>

      {roleOptions?.map((role) => (
        <button
          key={role.roleId}
          type="button"
          onClick={() => {
            setRoleId(role.roleId);
            setPage(1);
            setOpenRoleDropdown(false);
          }}
          className="w-full px-4 py-2.5 text-sm text-left hover:bg-blue-50"
        >
          {role.roleName}
        </button>
      ))}

    </div>
  )}
</div>

              </div>
              <div className="relative w-full md:w-64">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by name..."
                  className="w-full border border-gray-200 rounded-lg pl-4 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="absolute right-3 top-2.5 text-gray-400 text-sm">
                  <img src={Search} alt="Search"
                    className="w-4 h-4 object-contain" />
                </span>
              </div>
            </div>


            <div className="px-2 md:px-4">
              <div className="bg-white-common border border-gray-300 rounded-xl overflow-hidden shadow-sm relative">




                <div className="max-h-[400px] overflow-y-auto">

                  <table className="min-w-full text-sm">


                    <thead className="bg-[#F8F9FF] text-xs font-semibold text-gray-500 sticky top-0 z-10">
                      <tr>

                        <th className="px-4 py-3 text-left whitespace-nowrap">
                          <div className="flex items-center gap-1 font-semibold text-xs uppercase text-[#6B7280] font-inter">
                            NAME
                            <img src={swap} alt="sort" className="w-3 h-3 opacity-70" />
                          </div>
                        </th>
                        <th className="px-2 py-3 text-left whitespace-nowrap">
                          <div className="flex items-center gap-1 font-semibold text-xs uppercase text-[#6B7280] font-inter">
                            EMAIL
                            <img src={swap} alt="sort" className="w-3 h-3 opacity-70" />
                          </div>
                        </th>
                        <th className="px-2 py-3 text-left whitespace-nowrap">
                          <div className="flex items-center gap-1 font-semibold text-xs uppercase text-[#6B7280] font-inter">
                            Role
                            <img src={swap} alt="sort" className="w-3 h-3 opacity-70" />
                          </div>
                        </th>
                        <th className="px-2 py-3 text-left">
                          <div className="flex items-center gap-1 font-semibold text-xs uppercase text-[#6B7280] font-inter whitespace-nowrap">
                            LAST ACTION
                            <img src={swap} alt="sort" className="w-3 h-3 opacity-70" />
                          </div>
                        </th>


                        <th className="px-2 py-3 text-left font-semibold text-xs uppercase text-[#6B7280] font-inter">ACTIONS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(loading || initialLoading) ? (
                        <TableSkeleton />
                      ) :
                        filteredAgents?.length > 0 ? (
                          filteredAgents.map((user, index) => (

                            <tr
                              key={user.agentId}
                              className={`
    border-b last:border-0 border-gray-300

    ${user?.isLoggedInUser
                                  ? "bg-blue-50"
                                  : "hover:bg-gray-50"
                                }
  `}
                            >



                              <td
                                onClick={() => navigate(`/iam-user/${user.agentId}`)}
                                className="px-4 py-2 text-left font-semibold text-xs text-blue-700 cursor-pointer hover:underline"
                              >
                                <div
                                  className="w-[180px] truncate"
                                  title={user?.fullName || "N/A"}
                                >
                                  {user?.fullName || "N/A"}
                                </div>
                              </td>

                              <td className="px-2 py-2 text-left font-semibold text-xs">
                                <div
                                  className="w-[180px] truncate"
                                  title={user?.email || "N/A"}
                                >
                                  {user?.email || "N/A"}
                                </div>
                              </td>

                              <td className="px-2 py-2 text-left font-semibold text-xs whitespace-nowrap">
                                {user?.roleName || "N/A"}
                              </td>

                              <td className="px-2 py-1 text-left font-semibold text-xs whitespace-nowrap">
                                {user?.lastActiveDate && user?.lastActiveTime
                                  ? `${user.lastActiveDate} ${user.lastActiveTime}`
                                  : "N/A"}
                              </td>





                              <td className="px-1 py-2 relative">
                                {!user?.isLoggedInUser && (
                                  <span
                                    className="cursor-pointer"
                                    onClick={(e) => {
                                      e.stopPropagation();

                                      const rect = e.currentTarget.getBoundingClientRect();
                                      const spaceBelow = window.innerHeight - rect.bottom;
                                      const dropdownHeight = 120;

                                      const openUp = spaceBelow < dropdownHeight;

                                      setDropdownPosition({
                                        top: openUp
                                          ? rect.top + window.scrollY - dropdownHeight
                                          : rect.bottom + window.scrollY,
                                        left: rect.right - 140
                                      });

                                      setMenuOpen(menuOpen === user.agentId ? null : user.agentId);
                                    }}
                                  >
                                    ⋮
                                  </span>
                                )}
                                {/* {menuOpen === user.agentId && ( */}
                                {!user?.isLoggedInUser &&
                                  menuOpen === user.agentId && (
                                    <div
                                      className="fixed w-36 bg-white-common border rounded-lg shadow-lg z-[9999]"
                                      style={{
                                        top: dropdownPosition.top,
                                        left: dropdownPosition.left
                                      }}
                                    >


                                      {status !== "INACTIVE" ? (
                                        // <button
                                        //   onClick={() => {
                                        //     setSelectedUser(user);
                                        //     setConfirmOpen(true);
                                        //     setMenuOpen(null);
                                        //   }}
                                        //   className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                                        // >
                                        //   Deactivate
                                        // </button>
                                        <button
                                          disabled={!canUpdate}
                                          onClick={() => {
                                            if (!canUpdate) return;

                                            setSelectedUser(user);
                                            setConfirmOpen(true);
                                            setMenuOpen(null);
                                          }}
                                          className={`w-full text-left px-4 py-2 text-sm ${canUpdate
                                              ? "hover:bg-gray-100 cursor-pointer"
                                              : "text-gray-400 cursor-not-allowed"
                                            }`}
                                        >
                                          Deactivate
                                        </button>
                                      ) : (


                                        // <button
                                        //   onClick={() => {
                                        //     setSelectedUser(user);
                                        //     setShowReactivateModal(true);
                                        //     setMenuOpen(null);
                                        //   }}
                                        //   className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-green-600"
                                        // >
                                        //   Reactivate
                                        // </button>
                                        <button
                                          disabled={!canUpdate}
                                          onClick={() => {
                                            if (!canUpdate) return;

                                            setSelectedUser(user);
                                            setShowReactivateModal(true);
                                            setMenuOpen(null);
                                          }}
                                          className={`w-full text-left px-4 py-2 text-sm ${canUpdate
                                              ? "text-green-600 hover:bg-gray-100 cursor-pointer"
                                              : "text-gray-400 cursor-not-allowed"
                                            }`}
                                        >
                                          Reactivate
                                        </button>
                                      )}
                                      <button
                                        onClick={() => handleOpenDetails(user)}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-green-600 cursor-pointer"
                                      >
                                        View Details
                                      </button>
                                      {/* <button
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setSelectedRoleId(user.roleId);
                                        setShowEditModal(true);
                                        setMenuOpen(null);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                                    >
                                      Edit
                                    </button> */}
                                      <button
                                        disabled={!canUpdate}
                                        onClick={() => {
                                          if (!canUpdate) return;

                                          setSelectedUser(user);
                                          setSelectedRoleId(user.roleId);
                                          setShowEditModal(true);
                                          setMenuOpen(null);
                                        }}
                                        className={`w-full text-left px-4 py-2 text-sm ${canUpdate
                                            ? "hover:bg-gray-100 cursor-pointer"
                                            : "text-gray-400 cursor-not-allowed"
                                          }`}
                                      >
                                        Edit
                                      </button>


                                    </div>

                                  )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          !loading && (
                            <tr>
                              <td colSpan="7" className="text-center py-6 text-gray-400">
                                No Admin Found
                              </td>
                            </tr>
                          )
                        )}
                    </tbody>

                  </table>
                </div>


              </div>
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-4 py-4">


                <div className="text-sm font-medium text-gray-700">
                  Total Record Count :
                  <span className="text-blue-600 font-semibold ml-1">
                    {filteredAgents.length || 0}
                  </span>
                </div>


                <div className="flex items-center gap-4">


                  <select
                    value={agents?.pageSize || 10}
                    onChange={(e) => {
                      const newSize = Number(e.target.value);

                      setPage(1);
                      setPageSize(newSize);

                      getAllAgents({
                        name: search,
                        isActive: status === "ACTIVE",
                        roleId: roleId ? Number(roleId) : "",
                        page: 1,
                        size: newSize
                      });
                    }}
                    className="border rounded-md px-2 py-1 text-sm"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>

                  </select>



                  <button
                    disabled={page === 1}
                    onClick={() => setPage((prev) => prev - 1)}
                    className={`text-xl
    ${page === 1
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-black cursor-pointer"
                      }`}
                  >
                    ‹
                  </button>


                  <div className="w-12 h-10 border border-black rounded-xl flex items-center justify-center text-sm font-medium">
                    {page}
                  </div>
                  <span className="text-textDark/60 text-cardTitle">
                    {page} - {agents?.totalPages}
                  </span>

                  <button
                    disabled={page >= agents?.totalPages}
                    onClick={() => setPage((prev) => prev + 1)}
                    className={`text-xl
    ${page >= agents?.totalPages
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-black cursor-pointer"
                      }`}
                  >
                    ›
                  </button>

                </div>
              </div>
            </div>
            {showReactivateModal && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center">


                <div
                  className="absolute inset-0 bg-black/30"
                  onClick={() => setShowReactivateModal(false)}
                ></div>


                <div className="relative bg-white-common rounded-xl shadow-xl w-[350px] p-5 z-[10000]">

                  <h2 className="text-lg font-semibold mb-2">
                    Reactivate Agent
                  </h2>

                  <p className="text-sm text-gray-600 mb-4">
                    Are you sure you want to reactivate this agent?
                  </p>

                  <div className="flex justify-end gap-2">


                    <button
                      onClick={() => setShowReactivateModal(false)}
                      className="px-4 py-2 border rounded-lg text-sm"
                    >
                      Cancel
                    </button>


                    <button
                      onClick={handleReactivate}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                    >
                      Yes, Reactivate
                    </button>

                  </div>
                </div>
              </div>
            )}

            {confirmOpen && (
              <div
                className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999]"
                onClick={() => setConfirmOpen(false)}
              >
                <div
                  className="bg-white-common rounded-xl w-[400px] p-6"
                  onClick={(e) => e.stopPropagation()}
                >


                  <h2 className="text-xl font-semibold mb-4 text-left">
                    Deactivate User
                  </h2>


                  <p className="text-sm text-gray-800 mb-6 text-left">
                    Are you sure you want to deactivate this admin user?
                  </p>


                  <div className="flex justify-end gap-3">

                    <button
                      onClick={() => setConfirmOpen(false)}
                      className="px-4 py-2 border rounded-lg"
                    >
                      No
                    </button>

                    <button
                      onClick={() => {
                        handleDeactivate(selectedUser.agentId);
                        setConfirmOpen(false);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                    >
                      Yes
                    </button>

                  </div>

                </div>
              </div>
            )}

            {/* {showDetailsModal && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center">


                <div
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                  onClick={() => setShowDetailsModal(false)}
                ></div>


                <div className="relative bg-white-common rounded-2xl shadow-2xl w-[520px] max-h-[90vh] overflow-y-auto z-[10000]">


                  <div className="flex justify-between items-center px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-2xl">
                    <h2 className="text-lg font-semibold">Agent Details</h2>
                    <button
                      onClick={() => setShowDetailsModal(false)}
                      className="hover:text-gray-200 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-6">


                    <div className="flex items-center gap-4 mb-6">

                      <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                        {agentDetails?.initials || "NA"}
                      </div>

                      <div>
                        <p className="font-semibold text-lg text-gray-900">
                          {agentDetails?.fullName}
                        </p>
                        <p className="text-sm text-gray-500">
                          {agentDetails?.roleName}
                        </p>
                      </div>

                    </div>


                    <div className="grid grid-cols-2 gap-4 text-sm mb-6">

                      <div className="bg-blue-50 rounded-xl p-3">
                        <p className="text-blue-400 text-xs mb-1">Email</p>
                        <p className="font-medium text-gray-800">
                          {agentDetails?.email || "-"}
                        </p>
                      </div>

                      <div className="bg-purple-50 rounded-xl p-3">
                        <p className="text-purple-400 text-xs mb-1">Mobile</p>
                        <p className="font-medium text-gray-800">
                          {agentDetails?.mobile || "-"}
                        </p>
                      </div>

                      <div className="bg-green-50 rounded-xl p-3">
                        <p className="text-green-500 text-xs mb-1">Created By</p>
                        <p className="font-medium text-gray-800">
                          {agentDetails?.createdBy || "-"}
                        </p>
                      </div>

                      <div className="bg-orange-50 rounded-xl p-3">
                        <p className="text-orange-400 text-xs mb-1">Created Date</p>
                        <p className="font-medium text-gray-800">
                          {agentDetails?.createdAtDate}{" "}
                          <span className="text-gray-400 text-xs">
                            {agentDetails?.createdAtTime}
                          </span>
                        </p>
                      </div>

                    </div>


                    <div>
                      <h3 className="font-semibold mb-3 text-gray-800">
                        Recent Activities
                      </h3>

                      <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">

                        {agentDetails?.agentActivities?.length > 0 ? (
                          agentDetails.agentActivities.map((activity, index) => (
                            <div
                              key={index}
                              className="bg-gray-50 border-l-4 border-blue-500 rounded-lg p-3 flex justify-between items-center hover:shadow-sm transition"
                            >
                              <div>
                                <p className="font-medium text-sm text-gray-800">
                                  {activity.activityType}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {activity.description}
                                </p>
                              </div>

                              <div className="text-xs text-gray-400 text-right">
                                <p>{activity.createdAtDate}</p>
                                <p>{activity.createdAtTime}</p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-400 text-sm text-center py-6">
                            No activities found
                          </p>
                        )}

                      </div>
                    </div>


                    <div className="mt-6 text-right">
                      <button
                        onClick={() => setShowDetailsModal(false)}
                        className="px-5 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm"
                      >
                        Close
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            )} */}
            {showDetailsModal && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center">


                <div
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                  onClick={() => setShowDetailsModal(false)}
                />


                <div
                  className="relative bg-white-common rounded-2xl shadow-2xl w-[520px] max-h-[90vh] flex flex-col z-[10000]"
                  onClick={(e) => e.stopPropagation()}
                >


                  <div className="shrink-0 flex justify-between items-center px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-2xl">
                    <h2 className="text-lg font-semibold">Agent Details</h2>

                    <button
                      onClick={() => setShowDetailsModal(false)}
                      className="hover:text-gray-200 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>


                  <div
                    className="
          flex-1
          overflow-y-auto
          p-6

           [&::-webkit-scrollbar]:w-[8px]
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-track]:rounded-full

          [&::-webkit-scrollbar-thumb]:bg-[#bfd3ff]
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:border-[2px]
          [&::-webkit-scrollbar-thumb]:border-transparent
          [&::-webkit-scrollbar-thumb]:bg-clip-content

          [&::-webkit-scrollbar-thumb:hover]:bg-[#9dbdff]

          [scrollbar-width:thin]
          [scrollbar-color:#bfd3ff_transparent]
        "
                  >


                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                        {agentDetails?.initials || "NA"}
                      </div>

                      <div>
                        <p className="font-semibold text-lg text-gray-900 text-left">
                          {agentDetails?.fullName}
                        </p>

                        <p className="text-xs text-gray-500 text-left">
                          {agentDetails?.roleName}
                        </p>
                      </div>
                    </div>


                    <div className="grid grid-cols-2 gap-4 text-sm mb-6">

                      {/* <div className="bg-blue-50 rounded-xl p-3">
            <p className="text-blue-400 text-xs mb-1 text-left">Email</p>
            <p className="font-medium text-gray-800 text-left">
              {agentDetails?.email || "-"}
            </p>
          </div> */}
                      <div className="bg-blue-50 rounded-xl p-3">
                        <p className="text-blue-400 text-xs mb-1 text-left">
                          Email
                        </p>

                        <p
                          className="w-[180px] truncate font-medium text-gray-800 text-left"
                          title={agentDetails?.email || "-"}
                        >
                          {agentDetails?.email || "-"}
                        </p>
                      </div>

                      <div className="bg-purple-50 rounded-xl p-3">
                        <p className="text-purple-400 text-xs mb-1 text-left">Mobile</p>
                        <p className="font-medium text-gray-800 text-left">
                          {agentDetails?.mobile || "-"}
                        </p>
                      </div>

                      <div className="bg-green-50 rounded-xl p-3">
                        <p className="text-green-500 text-xs mb-1 text-left">Created By</p>
                        <p className="font-medium text-gray-800 text-left">
                          {agentDetails?.createdBy || "-"}
                        </p>
                      </div>

                      <div className="bg-orange-50 rounded-xl p-3">
                        <p className="text-orange-400 text-xs mb-1 text-left">Created Date</p>
                        <p className="font-medium text-gray-800 text-left">
                          {agentDetails?.createdAtDate}
                          <span className="text-gray-400 text-xs ml-1">
                            {agentDetails?.createdAtTime}
                          </span>
                        </p>
                      </div>

                    </div>


                    <div>
                      <h3 className="font-semibold mb-3 text-gray-800 text-left">
                        Recent Activities
                      </h3>

                      <div
                        className="
    h-[280px]
    overflow-y-auto
    space-y-3
    pr-2

    [&::-webkit-scrollbar]:w-[6px]
    [&::-webkit-scrollbar-track]:bg-transparent
    [&::-webkit-scrollbar-thumb]:bg-[#cbd5e1]
    [&::-webkit-scrollbar-thumb]:rounded-full
    [&::-webkit-scrollbar-thumb:hover]:bg-[#94a3b8]
  "
                      >
                        {agentDetails?.agentActivities?.length > 0 ? (
                          agentDetails.agentActivities.map((activity, index) => (
                            <div
                              key={index}
                              className="bg-gray-50 border-l-4 border-blue-500 rounded-lg p-3 flex justify-between items-center hover:shadow-sm transition"
                            >
                              <div>
                                <p className="font-medium text-sm text-gray-800">
                                  {activity.activityType}
                                </p>

                                <p className="text-xs text-gray-500">
                                  {activity.description}
                                </p>
                              </div>

                              <div className="text-xs text-gray-400 text-right">
                                <p>{activity.createdAtDate}</p>
                                <p>{activity.createdAtTime}</p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-400 text-sm text-center py-6">
                            No activities found
                          </p>
                        )}
                      </div>
                    </div>

                  </div>



                  <div className="shrink-0 px-6 py-4 border-t bg-white-common rounded-b-2xl">
                    <div className="text-right">
                      <button
                        onClick={() => setShowDetailsModal(false)}
                        className="px-5 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm"
                      >
                        Close
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
          <AddAdmin isOpen={open} onClose={() => setOpen(false)} refreshList={() =>
            getAllAgents({
              name: search,
              isActive: status === "ACTIVE",
              page,
              size: 10
            })
          } />

        </>
      )}
      {showEditModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">


          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => {
              setShowEditModal(false);
              setRoleError("");
              setSelectedRoleId("");
            }}
          ></div>


          <div
            className="bg-white-common rounded-xl shadow-xl w-[320px] p-4 z-[10000]"
            onClick={(e) => e.stopPropagation()}
          >

            <h2 className="text-[15px] font-semibold mb-3 text-left">
              Edit Role
            </h2>


            <div className="relative w-full mb-3">


              <div
                onClick={() => setOpenRoleDropdown(!openRoleDropdown)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-[12px] font-medium cursor-pointer flex items-center justify-between bg-white-common"
              >
                <span>
                  {selectedRoleId
                    ? agentRoles.find(
                      (r) => r.id === Number(selectedRoleId)
                    )?.name
                    : "Select Role"}
                </span>

                <span className="text-gray-500 text-xs">▼</span>
              </div>


              {openRoleDropdown && (
                <div className="absolute z-[9999] mt-1 w-full bg-white-common border border-gray-300 rounded-lg shadow-lg max-h-[140px] overflow-y-auto">

                  {agentRoles?.map((role) => (
                    <div
                      key={role.id}
                      onClick={() => {
                        setSelectedRoleId(role.id);
                        setRoleError("");
                        setOpenRoleDropdown(false);
                      }}
                      className={`px-3 py-2 text-[12px] cursor-pointer hover:bg-blue-50
            ${Number(selectedRoleId) === role.id
                          ? "bg-blue-100 text-blue-600 font-medium"
                          : ""
                        }`}
                    >
                      {role.name}
                    </div>
                  ))}

                </div>
              )}
            </div>

            {roleError && (
              <ErrorMessage message={roleError} type="error" />
            )}


            <div className="flex justify-end gap-2 mt-3">

              <button
                onClick={() => {
                  setShowEditModal(false);
                  setRoleError("");
                  setSelectedRoleId("");
                }}
                className="px-3 py-1.5 border rounded-lg text-[12px] cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleUpdateRole}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[12px] cursor-pointer"
              >
                Save
              </button>

            </div>

          </div>
        </div>
      )}

    </DashboardLayout>
  );
};

export default IamAdminUser;
