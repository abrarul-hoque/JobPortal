import { useContext } from "react";
import { Helmet } from "react-helmet";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AuthContext } from "../../AuthProvider/AuthProvider";
import { authenticatedFetch } from "../../../services/api";

const isHttpUrl = (value) => {
  if (typeof value !== "string") return false;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

const formatAppliedDate = (value) => {
  if (!value) return "Unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unavailable" : date.toLocaleString();
};

const JobApplicants = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  const applicantsQuery = useQuery({
    queryKey: ["jobApplicants", id, user?.uid],
    enabled: Boolean(id && user),
    queryFn: async () => {
      const response = await authenticatedFetch(user, `/job/${id}/applicants`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load applicants");
      if (!data.job || !Array.isArray(data.applicants)) {
        throw new Error("Unexpected applicants response from the API");
      }
      return data;
    },
  });

  const job = applicantsQuery.data?.job;
  const applicants = applicantsQuery.data?.applicants || [];

  return (
    <main className="max-w-6xl mx-auto px-2 md:px-0 py-8">
      <Helmet>
        <title>Job Portal | Applicants</title>
      </Helmet>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Applicants</h1>
          {job && <p className="mt-1 text-base-content/70">For {job.job_title}</p>}
        </div>
        <Link to="/myJobs" className="btn btn-outline btn-sm">Back to My Jobs</Link>
      </div>

      {applicantsQuery.isLoading && (
        <div className="flex justify-center py-16">
          <span className="loading loading-spinner loading-lg" aria-label="Loading applicants"></span>
        </div>
      )}

      {applicantsQuery.isError && (
        <div className="alert alert-error" role="alert">{applicantsQuery.error.message}</div>
      )}

      {!applicantsQuery.isLoading && !applicantsQuery.isError && applicants.length === 0 && (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold">No applicants yet</h2>
          <p className="mt-2">Applicants will appear here after they apply to this job.</p>
        </div>
      )}

      {!applicantsQuery.isLoading && !applicantsQuery.isError && applicants.length > 0 && (
        <div className="grid gap-4">
          {applicants.map((applicant) => (
            <article key={applicant._id} className="card bg-base-100 shadow border">
              <div className="card-body">
                <h2 className="card-title">{applicant.applicantName || "Applicant"}</h2>
                <p><b>Email:</b> {applicant.applicantEmail || "Unavailable"}</p>
                <p><b>Applied on:</b> {formatAppliedDate(applicant.appliedAt)}</p>
                <div className="card-actions justify-end">
                  {isHttpUrl(applicant.resumeLink) ? (
                    <a
                      className="btn btn-outline btn-sm"
                      href={applicant.resumeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Resume/Portfolio
                    </a>
                  ) : (
                    <span className="text-sm text-base-content/60">Resume/portfolio link unavailable</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default JobApplicants;
