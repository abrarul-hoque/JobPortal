import { useContext } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import Swal from "sweetalert2";
import { MdOutlinePageview, MdPeopleAlt } from "react-icons/md";
import { FaPenNib } from "react-icons/fa";
import { RiDeleteBin2Fill } from "react-icons/ri";
import { AuthContext } from "../../AuthProvider/AuthProvider";
import { authenticatedFetch } from "../../../services/api";
import joBanner from "../../../assets/allJobBanner.jpeg";


const readApiResponse = async (response, fallbackMessage) => {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("json")) {
    throw new Error(
      response.ok
        ? "The API returned an invalid response. Expected JSON."
        : `The API returned a non-JSON error (HTTP ${response.status}). Check the API URL and backend deployment.`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`The API returned invalid JSON (HTTP ${response.status}).`);
  }

  if (!response.ok) throw new Error(data.message || fallbackMessage);
  return data;
};

const formatJobDate = (value) => {
  if (!value) return "Not available";

  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }

  return value;
};


const MyJobs = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const jobsQuery = useQuery({
    queryKey: ["myJobs", user?.uid],
    enabled: Boolean(user),
    queryFn: async () => {
      const response = await authenticatedFetch(user, "/jobs/mine");
      const data = await readApiResponse(response, "Unable to load your jobs");
      if (!Array.isArray(data)) throw new Error("Unexpected jobs response from the API.");
      return data;
    },
  });

  const deleteJob = useMutation({
    mutationFn: async (jobId) => {
      const response = await authenticatedFetch(user, `/job/${jobId}`, { method: "DELETE" });
      return readApiResponse(response, "Unable to delete job");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myJobs"] });
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      Swal.fire("Deleted!", "Job has been deleted.", "success");
    },
    onError: (error) => Swal.fire("Delete failed", error.message, "error"),
  });

  const handleDelete = async (jobId) => {
    const result = await Swal.fire({
      title: "Delete this job?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
    });
    if (result.isConfirmed) deleteJob.mutate(jobId);
  };

  const jobs = jobsQuery.data || [];

  return (
    <div className="max-w-6xl mx-auto px-2 md:px-0">
      <Helmet><title>Job Portal | My Jobs</title></Helmet>
      <div className="hero rounded-xl w-full" style={{ backgroundImage: `url(${joBanner})` }}>
        <div className="hero-overlay bg-opacity-60 py-20 rounded-xl"></div>
        <div className="hero-content text-center text-neutral-content">
          <h1 className="text-2xl md:text-5xl font-bold py-20">My Jobs</h1>
        </div>
      </div>

      {jobsQuery.isLoading && (
        <div className="flex justify-center py-16"><span className="loading loading-spinner loading-lg"></span></div>
      )}
      {jobsQuery.isError && <div className="alert alert-error my-6">{jobsQuery.error.message}</div>}

      {!jobsQuery.isLoading && !jobsQuery.isError && jobs.length === 0 && (
        <div className="text-center my-10">
          <h2 className="text-2xl mb-5">You have not posted any jobs yet.</h2>
          <Link to="/postJob" className="btn btn-success">Post a Job</Link>
        </div>
      )}

      {jobs?.length > 0 && (
        <div className="overflow-x-auto mt-6 mb-10">
          <table className="table">
            <thead>
              <tr className="bg-base-200">
                <th>Job Title</th>
                <th>Posting Date</th>
                <th>Deadline</th>
                <th>Salary</th>
                <th>Applicants</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs?.map((job) => (
                <tr key={job._id}>
                  <td>{job.job_title}</td>
                  {/* <td>{job.posting_date}</td>
                  <td>{job.application_deadline}</td> */}
                  <td>{formatJobDate(job.posting_date)}</td>
                  <td>{formatJobDate(job.application_deadline)}</td>
                  <td>{job.salary_range}</td>
                  <td>{job.applicants_number || 0}</td>
                  <td className="flex gap-2">
                    <Link
                      to={`/job/${job._id}/applicants`}
                      className="btn btn-success btn-sm"
                      title="View Applicants"
                    ><MdPeopleAlt /><span>View Applicants</span></Link>
                    <Link to={`/job/${job._id}`} className="btn btn-warning btn-sm" title="View"><MdOutlinePageview /></Link>
                    <Link to={`/updateJob/${job._id}`} className="btn btn-info btn-sm" title="Update"><FaPenNib /></Link>
                    <button
                      type="button"
                      className="btn btn-error btn-sm text-white"
                      title="Delete"
                      disabled={deleteJob.isPending}
                      onClick={() => handleDelete(job._id)}
                    ><RiDeleteBin2Fill /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyJobs;
