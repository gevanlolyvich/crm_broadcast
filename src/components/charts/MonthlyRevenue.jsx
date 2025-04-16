import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import axios from "axios";
import "../../pages/dashboard/dashboard.scss";
import CheckDataZero from "./CheckDataZero";
import { formatMoney } from "../FormatMoneyToRupiah";
import { generateYearOptions } from "../GenerateYearOption";
import { generateMonthOptions } from "../GenerateMonthOptions";
import { Bar } from "react-chartjs-2";
import { Chart, registerables } from "chart.js";
Chart.register(...registerables);

const MonthlyRevenue = () => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [show, setShow] = useState(false);

  const currentYear = new Date().getFullYear().toString();
  const currentMonth = new Date().toLocaleString("en-US", { month: "2-digit" });
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const yearOptions = generateYearOptions();
  const monthOptions = generateMonthOptions();

  const fetchData = async () => {
    try {
      if (token) {
        let endpoint = `${process.env.REACT_APP_BASE_URL}/dashboards/monthly-revenue?yearMonth=${selectedYear}-${selectedMonth}`;

        const topCompanyPromise = axios.get(endpoint, {
          headers: {
            Authorization: token,
          },
        });

        const [response] = await Promise.all([topCompanyPromise]);

        const chartData = {
          labels: response.data.content.map((item) => item.hotel),
          datasets: [
            {
              data: response.data.content.map((item) => item.totalRevenue),
              label: "Total Revenue",
              backgroundColor: "#1c5ddc",
              barPercentage: 0.7,
              categoryPercentage: 0.7,
            },
          ],
        };

        setData(chartData);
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

  const options = {
    plugins: {
      legend: {
        display: true,
        onClick: () => {},
        position: "bottom",
      },
      tooltip: {
        callbacks: {
          label: (context) => "Total Revenue: " + formatMoney(context.parsed.y),
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          callback: (value) => formatMoney(value),
        },
      },
      x: {
        display: true,
      },
    },
  };

  const filterByYear = (selectedOption) => {
    if (selectedOption) {
      setSelectedYear(selectedOption.value);
    } else {
      setSelectedYear("");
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
      <div className="col-md-12 col-sm-12 px-1 py-3">
        <div className="card rounded-0 card-chart">
          <a
            className="card-header px-4 rounded-0 border-bottom-0"
            data-toggle="collapse"
            href="#collapse8"
            role="button"
            aria-expanded="false"
            aria-controls="collapse8"
            onClick={() => setShow(true)}
          >
            Monthly Revenue
          </a>
          <div className="collapse rounded-0 collapse-border" id="collapse8">
            <div className="chart scroll-big-chart d-flex flex-column rounded-0">
              <b className="mb-1">Filter by:</b>
              <div className="row mb-2">
                <label
                  htmlFor="filterYear"
                  className="col-xl-2 col-lg-3 col-md-4 col-sm-12 mb-0 align-self-center"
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
                    placeholder="Select Year"
                    onChange={filterByYear}
                  />
                </div>
              </div>
              <div className="row mb-2">
                <label
                  htmlFor="filterMonth"
                  className="col-xl-2 col-lg-3 col-md-4 col-sm-12 mb-0 align-self-center"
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
                    placeholder="Select month"
                    onChange={filterByMonth}
                  />
                </div>
              </div>
              <div
                className={`w-100 mt-3 d-flex align-items-center justify-content-center align-self-center flex-grow-1 ${
                  CheckDataZero(data) || isLoading ? "" : "responsive-big-chart"
                }`}
              >
                {!CheckDataZero(data) && !isLoading && (
                  <Bar data={data} options={options} />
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

export default MonthlyRevenue;
