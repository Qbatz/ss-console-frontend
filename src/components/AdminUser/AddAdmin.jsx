
import React, { useState, useEffect } from "react";
import DownArrow from "../../assets/dropdownImg.png";
import { useRole } from "../../Context/RoleContext";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Toast from "../SuccessModal/ToastDesign";

const AddAdmin = ({ isOpen, onClose, refreshList }) => {
  const { agentRoles, getAgentRoles, createAdmin } = useRole();

  useEffect(() => {
    getAgentRoles();
  }, []);

  const [selectedRole, setSelectedRole] = useState("");
  const [openDropdown, setOpenDropdown] = useState(false);
  const [email, setEmail] = useState("");
  const [modalType, setModalType] = useState("success");
  const [showSuccess, setShowSuccess] = useState(false);
  const [message, setMessage] = useState("");
  const [ticketLink, setTicketLink] = useState("");

  const [emailError, setEmailError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [ticketLinkError, setTicketLinkError] = useState("");

  // RESET FORM
  const resetForm = () => {
    setEmail("");
    setSelectedRole("");
    setTicketLink("");
    setOpenDropdown(false);

    setEmailError("");
    setTicketLinkError("");
    setRoleError("");
  };

  // CLOSE DRAWER
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // ADD ADMIN
  const handleAddUser = async () => {
    let hasError = false;

    if (!email.trim()) {
      setEmailError("Email is required");
      hasError = true;
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)
    ) {
      setEmailError("Please enter a valid email address");
      hasError = true;
    }

    if (!selectedRole?.id) {
      setRoleError("Please select a role");
      hasError = true;
    }

    if (!ticketLink.trim()) {
      setTicketLinkError("Ticket link is required");
      hasError = true;
    }

    if (hasError) return;

    const payload = {
      emailId: email,
      roleId: Number(selectedRole.id),
      ticketLink: ticketLink,
    };

    console.log("FINAL PAYLOAD 👉", payload);

    const res = await createAdmin(payload);

    if (res.success) {
      await refreshList();

      setModalType("success");
      setMessage(res?.message);
      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
        handleClose();
      }, 800);
    } else {
      setEmailError(res.message);
    }
  };

  return (
    <>
      
      <Toast
        show={showSuccess}
        message={message}
        type={modalType}
      />

     
      <div
        className={`fixed inset-0 z-50 transition ${
          isOpen ? "visible" : "invisible"
        }`}
      >
        <div
          onClick={handleClose}
          className={`drawer-overlay ${
            isOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        
        <div
          className={`drawer-container ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
         
          <div className="drawer-header">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-lg font-semibold font-inter max-w-[190px]">
                Add New Admin User
              </h2>

              <p className="text-xs text-gray-500">
                Fill in the details to create a new admin user
              </p>
            </div>

            <button
              onClick={handleClose}
              className="drawer-close-btn"
            >
              ✕
            </button>
          </div>

          
          <div className="drawer-body">

            
            <div>
              <label className="form-label">
                Email Address <span className="text-red-500">*</span>
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError("");
                }}
                placeholder="Eg: admin@smartstay.com"
                className="form-input"
              />

              {emailError && (
                <ErrorMessage
                  message={emailError}
                  type="error"
                />
              )}
            </div>

            
            <div className="relative">
              <label className="form-label">
                Assign Role <span className="text-red-500">*</span>
              </label>

              <div
                onClick={() => setOpenDropdown(!openDropdown)}
                className="form-dropdown"
              >
                <span
                  className={
                    selectedRole
                      ? "text-gray-800"
                      : "text-gray-400"
                  }
                >
                  {selectedRole?.name || "Select role"}
                </span>

                <img
                  src={DownArrow}
                  alt="down"
                  className="w-4 h-4 object-contain"
                />
              </div>

              {openDropdown && (
                <div className="dropdown-menu-common">
                  {agentRoles.map((role) => (
                    <div
                      key={role.id}
                      onClick={() => {
                        setSelectedRole(role);
                        setOpenDropdown(false);
                        setRoleError("");
                      }}
                      className={`dropdown-item ${
                        selectedRole?.id === role.id
                          ? "dropdown-item-active"
                          : ""
                      }`}
                    >
                      {role.name}
                    </div>
                  ))}
                </div>
              )}

              {roleError && (
                <ErrorMessage
                  message={roleError}
                  type="error"
                />
              )}
            </div>

            
            <div>
              <label className="form-label">
                Ticket Link <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={ticketLink}
                onChange={(e) => {
                  setTicketLink(e.target.value);
                  setTicketLinkError("");
                }}
                placeholder="Enter Ticket Link"
                className="form-input"
              />

              {ticketLinkError && (
                <ErrorMessage
                  message={ticketLinkError}
                  type="error"
                />
              )}
            </div>

          </div>

          
          <div className="drawer-footer">
            <button
              onClick={handleClose}
              className="btn-cancel"
            >
              Cancel
            </button>

            <button
              onClick={handleAddUser}
              className="btn-submit"
            >
              Add User
            </button>
          </div>

        </div>
      </div>
    </>
  );
};

export default AddAdmin;
