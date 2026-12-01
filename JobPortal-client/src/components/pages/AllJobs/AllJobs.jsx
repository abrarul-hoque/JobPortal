import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import { MdOutlinePageview } from "react-icons/md";
import joBanner from "../../../assets/allJobBanner.jpeg";
import { API_URL } from "../../../services/api";

const AllJobs = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);

  const jobsQuery = useQuery({
    queryKey: ["jobs"],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/jobs`);
      if (!response.ok) throw new Error("Unable to load jobs");
      const jobs = await response.json();
      if (!Array.isArray(jobs)) throw new Error("Unexpected jobs response from the API.");
      return jobs;
    },
  });

  const handleSearch = (event) => {
    event.preventDefault();
    setSubmittedSearch(searchQuery.trim());
    setPage(1);
  };

  const matchingJobs = (jobsQuery.data || []).filter((job) => {
    const matchesSearch = !submittedSearch
      || job.job_title?.toLowerCase().includes(submittedSearch.toLowerCase());
    const matchesCategory = !category || job.job_category === category;
    return matchesSearch && matchesCategory;
  });
  const count = matchingJobs.length;
  const totalPages = Math.max(1, Math.ceil(count / size));
  const jobs = matchingJobs.slice((page - 1) * size, page * size);

  return (
    <div className="max-w-6xl mx-auto px-2 md:px-0">
      <Helmet><title>Job Portal | All Jobs</title></Helmet>

      <div className="hero rounded-xl" style={{ backgroundImage: `url(${joBanner})` }}>
        <div className="hero-overlay bg-opacity-60 py-20 rounded-xl"></div>
        <div className="hero-content text-center text-neutral-content">
          <h1 className="text-2xl md:text-5xl font-bold py-20">All Jobs</h1>
        </div>
      </div>

      <form onSubmit={handleSearch} className="max-w-xl mx-auto my-8 flex gap-2">
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="input input-bordered input-primary grow"
          placeholder="Search job title"
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5">
        <select
          className="select select-bordered"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          <option value="On Site">On-Site</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Part-Time">Part-Time</option>
        </select>
        <select
          className="select select-bordered"
          value={size}
          onChange={(event) => {
            setSize(Number(event.target.value));
            setPage(1);
          }}
        >
          <option value={5}>5 per page</option>
          <option value={10}>10 per page</option>
        </select>
      </div>

      {jobsQuery.isLoading && (
        <div className="flex justify-center py-16">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      )}

      {jobsQuery.isError && (
        <div className="alert alert-error mb-6">{jobsQuery.error.message}</div>
      )}

      {!jobsQuery.isLoading && !jobsQuery.isError && jobs.length === 0 && (
        <div className="text-center mb-8">
          <h2 className="text-2xl mb-5">No jobs match this search.</h2>
          <Link to="/postJob" className="btn btn-success">Post a Job</Link>
        </div>
      )}

      {!jobsQuery.isLoading && jobs.length > 0 && (
        <>
          <div className="hidden md:block overflow-x-auto mb-5">
            <table className="table">
              <thead>
                <tr className="bg-base-200">
                  <th>Job Title</th>
                  <th>Category</th>
                  <th>Posting Date</th>
                  <th>Deadline</th>
                  <th>Salary</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job._id}>
                    <td>{job.job_title}</td>
                    <td>{job.job_category}</td>
                    <td>{job.posting_date}</td>
                    <td>{job.application_deadline}</td>
                    <td>{job.salary_range}</td>
                    <td>
                      <Link to={`/job/${job._id}`} className="btn btn-warning btn-sm" title="View Job">
                        <MdOutlinePageview />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid md:hidden gap-4 mb-5">
            {jobs.map((job) => (
              <article key={job._id} className="card bg-base-100 shadow border">
                <div className="card-body">
                  <h2 className="card-title">{job.job_title}</h2>
                  <p><b>Category:</b> {job.job_category}</p>
                  <p><b>Salary:</b> {job.salary_range}</p>
                  <p><b>Deadline:</b> {job.application_deadline}</p>
                  <Link to={`/job/${job._id}`} className="btn btn-primary btn-sm">View Details</Link>
                </div>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap justify-center items-center gap-2 mb-10">
            <button className="btn btn-sm" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
            <span className="px-3">Page {page} of {totalPages}</span>
            <button className="btn btn-sm" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</button>
          </div>
        </>
      )}
    </div>
  );
};

export default AllJobs;
