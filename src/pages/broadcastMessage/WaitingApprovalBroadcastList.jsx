import React, { useEffect, useState } from "react";
import "../custom-pages-css.scss";
import { Link, useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import moment from "moment";
import Swal from "sweetalert2";
import CheckFeature from "../../components/CheckFeature";

const WaitingApprovalBroadcastList = (props) => {
  const [broadcast, setBroadcast] = useState([]);
  const [search, setSearch] = useState("");
  const [filteredBroadcast, setFilteredBroadcast] = useState([]);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  //endpoint
  const endpointList = `${process.env.REACT_APP_BASE_URL}/broadcasts/waiting-list`;
  const endpointDelete = `${process.env.REACT_APP_BASE_URL}/broadcasts/delete/`;
  const endpointApprove = `${process.env.REACT_APP_BASE_URL}/broadcasts/approve/`;
  const endpointReject = `${process.env.REACT_APP_BASE_URL}/broadcasts/reject/`;

  //check features
  const hasFeatureApprove = CheckFeature({
    name: "Approve Broadcast Scheduled",
    feature: props.feature,
  });
  const hasFeatureReject = CheckFeature({
    name: "Delete Broadcast Scheduled",
    feature: props.feature,
  });
  const hasFeatureEdit = CheckFeature({
    name: "Update Broadcast",
    feature: props.feature,
  });
  const hasFeatureDelete = CheckFeature({
    name: "Delete Broadcast",
    feature: props.feature,
  });

  //get broadcast
  const getBroadcast = async () => {
    try {
      await axios
        .get(endpointList, {
          headers: {
            Authorization: token,
          },
        })
        .then((response) => {
          const data = response.data.content;
          const sortedData = data.sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt)
          );
          setBroadcast(sortedData);
          setFilteredBroadcast(sortedData);
        });
    } catch (error) {
      console.log(error.response.data.message);
      navigate("/404", { replace: true });
    }
  };

  useEffect(() => {
    getBroadcast();
  }, []);

  // search broadcast
  useEffect(() => {
    const escapeRegExp = (string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // Escape special characters
    };

    const result = broadcast.filter((data) => {
      const searchRegex = new RegExp(escapeRegExp(search), "i");
      return data.template.replace(/_/g, " ").toLowerCase().match(searchRegex);
    });

    setFilteredBroadcast(result);
  }, [search]);

  //data table column
  const columns = [
    {
      name: "#",
      cell: (row, rowIndex) => rowIndex + 1,
      width: "60px",
    },
    {
      name: "Created At",
      selector: (row) => moment(row.createdAt).format("D MMMM YYYY HH:mm:ss"),
      sortable: true,
    },
    {
      name: "Template",
      selector: (row) => row.template.replace(/_/g, " "),
      sortable: true,
    },
    {
      name: "Hotel",
      selector: (row) => row.hotel,
      sortable: true,
    },
    {
      name: "Sent At",
      selector: (row) => moment(row.send_at).format("D MMMM YYYY HH:mm:ss"),
      sortable: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <>
          {hasFeatureApprove && (
            <button
              className="btn btn-aksi btn-reset mr-1"
              title="Approve"
              onClick={alertApprove(
                row.uuid,
                moment(row.send_at).format("D MMMM YYYY HH:mm:ss")
              )}
            >
              <i className="fa fa-check"></i>
            </button>
          )}

          {hasFeatureReject && (
            <button
              className="btn btn-aksi btn-reject mr-1"
              title="Reject"
              onClick={alertReject(
                row.uuid,
                moment(row.send_at).format("D MMMM YYYY HH:mm:ss")
              )}
            >
              <i className="fa fa-times"></i>
            </button>
          )}

          <Link to={`/whatsapp-broadcast/${row.uuid}`}>
            <button className="btn btn-aksi btn-edit mr-1" title="Detail">
              <i className="fa fa-eye"></i>
            </button>
          </Link>

          {hasFeatureEdit && (
            <Link to={`/whatsapp-broadcast/edit/${row.uuid}`}>
              <button className="btn btn-aksi btn-edit mr-1" title="Edit">
                <i className="fa fa-edit"></i>
              </button>
            </Link>
          )}

          {hasFeatureDelete && (
            <button
              className="btn btn-aksi btn-delete"
              title="Hapus"
              onClick={alertDelete(row.uuid, row.template, row.status)}
            >
              <i className="fa fa-trash"></i>
            </button>
          )}
        </>
      ),
      id: "aksi",
      width: "250px",
    },
  ];

  //alert delete
  const alertDelete = (uuid, template, status) => () => {
    Swal.fire({
      title: "Delete Broadcast?",
      html: `Are you sure want to delete the ${status} Broadcast with the <b class="text-uppercase">${template.replace(
        /_/g,
        " "
      )}</b> template?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#fc351c",
      cancelButtonColor: "#f0f0f0",
      cancelButtonText: "Cancel",
      confirmButtonText: "Delete",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteBroadcast(uuid, template, status);
      }
    });
  };

  //function delete
  const deleteBroadcast = (uuid, template, status) => {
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
            `Successfully deleted the ${status} Broadcast with the <b class="text-uppercase">${template.replace(
              /_/g,
              " "
            )}</b> template`,
            "success"
          );
          getBroadcast();
        })
        .catch((error) => {
          Swal.fire("Failed!", `${error.response.data.message}`, "error");
        });
    } catch (error) {
      Swal.fire("Failed!", `${error.response.data.message}`, "error");
    }
  };

  //alert approve
  const alertApprove = (uuid, date) => () => {
    Swal.fire({
      title: "Approve Broadcast?",
      html: `Are you sure want to approved the broadcast that will be scheduled on <b class="text-uppercase">${date}</b>?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#1c5ddc",
      cancelButtonColor: "#fc351c",
      cancelButtonText: "Cancel",
      confirmButtonText: "Approve",
    }).then((result) => {
      if (result.isConfirmed) {
        approveBroadcast(uuid, date);
      }
    });
  };
  const approveBroadcast = (uuid, date) => {
    try {
      axios
        .post(
          endpointApprove + uuid,
          {},
          {
            headers: {
              Authorization: token,
            },
          }
        )
        .then((response) => {
          Swal.fire({
            title: "Success!",
            html: `Successfully approved the broadcast that will be scheduled on <b class="text-uppercase">${date}</b>`,
            icon: "success",
          });
          getBroadcast();
        });
    } catch (error) {
      Swal.fire("Failed!", `${error.response.data.message}`, "error");
    }
  };

  const alertReject = (uuid, date) => () => {
    Swal.fire({
      title: "Reject Broadcast?",
      html: `Are you sure want to reject the broadcast that will be scheduled on <b class="text-uppercase">${date}</b>?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#1c5ddc",
      cancelButtonColor: "#fc351c",
      cancelButtonText: "Cancel",
      confirmButtonText: "Reject",
    }).then((result) => {
      if (result.isConfirmed) {
        rejectBroadcast(uuid, date);
      }
    });
  };
  const rejectBroadcast = (uuid, date) => {
    try {
      axios
        .post(
          endpointReject + uuid,
          {},
          {
            headers: {
              Authorization: token,
            },
          }
        )
        .then((response) => {
          Swal.fire({
            title: "Success!",
            html: `Successfully reject the broadcast that will be scheduled on <b class="text-uppercase">${date}</b>`,
            icon: "success",
          });
          getBroadcast();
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
      <h1 className="page-title mb-3">Waiting Approval Broadcast List</h1>
      <div className="row mb-3">
        <div className="offset-lg-8 offset-md-6 col-lg-4 col-md-6 col-sm-12">
          <input
            type="text"
            className="form-control input-search"
            placeholder="Search by template"
            aria-describedby="btn-search"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="datatable">
        <DataTable
          dense
          columns={columns}
          data={filteredBroadcast}
          highlightOnHover
          pagination
          responsive
        />
      </div>
    </>
  );
};

export default WaitingApprovalBroadcastList;
