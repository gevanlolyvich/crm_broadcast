import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Line } from "react-chartjs-2";
import "../../pages/dashboard/dashboard.scss";
import CheckDataZero from "./CheckDataZero";
import moment from "moment";
import Select from "react-select";
import { generateYearOptions } from "../GenerateYearOption";
import { generateMonthOptions } from "../GenerateMonthOptions";
import { Chart, registerables } from "chart.js";
Chart.register(...registerables);

const SuccessfulSalesTask = () => {
  const [data, setData] = useState([]);
  const currentYear = new Date().getFullYear().toString();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [show, setShow] = useState(false);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const yearOptions = generateYearOptions();
  const monthOptions = generateMonthOptions();

  const fetchData = async (selectedYear, selectedMonth) => {
    try {
      if (token) {
        let endpoint = `${process.env.REACT_APP_BASE_URL}/dashboards/success-sales-task?year=${selectedYear}`;

        if (selectedMonth) {
          endpoint = `${process.env.REACT_APP_BASE_URL}/dashboards/success-sales-task?yearMonth=${selectedYear}-${selectedMonth}`;
        }

        const dataPromise = axios.get(endpoint, {
          headers: {
            Authorization: token,
          },
        });

        const [dataResponse] = await Promise.all([dataPromise]);

        const getData = {
          labels: dataResponse.data.content.map((item) =>
            moment(item.month).format("MM-YYYY")
          ),

          datasets: [
            {
              data: dataResponse.data.content.map((item) => item.percentage),
              backgroundColor: "#1c1b20",
              borderColor: "#1c5ddc",
              label: "Success Rate",
              fill: false,
            },
          ],
        };

        setData(getData);
      }
    } catch (error) {
      console.log(error.response.data.message);
      navigate("/404", { replace: true });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (show) {
      fetchData(selectedYear, selectedMonth);
    }
  }, [show, selectedYear, selectedMonth]);

  const optionsLineChart = {
    onClick: (e) => false,
    responsive: true,
    scales: {
      y: {
        ticks: {
          precision: 0,
          callback: (value) => value + "%",
        },
        beginAtZero: true,
      },
    },
    plugins: {
      legend: {
        onClick: () => {},
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: (context) => "Success Rate: " + context.parsed.y + "%",
        },
      },
    },
  };

  const filterByYear = (selectedOption) => {
    if (selectedOption) {
      setSelectedYear(selectedOption.value);
    }
  };

  const filterByMonth = (selectedOption) => {
    if (selectedOption) {
      setSelectedMonth(selectedOption.value);
    } else {
      setSelectedMonth("");
    }
  };

  return (
    <>
      <div className="col-md-6 col-sm-12 px-1 py-3">
        <div className="card rounded-0 card-chart">
          <a
            className="card-header px-4 rounded-0 border-bottom-0"
            data-toggle="collapse"
            href="#collapse6"
            role="button"
            aria-expanded="false"
            aria-controls="collapse6"
            onClick={() => setShow(true)}
          >
            Successful Sales Task
          </a>
          <div className="collapse rounded-0 collapse-border" id="collapse6">
            <div className="chart scroll-chart d-flex flex-column rounded-0">
              <b className="mb-1">Filter by:</b>
              <div className="row mb-2">
                <label
                  htmlFor="filterYear"
                  className="col-xl-4 col-lg-5 col-md-12 mb-0 align-self-center"
                >
                  Year
                </label>
                <div className="col">
                  <Select
                    options={yearOptions}
                    value={yearOptions.find(
                      (obj) => obj.value === selectedYear
                    )}
                    id="filterYear"
                    className="select2"
                    name="filterYear"
                    placeholder="Select year"
                    onChange={filterByYear}
                    classNamePrefix="overflow-select"
                  />
                </div>
              </div>
              <div className="row mb-2">
                <label
                  htmlFor="filterByMonth"
                  className="col-xl-4 col-lg-5 col-md-12 mb-0 align-self-center"
                >
                  Month
                </label>
                <div className="col">
                  <Select
                    options={monthOptions}
                    value={monthOptions.find(
                      (obj) => obj.value === selectedMonth
                    )}
                    id="filterMonth"
                    className="select2"
                    name="filterMonth"
                    isClearable={true}
                    placeholder="Select month"
                    onChange={filterByMonth}
                    classNamePrefix="overflow-select"
                  />
                </div>
              </div>
              <div className="w-100 responsive-chart mt-3 d-flex align-items-center justify-content-center align-self-center flex-grow-1">
                {!CheckDataZero(data) && data.labels && !isLoading && (
                  <Line data={data} options={optionsLineChart} />
                )}
                {CheckDataZero(data) &&
                  !isLoading &&
                  "There is no data to display"}
                {isLoading && "Loading..."}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SuccessfulSalesTask;
