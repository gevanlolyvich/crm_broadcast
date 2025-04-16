import React, { useEffect, useState } from "react";
import "../custom-pages-css.scss";
import { Link, useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import moment from "moment";
import Swal from "sweetalert2";
import CheckFeature from "../../components/CheckFeature";

const AllBroadcastList = (props) => {
  const [broadcast, setBroadcast] = useState([]);
  const [search, setSearch] = useState("");
  const [filteredBroadcast, setFilteredBroadcast] = useState([]);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  //check features
  const hasFeatureEdit = CheckFeature({
    name: "Update Broadcast",
    feature: props.feature,
  });
  const hasFeatureDelete = CheckFeature({
    name: "Delete Broadcast",
    feature: props.feature,
  });
  const hasFeatureAdd = CheckFeature({
    name: "Create Broadcast",
    feature: props.feature,
  });

  //endpoint
  const endpointList = `${process.env.REACT_APP_BASE_URL}/broadcasts`;
  const endpointDelete = `${process.env.REACT_APP_BASE_URL}/broadcasts/delete/`;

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
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
    },
    {
      name: "Action",
      cell: (row) => (
        <>
          <Link to={`/whatsapp-broadcast/${row.uuid}`}>
            <button className="btn btn-aksi btn-edit mr-1">Detail</button>
          </Link>

          {hasFeatureEdit &&
            (row.status === "Waiting Approval" ||
              row.status === "Rejected") && (
              <Link to={`/whatsapp-broadcast/edit/${row.uuid}`}>
                <button className="btn btn-aksi btn-reset mr-1">Edit</button>
              </Link>
            )}

          {hasFeatureDelete && (
            <button
              className="btn btn-aksi btn-delete"
              onClick={alertDelete(row.uuid, row.template, row.status)}
            >
              Delete
            </button>
          )}
        </>
      ),
      id: "aksi",
      width: "225px",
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
      console.log(error.response.data.message);
      navigate("/404", { replace: true });
    }
  };

  return (
    <>
      <h1 className="page-title mb-3">WhatsApp Broadcast List</h1>
      <div className="row mb-3">
        <div className="col-lg-8 col-md-6 col-sm-5 col-12">
          {hasFeatureAdd && (
            <Link to="/whatsapp-broadcast/create">
              <button className="btn btn-primary btn-grey mr-2">
                <i className="fa fa-plus-square mr-2"></i>
                Create Broadcast
              </button>
            </Link>
          )}
        </div>
        <div className="col-lg-4 col-md-6 col-sm-7 col-12">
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

export default AllBroadcastList;
