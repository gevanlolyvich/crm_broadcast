import React, { useEffect, useState } from "react";
import "../custom-pages-css.scss";
import { useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import Swal from "sweetalert2";
import CheckFeature from "../../components/CheckFeature";

const CustomerSegmentation = (props) => {
  const [segmentation, setSegmentation] = useState([]);
  const [search, setSearch] = useState("");
  const [filteredSegment, setFilteredSegment] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  //endpoint
  const endpointView = `${process.env.REACT_APP_BASE_URL}/customer-segmentations/`;
  const endpointDelete = `${process.env.REACT_APP_BASE_URL}/customer-segmentations/delete/`;
  const endpointAdd = `${process.env.REACT_APP_BASE_URL}/customer-segmentations/add`;
  const endpointEdit = `${process.env.REACT_APP_BASE_URL}/customer-segmentations/edit/`;

  //check features
  const hasFeatureEdit = CheckFeature({
    name: "Update Customer Segmentation",
    feature: props.feature,
  });
  const hasFeatureDelete = CheckFeature({
    name: "Delete Customer Segmentation",
    feature: props.feature,
  });
  const hasFeatureAdd = CheckFeature({
    name: "Create Customer Segmentation",
    feature: props.feature,
  });

  //get segmentation
  const getSegment = async () => {
    try {
      await axios
        .get(endpointView, {
          headers: {
            Authorization: token,
          },
        })
        .then((response) => {
          const data = response.data.content;
          setSegmentation(data);
          setFilteredSegment(data);
        });
    } catch (error) {
      console.log(error.response.data.message);
      navigate("/404", { replace: true });
    }
  };

  useEffect(() => {
    getSegment();
  }, []);

  //search department
  useEffect(() => {
    const escapeRegExp = (string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // Escape special characters
    };

    const result = segmentation.filter((data) => {
      const searchRegex = new RegExp(escapeRegExp(search), "i");
      return data.name.toLowerCase().match(searchRegex);
    });

    setFilteredSegment(result);
  }, [search]);

  //data table columns
  const columns = [
    {
      name: "#",
      cell: (row, rowIndex) => (currentPage - 1) * rowsPerPage + rowIndex + 1,
      width: "60px",
    },
    {
      name: "Name",
      selector: (row) => row.name,
      sortable: true,
    },
    ...(hasFeatureEdit || hasFeatureDelete
      ? [
          {
            name: "Action",
            cell: (row) => (
              <>
                {hasFeatureEdit && (
                  <button
                    className="btn btn-aksi btn-edit mr-1"
                    onClick={(e) => alertEdit(row.uuid)}
                  >
                    Edit
                  </button>
                )}
                {hasFeatureDelete && (
                  <button
                    className="btn btn-aksi btn-delete"
                    onClick={alertDelete(row.uuid, row.name)}
                  >
                    Delete
                  </button>
                )}
              </>
            ),
            width: "200px",
          },
        ]
      : []),
  ];

  // row number
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  const lastRowIndex = currentPage * rowsPerPage;
  const currentData = filteredSegment.slice(
    (currentPage - 1) * rowsPerPage,
    lastRowIndex
  );

  //alert delete segmentation
  const alertDelete = (uuid, name) => (event) => {
    Swal.fire({
      title: "Delete Customer Segmentation?",
      html: `Are you sure want to delete <b class="text-uppercase">${name}</b> segmentation?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#fc351c",
      cancelButtonColor: "#F0F0F0",
      cancelButtonText: "Cancel",
      confirmButtonText: "Delete",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteSegment(uuid, name);
      }
    });
  };

  //function delete segmentation
  const deleteSegment = (uuid, name) => {
    try {
      axios
        .delete(endpointDelete + uuid, {
          headers: {
            Authorization: token,
          },
        })
        .then(() => {
          Swal.fire(
            "Success!",
            `Successfully deleted <b class="text-uppercase">${name}</b> segmentation`,
            "success"
          );
          getSegment();
        });
    } catch (error) {
      Swal.fire(
        "Failed!",
        `Failed to delete <b class="text-uppercase">${name}</b> segmentation`,
        "error"
      );
    }
  };

  //alert add segmentation
  const alertAdd = () => {
    Swal.fire({
      title: "Add Customer Segmentation",
      input: "text",
      inputLabel: "Segmentation Name",
      showCancelButton: true,
      confirmButtonColor: "#1c5ddc",
      cancelButtonColor: "#fc351c",
      cancelButtonText: "Cancel",
      confirmButtonText: "Add",
      inputValidator: (value) => {
        if (!value) {
          return "Segmentation name cannot be empty!";
        } else {
          const check = segmentation.filter((data) => {
            return value.toLowerCase() === data.name.toLowerCase();
          });
          if (check.length > 0) {
            return "Segmentation already exists!";
          } else {
            addSegment(value);
          }
        }
      },
    });
  };

  //function add department
  const addSegment = (value) => {
    const dataSegment = {
      name: value,
    };
    try {
      axios
        .post(endpointAdd, dataSegment, {
          headers: {
            Authorization: token,
          },
        })
        .then(() => {
          Swal.fire(
            "Success!",
            `Successfully added <b class="text-uppercase">${value}</b> segmentation`,
            "success"
          );
          getSegment();
        });
    } catch (error) {
      Swal.fire("Failed!", `${error.response.data.message}`, "error");
    }
  };

  //alert edit segmentation
  const alertEdit = (uuid) => {
    axios
      .get(endpointView + uuid, {
        headers: {
          Authorization: token,
        },
      })
      .then((response) => {
        Swal.fire({
          title: "Edit Customer Segmentation",
          input: "text",
          inputLabel: "Segmentation Name",
          showCancelButton: true,
          inputValue: response.data.content.name,
          confirmButtonColor: "#1c5ddc",
          cancelButtonColor: "#fc351c",
          cancelButtonText: "Cancel",
          confirmButtonText: "Edit",
          inputValidator: (value) => {
            if (!value) {
              return "Segmentation name cannot be empty!";
            } else if (
              value.toLowerCase() === response.data.content.name.toLowerCase()
            ) {
              return "Segmentation name cannot be the same as before!";
            } else {
              const check = segmentation.filter((data) => {
                return value.toLowerCase() === data.name.toLowerCase();
              });
              if (check.length > 0) {
                return "Segmentation already exists!";
              } else {
                editSegment(value, uuid, response.data.content.name);
              }
            }
          },
        });
      });
  };

  //function adit department
  const editSegment = (value, uuid, oldName) => {
    const dataSegment = {
      name: value,
    };
    try {
      axios
        .put(endpointEdit + uuid, dataSegment, {
          headers: {
            Authorization: token,
          },
        })
        .then(() => {
          Swal.fire(
            "Success!",
            `Successfully edited <b class="text-uppercase">${oldName}</b> segmentation to <b class="text-uppercase">${value}</b>`,
            "success"
          );
          getSegment();
        })
        .catch((error) => {
          Swal.fire("Failed!", `${error.response.data.message}`, "error");
        });
    } catch (error) {
      Swal.fire("Failed!", `${error.response.data.message}`, "error");
    }
  };

  return (
    <>
      <h1 className="page-title mb-3">Customer Segmentation List</h1>
      <div className="row mb-3">
        <div className="col-lg-8 col-md-12">
          {hasFeatureAdd && (
            <button
              className="btn btn-primary btn-grey mr-2"
              onClick={alertAdd}
            >
              <i className="fa fa-plus-square mr-2"></i>
              Add Segmentation
            </button>
          )}
        </div>
        <div className="col-lg-4 col-md-12">
          <input
            type="text"
            className="form-control input-search"
            placeholder="Search by name"
            aria-label="Recipient's username"
            aria-describedby="btn-search"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="datatable">
        <DataTable
          dense
          columns={columns}
          data={currentData}
          highlightOnHover
          pagination
          paginationServer
          paginationTotalRows={filteredSegment.length}
          paginationDefaultPage={currentPage}
          paginationPerPage={rowsPerPage}
          paginationRowsPerPageOptions={[10, 20, 30, 40, 50]}
          onChangePage={handlePageChange}
          onChangeRowsPerPage={setRowsPerPage}
          responsive
        />
      </div>
    </>
  );
};

export default CustomerSegmentation;
