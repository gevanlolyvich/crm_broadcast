import React from "react";
import AddEditCustomer from "./AddEditCustomer";
import ImportCustomer from "./ImportCustomer";

const AddCustomer = (props) => {
  return (
    <>
      <h1 className="page-title">Add Customer</h1>
      <ol className="breadcrumb breadcrumb-custom my-3">
        <li className="breadcrumb-item">
          <a href="/customer">Customer List</a>
        </li>
        <li className="breadcrumb-item active" aria-current="page">
          Add Customer
        </li>
      </ol>
      <ul className="nav nav-tabs tab-custom" id="myTab">
        <li className="nav-item">
          <button
            className="nav-link active"
            id="manualInput-tab"
            data-toggle="tab"
            data-target="#manualInput"
            type="button"
            role="tab"
            aria-controls="manualInput"
            aria-selected="true"
          >
            Manual Input
          </button>
        </li>
        <li className="nav-item">
          <button
            className="nav-link"
            id="importData-tab"
            data-toggle="tab"
            data-target="#importData"
            type="button"
            role="tab"
            aria-controls="importData"
            aria-selected="false"
          >
            Import from Excel/ CSV
          </button>
        </li>
      </ul>
      <div className="tab-content" id="myTabContent">
        <div
          className="tab-pane fade show active"
          id="manualInput"
          role="tabpanel"
          aria-labelledby="manualInput-tab"
        >
          <AddEditCustomer feature={props.feature} />
        </div>
        <div
          className="tab-pane fade"
          id="importData"
          role="tabpanel"
          aria-labelledby="importData-tab"
        >
          <ImportCustomer />
        </div>
      </div>
    </>
  );
};

export default AddCustomer;
