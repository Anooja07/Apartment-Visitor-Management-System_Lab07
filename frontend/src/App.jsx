import { useEffect, useState } from "react";
import "./App.css";

const relationshipOptions = [
    "Friend",
    "Relative",
    "Domestic Help",
    "Driver",
    "Delivery Person",
    "Caregiver",
    "Other"
];

const frequencyOptions = [
    "Daily",
    "Weekly",
    "Twice a week",
    "Monthly"
];

const nameRegex = /^[A-Za-z ]+$/;
const phoneRegex = /^[1-9]\d{9}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const flatRegex = /^(?:[A-Za-z]{1,3}[-\s]?)?\d{1,4}[A-Za-z]?$/;
const vehicleRegex = /^[A-Z]{2}[ -]?\d{1,2}[ -]?[A-Z]{1,3}[ -]?\d{4}$/i;

function App() {

    const [visitors, setVisitors] = useState([]);

    const [formData, setFormData] = useState({
        residentName: "",
        flatNumber: "",
        visitorName: "",
        relationship: "",
        phone: "",
        email: "",
        vehicleNumber: "",
        purpose: "",
        visitFrequency: "",
        validFrom: "",
        validUntil: "",
        emergencyContact: "",
        notes: ""
    });

    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});


    // VALIDATION
    const validateField = (name, value, data = formData) => {

        const trimmedValue = value.trim();

        switch (name) {

            case "residentName":
                if (!trimmedValue) return "Resident name is required.";
                if (trimmedValue.length < 2) return "Resident name must be at least 2 characters.";
                if (trimmedValue.length > 50) return "Resident name cannot exceed 50 characters.";
                if (!nameRegex.test(trimmedValue)) return "Resident name can contain only letters and spaces.";
                return "";

            case "visitorName":
                if (!trimmedValue) return "Visitor name is required.";
                if (trimmedValue.length < 2) return "Visitor name must be at least 2 characters.";
                if (trimmedValue.length > 50) return "Visitor name cannot exceed 50 characters.";
                if (!nameRegex.test(trimmedValue)) return "Visitor name can contain only letters and spaces.";
                return "";

            case "flatNumber":
                if (!trimmedValue) return "Flat number is required.";
                if (trimmedValue.length > 12) return "Flat number cannot exceed 12 characters.";
                if (!flatRegex.test(trimmedValue)) return "Enter a valid flat number, such as A-204 or 1203.";
                return "";

            case "relationship":
                if (!trimmedValue) return "Please select a relationship.";
                if (!relationshipOptions.includes(trimmedValue)) return "Please select a valid relationship.";
                return "";

            case "phone":
                if (!trimmedValue) return "Phone number is required.";
                if (!phoneRegex.test(trimmedValue)) return "Enter a valid 10-digit phone number.";
                return "";

            case "email":
                if (!trimmedValue) return "";
                if (trimmedValue.length > 80) return "Email cannot exceed 80 characters.";
                if (!emailRegex.test(trimmedValue)) return "Enter a valid email address.";
                return "";

            case "vehicleNumber":
                if (!trimmedValue) return "";
                if (trimmedValue.length > 15) return "Vehicle number cannot exceed 15 characters.";
                if (!vehicleRegex.test(trimmedValue)) return "Enter a valid vehicle number, such as KA01AB1234.";
                return "";

            case "purpose":
                if (!trimmedValue) return "Purpose of visit is required.";
                if (trimmedValue.length < 3) return "Purpose must be at least 3 characters.";
                if (trimmedValue.length > 80) return "Purpose cannot exceed 80 characters.";
                return "";

            case "visitFrequency":
                if (!trimmedValue) return "Please select visit frequency.";
                if (!frequencyOptions.includes(trimmedValue)) return "Please select a valid visit frequency.";
                return "";

            case "validFrom":
                if (!trimmedValue) return "Valid from date is required.";
                if (Number.isNaN(new Date(trimmedValue).getTime())) return "Enter a valid start date.";
                if (data.validUntil && new Date(data.validUntil) < new Date(trimmedValue)) {
                    return "Valid From cannot be later than Valid Until.";
                }
                return "";

            case "validUntil":
                if (!trimmedValue) return "Valid until date is required.";
                if (Number.isNaN(new Date(trimmedValue).getTime())) return "Enter a valid end date.";
                if (data.validFrom && new Date(trimmedValue) < new Date(data.validFrom)) {
                    return "Valid Until cannot be earlier than Valid From.";
                }
                return "";

            case "emergencyContact":
                if (!trimmedValue) return "";
                if (!phoneRegex.test(trimmedValue)) return "Enter a valid 10-digit emergency contact starting with 6, 7, 8, or 9.";
                return "";

            case "notes":
                if (trimmedValue.length > 250) return "Notes cannot exceed 250 characters.";
                return "";

            default:
                return "";
        }
    };


    const validateForm = () => {

        const nextErrors = {};

        Object.keys(formData).forEach((fieldName) => {

            const message =
                validateField(fieldName, formData[fieldName], formData);

            if (message) {
                nextErrors[fieldName] = message;
            }
        });

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };


    const handleBlur = (e) => {

        const { name, value } = e.target;
        const message = validateField(name, value);

        setErrors({
            ...errors,
            [name]: message
        });
    };


    const getFieldProps = (name) => ({
        "aria-invalid": Boolean(errors[name]),
        "aria-describedby": errors[name] ? `${name}-error` : undefined,
        className: errors[name] ? "input-error" : "",
        onBlur: handleBlur
    });


    const renderError = (name) => (
        errors[name]
            ? <p className="error-message" id={`${name}-error`}>{errors[name]}</p>
            : null
    );


    // READ VISITORS
    const fetchVisitors = async () => {

        const response =
            await fetch("https://apartment-visitor-management-system-lab07.onrender.com/visitors");

        const data = await response.json();

        setVisitors(data);
    };


    useEffect(() => {

        let isMounted = true;

        fetch("https://apartment-visitor-management-system-lab07.onrender.com/visitors")
            .then((response) => response.json())
            .then((data) => {

                if (isMounted) {
                    setVisitors(data);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);


    // HANDLE FORM INPUT
    const handleChange = (e) => {

        const { name, value } = e.target;
        const nextFormData = {
            ...formData,
            [name]: value
        };

        setFormData({
            ...nextFormData
        });

        if (errors[name]) {

            const message = validateField(name, value, nextFormData);

            setErrors({
                ...errors,
                [name]: message
            });
        }
    };


    // CREATE / UPDATE
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        if (editingId) {

            await fetch(
                `https://apartment-visitor-management-system-lab07.onrender.com/visitors/${editingId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            alert("Visitor details updated successfully!");

        } else {

            await fetch(
                "https://apartment-visitor-management-system-lab07.onrender.com/visitors",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            alert("Visitor registered successfully!");
        }


        resetForm();
        fetchVisitors();
    };


    // DELETE
    const deleteVisitor = async (id) => {

        if (!window.confirm(
            "Are you sure you want to remove this visitor?"
        )) {
            return;
        }

        await fetch(
            `https://apartment-visitor-management-system-lab07.onrender.com/visitors/${id}`,
            {
                method: "DELETE"
            }
        );

        fetchVisitors();
    };


    // EDIT
    const editVisitor = (visitor) => {

        setFormData({
            residentName: visitor.residentName || "",
            flatNumber: visitor.flatNumber || "",
            visitorName: visitor.visitorName || "",
            relationship: visitor.relationship || "",
            phone: visitor.phone || "",
            email: visitor.email || "",
            vehicleNumber: visitor.vehicleNumber || "",
            purpose: visitor.purpose || "",
            visitFrequency: visitor.visitFrequency || "",
            validFrom: visitor.validFrom || "",
            validUntil: visitor.validUntil || "",
            emergencyContact: visitor.emergencyContact || "",
            notes: visitor.notes || ""
        });

        setEditingId(visitor.id);
        setErrors({});
    };


    // RESET
    const resetForm = () => {

        setFormData({
            residentName: "",
            flatNumber: "",
            visitorName: "",
            relationship: "",
            phone: "",
            email: "",
            vehicleNumber: "",
            purpose: "",
            visitFrequency: "",
            validFrom: "",
            validUntil: "",
            emergencyContact: "",
            notes: ""
        });

        setEditingId(null);
        setErrors({});
    };


    return (

        <main className="app-shell">

            <section className="hero">
                <div>
                    <p className="eyebrow">Apartment Management System</p>
                    <h1>Frequent Visitor Registration</h1>
                  
                </div>

                <div className="hero-summary" aria-label="Visitor count">
                    <span>{visitors.length}</span>
                    <p>Registered Visitors</p>
                </div>
            </section>


            {/* FORM */}

            <section className="panel">
                <div className="section-header">
                    <div>
                        <p className="section-kicker">Visitor Details</p>
                        <h2>
                            {editingId
                                ? "Update Visitor Details"
                                : "Register Frequent Visitor"}
                        </h2>
                    </div>
                    {editingId && <span className="status-pill">Editing record</span>}
                </div>

                <form onSubmit={handleSubmit} noValidate>

                    <div className="form-section-title">Resident Information</div>

                    <div className="form-grid">

                    <div className="field">
                        <label>Resident Name</label>
                        <input
                            name="residentName"
                            value={formData.residentName}
                            onChange={handleChange}
                            maxLength="50"
                            required
                            {...getFieldProps("residentName")}
                        />
                        {renderError("residentName")}
                    </div>


                    <div className="field">
                        <label>Flat Number</label>
                        <input
                            name="flatNumber"
                            value={formData.flatNumber}
                            onChange={handleChange}
                            placeholder="Example: A-204"
                            maxLength="12"
                            required
                            {...getFieldProps("flatNumber")}
                        />
                        {renderError("flatNumber")}
                    </div>


                    </div>

                    <div className="form-section-title">Visitor Information</div>

                    <div className="form-grid">

                    <div className="field">
                        <label>Visitor Name</label>
                        <input
                            name="visitorName"
                            value={formData.visitorName}
                            onChange={handleChange}
                            maxLength="50"
                            required
                            {...getFieldProps("visitorName")}
                        />
                        {renderError("visitorName")}
                    </div>


                    <div className="field">
                        <label>Relationship with Resident</label>

                        <select
                            name="relationship"
                            value={formData.relationship}
                            onChange={handleChange}
                            required
                            {...getFieldProps("relationship")}
                        >

                            <option value="">
                                Select relationship
                            </option>

                            {relationshipOptions.map((option) => (
                                <option key={option}>{option}</option>
                            ))}

                        </select>
                        {renderError("relationship")}

                    </div>


                    <div className="field">
                        <label>Phone Number</label>

                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            inputMode="numeric"
                            maxLength="10"
                            required
                            {...getFieldProps("phone")}
                        />
                        {renderError("phone")}

                    </div>


                    <div className="field">
                        <label>Email</label>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            maxLength="80"
                            {...getFieldProps("email")}
                        />
                        {renderError("email")}

                    </div>


                    <div className="field">
                        <label>Vehicle Number</label>

                        <input
                            name="vehicleNumber"
                            value={formData.vehicleNumber}
                            onChange={handleChange}
                            placeholder="Example: KA01AB1234"
                            maxLength="15"
                            {...getFieldProps("vehicleNumber")}
                        />
                        {renderError("vehicleNumber")}

                    </div>


                    <div className="field">
                        <label>Purpose of Visit</label>

                        <input
                            name="purpose"
                            value={formData.purpose}
                            onChange={handleChange}
                            placeholder="Example: Household assistance"
                            maxLength="80"
                            required
                            {...getFieldProps("purpose")}
                        />
                        {renderError("purpose")}

                    </div>


                    <div className="field">
                        <label>Visit Frequency</label>

                        <select
                            name="visitFrequency"
                            value={formData.visitFrequency}
                            onChange={handleChange}
                            required
                            {...getFieldProps("visitFrequency")}
                        >

                            <option value="">
                                Select frequency
                            </option>

                            {frequencyOptions.map((option) => (
                                <option key={option}>{option}</option>
                            ))}

                        </select>
                        {renderError("visitFrequency")}

                    </div>


                    <div className="field">
                        <label>Valid From</label>

                        <input
                            type="date"
                            name="validFrom"
                            value={formData.validFrom}
                            onChange={handleChange}
                            required
                            {...getFieldProps("validFrom")}
                        />
                        {renderError("validFrom")}

                    </div>


                    <div className="field">
                        <label>Valid Until</label>

                        <input
                            type="date"
                            name="validUntil"
                            value={formData.validUntil}
                            onChange={handleChange}
                            required
                            {...getFieldProps("validUntil")}
                        />
                        {renderError("validUntil")}

                    </div>


                    <div className="field">
                        <label>Emergency Contact</label>

                        <input
                            type="tel"
                            name="emergencyContact"
                            value={formData.emergencyContact}
                            onChange={handleChange}
                            inputMode="numeric"
                            maxLength="10"
                            {...getFieldProps("emergencyContact")}
                        />
                        {renderError("emergencyContact")}

                    </div>

                    </div>


                <div className="field notes-field">
                    <label>Additional Notes</label>

                <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Any additional information..."
                    maxLength="250"
                    {...getFieldProps("notes")}
                />
                    <div className="field-footer">
                        {renderError("notes")}
                        <span>{formData.notes.length}/250</span>
                    </div>
                </div>


                <div className="buttons">

                    <button className="primary-button" type="submit">
                        {editingId
                            ? "Update Visitor"
                            : "Register Visitor"}
                    </button>

                    {editingId && (

                        <button
                            className="secondary-button"
                            type="button"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>

                    )}

                </div>

            </form>
            </section>


            {/* VISITOR LIST */}

            <section className="panel visitor-panel">
                <div className="section-header">
                    <div>
                        <p className="section-kicker">Visitor Directory</p>
                        <h2>Registered Frequent Visitors</h2>
                    </div>
                </div>

            <div className="visitor-list">

                {visitors.length === 0 ? (

                    <div className="empty-state">
                        <h3>No visitors registered yet</h3>
                        <p>New frequent visitors will appear here after registration.</p>
                    </div>

                ) : (

                    visitors.map((visitor) => (

                        <div
                            className="visitor-card"
                            key={visitor.id}
                        >

                            <div className="visitor-card-header">
                                <div>
                                    <p className="card-label">Visitor</p>
                                    <h3>
                                        {visitor.visitorName}
                                    </h3>
                                </div>
                                <span>{visitor.visitFrequency}</span>
                            </div>

                            <div className="visitor-details">
                                <p>
                                    <strong>Resident</strong>
                                    <span>{visitor.residentName}</span>
                                </p>

                                <p>
                                    <strong>Flat</strong>
                                    <span>{visitor.flatNumber}</span>
                                </p>

                                <p>
                                    <strong>Relationship</strong>
                                    <span>{visitor.relationship}</span>
                                </p>

                                <p>
                                    <strong>Phone</strong>
                                    <span>{visitor.phone}</span>
                                </p>

                                <p>
                                    <strong>Purpose</strong>
                                    <span>{visitor.purpose}</span>
                                </p>

                                <p>
                                    <strong>Vehicle</strong>
                                    <span>{visitor.vehicleNumber || "N/A"}</span>
                                </p>
                            </div>

                            <div className="card-buttons">

                                <button
                                    className="edit-button"
                                    onClick={() =>
                                        editVisitor(visitor)
                                    }
                                >
                                    Edit
                                </button>

                                <button
                                    className="delete-button"
                                    onClick={() =>
                                        deleteVisitor(visitor.id)
                                    }
                                >
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))

                )}

            </div>

            </section>

        </main>
    );
}

export default App;
