import { FaPrint, FaTimes } from "react-icons/fa";

function Invoice({ bill, onClose }) {

    if (!bill) return null;

    return (
        <div className="card border-0 shadow-sm mt-4">

            <div className="card-body">

                <div className="d-flex justify-content-end gap-2 mb-3 no-print">

                    <button
                        className="btn btn-primary"
                        onClick={() => window.print()}
                    >
                        <FaPrint className="me-2" />
                        Print Invoice
                    </button>

                    <button
                        className="btn btn-secondary"
                        onClick={onClose}
                    >
                        <FaTimes /> Close
                    </button>

                </div>

                <div id="invoice-print">

                    {/* Hospital Header */}

                    <div className="text-center mb-4">

                        <h2 className="text-primary">
                            Hospital Billing System
                        </h2>

                        <p className="text-secondary">
                            Hospital Management & Billing
                        </p>

                        <h4>INVOICE</h4>

                    </div>

                    <hr />

                    {/* Invoice Details */}

                    <div className="row mb-4">

                        <div className="col-6">

                            <p>
                                <strong>Invoice Number: </strong>
                                {bill.invoiceNumber}
                            </p>

                            <p>
                                <strong>Bill Date: </strong>

                                {new Date(
                                    bill.billDate
                                ).toLocaleDateString("en-IN")}
                            </p>

                            <p>
                                <strong>Payment Status: </strong>
                                {bill.paymentStatus}
                            </p>

                        </div>

                        <div className="col-6">

                            <p>
                                <strong>Patient: </strong>
                                {bill.patient?.name || "-"}
                            </p>

                            <p>
                                <strong>Doctor: </strong>
                                {bill.doctor?.name || "-"}
                            </p>

                            <p>
                                <strong>Phone: </strong>
                                {bill.patient?.phone || "-"}
                            </p>

                        </div>

                    </div>

                    {/* Invoice Table */}

                    <div className="table-responsive">

                        <table className="table table-bordered">

                            <thead className="table-light">

                                <tr>
                                    <th>Description</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                    <th>Amount</th>
                                </tr>

                            </thead>

                            <tbody>

                                <tr>
                                    <td>Consultation Fee</td>
                                    <td>1</td>
                                    <td>₹{bill.consultationFee}</td>
                                    <td>₹{bill.consultationFee}</td>
                                </tr>

                                <tr>
                                    <td>Treatment Charge</td>
                                    <td>1</td>
                                    <td>₹{bill.treatmentCharge}</td>
                                    <td>₹{bill.treatmentCharge}</td>
                                </tr>

                                {(bill.medicines || []).map(
                                    (item, index) => (

                                        <tr key={index}>

                                            <td>
                                                {item.name ||
                                                 item.medicine?.name ||
                                                 "Medicine"}
                                            </td>

                                            <td>{item.quantity}</td>

                                            <td>₹{item.price}</td>

                                            <td>₹{item.amount}</td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                    {/* Total Amount */}

                    <div className="text-end mt-4">

                        <p>
                            Medicine Charge: ₹{bill.medicineCharge}
                        </p>

                        <h4 className="text-success">

                            Total Amount: ₹
                            {Number(
                                bill.totalAmount
                            ).toFixed(2)}

                        </h4>

                    </div>

                    <hr />

                    <div className="text-center text-secondary">

                        <p>Thank you for visiting our hospital.</p>

                        <p>Computer-generated invoice</p>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Invoice;