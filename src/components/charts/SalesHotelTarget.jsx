import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import axios from "axios";
import "../../pages/dashboard/dashboard.scss";
import "../../pages/custom-pages-css.scss";
import { formatMoney } from "../FormatMoneyToRupiah";
import DataTable from "react-data-table-component";
import { generateYearOptions } from "../GenerateYearOption";

const SalesHotelTarget = () => {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [hotelList, setHotelList] = useState([]);
  const [hotel, setHotel] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);

  const currentYear = new Date().getFullYear().toString();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const yearOptions = generateYearOptions();

  const endpointHotel = `${process.env.REACT_APP_BASE_URL}/hotels`;

  const getHotelList = async () => {
    try {
      await axios
        .get(endpointHotel, {
          headers: {
            Authorization: token,
          },
        })
        .then((response) => {
          const data = response.data.content;
          const options = data.map(function (data) {
            return { value: data.uuid, label: data.name };
          });
          setHotelList(options);
        });
    } catch (error) {
      console.log(error.response.data.message);
      navigate("/404", { replace: true });
    }
  };

  const filterByHotel = (selectedOption) => {
    if (selectedOption) {
      setHotel(selectedOption.value);
    } else {
      setHotel("");
    }
  };

  const getSalesHotelTarget = async (selectedYear, hotel) => {
    try {
      setLoading(true);
      let endpoint = `${process.env.REACT_APP_BASE_URL}/dashboards/hotel-target/${selectedYear}`;

      if (hotel) {
        endpoint += `?uuid_hotel=${hotel}`;
      }

      await axios
        .get(endpoint, {
          headers: {
            Authorization: token,
          },
        })
        .then((response) => {
          setTimeout(() => {
            setLoading(false);
            const data = response.data.content;
            setData(data);
          }, 500);
        });
    } catch (error) {
      console.log(error.response.data.message);
      navigate("/404", { replace: true });
    }
  };

  const columns = [
    {
      name: "#",
      cell: (row, rowIndex) => (currentPage - 1) * rowsPerPage + rowIndex + 1,
      width: "60px",
    },
    {
      name: "Hotel",
      selector: (row) => row.name,
      sortable: true,
    },
    {
      name: "Revenue Target",
      selector: (row) =>
        formatMoney(
          typeof row.revenue_target === "number"
            ? row.revenue_target.toString()
            : row.revenue_target !== null && row.revenue_target !== undefined
            ? row.revenue_target.toString()
            : "0"
        ),
      sortable: true,
      sortFunction: (a, b) => {
        // If you need custom sorting behavior, you can provide a sortFunction
        return parseInt(a.revenue_target) - parseInt(b.revenue_target);
      },
    },
    {
      name: "Revenue Generated",
      selector: (row) =>
        formatMoney(
          typeof row.revenue_generated === "number"
            ? row.revenue_generated.toString()
            : row.revenue_generated !== null &&
              row.revenue_generated !== undefined
            ? row.revenue_generated.toString()
            : "0"
        ),
      sortable: true,
      sortFunction: (a, b) => {
        // If you need custom sorting behavior, you can provide a sortFunction
        return parseInt(a.revenue_generated) - parseInt(b.revenue_generated);
      },
    },
    {
      name: "Deals Target",
      selector: (row) =>
        row.num_of_deals_target ? row.num_of_deals_target : 0,
      sortable: true,
    },
    {
      name: "Actual Deals",
      selector: (row) =>
        row.num_of_deals_actual ? row.num_of_deals_actual : 0,
      sortable: true,
    },
  ];

  // row number
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  const lastRowIndex = currentPage * rowsPerPage;
  const currentData = data.slice((currentPage - 1) * rowsPerPage, lastRowIndex);

  const filterByYear = (selectedOption) => {
    if (selectedOption) {
      setSelectedYear(selectedOption.value);
    } else {
      setSelectedYear("");
    }
  };

  useEffect(() => {
    if (show) {
      getHotelList();
      getSalesHotelTarget(selectedYear, hotel);
    }
  }, [show, selectedYear, hotel]);

  return (
    <>
      <div className="col-12 px-1 py-3">
        <div className="card rounded-0 card-chart">
          <a
            className="card-header px-4 rounded-0 border-bottom-0"
            data-toggle="collapse"
            href="#collapse13"
            role="button"
            aria-expanded="false"
            aria-controls="collapse13"
            onClick={() => setShow(true)}
          >
            Sales Hotel Target
          </a>
          <div className="collapse rounded-0 collapse-border" id="collapse13">
            <div className="row filter-search p-3">
              <div className="col-lg-3 col-md-3 col-sm-12">
                <Select
                  options={yearOptions}
                  value={yearOptions.find((obj) => obj.value === selectedYear)}
                  id="filterYear"
                  className="select2"
                  name="filterYear"
                  placeholder="Filter by year"
                  onChange={filterByYear}
                />
              </div>
              <div className="col-lg-3 col-md-3 col-sm-12">
                <Select
                  placeholder="Filter by hotel"
                  isClearable={true}
                  options={hotelList}
                  name="filterByHotel"
                  value={hotelList.find((obj) => obj.label === hotel)}
                  onChange={filterByHotel}
                  className="select2 input-search"
                  id="filterByHotel"
                  classNamePrefix="react-select"
                />
              </div>
            </div>
            <div className="px-3 pb-3 w-100 d-flex align-items-center justify-content-center">
              {loading ? (
                "Loading..."
              ) : data.length > 0 ? (
                <div className="w-100 datatable">
                  <DataTable
                    dense
                    columns={columns}
                    data={currentData}
                    highlightOnHover
                    pagination
                    paginationServer
                    paginationTotalRows={data.length}
                    paginationDefaultPage={currentPage}
                    paginationPerPage={rowsPerPage}
                    paginationRowsPerPageOptions={[10, 20, 30, 40, 50]}
                    onChangePage={handlePageChange}
                    onChangeRowsPerPage={setRowsPerPage}
                    responsive
                  />
                </div>
              ) : (
                "There is no data to display"
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SalesHotelTarget;
